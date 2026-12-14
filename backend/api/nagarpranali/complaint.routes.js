
const express = require("express");
const controller = require("./complaint.controller");
const { requireAuth } = require("../../middleware/authMiddleware");

const router = express.Router();

// Citizen-facing complaint submission (public)
router.post("/garbage", controller.createGarbageComplaint);
router.post("/road", controller.createRoadComplaint);
router.post("/water", controller.createWaterComplaint);
router.post("/flooding", controller.createFloodingComplaint);

// Local artifact ledger lookup (staff authentication required)
router.get("/artifacts/:artifactId", requireAuth, controller.getLocalArtifact);

// Citizen complaint tracking (public)
router.get("/track/:complaintNumber", controller.trackComplaint);

// Staff operations (authentication required)
router.get("/complaints", requireAuth, controller.listComplaints);
router.patch("/complaints/:id", requireAuth, controller.updateComplaint);

module.exports = router;
