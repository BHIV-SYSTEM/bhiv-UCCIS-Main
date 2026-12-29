
const mongoose = require("mongoose");

const UCCISProjectSchema = new mongoose.Schema(
  {
    projectName: {
      type: String,
      required: true,
      trim: true
    },
    department: {
      type: String,
      default: "Not specified"
    },
    district: {
      type: String,
      default: "Not specified"
    },
    location: {
      type: String,
      default: ""
    },
    description: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      enum: ["Planned", "In Progress", "Completed", "Delayed"],
      default: "Planned"
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    budget: {
      type: Number,
      default: 0,
      min: 0
    },
    startDate: Date,
    endDate: Date
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.UCCISProject ||
  mongoose.model("UCCISProject", UCCISProjectSchema);
