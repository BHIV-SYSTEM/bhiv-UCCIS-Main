
const express = require("express");
const router = express.Router();
const { task24DB } = require("../config/db");

// Ensure the Task 24 incidents table exists.
// CREATE TABLE IF NOT EXISTS preserves existing records.
task24DB.run(`
    CREATE TABLE IF NOT EXISTS incidents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        severity TEXT DEFAULT 'MEDIUM',
        status TEXT DEFAULT 'OPEN',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
`, (error) => {
    if (error) {
        console.error(
            "Task 24 incidents table initialization failed:",
            error.message
        );
    }
});

// GET /api/incidents
router.get("/", (req, res) => {
    task24DB.all(
        "SELECT * FROM incidents ORDER BY id DESC",
        [],
        (error, rows) => {
            if (error) {
                console.error("GET incidents error:", error.message);

                return res.status(500).json({
                    success: false,
                    message: "Failed to retrieve incidents",
                    error: error.message
                });
            }

            return res.status(200).json({
                success: true,
                count: rows.length,
                incidents: rows
            });
        }
    );
});

// POST /api/incidents
router.post("/", (req, res) => {
    const { title, severity, status } = req.body || {};

    if (!title || typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
            success: false,
            message: "Incident title is required"
        });
    }

    const incidentSeverity = severity || "MEDIUM";
    const incidentStatus = status || "OPEN";

    task24DB.run(
        `INSERT INTO incidents (title, severity, status)
         VALUES (?, ?, ?)`,
        [
            title.trim(),
            incidentSeverity,
            incidentStatus
        ],
        function (error) {
            if (error) {
                console.error("POST incident error:", error.message);

                return res.status(500).json({
                    success: false,
                    message: "Failed to create incident",
                    error: error.message
                });
            }

            return res.status(201).json({
                success: true,
                message: "Incident created successfully",
                id: this.lastID,
                incident: {
                    id: this.lastID,
                    title: title.trim(),
                    severity: incidentSeverity,
                    status: incidentStatus
                }
            });
        }
    );
});

module.exports = router;
