const crypto = require("crypto");

const MAX_IN_MEMORY_EVENTS = 1000;
const auditEvents = [];

/**
 * Record an append-only security audit event on the backend server.
 * Never log raw tokens, passwords, or secrets.
 */
function recordAuthAuditEvent({
  eventType,
  actorId = null,
  actorRole = null,
  tenantId = null,
  jurisdictionId = null,
  action = null,
  resource = null,
  outcome,
  reasonCode = null,
  correlationId = null,
}) {
  const entry = Object.freeze({
    event_id: crypto.randomUUID(),
    timestamp_utc: new Date().toISOString(),
    event_type: eventType,
    actor_id: actorId ? String(actorId) : null,
    actor_role: actorRole ? String(actorRole) : null,
    tenant_id: tenantId ? String(tenantId) : null,
    jurisdiction_id: jurisdictionId ? String(jurisdictionId) : null,
    action: action ? String(action) : null,
    resource: resource ? String(resource) : null,
    outcome,
    reason_code: reasonCode ? String(reasonCode) : null,
    correlation_id: correlationId ? String(correlationId) : null,
  });

  if (auditEvents.length >= MAX_IN_MEMORY_EVENTS) {
    auditEvents.shift();
  }
  auditEvents.push(entry);

  if (process.env.AUTH_AUDIT_LOG_STDOUT === "true") {
    console.info("[AUTH_AUDIT]", JSON.stringify(entry));
  }

  return entry;
}

function getAuditEvents() {
  return auditEvents.map((e) => Object.freeze({ ...e }));
}

function clearAuditEventsForTest() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("clearAuditEventsForTest is disabled in production");
  }
  auditEvents.length = 0;
}

module.exports = {
  recordAuthAuditEvent,
  getAuditEvents,
  clearAuditEventsForTest,
  MAX_IN_MEMORY_EVENTS,
};
