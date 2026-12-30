
const mongoose = require("mongoose");

// =====================================================
// COMPLAINT TIMELINE EVENT SCHEMA
// =====================================================

const complaintEventSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      trim: true
    },

    note: {
      type: String,
      default: "",
      trim: true
    },

    actor: {
      type: String,
      default: "System",
      trim: true
    },

    at: {
      type: Date,
      default: Date.now
    }
  },
  {
    _id: false
  }
);

// =====================================================
// CIVIC COMPLAINT SCHEMA
// =====================================================

const civicComplaintSchema = new mongoose.Schema(
  {
    complaintNumber: {
      type: String,
      unique: true,
      index: true
    },

    category: {
      type: String,
      enum: [
        "Garbage collection",
        "Road damage / pothole",
        "Water complaint",
        "Urban water complaint",
        "Sewerage complaint",
        "Sanitation complaint",
        "Flooding complaint",
        "Beautification complaint"
      ],
      default: "Garbage collection",
      index: true
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },

    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300
    },

    ward: {
      type: String,
      default: "",
      trim: true,
      maxlength: 100
    },

    citizenName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },

    citizenEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 180
    },

    citizenPhone: {
      type: String,
      default: "",
      trim: true,
      maxlength: 20
    },

    status: {
      type: String,
      enum: [
        "Submitted",
        "Assigned",
        "In Progress",
        "Resolved",
        "Rejected"
      ],
      default: "Submitted",
      index: true
    },

    priority: {
      type: String,
      enum: [
        "Normal",
        "High",
        "Urgent"
      ],
      default: "Normal"
    },

    assignedDepartment: {
      type: String,
      default: "Sanitation Department",
      trim: true
    },

    assignedTo: {
      type: String,
      default: "",
      trim: true
    },

    resolutionNote: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000
    },

    source: {
      type: String,
      default: "Citizen web form"
    },

    // UCCIS SIGNAL AND TRACE INTEGRATION

    trace_id: {
      type: String,
      default: null,
      index: true
    },

    signal_id: {
      type: String,
      default: null,
      index: true
    },

    // BUCKET EVIDENCE INTEGRATION

    bucket_artifact_id: {
      type: String,
      default: null,
      index: true
    },

    bucket_hash: {
      type: String,
      default: null,
      index: true
    },

    bucket_sequence: {
      type: Number,
      default: null
    },

    bucket_parent_hash: {
      type: String,
      default: null
    },

    evidence_status: {
      type: String,
      enum: [
        "Pending",
        "Completed",
        "Failed"
      ],
      default: "Pending",
      index: true
    },

    evidence_error: {
      type: String,
      default: "",
      maxlength: 1000
    },

    evidence_created_at: {
      type: Date,
      default: null
    },

    // COMPLAINT TIMELINE

    timeline: {
      type: [complaintEventSchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

// =====================================================
// GENERATE CATEGORY-SPECIFIC COMPLAINT REFERENCES
// =====================================================

civicComplaintSchema.pre("validate", function () {
  if (!this.complaintNumber) {
    const stamp = Date.now().toString().slice(-8);

    const prefix = {
      "Garbage collection": "NPR-GC",
      "Road damage / pothole": "NPR-RD",
      "Water complaint": "NPR-WT",
      "Urban water complaint": "NPR-UW",
      "Sewerage complaint": "NPR-SW",
      "Sanitation complaint": "NPR-SN",
      "Flooding complaint": "NPR-FL",
      "Beautification complaint": "NPR-BT"
    }[this.category] || "NPR-GC";

    this.complaintNumber = `${prefix}-${stamp}`;
  }

  // Department assignment

  const departmentMap = {
    "Road damage / pothole":
      "Roads & Infrastructure Department",

    "Garbage collection":
      "Sanitation Department",

    "Water complaint":
      "Water Supply and Drainage Department",

    "Urban water complaint":
      "Urban Water Supply Department",

    "Sewerage complaint":
      "Sewerage and Drainage Department",

    "Sanitation complaint":
      "Sanitation Department",

    "Flooding complaint":
      "Flood Control and Drainage Department",

    "Beautification complaint":
      "Urban Beautification and Public Spaces Department"
  };

  if (departmentMap[this.category]) {
    this.assignedDepartment = departmentMap[this.category];
  }
});

// =====================================================
// EXPORT MODEL
// =====================================================

module.exports =
  mongoose.models.CivicComplaint ||
  mongoose.model(
    "CivicComplaint",
    civicComplaintSchema
  );
