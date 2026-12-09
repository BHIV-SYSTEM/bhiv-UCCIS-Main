
const express = require("express");

const router = express.Router();

const RuntimeEngineTask36 =
  require("../runtime/RuntimeEngineTask36");

router.post("/start", (req, res) => {
  try {
    const runtime =
      RuntimeEngineTask36.createRuntimeSignal(
        req.body || {}
      );

    return res.status(201).json({
      success: true,
      runtime
    });
  } catch (error) {
    console.error("Task 36 runtime start error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to start runtime",
      error: error.message
    });
  }
});

router.get("/events", (req, res) => {
  try {
    return res.json(
      RuntimeEngineTask36.getAllRuntimeEvents()
    );
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get("/health", (req, res) => {
  try {
    return res.json(
      RuntimeEngineTask36.getRuntimeHealth()
    );
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
