const mongoose = require("mongoose");

const nagarpranaliArtifactSchema = new mongoose.Schema(
  {
    artifact_id: { type: String, required: true, unique: true, index: true },
    complaint_id: { type: mongoose.Schema.Types.ObjectId, ref: "CivicComplaint", required: true, index: true },
    complaint_number: { type: String, required: true, index: true },
    trace_id: { type: String, required: true, index: true },
    signal_id: { type: String, required: true, index: true },
    schema_version: { type: String, required: true, default: "1.0.0" },
    source_module_id: { type: String, required: true },
    artifact_type: { type: String, required: true },
    timestamp_utc: { type: Date, required: true },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
    envelope: { type: mongoose.Schema.Types.Mixed, required: true },
    parent_hash: { type: String, default: null },
    external_hash: { type: String, default: null, index: true },
    sequence: { type: Number, default: null },
    local_status: { type: String, enum: ["Saved"], default: "Saved", index: true },
    external_status: {
      type: String,
      enum: ["Pending", "Verified", "Failed", "VerificationFailed"],
      default: "Pending",
      index: true
    },
    verified: { type: Boolean, default: false, index: true },
    attempts: { type: Number, default: 0 },
    external_response: { type: mongoose.Schema.Types.Mixed, default: null },
    last_error: { type: String, default: "", maxlength: 5000 },
    verified_at: { type: Date, default: null }
  },
  { timestamps: true, collection: "nagarpranali_artifacts" }
);

module.exports =
  mongoose.models.NagarpranaliArtifact ||
  mongoose.model("NagarpranaliArtifact", nagarpranaliArtifactSchema);
