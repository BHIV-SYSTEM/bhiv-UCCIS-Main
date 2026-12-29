
const express = require("express");
const router = express.Router();

const Project = require("../models/UCCISProject");

// GET all projects
router.get("/", async (req, res) => {
  try {
    const projects = await Project.find()
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      total: projects.length,
      data: projects
    });
  } catch (error) {
    console.error("Projects API error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve projects",
      error: error.message
    });
  }
});

// GET project monitoring
router.get("/monitoring", async (req, res) => {
  try {
    const projects = await Project.find()
      .sort({ updatedAt: -1 })
      .lean();

    const summary = {
      total: projects.length,
      completed: projects.filter(p => p.status === "Completed").length,
      inProgress: projects.filter(p => p.status === "In Progress").length,
      delayed: projects.filter(p => p.status === "Delayed").length,
      planned: projects.filter(p => p.status === "Planned").length
    };

    return res.json({
      success: true,
      summary,
      total: projects.length,
      data: projects
    });
  } catch (error) {
    console.error("Project monitoring error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve project monitoring data",
      error: error.message
    });
  }
});

// GET one project
router.get("/:id", async (req, res) => {
  try {
    if (!require("mongoose").Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID"
      });
    }

    const project = await Project.findById(req.params.id).lean();

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found"
      });
    }

    return res.json({
      success: true,
      data: project
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// CREATE project
router.post("/", async (req, res) => {
  try {
    const project = await Project.create(req.body);

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
