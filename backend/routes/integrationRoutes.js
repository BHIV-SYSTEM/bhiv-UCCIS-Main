
const express = require("express");

const router = express.Router();

const apiGateway = require(
  "../integrations/apiGateway"
);

// List all registered integration systems.
router.get("/systems", (req, res) => {
  try {
    return res.json({
      success: true,
      systems: apiGateway.listSystems()
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Check the connection status of one system.
router.get("/:system/health", async (req, res) => {
  try {
    const result = await apiGateway.checkHealth(
      req.params.system
    );

    return res.json({
      success: true,
      integration: result
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
});

// Fetch data from an approved, configured system.
// The client can supply an API path, but cannot supply a URL.
router.get("/:system/fetch", async (req, res) => {
  try {
    const apiPath = req.query.path;

    if (!apiPath || typeof apiPath !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide the external API path using ?path="
      });
    }

    const result = await apiGateway.request(
      req.params.system,
      apiPath
    );

    return res.json(result);
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
