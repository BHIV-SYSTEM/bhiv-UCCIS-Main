
const express = require("express");
const router = express.Router();

const { requireAuth, allowRoles } = require("../middleware/authMiddleware");
const operationalController = require("../controllers/operationalController");

if (typeof operationalController.runSimulation !== "function") {
  throw new Error(
    "operationalController.runSimulation must be a function. Check controllers/operationalController.js exports."
  );
}

router.get(
  "/run",
  requireAuth,
  allowRoles("admin"),
  operationalController.runSimulation
);

module.exports = router;
