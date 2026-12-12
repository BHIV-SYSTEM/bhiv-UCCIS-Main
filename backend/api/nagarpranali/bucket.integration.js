
const axios = require("axios");
const crypto = require("crypto");
const signalService = require("../../modules/signals/signal.service");

const BUCKET_URL = (
  process.env.BUCKET_BASE_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const SOURCE_MODULE_ID =
  process.env.BUCKET_SOURCE_MODULE_ID ||
  "uccis.nagarpranali";

const ARTIFACT_TYPE =
  process.env.BUCKET_ARTIFACT_TYPE ||
  "nagarpranali_enrichment";

const TIMEOUT = Number(
  process.env.BUCKET_TIMEOUT_MS || 15000
);

const MAX_APPEND_ATTEMPTS = 3;

// =====================================================
// SEVERITY MAPPING
// =====================================================

function mapSignalSeverity(priority) {
  const value = String(priority || "Medium").toLowerCase();

  if (value === "normal" || value === "low") return "Low";
  if (value === "high") return "High";
  if (value === "urgent" || value === "critical") return "Critical";

  return "Medium";
}

// =====================================================
// STEP 1: GET LATEST BUCKET HASH
// =====================================================

async function getLatestBucketHash() {
  const response = await axios.get(
    `${BUCKET_URL}/api/bucket/latest-hash`,
    { timeout: TIMEOUT }
  );

  const data = response.data || {};

  if (data.success !== true) {
    throw new Error(
      "Bucket latest-hash request was unsuccessful."
    );
  }

  const artifactCount = Number(data.artifact_count);

  if (
    !Number.isInteger(artifactCount) ||
    artifactCount < 0
  ) {
    throw new Error("Invalid Bucket artifact count.");
  }

  if (artifactCount > 0 && !data.last_hash) {
    throw new Error(
      "Bucket contains artifacts but latest hash is missing."
    );
  }

  return {
    artifactCount,
    lastHash: data.last_hash || null
  };
}

// =====================================================
// STEP 2: APPEND ARTIFACT TO BUCKET
// =====================================================

async function appendArtifact(artifact) {
  for (
    let attempt = 1;
    attempt <= MAX_APPEND_ATTEMPTS;
    attempt++
  ) {
    const latest = await getLatestBucketHash();

    const artifactToSubmit = {
      ...artifact
    };

    // First artifact has no parent_hash.
    if (latest.artifactCount === 0) {
      delete artifactToSubmit.parent_hash;
    } else {
      artifactToSubmit.parent_hash = latest.lastHash;
    }

    try {
      const response = await axios.post(
        `${BUCKET_URL}/api/bucket/artifact`,
        artifactToSubmit,
        {
          timeout: TIMEOUT,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );

      const result = response.data || {};

      // Validate the actual Bucket confirmation.
      if (
        result.success !== true ||
        !result.artifact_id ||
        !result.hash ||
        !Number.isInteger(Number(result.sequence))
      ) {
        throw new Error(
          "Bucket returned incomplete artifact confirmation: " +
          JSON.stringify(result)
        );
      }

      return {
        artifact_id: result.artifact_id,
        hash: result.hash,
        sequence: Number(result.sequence),
        parent_hash: result.parent_hash || null
      };

    } catch (error) {
      const status = error.response?.status;

      // Retry stale parent hash conflicts.
      if (
        status === 409 &&
        attempt < MAX_APPEND_ATTEMPTS
      ) {
        continue;
      }

      throw new Error(
        `Bucket append failed: ${
          error.response?.data?.message ||
          error.message
        }`
      );
    }
  }

  throw new Error(
    "Bucket append failed after maximum attempts."
  );
}

// =====================================================
// STEP 3: CREATE NAGARPRANALI ARTIFACT
// =====================================================

async function createComplaintArtifact(complaint) {
  if (!complaint || !complaint._id) {
    throw new Error("Valid complaint ID is required.");
  }

  if (!complaint.complaintNumber) {
    throw new Error("Complaint number is required.");
  }

  // Generate signal using existing Task 36 service.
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

  // Generate artifact ID before sending to Bucket.
  const artifactId = crypto.randomUUID();

  // Preserve the required artifact envelope.
  const artifact = {
    artifact_id: artifactId,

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

  // Send artifact and receive Bucket confirmation.
  const bucketResult = await appendArtifact(artifact);

  return {
    trace_id: traceId,
    signal_id: signalId,

    bucket_artifact_id: bucketResult.artifact_id,

    bucket_hash: bucketResult.hash,

    bucket_sequence: bucketResult.sequence,

    bucket_parent_hash: bucketResult.parent_hash
  };
}

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
  createComplaintArtifact,
  mapSignalSeverity,
  getLatestBucketHash,
  appendArtifact
};
