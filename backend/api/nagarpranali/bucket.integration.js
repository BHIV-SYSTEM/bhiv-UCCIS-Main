const axios = require("axios");
const crypto = require("crypto");
const signalService = require("../../modules/signals/signal.service");
const NagarpranaliArtifact = require("../../models/NagarpranaliArtifact");

// External Bucket API. Override with BUCKET_BASE_URL in backend/.env if needed.
const BUCKET_URL = (
  process.env.BUCKET_BASE_URL ||
  "http://163.128.209.18:8012"
).replace(/\/+$/, "");

const SOURCE_MODULE_ID =
  process.env.BUCKET_SOURCE_MODULE_ID || "uccis.nagarpranali";

const ARTIFACT_TYPE =
  process.env.BUCKET_ARTIFACT_TYPE || "nagarpranali_enrichment";

const TIMEOUT = Number(process.env.BUCKET_TIMEOUT_MS || 20000);
const MAX_APPEND_ATTEMPTS = Number(
  process.env.BUCKET_MAX_APPEND_ATTEMPTS || 3
);

const ENDPOINTS = {
  latestHash: `${BUCKET_URL}/bucket/latest-hash`,
  appendArtifact: `${BUCKET_URL}/bucket/artifact`,
  getArtifact: (artifactId) =>
    `${BUCKET_URL}/bucket/artifact/${encodeURIComponent(artifactId)}`
};

class BucketIntegrationError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = "BucketIntegrationError";
    this.bucketDetails = details;
  }
}

function stableStringify(value) {
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

function getAxiosErrorDetails(error) {
  return {
    method: String(error.config?.method || "").toUpperCase() || null,
    url: error.config?.url || null,
    status: error.response?.status || null,
    responseData: error.response?.data ?? null,
    responseHeaders: error.response?.headers
      ? {
          "content-type": error.response.headers["content-type"],
          "request-id":
            error.response.headers["x-request-id"] ||
            error.response.headers["request-id"] ||
            null
        }
      : null,
    code: error.code || null,
    message: error.message
  };
}

function mapSignalSeverity(priority) {
  const value = String(priority || "Medium").toLowerCase();

  if (value === "normal" || value === "low") return "Low";
  if (value === "high") return "High";
  if (value === "urgent" || value === "critical") return "Critical";

  return "Medium";
}

// GET the external chain head immediately before every append attempt.
async function getLatestBucketHash() {
  try {
    const response = await axios.get(ENDPOINTS.latestHash, {
      timeout: TIMEOUT,
      headers: { Accept: "application/json" }
    });

    const data = response.data || {};
    const artifactCount = Number(data.artifact_count);

    if (data.success === false) {
      throw new BucketIntegrationError(
        "External Bucket latest-hash endpoint returned success=false.",
        {
          method: "GET",
          url: ENDPOINTS.latestHash,
          status: response.status,
          responseData: data
        }
      );
    }

    if (!Number.isInteger(artifactCount) || artifactCount < 0) {
      throw new BucketIntegrationError(
        "External Bucket latest-hash response has an invalid artifact_count.",
        {
          method: "GET",
          url: ENDPOINTS.latestHash,
          status: response.status,
          responseData: data
        }
      );
    }

    if (artifactCount > 0 && !data.last_hash) {
      throw new BucketIntegrationError(
        "External Bucket has artifacts but did not return last_hash.",
        {
          method: "GET",
          url: ENDPOINTS.latestHash,
          status: response.status,
          responseData: data
        }
      );
    }

    return {
      artifactCount,
      lastHash: data.last_hash || null
    };
  } catch (error) {
    if (error instanceof BucketIntegrationError) throw error;

    throw new BucketIntegrationError(
      "External Bucket latest-hash request failed.",
      getAxiosErrorDetails(error)
    );
  }
}

async function getArtifact(artifactId) {
  if (!artifactId) {
    throw new Error("artifact_id is required for Bucket verification.");
  }

  try {
    const response = await axios.get(
      ENDPOINTS.getArtifact(artifactId),
      {
        timeout: TIMEOUT,
        headers: { Accept: "application/json" }
      }
    );

    const data = response.data || {};
    const storedArtifact = data.artifact || data;

    if (
      data.success === false ||
      !storedArtifact ||
      storedArtifact.artifact_id !== artifactId
    ) {
      throw new BucketIntegrationError(
        "External Bucket verification did not return the requested artifact.",
        {
          method: "GET",
          url: ENDPOINTS.getArtifact(artifactId),
          status: response.status,
          responseData: data
        }
      );
    }

    // Preserve verification metadata returned beside the artifact envelope.
    // The external GET response wraps the artifact and may omit its own hash.
    storedArtifact._bucket_chain_verified = data.chain_verified === true;
    storedArtifact._bucket_storage_type = data.storage_type || null;
    return storedArtifact;
  } catch (error) {
    if (error instanceof BucketIntegrationError) throw error;

    throw new BucketIntegrationError(
      "External Bucket artifact verification request failed.",
      getAxiosErrorDetails(error)
    );
  }
}

async function appendArtifact(artifact) {
  for (let attempt = 1; attempt <= MAX_APPEND_ATTEMPTS; attempt++) {
    // Never use the local UCCIS chain hash here.
    const latest = await getLatestBucketHash();

    const artifactToSubmit = { ...artifact };

    if (latest.artifactCount === 0) {
      delete artifactToSubmit.parent_hash;
    } else {
      artifactToSubmit.parent_hash = latest.lastHash;
    }

    let response;
    try {
      response = await axios.post(
        ENDPOINTS.appendArtifact,
        artifactToSubmit,
        {
          timeout: TIMEOUT,
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          }
        }
      );
    } catch (error) {
      const details = getAxiosErrorDetails(error);
      // Preserve the exact external parent hash used for this failed attempt.
      details.parent_hash = artifactToSubmit.parent_hash || null;
      details.attempt = attempt;

      // The external Bucket currently reports stale-parent conflicts as HTTP 400
      // with a validation message (rather than HTTP 409). Retry ONLY that
      // specific validation failure, fetching a fresh external latest hash
      // at the top of the next attempt. Do not retry other HTTP 400 errors.
      const responseText = JSON.stringify(details.responseData || {}).toLowerCase();
      const isParentHashConflict =
        details.status === 409 ||
        (details.status === 400 &&
          (responseText.includes("invalid parent_hash") ||
           responseText.includes("parent_hash mismatch") ||
           responseText.includes("parent hash mismatch")));

      if (isParentHashConflict && attempt < MAX_APPEND_ATTEMPTS) {
        console.warn(
          `External Bucket parent-hash conflict on attempt ${attempt}/${MAX_APPEND_ATTEMPTS}; fetching a fresh latest hash and retrying.`
        );
        continue;
      }

      throw new BucketIntegrationError(
        `External Bucket append failed${details.status ? ` (HTTP ${details.status})` : ""}.`,
        { ...details, attempt, maxAttempts: MAX_APPEND_ATTEMPTS }
      );
    }

    const result = response.data || {};
    if (
      result.success === false ||
      !result.artifact_id ||
      !result.hash ||
      result.artifact_id !== artifactToSubmit.artifact_id
    ) {
      throw new BucketIntegrationError(
        "External Bucket returned an incomplete or mismatched append confirmation.",
        {
          method: "POST",
          url: ENDPOINTS.appendArtifact,
          status: response.status,
          responseData: result,
          submittedArtifactId: artifactToSubmit.artifact_id
        }
      );
    }

    // Independently read the artifact back from the external service.
    const storedArtifact = await getArtifact(artifactToSubmit.artifact_id);

    const payloadMatches =
      stableStringify(storedArtifact.payload) ===
      stableStringify(artifactToSubmit.payload);
    const returnedHashAvailable =
      typeof storedArtifact.hash === "string" && storedArtifact.hash.length > 0;
    const returnedHashMatches =
      returnedHashAvailable ? storedArtifact.hash === result.hash : null;
    const externalChainVerified =
      storedArtifact._bucket_chain_verified === true;

    // Some Bucket GET responses return { artifact, chain_verified, storage_type }
    // and intentionally omit artifact.hash. In that response shape, verify the
    // artifact ID + exact payload and require the server's chain_verified flag.
    // If GET does include a hash, it must match the POST confirmation.
    if (
      !payloadMatches ||
      (returnedHashAvailable && !returnedHashMatches) ||
      (!returnedHashAvailable && !externalChainVerified)
    ) {
      throw new BucketIntegrationError(
        "External Bucket accepted the POST but GET verification did not match the submitted artifact.",
        {
          method: "GET",
          url: ENDPOINTS.getArtifact(artifactToSubmit.artifact_id),
          status: 200,
          expectedArtifactId: artifactToSubmit.artifact_id,
          returnedArtifactId: storedArtifact.artifact_id,
          expectedHash: result.hash,
          returnedHash: storedArtifact.hash || null,
          hashCompared: returnedHashAvailable,
          returnedChainVerified: externalChainVerified,
          storageType: storedArtifact._bucket_storage_type,
          expectedPayload: artifactToSubmit.payload,
          returnedPayload: storedArtifact.payload
        }
      );
    }

    return {
      artifact_id: result.artifact_id,
      hash: result.hash,
      sequence:
        Number.isInteger(Number(result.sequence))
          ? Number(result.sequence)
          : null,
      parent_hash: artifactToSubmit.parent_hash || null,
      verified: true,
      payload_verified: payloadMatches,
      hash_verified: returnedHashMatches,
      chain_verified: externalChainVerified
    };
  }

  throw new BucketIntegrationError(
    "External Bucket append failed after maximum attempts.",
    { url: ENDPOINTS.appendArtifact }
  );
}

async function createComplaintArtifact(complaint) {
  if (!complaint || !complaint._id) {
    throw new Error("Valid complaint ID is required.");
  }

  if (!complaint.complaintNumber) {
    throw new Error("Complaint number is required.");
  }

  const signal = await signalService.createSignal({
    source: "nagarpranali",
    severity: mapSignalSeverity(complaint.priority),
    payload: {
      complaintNumber: complaint.complaintNumber,
      complaintId: String(complaint._id),
      category: complaint.category,
      description: complaint.description,
      location: complaint.location,
      ward: complaint.ward
    }
  });

  const traceId = signal?.traceId;
  const signalId = signal?.signalId;

  if (!traceId || !signalId) {
    throw new Error(
      "Signal service did not return traceId and signalId."
    );
  }

  const artifact = {
    artifact_id: crypto.randomUUID(),
    trace_id: traceId,
    timestamp_utc: new Date().toISOString(),
    schema_version: "1.0.0",
    source_module_id: SOURCE_MODULE_ID,
    artifact_type: ARTIFACT_TYPE,
    payload: {
      complaint_number: complaint.complaintNumber,
      complaint_id: String(complaint._id),
      category: complaint.category,
      description: complaint.description,
      location: complaint.location,
      ward: complaint.ward,
      status: complaint.status,
      priority: complaint.priority,
      signal_id: signalId
    }
  };

  // STEP 1: Persist the complete artifact locally BEFORE contacting the
  // external server. This preserves the artifact_id even if the POST fails.
  const localRecord = await NagarpranaliArtifact.create({
    artifact_id: artifact.artifact_id,
    complaint_id: complaint._id,
    complaint_number: complaint.complaintNumber,
    trace_id: traceId,
    signal_id: signalId,
    schema_version: artifact.schema_version,
    source_module_id: artifact.source_module_id,
    artifact_type: artifact.artifact_type,
    timestamp_utc: artifact.timestamp_utc,
    payload: artifact.payload,
    envelope: artifact,
    local_status: "Saved",
    external_status: "Pending",
    verified: false,
    attempts: 0
  });

  try {
    // STEP 2: Append the exact same artifact to the external Bucket.
    const bucketResult = await appendArtifact(artifact);

    // STEP 3: Persist external confirmation and verification locally.
    localRecord.parent_hash = bucketResult.parent_hash;
    localRecord.external_hash = bucketResult.hash;
    localRecord.sequence = bucketResult.sequence;
    localRecord.external_status = "Verified";
    localRecord.verified = bucketResult.verified === true;
    localRecord.external_response = {
      artifact_id: bucketResult.artifact_id,
      hash: bucketResult.hash,
      sequence: bucketResult.sequence,
      parent_hash: bucketResult.parent_hash
    };
    localRecord.last_error = "";
    localRecord.verified_at = new Date();
    localRecord.attempts += 1;
    await localRecord.save();

    return {
      trace_id: traceId,
      signal_id: signalId,
      bucket_artifact_id: bucketResult.artifact_id,
      bucket_hash: bucketResult.hash,
      bucket_sequence: bucketResult.sequence,
      bucket_parent_hash: bucketResult.parent_hash,
      bucket_verified: bucketResult.verified,
      local_artifact_saved: true,
      local_artifact_record_id: String(localRecord._id),
      external_status: "Verified"
    };
  } catch (error) {
    // Keep the locally saved artifact and its ID for diagnosis/reconciliation.
    localRecord.external_status =
      error.bucketDetails?.method === "GET" ? "VerificationFailed" : "Failed";
    localRecord.parent_hash = error.bucketDetails?.parent_hash || localRecord.parent_hash;
    localRecord.external_hash = error.bucketDetails?.expectedHash || localRecord.external_hash;
    localRecord.attempts = Math.max(
      localRecord.attempts + 1,
      Number(error.bucketDetails?.attempt || 1)
    );
    localRecord.last_error = JSON.stringify({
      message: error.message,
      details: error.bucketDetails || null
    }).slice(0, 5000);
    localRecord.external_response = error.bucketDetails || null;
    await localRecord.save();

    // Pass local identifiers back to the controller so the complaint record
    // also retains the artifact ID even when external append/verification fails.
    error.localArtifact = {
      artifact_id: artifact.artifact_id,
      trace_id: traceId,
      signal_id: signalId,
      local_record_id: String(localRecord._id),
      payload: artifact.payload
    };
    throw error;
  }
}

module.exports = {
  createComplaintArtifact,
  mapSignalSeverity,
  getLatestBucketHash,
  getArtifact,
  appendArtifact
};
