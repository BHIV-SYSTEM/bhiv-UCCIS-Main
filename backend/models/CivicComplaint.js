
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
    // COMPLAINT REFERENCE

    complaintNumber: {
      type: String,
      unique: true,
      index: true
    },

    // COMPLAINT CATEGORY

    category: {
      type: String,
      enum: [
        "Garbage collection",
        "Road damage / pothole",
        "Water complaint",
        "Flooding complaint"
      ],
      default: "Garbage collection",
      index: true
    },

    // COMPLAINT DETAILS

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

    // CITIZEN DETAILS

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

    // COMPLAINT STATUS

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

    // DEPARTMENT ASSIGNMENT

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

    // RESOLUTION DETAILS

    resolutionNote: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000
    },

    // COMPLAINT SOURCE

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

    // EVIDENCE INTEGRATION STATUS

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
      "Road damage / pothole": "NPR-RD",
      "Water complaint": "NPR-WT",
      "Flooding complaint": "NPR-FL"
    }[this.category] || "NPR-GC";

    this.complaintNumber = `${prefix}-${stamp}`;
  }

  if (this.category === "Road damage / pothole") {
    this.assignedDepartment =
      "Roads & Infrastructure Department";
  } else if (this.category === "Garbage collection") {
    this.assignedDepartment = "Sanitation Department";
  } else if (this.category === "Water complaint") {
    this.assignedDepartment = "Water Supply and Drainage Department";
  } else if (this.category === "Flooding complaint") {
    this.assignedDepartment = "Flood Control and Drainage Department";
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
