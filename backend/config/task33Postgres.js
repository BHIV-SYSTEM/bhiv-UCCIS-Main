
const { Pool } = require("pg");

const config = {
  host: process.env.TASK33_PGHOST || process.env.PGHOST,
  port: Number(process.env.TASK33_PGPORT || process.env.PGPORT || 5432),
  database: process.env.TASK33_PGDATABASE || process.env.PGDATABASE,
  user: process.env.TASK33_PGUSER || process.env.PGUSER,
  password: process.env.TASK33_PGPASSWORD || process.env.PGPASSWORD,
  ssl: {
    rejectUnauthorized: false
  },
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 15000
};

const required = ["host", "database", "user", "password"];

const missing = required.filter(
  (key) => !config[key]
);

if (missing.length) {
  console.warn(
    "Task 33 PostgreSQL configuration missing:",
    missing.join(", ")
  );
}

const pool = missing.length ? null : new Pool(config);

const primaryKeys = {
  signals: "signal_id",
  telemetry: "telemetry_id",
  incidents: "incident_id",
  escalations: "escalation_id",
  replay_events: "replay_id",
  runtime_evidence: "evidence_id",
  runtime_audit: "audit_id",
  runtime_health: "health_id"
};

function convertPlaceholders(sql) {
  let index = 0;

  return String(sql).replace(/\?/g, () => {
    index += 1;
    return `$${index}`;
  });
}

function getInsertTable(sql) {
  const match = String(sql).match(
    /INSERT\s+INTO\s+["`]?([a-zA-Z_][a-zA-Z0-9_]*)/i
  );

  return match ? match[1].toLowerCase() : null;
}

async function executeQuery(sql, params = []) {
  if (!pool) {
    throw new Error(
      "Task 33 PostgreSQL is not configured. Check TASK33_PGHOST and credentials."
    );
  }

  let statement = String(sql).trim();
  const isInsert = /^\s*INSERT\s+INTO/i.test(statement);

  let primaryKey = null;

  if (isInsert && !/\bRETURNING\b/i.test(statement)) {
    const table = getInsertTable(statement);
    primaryKey = primaryKeys[table];

    if (primaryKey) {
      statement += ` RETURNING ${primaryKey}`;
    }
  }

  statement = convertPlaceholders(statement);

  const result = await pool.query(statement, params);

  if (/^\s*(SELECT|WITH|SHOW)/i.test(statement)) {
    return [result.rows, []];
  }

  if (isInsert) {
    const insertedRow = result.rows?.[0] || {};

    return [
      {
        insertId: primaryKey ? insertedRow[primaryKey] : null,
        affectedRows: result.rowCount || 0,
        rowCount: result.rowCount || 0,
        rows: result.rows || []
      },
      []
    ];
  }

  return [
    {
      affectedRows: result.rowCount || 0,
      rowCount: result.rowCount || 0,
      rows: result.rows || []
    },
    []
  ];
}

const task33DB = pool
  ? {
      query: executeQuery,

      async getConnection() {
        const client = await pool.connect();

        return {
          query: async (sql, params = []) => {
            const statement = convertPlaceholders(sql);
            const result = await client.query(statement, params);

            if (/^\s*(SELECT|WITH|SHOW)/i.test(statement)) {
              return [result.rows, []];
            }

            return [
              {
                affectedRows: result.rowCount || 0,
                rows: result.rows || []
              },
              []
            ];
          },

          release() {
            client.release();
          }
        };
      },

      promise() {
        return {
          query: executeQuery,
          execute: executeQuery,
          getConnection: () => this.getConnection()
        };
      },

      end() {
        return pool.end();
      }
    }
  : null;

async function initializeTask33Postgres() {
  if (!task33DB) {
    throw new Error("Task 33 PostgreSQL pool is unavailable.");
  }

  await pool.query("SELECT NOW()");

  const statements = [
    `CREATE TABLE IF NOT EXISTS signals (
      signal_id BIGSERIAL PRIMARY KEY,
      trace_id VARCHAR(100) NOT NULL UNIQUE,
      signal_type VARCHAR(100) NOT NULL,
      source_system VARCHAR(100),
      severity VARCHAR(50) DEFAULT 'LOW',
      status VARCHAR(50) DEFAULT 'ACTIVE',
      description TEXT,
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    )`,

    `CREATE TABLE IF NOT EXISTS telemetry (
      telemetry_id BIGSERIAL PRIMARY KEY,
      trace_id VARCHAR(100) NOT NULL,
      metric_name VARCHAR(100),
      metric_value VARCHAR(255),
      status VARCHAR(50) DEFAULT 'ACTIVE',
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    )`,

    `CREATE TABLE IF NOT EXISTS incidents (
      incident_id BIGSERIAL PRIMARY KEY,
      trace_id VARCHAR(100) NOT NULL,
      incident_type VARCHAR(100),
      severity VARCHAR(50),
      status VARCHAR(50) DEFAULT 'OPEN',
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    )`,

    `CREATE TABLE IF NOT EXISTS escalations (
      escalation_id BIGSERIAL PRIMARY KEY,
      trace_id VARCHAR(100) NOT NULL,
      escalation_level VARCHAR(50),
      status VARCHAR(50) DEFAULT 'ACTIVE',
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    )`,

    `CREATE TABLE IF NOT EXISTS replay_events (
      replay_id BIGSERIAL PRIMARY KEY,
      trace_id VARCHAR(100) NOT NULL,
      replay_status VARCHAR(50) DEFAULT 'READY',
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    )`,

    `CREATE TABLE IF NOT EXISTS runtime_evidence (
      evidence_id BIGSERIAL PRIMARY KEY,
      trace_id VARCHAR(100) NOT NULL,
      origin VARCHAR(255),
      payload TEXT,
      status VARCHAR(50) DEFAULT 'ACTIVE',
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    )`,

    `CREATE TABLE IF NOT EXISTS runtime_audit (
      audit_id BIGSERIAL PRIMARY KEY,
      trace_id VARCHAR(100),
      endpoint VARCHAR(255),
      method VARCHAR(20),
      status_code INTEGER,
      response_time BIGINT,
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    )`,

    `CREATE TABLE IF NOT EXISTS runtime_health (
      health_id BIGSERIAL PRIMARY KEY,
      backend_status VARCHAR(50),
      database_status VARCHAR(50),
      signal_count INTEGER DEFAULT 0,
      incident_count INTEGER DEFAULT 0,
      replay_count INTEGER DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    )`
  ];

  for (const statement of statements) {
    await pool.query(statement);
  }

  console.log("Task 33 PostgreSQL schema initialized.");
  return true;
}

async function checkDatabaseHealth() {
  try {
    const result = await pool.query("SELECT NOW() AS server_time");

    return {
      success: true,
      status: "CONNECTED",
      database: config.database,
      serverTime: result.rows[0].server_time
    };
  } catch (error) {
    return {
      success: false,
      status: "DISCONNECTED",
      database: config.database,
      error: error.message
    };
  }
}

async function getCount(table) {
  const allowedTables = [
    "signals",
    "telemetry",
    "incidents",
    "escalations",
    "replay_events",
    "runtime_evidence"
  ];

  if (!allowedTables.includes(table)) {
    throw new Error("Invalid Task 33 table.");
  }

  const result = await pool.query(
    `SELECT COUNT(*) AS count FROM ${table}`
  );

  return Number(result.rows[0].count);
}

async function getDatabaseStats() {
  try {
    const [
      signals,
      telemetry,
      incidents,
      escalations,
      replays,
      evidence
    ] = await Promise.all([
      getCount("signals"),
      getCount("telemetry"),
      getCount("incidents"),
      getCount("escalations"),
      getCount("replay_events"),
      getCount("runtime_evidence")
    ]);

    return {
      success: true,
      database: config.database,
      signals,
      telemetry,
      incidents,
      escalations,
      replays,
      evidence
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

if (task33DB) {
  task33DB.checkDatabaseHealth = checkDatabaseHealth;
  task33DB.getDatabaseStats = getDatabaseStats;
  task33DB.getCommandCenterMetrics = getDatabaseStats;

  task33DB.getTraceCount = async () => {
    const result = await pool.query(
      "SELECT COUNT(DISTINCT trace_id) AS total FROM signals"
    );

    return Number(result.rows[0].total);
  };

  task33DB.getLastExecution = async () => {
    const result = await pool.query(
      "SELECT created_at FROM signals ORDER BY created_at DESC LIMIT 1"
    );

    return result.rows[0]?.created_at || null;
  };
}

const task33Ready = task33DB
  ? initializeTask33Postgres().catch((error) => {
      console.error(
        "Task 33 PostgreSQL initialization failed:",
        error.message
      );

      return false;
    })
  : Promise.resolve(false);

module.exports = {
  task33DB,
  task33Ready,
  checkDatabaseHealth,
  getDatabaseStats,
  initializeTask33Postgres
};
