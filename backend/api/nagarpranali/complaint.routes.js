
const express = require("express");
const controller = require("./complaint.controller");
const { requireAuth } = require("../../middleware/authMiddleware");

const router = express.Router();

// =====================================================
// CITIZEN-FACING COMPLAINT SUBMISSION (PUBLIC)
// =====================================================

// Existing complaint modules
router.post("/garbage", controller.createGarbageComplaint);
router.post("/road", controller.createRoadComplaint);
router.post("/water", controller.createWaterComplaint);
router.post("/flooding", controller.createFloodingComplaint);

// New complaint modules
router.post(
  "/urban-water",
  controller.createUrbanWaterComplaint
);

router.post(
  "/sewerage-sanitation",
  controller.createSewerageComplaint
);

router.post(
  "/beautification",
  controller.createBeautificationComplaint
);

// =====================================================
// LOCAL BUCKET ARTIFACT LEDGER LOOKUP
// STAFF AUTHENTICATION REQUIRED
// =====================================================

router.get(
  "/artifacts/:artifactId",
  requireAuth,
  controller.getLocalArtifact
);

// =====================================================
// CITIZEN COMPLAINT TRACKING (PUBLIC)
// =====================================================

router.get(
  "/track/:complaintNumber",
  controller.trackComplaint
);

// =====================================================
// STAFF OPERATIONS (AUTHENTICATION REQUIRED)
// =====================================================

router.get(
  "/complaints",
  requireAuth,
  controller.listComplaints
);

router.patch(
  "/complaints/:id",
  requireAuth,
  controller.updateComplaint
);

// =====================================================
// EXPORT ROUTER
// =====================================================

module.exports = router;
