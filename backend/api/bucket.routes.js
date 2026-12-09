
const express = require("express");
const router = express.Router();
const BucketArtifact = require("../models/BucketArtifact");

router.get("/health", (req, res) => {
  res.json({
    success: true,
    service: "UCCIS Bucket API",
    status: "running"
  });
});

router.get("/latest-hash", async (req, res) => {
  try {
    const latest = await BucketArtifact.findOne()
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      last_hash: latest?.hash || null,
      artifact_count: await BucketArtifact.countDocuments()
    });
  } catch (error) {
    console.error("Bucket latest-hash error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to retrieve latest hash"
    });
  }
});

module.exports = router;
