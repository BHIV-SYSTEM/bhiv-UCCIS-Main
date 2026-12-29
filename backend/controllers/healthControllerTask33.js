
const {
  task33DB,
  task33Ready,
  isTask33Available
} = require("../config/db");

const TABLES = [
  "signals",
  "telemetry",
  "incidents",
  "escalations",
  "replay_events",
  "runtime_evidence"
];

async function getTableCount(tableName) {
  if (!TABLES.includes(tableName)) {
    throw new Error("Invalid Task 33 table name.");
  }

  const [rows] = await task33DB.query(
    `SELECT COUNT(*) AS count FROM ${tableName}`
  );

  return Number(rows?.[0]?.count || 0);
}

exports.getRuntimeHealth = async (req, res) => {
  try {
    if (!task33DB) {
      return res.status(503).json({
        success: false,
        service: "UCCIS Task 33 Runtime Health",
        backendStatus: "UP",
        databaseStatus: "NOT_CONFIGURED",
        message: "Task 33 PostgreSQL pool is unavailable"
      });
    }

    const initialized = await task33Ready;

    if (!initialized || !isTask33Available()) {
      return res.status(503).json({
        success: false,
        service: "UCCIS Task 33 Runtime Health",
        backendStatus: "UP",
        databaseStatus: "DISCONNECTED",
        message: "Task 33 PostgreSQL initialization failed"
      });
    }

    // Verify the PostgreSQL connection.
    const [connectionRows] = await task33DB.query(
      "SELECT NOW() AS server_time"
    );

    const [
      signalCount,
      telemetryCount,
      incidentCount,
      escalationCount,
      replayCount,
      evidenceCount
    ] = await Promise.all(
      TABLES.map(getTableCount)
    );

    return res.status(200).json({
      success: true,
      service: "UCCIS Task 33 Runtime Health",
      backendStatus: "UP",
      databaseStatus: "CONNECTED",
      database: "Aiven PostgreSQL",

      serverTime: connectionRows[0]?.server_time || null,

      metrics: {
        signalCount,
        telemetryCount,
        incidentCount,
        escalationCount,
        replayCount,
        evidenceCount
      },

      signalCount,
      telemetryCount,
      incidentCount,
      escalationCount,
      replayCount,
      evidenceCount,

      lastRuntimeExecution: new Date().toISOString()
    });

  } catch (error) {
    console.error(
      "Task 33 PostgreSQL Health Error:",
      error.message
    );

    return res.status(503).json({
      success: false,
      service: "UCCIS Task 33 Runtime Health",
      backendStatus: "UP",
      databaseStatus: "DISCONNECTED",
      database: "Aiven PostgreSQL",
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
};
