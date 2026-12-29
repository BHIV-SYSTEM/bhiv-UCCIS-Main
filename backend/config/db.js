
// =====================================================
// UCCIS DATABASE CONFIGURATION
// MongoDB Atlas + Aiven MySQL + Aiven PostgreSQL + SQLite
// Task 33 uses PostgreSQL. Other existing modules remain
// on their existing database connections.
// =====================================================

require("dotenv").config();

const dns = require("dns");
const mongoose = require("mongoose");
const sqlite3 = require("sqlite3").verbose();
const mysql = require("mysql2/promise");
const { Pool } = require("pg");
const path = require("path");
const fs = require("fs");

// =====================================================
// DNS
// =====================================================

try {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
} catch (error) {
  console.warn("DNS configuration warning:", error.message);
}

// =====================================================
// SQLITE HELPERS
// =====================================================

function openSQLiteDatabase(dbPath, label) {
  const directory = path.dirname(dbPath);

  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true });
  }

  const database = new sqlite3.Database(dbPath, (error) => {
    if (error) {
      console.error(`${label} connection error:`, error.message);
    } else {
      console.log(`${label} connected: ${dbPath}`);
    }
  });

  return database;
}

function attachQueryAPI(database) {
  if (!database) return database;

  database.query = function (sql, params = [], callback) {
    if (typeof params === "function") {
      callback = params;
      params = [];
    }

    return new Promise((resolve, reject) => {
      const normalizedSQL = String(sql).trim().toLowerCase();

      if (
        normalizedSQL.startsWith("select") ||
        normalizedSQL.startsWith("pragma") ||
        normalizedSQL.startsWith("with")
      ) {
        database.all(sql, params, (error, rows) => {
          if (error) {
            if (callback) callback(error);
            return reject(error);
          }

          const result = [rows || [], []];

          if (callback) callback(null, result);
          resolve(result);
        });

        return;
      }

      database.run(sql, params, function (error) {
        if (error) {
          if (callback) callback(error);
          return reject(error);
        }

        const result = [
          {
            affectedRows: this.changes || 0,
            insertId: this.lastID || 0,
            changes: this.changes || 0
          },
          []
        ];

        if (callback) callback(null, result);
        resolve(result);
      });
    });
  };

  database.promise = function () {
    return {
      query: database.query.bind(database),
      execute: database.query.bind(database),
      getConnection: async () => ({
        query: database.query.bind(database),
        execute: database.query.bind(database),
        release: () => {}
      })
    };
  };

  database.getConnection = function (callback) {
    const connection = {
      query: database.query.bind(database),
      execute: database.query.bind(database),
      release: () => {}
    };

    if (typeof callback === "function") {
      process.nextTick(() => callback(null, connection));
    }

    return Promise.resolve(connection);
  };

  return database;
}

// =====================================================
// SQLITE DATABASES
// =====================================================

const task23DatabasePath = path.join(
  __dirname,
  "../database/sqlite/uccis.db"
);

const task24DatabasePath = path.join(
  __dirname,
  "uccis.db"
);

const db = attachQueryAPI(
  openSQLiteDatabase(task23DatabasePath, "Task 23 SQLite DB")
);

const task24DB = attachQueryAPI(
  openSQLiteDatabase(task24DatabasePath, "Task 24 SQLite DB")
);

let task25DB;

try {
  task25DB = require("./sqlite");

  if (task25DB && typeof task25DB.query !== "function") {
    task25DB = attachQueryAPI(task25DB);
  }
} catch (error) {
  console.error("Task 25 SQLite initialization error:", error.message);
  task25DB = task24DB;
}

// =====================================================
// SQLITE SCHEMA INITIALIZATION
// =====================================================

function initializeSQLiteDatabase(database, label) {
  if (!database) return;

  database.serialize(() => {
    const schemas = [
      `CREATE TABLE IF NOT EXISTS signals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        signal_id TEXT,
        signal_type TEXT,
        location_id TEXT,
        trace_id TEXT,
        status TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS telemetry (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        signal_id TEXT,
        type TEXT,
        value REAL,
        status TEXT,
        timestamp TEXT DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS telemetry_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_id TEXT,
        signal_id TEXT,
        event_status TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS incidents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        incident_id TEXT,
        event_id TEXT,
        title TEXT,
        severity TEXT,
        status TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS escalations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        escalation_id TEXT,
        incident_id TEXT,
        escalated_to TEXT,
        status TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS decisions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        decision_id TEXT,
        escalation_id TEXT,
        decision_text TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS approvals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        approval_id TEXT,
        decision_id TEXT,
        approved_by TEXT,
        status TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS replay_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        replay_id TEXT,
        incident_id TEXT,
        replay_result TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS replay_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        replay_id TEXT,
        event TEXT,
        severity TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS runtime_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        replay_id TEXT,
        module TEXT,
        log_message TEXT,
        level TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS runtime_evidence (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        trace_id TEXT,
        evidence TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS locations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        location_id TEXT,
        district TEXT,
        state TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS operators (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        operator_id TEXT,
        name TEXT,
        status TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        severity TEXT,
        status TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS recommendations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        recommendation TEXT,
        priority TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS runtimes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        service_name TEXT,
        status TEXT,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`
    ];

    for (const sql of schemas) {
      database.run(sql, (error) => {
        if (error) {
          console.error(`${label} schema error:`, error.message);
        }
      });
    }

    console.log(`${label}: schema initialization submitted`);
  });
}

initializeSQLiteDatabase(db, "Task 23 SQLite");
initializeSQLiteDatabase(task24DB, "Task 24 SQLite");

// =====================================================
// MYSQL CONFIGURATION
// Existing MySQL-based modules remain unchanged.
// =====================================================

const MYSQL_HOST =
  process.env.DB_HOST || process.env.MYSQL_HOST;

const MYSQL_PORT = Number(
  process.env.DB_PORT || process.env.MYSQL_PORT || 3306
);

const MYSQL_USER =
  process.env.DB_USER || process.env.MYSQL_USER;

const MYSQL_PASSWORD =
  process.env.DB_PASSWORD || process.env.MYSQL_PASSWORD;

const MAIN_DATABASE =
  process.env.DB_NAME ||
  process.env.MYSQL_DATABASE ||
  "uccis";

const TASK32_DATABASE =
  process.env.TASK32_DB_NAME || MAIN_DATABASE;

const TASK34_DATABASE =
  process.env.TASK34_DB_NAME || MAIN_DATABASE;

function validateMySQLConfiguration() {
  const missing = [];

  if (!MYSQL_HOST) missing.push("DB_HOST");
  if (!MYSQL_USER) missing.push("DB_USER");
  if (!MYSQL_PASSWORD) missing.push("DB_PASSWORD");
  if (!MAIN_DATABASE) missing.push("DB_NAME");

  if (missing.length) {
    console.warn("MySQL configuration missing:", missing.join(", "));
    return false;
  }

  return true;
}

function createMySQLPool(databaseName = MAIN_DATABASE) {
  if (!validateMySQLConfiguration()) return null;

  return mysql.createPool({
    host: MYSQL_HOST,
    port: MYSQL_PORT,
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: databaseName || MAIN_DATABASE,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    connectTimeout: 15000,
    ssl: {
      rejectUnauthorized: false
    }
  });
}

const mysqlDB = createMySQLPool(MAIN_DATABASE);

const task28DB = mysqlDB;
const task30DB = mysqlDB;
const task31DB = mysqlDB;

const task32DB = createMySQLPool(TASK32_DATABASE);
const task34DB = createMySQLPool(TASK34_DATABASE);

// =====================================================
// TASK 33 - AIVEN POSTGRESQL
// =====================================================

const TASK33_PGHOST = process.env.TASK33_PGHOST;
const TASK33_PGPORT = Number(process.env.TASK33_PGPORT || 5432);
const TASK33_PGDATABASE =
  process.env.TASK33_PGDATABASE || "defaultdb";
const TASK33_PGUSER = process.env.TASK33_PGUSER;
const TASK33_PGPASSWORD = process.env.TASK33_PGPASSWORD;

let task33Available = false;

const task33DB =
  TASK33_PGHOST && TASK33_PGUSER && TASK33_PGPASSWORD
    ? new Pool({
        host: TASK33_PGHOST,
        port: TASK33_PGPORT,
        database: TASK33_PGDATABASE,
        user: TASK33_PGUSER,
        password: TASK33_PGPASSWORD,
        ssl: {
          rejectUnauthorized: false
        },
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 15000
      })
    : null;

// Convert MySQL-style ? parameters to PostgreSQL $1, $2, etc.
function convertPlaceholders(sql) {
  let index = 0;
  let result = "";
  let inSingleQuote = false;
  let inDoubleQuote = false;

  for (let i = 0; i < sql.length; i++) {
    const char = sql[i];

    if (char === "'" && !inDoubleQuote) {
      inSingleQuote = !inSingleQuote;
    } else if (char === '"' && !inSingleQuote) {
      inDoubleQuote = !inDoubleQuote;
    }

    if (
      char === "?" &&
      !inSingleQuote &&
      !inDoubleQuote
    ) {
      index++;
      result += `$${index}`;
    } else {
      result += char;
    }
  }

  return result;
}

// Compatibility layer:
// Existing Task 33 code can continue using:
// const [rows] = await task33DB.query(...)
//
// PostgreSQL internally returns result.rows, so this adapter
// keeps the existing MySQL-style [rows, fields] interface.
if (task33DB) {
  const pgQuery = task33DB.query.bind(task33DB);

  task33DB.query = async function (sql, params = []) {
    if (typeof params === "function") {
      params = [];
    }

    const convertedSQL = convertPlaceholders(String(sql));
    const result = await pgQuery(convertedSQL, params || []);

    const rows = result.rows || [];

    const metadata = {
      rowCount: result.rowCount,
      command: result.command,
      fields: result.fields || [],
      insertId:
        rows[0]?.id ??
        rows[0]?.signal_id ??
        rows[0]?.incident_id ??
        null,
      affectedRows: result.rowCount || 0
    };

    return [rows, metadata];
  };

  task33DB.execute = task33DB.query;
}

// =====================================================
// TASK 33 POSTGRESQL SCHEMA
// =====================================================

async function initializeTask33PostgreSQL() {
  if (!task33DB) {
    throw new Error(
      "Task 33 PostgreSQL configuration is incomplete. Check TASK33_PGHOST, TASK33_PGUSER and TASK33_PGPASSWORD."
    );
  }

  const client = await task33DB.connect();

  try {
    await client.query("SELECT 1");

    const statements = [
      `CREATE TABLE IF NOT EXISTS signals (
        signal_id SERIAL PRIMARY KEY,
        trace_id VARCHAR(100) NOT NULL UNIQUE,
        signal_type VARCHAR(100) NOT NULL,
        source_system VARCHAR(100),
        severity VARCHAR(50) DEFAULT 'LOW',
        status VARCHAR(50) DEFAULT 'ACTIVE',
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS telemetry (
        telemetry_id SERIAL PRIMARY KEY,
        trace_id VARCHAR(100) NOT NULL,
        metric_name VARCHAR(100),
        metric_value VARCHAR(255),
        status VARCHAR(50) DEFAULT 'ACTIVE',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS incidents (
        incident_id SERIAL PRIMARY KEY,
        trace_id VARCHAR(100) NOT NULL,
        incident_type VARCHAR(100),
        severity VARCHAR(50),
        status VARCHAR(50) DEFAULT 'OPEN',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS escalations (
        escalation_id SERIAL PRIMARY KEY,
        trace_id VARCHAR(100) NOT NULL,
        escalation_level VARCHAR(50),
        status VARCHAR(50) DEFAULT 'ACTIVE',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS replay_events (
        replay_id SERIAL PRIMARY KEY,
        trace_id VARCHAR(100) NOT NULL,
        replay_status VARCHAR(50) DEFAULT 'READY',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS runtime_evidence (
        evidence_id SERIAL PRIMARY KEY,
        trace_id VARCHAR(100) NOT NULL,
        origin VARCHAR(255),
        payload TEXT,
        status VARCHAR(50) DEFAULT 'ACTIVE',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS runtime_audit (
        audit_id SERIAL PRIMARY KEY,
        trace_id VARCHAR(100),
        endpoint VARCHAR(255),
        method VARCHAR(20),
        status_code INTEGER,
        response_time BIGINT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS runtime_health (
        health_id SERIAL PRIMARY KEY,
        backend_status VARCHAR(50),
        database_status VARCHAR(50),
        signal_count INTEGER DEFAULT 0,
        incident_count INTEGER DEFAULT 0,
        replay_count INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`
    ];

    for (const sql of statements) {
      await client.query(sql);
    }

    // Seed data only if the signals table is empty.
    // Existing records are not deleted or overwritten.
    const countResult = await client.query(
      "SELECT COUNT(*)::integer AS count FROM signals"
    );

    if (Number(countResult.rows[0]?.count || 0) === 0) {
      await client.query(`
        INSERT INTO signals
          (trace_id, signal_type, source_system, severity, status, description)
        VALUES
          ('TRACE-001','FLOOD','SENSOR','HIGH','ACTIVE','Flood detected'),
          ('TRACE-002','CYCLONE','WEATHER_ENGINE','CRITICAL','ACTIVE','Cyclone alert'),
          ('TRACE-003','NETWORK_FAILURE','NOC','MEDIUM','ACTIVE','Network outage detected'),
          ('TRACE-004','SERVER_OVERLOAD','DATACENTER','HIGH','ACTIVE','CPU utilization exceeded threshold'),
          ('TRACE-005','EARTHQUAKE','SENSOR','HIGH','ACTIVE','Earthquake detected'),
          ('TRACE-006','POWER_FAILURE','GRID','MEDIUM','ACTIVE','Power failure detected'),
          ('TRACE-007','LANDSLIDE','SENSOR','HIGH','ACTIVE','Landslide detected'),
          ('TRACE-008','FIRE_ALERT','FIRE_SYSTEM','CRITICAL','ACTIVE','Fire alert detected')
        ON CONFLICT (trace_id) DO NOTHING
      `);

      await client.query(`
        INSERT INTO telemetry
          (trace_id, metric_name, metric_value, status)
        VALUES
          ('TRACE-001','Water Level','12m','ACTIVE'),
          ('TRACE-002','Wind Speed','180km/h','ACTIVE'),
          ('TRACE-003','Packet Loss','35%','ACTIVE'),
          ('TRACE-004','CPU Usage','98%','ACTIVE'),
          ('TRACE-005','Magnitude','6.5','ACTIVE'),
          ('TRACE-006','Voltage','0','ACTIVE')
      `);

      await client.query(`
        INSERT INTO incidents
          (trace_id, incident_type, severity, status)
        VALUES
          ('TRACE-001','FLOOD_INCIDENT','HIGH','OPEN'),
          ('TRACE-002','CYCLONE_INCIDENT','CRITICAL','OPEN'),
          ('TRACE-003','NETWORK_INCIDENT','MEDIUM','OPEN'),
          ('TRACE-004','SERVER_INCIDENT','HIGH','OPEN'),
          ('TRACE-005','EARTHQUAKE_INCIDENT','HIGH','OPEN')
      `);

      await client.query(`
        INSERT INTO escalations
          (trace_id, escalation_level, status)
        VALUES
          ('TRACE-001','LEVEL_2','ACTIVE'),
          ('TRACE-002','LEVEL_3','ACTIVE'),
          ('TRACE-004','LEVEL_2','ACTIVE')
      `);

      await client.query(`
        INSERT INTO replay_events
          (trace_id, replay_status)
        VALUES
          ('TRACE-001','READY'),
          ('TRACE-002','EXECUTED'),
          ('TRACE-003','READY'),
          ('TRACE-004','EXECUTED'),
          ('TRACE-005','READY'),
          ('TRACE-006','EXECUTED'),
          ('TRACE-007','READY')
      `);

      await client.query(`
        INSERT INTO runtime_evidence
          (trace_id, origin, payload, status)
        VALUES
          ('TRACE-001','Flood Scenario','{"waterLevel":"12m"}','ACTIVE'),
          ('TRACE-002','Cyclone Scenario','{"windSpeed":"180km/h"}','ACTIVE'),
          ('TRACE-003','Network Scenario','{"packetLoss":"35%"}','ACTIVE'),
          ('TRACE-004','Server Scenario','{"cpuUsage":"98%"}','ACTIVE'),
          ('TRACE-005','Earthquake Scenario','{"magnitude":"6.5"}','ACTIVE'),
          ('TRACE-006','Power Failure Scenario','{"voltage":"0"}','ACTIVE'),
          ('TRACE-007','Landslide Scenario','{"risk":"HIGH"}','ACTIVE'),
          ('TRACE-008','Fire Scenario','{"temperature":"450"}','ACTIVE'),
          ('TRACE-001','Verification Evidence','{"status":"PASSED"}','ACTIVE')
      `);

      await client.query(`
        INSERT INTO runtime_health
          (backend_status, database_status, signal_count, incident_count, replay_count)
        VALUES ('UP','CONNECTED',8,5,7)
      `);
    }

    task33Available = true;

    console.log(
      `✅ Task 33 PostgreSQL connected: ${TASK33_PGDATABASE}`
    );

    return true;
  } finally {
    client.release();
  }
}

const task33Ready = initializeTask33PostgreSQL().catch((error) => {
  task33Available = false;

  console.error(
    "❌ Task 33 PostgreSQL initialization failed:",
    error.message
  );

  return false;
});

// =====================================================
// MYSQL CONNECTION TESTING
// =====================================================

async function testMySQLConnection(pool, label) {
  if (!pool) {
    console.warn(`${label}: MySQL pool not initialized`);
    return false;
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.query("SELECT 1 AS connected");

    console.log(`✅ ${label} MySQL connected`);
    return true;
  } catch (error) {
    console.error(`${label} MySQL connection failed:`, error.message);
    return false;
  } finally {
    if (connection) connection.release();
  }
}

async function testAllMySQLConnections() {
  return {
    main: await testMySQLConnection(mysqlDB, "UCCIS Main"),
    task32: await testMySQLConnection(task32DB, "Task 32"),
    task34: await testMySQLConnection(task34DB, "Task 34")
  };
}

// =====================================================
// TASK 33 DATABASE HELPERS
// =====================================================

async function checkDatabaseHealthTask33() {
  try {
    await task33Ready;

    if (!task33Available || !task33DB) {
      throw new Error("Task 33 PostgreSQL is disconnected");
    }

    const [rows] = await task33DB.query(
      "SELECT NOW() AS server_time"
    );

    return {
      success: true,
      status: "CONNECTED",
      database: TASK33_PGDATABASE,
      serverTime: rows[0]?.server_time
    };
  } catch (error) {
    return {
      success: false,
      status: "DISCONNECTED",
      database: TASK33_PGDATABASE,
      error: error.message
    };
  }
}

async function getDatabaseStatsTask33() {
  try {
    await task33Ready;

    if (!task33Available) {
      throw new Error("Task 33 PostgreSQL is disconnected");
    }

    const tables = [
      "signals",
      "telemetry",
      "incidents",
      "escalations",
      "replay_events",
      "runtime_evidence"
    ];

    const stats = {};

    for (const table of tables) {
      const [rows] = await task33DB.query(
        `SELECT COUNT(*)::integer AS count FROM ${table}`
      );

      stats[table] = Number(rows[0]?.count || 0);
    }

    return {
      success: true,
      database: TASK33_PGDATABASE,
      ...stats
    };
  } catch (error) {
    return {
      success: false,
      database: TASK33_PGDATABASE,
      error: error.message
    };
  }
}

async function getCommandCenterMetricsTask33() {
  const stats = await getDatabaseStatsTask33();

  if (!stats.success) return stats;

  return {
    success: true,
    database: TASK33_PGDATABASE,
    signalCount: stats.signals,
    incidentCount: stats.incidents,
    escalationCount: stats.escalations,
    replayCount: stats.replay_events,
    evidenceCount: stats.runtime_evidence
  };
}

async function getTraceCountTask33() {
  try {
    await task33Ready;

    if (!task33Available) return 0;

    const [rows] = await task33DB.query(`
      SELECT COUNT(DISTINCT trace_id)::integer AS "totalTraces"
      FROM signals
      WHERE trace_id IS NOT NULL
    `);

    return Number(rows[0]?.totalTraces || 0);
  } catch (error) {
    console.error("Task 33 trace count error:", error.message);
    return 0;
  }
}

async function getLastExecutionTask33() {
  try {
    await task33Ready;

    if (!task33Available) return null;

    const [rows] = await task33DB.query(`
      SELECT created_at
      FROM signals
      ORDER BY created_at DESC
      LIMIT 1
    `);

    return rows[0]?.created_at || null;
  } catch (error) {
    return null;
  }
}

// Attach helpers to Task 33 PostgreSQL pool.
if (task33DB) {
  task33DB.checkDatabaseHealth = checkDatabaseHealthTask33;
  task33DB.getDatabaseStats = getDatabaseStatsTask33;
  task33DB.getCommandCenterMetrics = getCommandCenterMetricsTask33;
  task33DB.getTraceCount = getTraceCountTask33;
  task33DB.getLastExecution = getLastExecutionTask33;
}

// =====================================================
// MONGODB ATLAS
// =====================================================

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("MONGO_URI is not configured");
  }

  try {
    if (mongoose.connection.readyState === 1) {
      return mongoose.connection;
    }

    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      minPoolSize: 1
    });

    console.log("✅ MongoDB Connected");
    console.log("📦 Database:", conn.connection.name);

    return conn;
  } catch (error) {
    console.error("❌ MongoDB Connection Failed:", error.message);
    throw error;
  }
};

const connectDBTask35 = async () => connectDB();
const connectDBTask36 = async () => connectDB();

// =====================================================
// MONGOOSE EVENTS
// =====================================================

mongoose.connection.on("connected", () => {
  console.log("✅ Mongoose connection established");
});

mongoose.connection.on("error", (error) => {
  console.error("❌ Mongoose connection error:", error.message);
});

mongoose.connection.on("disconnected", () => {
  console.log("⚠️ Mongoose disconnected");
});

// =====================================================
// GRACEFUL SHUTDOWN
// =====================================================

async function closeSQLiteDatabase(database) {
  return new Promise((resolve) => {
    if (!database) return resolve();
    database.close(() => resolve());
  });
}

async function closeMySQLPool(pool) {
  if (!pool) return;

  try {
    await pool.end();
  } catch (error) {
    console.error("MySQL shutdown error:", error.message);
  }
}

let shutdownStarted = false;

async function shutdown() {
  if (shutdownStarted) return;
  shutdownStarted = true;

  console.log("🔴 Closing database connections...");

  await closeSQLiteDatabase(db);

  if (task24DB && task24DB !== db) {
    await closeSQLiteDatabase(task24DB);
  }

  const pools = [
    ...new Set(
      [mysqlDB, task32DB, task34DB].filter(Boolean)
    )
  ];

  for (const pool of pools) {
    await closeMySQLPool(pool);
  }

  if (task33DB) {
    try {
      await task33DB.end();
    } catch (error) {
      console.error("Task 33 PostgreSQL shutdown error:", error.message);
    }
  }

  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }

  console.log("✅ Database connections closed");
}

process.once("SIGINT", async () => {
  await shutdown();
  process.exit(0);
});

process.once("SIGTERM", async () => {
  await shutdown();
  process.exit(0);
});

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
  // MongoDB
  connectDB,
  connectDBTask35,
  connectDBTask36,

  // SQLite
  db,
  task24DB,
  task25DB,

  // MySQL modules
  mysqlDB,
  task28DB,
  task30DB,
  task31DB,
  task32DB,
  task34DB,

  // Task 33 PostgreSQL
  task33DB,
  task33Ready,
  isTask33Available: () => task33Available,

  // MySQL testing
  testMySQLConnection,
  testAllMySQLConnections,

  // Task 33 helpers
  checkDatabaseHealthTask33,
  getDatabaseStatsTask33,
  getCommandCenterMetricsTask33,
  getTraceCountTask33,
  getLastExecutionTask33
};
