
const CivicComplaint = require("../../models/CivicComplaint");
const mongoose = require("mongoose");
const crypto = require("crypto");
const localDb = require("../../config/sqlite");

localDb.run(`
  CREATE TABLE IF NOT EXISTS local_road_complaints (
    complaint_number TEXT PRIMARY KEY,
    citizen_email TEXT NOT NULL,
    complaint_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  )
`);

const saveLocalRoadComplaint = (complaint) => new Promise((resolve, reject) => {
  localDb.run(
    `INSERT INTO local_road_complaints
      (complaint_number, citizen_email, complaint_json, created_at)
     VALUES (?, ?, ?, ?)`,
    [
      complaint.complaintNumber,
      complaint.citizenEmail,
      JSON.stringify(complaint),
      complaint.createdAt
    ],
    (error) => error ? reject(error) : resolve(complaint)
  );
});

const findLocalRoadComplaint = (complaintNumber, email) => new Promise((resolve, reject) => {
  localDb.get(
    `SELECT complaint_json FROM local_road_complaints
     WHERE complaint_number = ? AND citizen_email = ?`,
    [complaintNumber, email],
    (error, row) => {
      if (error) return reject(error);
      if (!row) return resolve(null);
      try {
        return resolve(JSON.parse(row.complaint_json));
      } catch (parseError) {
        return reject(parseError);
      }
    }
  );
});

const {
  createComplaintArtifact
} = require("./bucket.integration");

// =====================================================
// STAFF CONFIGURATION
// =====================================================

const STAFF_ROLES = [
  "admin",
  "super_admin",
  "manager",
  "director",
  "officer",
  "eo",
  "operator",
  "field_agent",
  "cleaning_crew"
];

const ALLOWED_STATUSES = [
  "Submitted",
  "Assigned",
  "In Progress",
  "Resolved",
  "Rejected"
];

const ALLOWED_PRIORITIES = [
  "Normal",
  "High",
  "Urgent"
];

const ALLOWED_CATEGORIES = [
  "Garbage collection",
  "Road damage / pothole",
  "Water complaint",
  "Urban water complaint",
  "Sewerage complaint",
  "Sanitation complaint",
  "Flooding complaint",
  "Beautification complaint"
];

// =====================================================
// COMMON HELPERS
// =====================================================

const isStaff = (req) =>
  STAFF_ROLES.includes(
    String(req.user?.role || "").toLowerCase()
  );

const validateCitizenDetails = (data) => {
  const {
    citizenName,
    citizenEmail,
    location,
    description
  } = data;

  if (
    ![
      citizenName,
      citizenEmail,
      location,
      description
    ].every(
      (value) =>
        typeof value === "string" &&
        value.trim()
    )
  ) {
    return "Name, email, location and complaint description are required.";
  }

  if (!/^\S+@\S+\.\S+$/.test(citizenEmail.trim())) {
    return "Enter a valid email address.";
  }

  if (citizenName.trim().length > 120) {
    return "Citizen name must not exceed 120 characters.";
  }

  if (citizenEmail.trim().length > 180) {
    return "Email must not exceed 180 characters.";
  }

  if (location.trim().length > 300) {
    return "Location must not exceed 300 characters.";
  }

  if (description.trim().length > 2000) {
    return "Complaint description must not exceed 2000 characters.";
  }

  return null;
};

const addTimelineEvent = (
  complaint,
  action,
  note,
  actor = "UCCIS System"
) => {
  if (!Array.isArray(complaint.timeline)) {
    complaint.timeline = [];
  }

  complaint.timeline.push({
    action,
    note,
    actor
  });
};

// =====================================================
// UCCIS SIGNAL + BUCKET INTEGRATION
// =====================================================

const integrateComplaint = async (complaint) => {
  try {
    complaint.evidence_status = "Pending";
    complaint.evidence_error = "";

    await complaint.save();

    // Step 1: Generate Signal and Bucket artifact.
    const integration =
      await createComplaintArtifact(complaint);

    // Step 2: Validate integration response.
    if (
      !integration ||
      !integration.trace_id ||
      !integration.signal_id ||
      !integration.bucket_artifact_id ||
      !integration.bucket_hash ||
      integration.bucket_verified !== true
    ) {
      throw new Error(
        "Signal or Bucket response is missing required identifiers or metadata."
      );
    }

    // Step 3: Save actual Signal identifiers.
    complaint.trace_id = integration.trace_id;
    complaint.signal_id = integration.signal_id;

    // Step 4: Save Bucket artifact information.
    complaint.bucket_artifact_id =
      integration.bucket_artifact_id;

    complaint.bucket_hash =
      integration.bucket_hash;

    complaint.bucket_sequence =
      integration.bucket_sequence;

    complaint.bucket_parent_hash =
      integration.bucket_parent_hash || null;

    // Step 5: Update evidence status.
    complaint.evidence_status = "Completed";
    complaint.evidence_error = "";
    complaint.evidence_created_at = new Date();

    // Step 6: Record integration in complaint timeline.
    addTimelineEvent(
      complaint,
      "UCCIS evidence artifact created",
      `Signal ID: ${integration.signal_id}; ` +
      `Trace ID: ${integration.trace_id}; ` +
      `Bucket Artifact ID: ${integration.bucket_artifact_id}; ` +
      `Sequence: ${integration.bucket_sequence}; ` +
      `Hash: ${integration.bucket_hash}`
    );

    // Step 7: Persist all integration metadata.
    await complaint.save();

    return {
      success: true,
      status: "Completed",

      trace_id: integration.trace_id,
      signal_id: integration.signal_id,

      bucket_artifact_id:
        integration.bucket_artifact_id,

      bucket_hash:
        integration.bucket_hash,

      bucket_sequence:
        integration.bucket_sequence,

      bucket_verified:
        integration.bucket_verified,

      bucket_parent_hash:
        integration.bucket_parent_hash || null
    };

  } catch (error) {
    const diagnostic = {
      message: error.message,
      bucket: error.bucketDetails || null
    };

    console.error(
      "Nagarpranali UCCIS/Bucket integration error:",
      JSON.stringify(diagnostic, null, 2)
    );

    // Keep locally generated artifact identifiers on the complaint even when
    // the external append or read-back verification fails.
    try {
      if (error.localArtifact) {
        complaint.trace_id = error.localArtifact.trace_id || complaint.trace_id;
        complaint.signal_id = error.localArtifact.signal_id || complaint.signal_id;
        complaint.bucket_artifact_id = error.localArtifact.artifact_id || complaint.bucket_artifact_id;
        complaint.bucket_hash = error.bucketDetails?.expectedHash || complaint.bucket_hash;
        complaint.bucket_parent_hash = error.bucketDetails?.parent_hash || complaint.bucket_parent_hash;
      }

      complaint.evidence_status = "Failed";

      complaint.evidence_error =
        JSON.stringify(diagnostic).slice(0, 1000);

      addTimelineEvent(
        complaint,
        "UCCIS evidence integration pending",
        "Complaint was saved, but Signal/Bucket integration failed. Reconciliation or retry is required."
      );

      await complaint.save();

    } catch (saveError) {
      console.error(
        "Unable to save integration status:",
        saveError.message
      );
    }

    return {
      success: false,
      status: "Failed",
      message:
        "Complaint saved; local artifact record retained; external Bucket integration requires reconciliation.",
      bucket_artifact_id: error.localArtifact?.artifact_id || complaint.bucket_artifact_id || null,
      trace_id: error.localArtifact?.trace_id || complaint.trace_id || null,
      signal_id: error.localArtifact?.signal_id || complaint.signal_id || null,
      local_artifact_saved: Boolean(error.localArtifact),
      diagnostic
    };
  }
};

// =====================================================
// COMMON COMPLAINT CREATION
// =====================================================

const createComplaint = async ({
  req,
  res,
  category,
  department,
  priority,
  source,
  successMessage,
  timelineAction,
  timelineNote
}) => {
  try {
    const data = req.body || {};

    // Validate citizen details.
    const validationError =
      validateCitizenDetails(data);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    // Keep citizen road reporting available during local Atlas outages.
    // Other complaint types continue to use MongoDB.
    if (
      category === "Road damage / pothole" &&
      mongoose.connection.readyState !== 1
    ) {
      const createdAt = new Date().toISOString();
      const complaintNumber = `NPR-RD-${Date.now().toString().slice(-8)}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
      const complaint = {
        complaintNumber,
        citizenName: data.citizenName.trim(),
        citizenEmail: data.citizenEmail.trim().toLowerCase(),
        citizenPhone: typeof data.citizenPhone === "string" ? data.citizenPhone.trim() : "",
        location: data.location.trim(),
        ward: typeof data.ward === "string" ? data.ward.trim() : "",
        description: data.description.trim(),
        category,
        assignedDepartment: department,
        status: "Submitted",
        priority,
        source,
        evidence_status: "Pending",
        evidence_error: "Stored locally; MongoDB evidence integration is unavailable.",
        timeline: [{ action: timelineAction, note: timelineNote, actor: "Citizen", at: createdAt }],
        createdAt,
        updatedAt: createdAt,
        local_only: true
      };

      await saveLocalRoadComplaint(complaint);

      return res.status(201).json({
        success: true,
        message: successMessage,
        complaint,
        local_only: true
      });
    }

    // Step 1: Save original complaint.
    const complaint = await CivicComplaint.create({
      citizenName: data.citizenName.trim(),

      citizenEmail:
        data.citizenEmail.trim().toLowerCase(),

      citizenPhone:
        typeof data.citizenPhone === "string"
          ? data.citizenPhone.trim()
          : "",

      location: data.location.trim(),

      ward:
        typeof data.ward === "string"
          ? data.ward.trim()
          : "",

      description: data.description.trim(),

      category,

      assignedDepartment: department,

      status: "Submitted",

      priority,

      source,

      evidence_status: "Pending",

      timeline: [
        {
          action: timelineAction,
          note: timelineNote,
          actor: "Citizen"
        }
      ]
    });

    // Step 2: Generate Signal and Bucket evidence.
    const integration =
      await integrateComplaint(complaint);

    // Step 3: Return complaint and integration details.
    return res.status(201).json({
      success: true,
      message: successMessage,

      complaint: {
        complaintNumber: complaint.complaintNumber,

        category: complaint.category,

        status: complaint.status,

        priority: complaint.priority,

        assignedDepartment:
          complaint.assignedDepartment,

        createdAt: complaint.createdAt,

        trace_id: complaint.trace_id,

        signal_id: complaint.signal_id,

        bucket_artifact_id:
          complaint.bucket_artifact_id,

        local_artifact_saved: Boolean(complaint.bucket_artifact_id),

        bucket_hash:
          complaint.bucket_hash,

        bucket_sequence:
          complaint.bucket_sequence,

        bucket_verified:
          complaint.bucket_verified,

        bucket_parent_hash:
          complaint.bucket_parent_hash,

        evidence_status:
          complaint.evidence_status,

        evidence_error:
          complaint.evidence_error
      },

      integration
    });

  } catch (error) {
    console.error(
      "Nagarpranali complaint creation error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to submit complaint. Please try again."
    });
  }
};

// =====================================================
// CREATE GARBAGE COMPLAINT
// =====================================================

exports.createGarbageComplaint = async (req, res) => {
  return createComplaint({
    req,
    res,

    category: "Garbage collection",

    department: "Sanitation Department",

    priority: "Normal",

    source: "Nagarpranali+ Citizen Form",

    successMessage:
      "Your garbage complaint has been submitted.",

    timelineAction: "Complaint submitted",

    timelineNote:
      "Complaint received through Nagarpranali+ citizen form."
  });
};

// =====================================================
// CREATE ROAD DAMAGE / POTHOLE COMPLAINT
// =====================================================

exports.createRoadComplaint = async (req, res) => {
  return createComplaint({
    req,
    res,

    category: "Road damage / pothole",

    department: "Roads & Infrastructure Department",

    priority: "High",

    source: "Nagarpranali+ Road Complaint Form",

    successMessage:
      "Your road complaint has been submitted successfully.",

    timelineAction: "Road complaint submitted",

    timelineNote:
      "Road damage / pothole complaint received through Nagarpranali+."
  });
};

// =====================================================
// CREATE WATER COMPLAINT
// =====================================================
exports.createWaterComplaint = async (req, res) => {
  req.body = {
    ...(req.body || {}),
    citizenEmail: String(req.body?.citizenEmail || "").trim(),
    citizenPhone: String(req.body?.citizenPhone || req.body?.phone || "").trim()
  };
  return createComplaint({
    req, res,
    category: "Water complaint",
    department: "Water Supply and Drainage Department",
    priority: ["Normal", "High", "Urgent"].includes(req.body.priority) ? req.body.priority : "Normal",
    source: "Nagarpranali+ Water Complaint Portal",
    successMessage: "Your water complaint was submitted successfully.",
    timelineAction: "Water complaint submitted",
    timelineNote: "Water complaint received through Nagarpranali+."
  });
};

// =====================================================
// CREATE FLOODING COMPLAINT
// =====================================================
exports.createFloodingComplaint = async (req, res) => {
  req.body = {
    ...(req.body || {}),
    citizenEmail: String(req.body?.citizenEmail || "").trim(),
    citizenPhone: String(req.body?.citizenPhone || req.body?.phone || "").trim()
  };
  const severity = String(req.body.severity || "Moderate");
  const priority = severity === "Critical" ? "Urgent" : severity === "High" ? "High" : "Normal";
  return createComplaint({
    req, res,
    category: "Flooding complaint",
    department: "Flood Control and Drainage Department",
    priority,
    source: "Nagarpranali+ Flooding Complaint Portal",
    successMessage: "Your flooding complaint was submitted successfully.",
    timelineAction: "Flooding complaint submitted",
    timelineNote: `Flooding complaint received through Nagarpranali+. Severity: ${severity}.`
  });
};

// =====================================================
// CREATE URBAN WATER COMPLAINT
// =====================================================

exports.createUrbanWaterComplaint = async (req, res) => {
  req.body = {
    ...(req.body || {}),
    citizenEmail: String(req.body?.citizenEmail || "").trim(),
    citizenPhone: String(
      req.body?.citizenPhone || req.body?.phone || ""
    ).trim()
  };

  return createComplaint({
    req,
    res,
    category: "Urban water complaint",
    department: "Urban Water Supply Department",
    priority: ALLOWED_PRIORITIES.includes(req.body.priority)
      ? req.body.priority
      : "Normal",
    source: "Nagarpranali+ Urban Water Complaint Portal",
    successMessage: "Your urban water complaint was submitted successfully.",
    timelineAction: "Urban water complaint submitted",
    timelineNote: "Urban water complaint received through Nagarpranali+."
  });
};

// =====================================================
// CREATE SEWERAGE / SANITATION COMPLAINT
// =====================================================

exports.createSewerageComplaint = async (req, res) => {
  req.body = {
    ...(req.body || {}),
    citizenEmail: String(req.body?.citizenEmail || "").trim(),
    citizenPhone: String(
      req.body?.citizenPhone || req.body?.phone || ""
    ).trim()
  };

  const complaintType = String(
    req.body.complaintType || "sewerage"
  ).trim().toLowerCase();

  if (!["sewerage", "sanitation"].includes(complaintType)) {
    return res.status(400).json({
      success: false,
      message: 'complaintType must be either "sewerage" or "sanitation".'
    });
  }

  const isSanitation = complaintType === "sanitation";

  return createComplaint({
    req,
    res,
    category: isSanitation
      ? "Sanitation complaint"
      : "Sewerage complaint",
    department: isSanitation
      ? "Sanitation Department"
      : "Sewerage and Drainage Department",
    priority: ALLOWED_PRIORITIES.includes(req.body.priority)
      ? req.body.priority
      : "Normal",
    source: "Nagarpranali+ Sewerage and Sanitation Portal",
    successMessage: isSanitation
      ? "Your sanitation complaint was submitted successfully."
      : "Your sewerage complaint was submitted successfully.",
    timelineAction: isSanitation
      ? "Sanitation complaint submitted"
      : "Sewerage complaint submitted",
    timelineNote: isSanitation
      ? "Sanitation complaint received through Nagarpranali+."
      : "Sewerage complaint received through Nagarpranali+."
  });
};

// =====================================================
// CREATE BEAUTIFICATION COMPLAINT
// =====================================================

exports.createBeautificationComplaint = async (req, res) => {
  req.body = {
    ...(req.body || {}),
    citizenEmail: String(req.body?.citizenEmail || "").trim(),
    citizenPhone: String(
      req.body?.citizenPhone || req.body?.phone || ""
    ).trim()
  };

  return createComplaint({
    req,
    res,
    category: "Beautification complaint",
    department: "Urban Beautification and Public Spaces Department",
    priority: ALLOWED_PRIORITIES.includes(req.body.priority)
      ? req.body.priority
      : "Normal",
    source: "Nagarpranali+ Beautification Complaint Portal",
    successMessage: "Your beautification complaint was submitted successfully.",
    timelineAction: "Beautification complaint submitted",
    timelineNote: "Beautification complaint received through Nagarpranali+."
  });
};

// =====================================================
// LIST COMPLAINTS - STAFF OPERATIONS REGISTER
// =====================================================

exports.listComplaints = async (req, res) => {
  try {
    if (!isStaff(req)) {
      return res.status(403).json({
        success: false,
        message:
          "Staff access is required to view the operations register."
      });
    }

    const {
      status,
      search,
      category,
      evidence_status
    } = req.query;

    const filter = {};

    if (
      status &&
      ALLOWED_STATUSES.includes(status)
    ) {
      filter.status = status;
    }

    if (
      category &&
      ALLOWED_CATEGORIES.includes(category)
    ) {
      filter.category = category;
    }

    if (
      evidence_status &&
      ["Pending", "Completed", "Failed"].includes(
        evidence_status
      )
    ) {
      filter.evidence_status = evidence_status;
    }

    if (search && String(search).trim()) {
      const term = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        "complaintNumber",
        "citizenName",
        "citizenEmail",
        "location",
        "ward"
      ].map((field) => ({
        [field]: {
          $regex: term,
          $options: "i"
        }
      }));
    }

    const complaints =
      await CivicComplaint.find(filter)
        .sort({ createdAt: -1 })
        .limit(300)
        .lean();

    return res.json({
      success: true,
      count: complaints.length,
      complaints
    });

  } catch (error) {
    console.error(
      "Nagarpranali complaint list error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Unable to load complaints."
    });
  }
};

// =====================================================
// TRACK COMPLAINT - CITIZEN
// =====================================================

exports.trackComplaint = async (req, res) => {
  try {
    const complaintNumber = String(
      req.params.complaintNumber || ""
    ).trim();

    const email = String(
      req.query.email || ""
    ).trim().toLowerCase();

    if (!complaintNumber || !email) {
      return res.status(400).json({
        success: false,
        message:
          "Complaint reference and registered email are required."
      });
    }

    let complaint = null;

    if (mongoose.connection.readyState === 1) {
      complaint = await CivicComplaint.findOne({
        complaintNumber,
        citizenEmail: email
      })
        .select(
          "complaintNumber category location ward status priority assignedDepartment resolutionNote timeline createdAt updatedAt evidence_status evidence_error trace_id signal_id bucket_artifact_id bucket_hash bucket_sequence bucket_parent_hash"
        )
        .lean();
    }

    if (!complaint) {
      complaint = await findLocalRoadComplaint(complaintNumber, email);
    }

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message:
          "No complaint matched that reference and email."
      });
    }

    return res.json({
      success: true,
      complaint
    });

  } catch (error) {
    console.error(
      "Nagarpranali complaint tracking error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Unable to track complaint."
    });
  }
};

// =====================================================
// UPDATE COMPLAINT - STAFF
// =====================================================

exports.updateComplaint = async (req, res) => {
  try {
    if (!isStaff(req)) {
      return res.status(403).json({
        success: false,
        message: "Staff access required."
      });
    }

    const {
      status,
      assignedTo,
      priority,
      resolutionNote
    } = req.body || {};

    const updates = {};

    if (status !== undefined) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid complaint status."
        });
      }

      updates.status = status;
    }

    if (assignedTo !== undefined) {
      if (typeof assignedTo !== "string") {
        return res.status(400).json({
          success: false,
          message: "Assigned staff must be text."
        });
      }

      updates.assignedTo =
        assignedTo.trim().slice(0, 120);
    }

    if (priority !== undefined) {
      if (!ALLOWED_PRIORITIES.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid complaint priority."
        });
      }

      updates.priority = priority;
    }

    if (resolutionNote !== undefined) {
      if (typeof resolutionNote !== "string") {
        return res.status(400).json({
          success: false,
          message: "Resolution note must be text."
        });
      }

      updates.resolutionNote =
        resolutionNote.trim().slice(0, 1000);
    }

    if (!Object.keys(updates).length) {
      return res.status(400).json({
        success: false,
        message: "No valid updates supplied."
      });
    }

    const complaint =
      await CivicComplaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found."
      });
    }

    Object.assign(complaint, updates);

    const actor =
      req.user?.email ||
      req.user?.id ||
      req.user?.role ||
      "Staff";

    addTimelineEvent(
      complaint,

      updates.status
        ? `Status changed to ${updates.status}`
        : "Complaint updated",

      updates.resolutionNote ||
        updates.assignedTo ||
        "Operations register updated.",

      String(actor)
    );

    await complaint.save();

    return res.json({
      success: true,
      message: "Complaint updated successfully.",
      complaint
    });

  } catch (error) {
    console.error(
      "Nagarpranali complaint update error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Unable to update complaint."
    });
  }
};


// Retrieve the locally persisted Nagarpranali artifact record by artifact_id.
exports.getLocalArtifact = async (req, res) => {
  try {
    const NagarpranaliArtifact = require("../../models/NagarpranaliArtifact");
    const record = await NagarpranaliArtifact.findOne({
      artifact_id: req.params.artifactId
    }).lean();

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Local artifact record not found."
      });
    }

    return res.json({ success: true, artifact: record });
  } catch (error) {
    console.error("Local artifact lookup failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve local artifact record."
    });
  }
};
