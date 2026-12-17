const express = require("express");
const controller = require("./complaint.controller");
const { requireAuth, allowRoles } = require("../../middleware/authMiddleware");

const STAFF_ROLES = [
  "admin",
  "super_admin",
  "manager",
  "director",
  "officer",
  "eo",
  "operator",
  "field_agent",
  "cleaning_crew",
];

const router = express.Router();

// Citizen-facing complaint submission (public)
router.post("/garbage", controller.createGarbageComplaint);
router.post("/road", controller.createRoadComplaint);
router.post("/water", controller.createWaterComplaint);
router.post("/flooding", controller.createFloodingComplaint);

// Local artifact ledger lookup (staff authentication + role required)
router.get("/artifacts/:artifactId", requireAuth, allowRoles(...STAFF_ROLES), controller.getLocalArtifact);

// Citizen complaint tracking (public)
router.get("/track/:complaintNumber", controller.trackComplaint);

// Staff operations (authentication + staff role required at route level)
router.get("/complaints", requireAuth, allowRoles(...STAFF_ROLES), controller.listComplaints);
router.patch("/complaints/:id", requireAuth, allowRoles(...STAFF_ROLES), controller.updateComplaint);

module.exports = router;
