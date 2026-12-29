
const express = require("express");
const router = express.Router();

const {
  executeSignal
} = require("../controllers/runtimeControllerTask32");

// Runtime route information
router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    service: "UCCIS Runtime Chain Engine",
    task: 32,
    status: "RUNNING",
    endpoints: {
      executeSignal: "POST /execute-signal"
    }
  });
});

// Execute signal
router.post("/execute-signal", executeSignal);

module.exports = router;
