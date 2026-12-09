
const mongoose = require("mongoose");

const BucketArtifactSchema = new mongoose.Schema({
  artifact_id: { type: String, required: true, unique: true },
  trace_id: { type: String, required: true },
  timestamp_utc: { type: String, required: true },
  schema_version: { type: String, default: "1.0.0" },
  source_module_id: { type: String, required: true },
  artifact_type: { type: String, required: true },
  parent_hash: { type: String, default: null },
  payload: { type: mongoose.Schema.Types.Mixed, required: true },
  hash: { type: String, required: true, unique: true }
}, { timestamps: true });

module.exports = mongoose.model("BucketArtifact", BucketArtifactSchema);
