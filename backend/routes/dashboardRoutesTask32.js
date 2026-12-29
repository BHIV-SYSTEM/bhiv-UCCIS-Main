
const express = require("express");
const router = express.Router();

const {
  getDashboard
} = require("../controllers/dashboardControllerTask32");

// Support both dashboard URLs
router.get("/", getDashboard);
router.get("/dashboard", getDashboard);

module.exports = router;
