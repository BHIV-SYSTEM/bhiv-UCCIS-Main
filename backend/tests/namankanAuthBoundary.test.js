const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const express = require("express");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = "test-only-ephemeral-secret-not-for-prod";
process.env.JWT_ISSUER = "bhiv-uccis-test";
process.env.JWT_AUDIENCE = "nagarpranali-api";

const { requireAuth, allowRoles, requireJurisdiction } = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const {
  recordAuthAuditEvent,
  getAuditEvents,
  clearAuditEventsForTest,
  MAX_IN_MEMORY_EVENTS,
} = require("../middleware/authAudit");
const CivicComplaint = require("../models/CivicComplaint");
const NagarpranaliArtifact = require("../models/NagarpranaliArtifact");
const complaintRoutes = require("../api/nagarpranali/complaint.routes");

function signToken(payload, options = {}, secret = process.env.JWT_SECRET) {
  return jwt.sign(payload, secret, {
    issuer: process.env.JWT_ISSUER,
    audience: process.env.JWT_AUDIENCE,
    expiresIn: "1h",
    ...options,
  });
}

function createTestServer() {
  const app = express();
  app.use(express.json());
  app.use("/api/nagarpranali", complaintRoutes);
  app.post("/api/v2/auth/password", requireAuth, (req, res) => {
    res.json({ success: true, changedFor: req.user.id });
  });
  app.get("/api/v2/auth/me", requireAuth, (req, res) => {
    res.json({ success: true, user: req.user });
  });
  app.get("/api/operations/run", requireAuth, allowRoles("admin"), (req, res) => {
    res.json({ success: true, executedBy: req.user.id });
  });
  app.get("/api/test/role-header-spoof", requireAuth, roleMiddleware("admin"), (req, res) => {
    res.json({ success: true });
  });
  app.get(
    "/api/test/jurisdiction/:ward",
    requireAuth,
    requireJurisdiction((req) => (req.params.ward === "unresolved" ? null : req.params.ward)),
    (req, res) => res.json({ success: true, ward: req.params.ward })
  );
  return app;
}

async function requestJson(server, method, path, { token, headers = {}, body } = {}) {
  const addr = server.address();
  const reqHeaders = { ...headers };
  if (token) reqHeaders.Authorization = `Bearer ${token}`;
  if (body !== undefined) reqHeaders["Content-Type"] = "application/json";

  const res = await fetch(`http://127.0.0.1:${addr.port}${path}`, {
    method,
    headers: reqHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, body: json };
}

test("Namankan / Gov-Ops Auth Boundary — 22 Security & Regression Cases", async (t) => {
  const origFind = CivicComplaint.find;
  const origFindById = CivicComplaint.findById;
  const origFindOne = CivicComplaint.findOne;
  const origArtifactFindOne = NagarpranaliArtifact.findOne;

  CivicComplaint.find = (filter) => ({
    sort: () => ({
      limit: () => ({
        lean: async () => [{ _id: "c-1", ward: "Ward-A", filterApplied: filter }],
      }),
    }),
  });

  CivicComplaint.findById = (id) => {
    const doc =
      id === "comp-ward-b"
        ? { _id: "comp-ward-b", ward: "Ward-B", status: "Submitted", save: async () => {} }
        : id === "comp-ward-a"
          ? { _id: "comp-ward-a", ward: "Ward-A", status: "Submitted", save: async () => {} }
          : null;
    if (doc) {
      doc.select = () => ({ lean: async () => ({ _id: doc._id, ward: doc.ward }) });
    }
    return Object.assign(Promise.resolve(doc), {
      select: () => ({ lean: async () => (doc ? { _id: doc._id, ward: doc.ward } : null) }),
    });
  };

  CivicComplaint.findOne = ({ complaintNumber, citizenEmail }) => ({
    select: () => ({
      lean: async () => {
        if (complaintNumber === "NP-001" && citizenEmail === "citizen@example.com") {
          return {
            complaintNumber: "NP-001",
            category: "Water complaint",
            location: "Main Road",
            ward: "Ward-A",
            status: "Submitted",
            priority: "Normal",
          };
        }
        return null;
      },
    }),
  });

  NagarpranaliArtifact.findOne = ({ artifact_id }) => ({
    lean: async () => {
      if (artifact_id === "art-ward-a") {
        return { artifact_id: "art-ward-a", complaint_id: "comp-ward-a", payload: { ward: "Ward-A" } };
      }
      if (artifact_id === "art-ward-b") {
        return { artifact_id: "art-ward-b", complaint_id: "comp-ward-b", payload: { ward: "Ward-B" } };
      }
      return null;
    },
  });

  const app = createTestServer();
  const server = await new Promise((resolve) => {
    const s = http.createServer(app);
    s.listen(0, "127.0.0.1", () => resolve(s));
  });

  t.after(async () => {
    CivicComplaint.find = origFind;
    CivicComplaint.findById = origFindById;
    CivicComplaint.findOne = origFindOne;
    NagarpranaliArtifact.findOne = origArtifactFindOne;
    delete process.env.REQUIRE_TENANT_MEMBERSHIP;
    await new Promise((resolve) => server.close(resolve));
  });

  await t.test("1. Valid officer access succeeds (200)", async () => {
    clearAuditEventsForTest();
    const token = signToken({
      sub: "off-1",
      role: "officer",
      tenants: ["government"],
      jurisdiction_ids: ["Ward-A"],
    });
    const res = await requestJson(server, "GET", "/api/nagarpranali/complaints", {
      token,
      headers: { "X-Tenant-Id": "government" },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  await t.test("2. Missing token returns 401 sign_in_required + audit", async () => {
    clearAuditEventsForTest();
    const res = await requestJson(server, "GET", "/api/nagarpranali/complaints");
    assert.equal(res.status, 401);
    assert.equal(res.body.code, "sign_in_required");
    assert.equal(getAuditEvents()[0].event_type, "auth.token.rejected");
  });

  await t.test("3. Invalid JWT signature returns 401 sign_in_required", async () => {
    clearAuditEventsForTest();
    const badSig = signToken({ sub: "off-1", role: "officer" }, {}, "wrong-secret-key");
    const res = await requestJson(server, "GET", "/api/nagarpranali/complaints", { token: badSig });
    assert.equal(res.status, 401);
    assert.equal(res.body.code, "sign_in_required");
  });

  await t.test("4. Expired JWT returns 401 token_expired + audit", async () => {
    clearAuditEventsForTest();
    const expired = signToken({ sub: "off-1", role: "officer" }, { expiresIn: "-10s" });
    const res = await requestJson(server, "GET", "/api/nagarpranali/complaints", { token: expired });
    assert.equal(res.status, 401);
    assert.equal(res.body.code, "token_expired");
    assert.equal(getAuditEvents()[0].event_type, "auth.token.expired");
  });

  await t.test("5. Wrong issuer returns 401 sign_in_required", async () => {
    const wrongIss = signToken({ sub: "off-1", role: "officer" }, { issuer: "untrusted-idp" });
    const res = await requestJson(server, "GET", "/api/nagarpranali/complaints", { token: wrongIss });
    assert.equal(res.status, 401);
    assert.equal(res.body.code, "sign_in_required");
  });

  await t.test("6. Wrong audience returns 401 sign_in_required", async () => {
    const wrongAud = signToken({ sub: "off-1", role: "officer" }, { audience: "other-service" });
    const res = await requestJson(server, "GET", "/api/nagarpranali/complaints", { token: wrongAud });
    assert.equal(res.status, 401);
    assert.equal(res.body.code, "sign_in_required");
  });

  await t.test("7. Missing identity claims (sub or role) returns 401 + invalid_token_claims audit", async () => {
    clearAuditEventsForTest();
    const noRole = signToken({ sub: "off-1" });
    const res = await requestJson(server, "GET", "/api/nagarpranali/complaints", { token: noRole });
    assert.equal(res.status, 401);
    assert.equal(getAuditEvents()[0].reason_code, "invalid_token_claims");
  });

  await t.test("8. Citizen attempting staff access returns 403 insufficient_permission", async () => {
    clearAuditEventsForTest();
    const citizen = signToken({ sub: "cit-1", role: "citizen", jurisdiction_ids: ["Ward-A"] });
    const res = await requestJson(server, "GET", "/api/nagarpranali/complaints", { token: citizen });
    assert.equal(res.status, 403);
    assert.equal(res.body.code, "insufficient_permission");
  });

  await t.test("9. Role-header spoofing (req.headers.role=admin) is rejected (403)", async () => {
    const officer = signToken({ sub: "off-1", role: "officer" });
    const res = await requestJson(server, "GET", "/api/test/role-header-spoof", {
      token: officer,
      headers: { role: "admin" },
    });
    assert.equal(res.status, 403);
    assert.equal(res.body.code, "insufficient_permission");
  });

  await t.test("10. Officer attempting admin access (/api/operations/run) returns 403", async () => {
    const officer = signToken({ sub: "off-1", role: "officer" });
    const res = await requestJson(server, "GET", "/api/operations/run", { token: officer });
    assert.equal(res.status, 403);
    assert.equal(res.body.code, "insufficient_permission");
  });

  await t.test("11. Cross-tenant access returns 403 not_a_member", async () => {
    const officer = signToken({ sub: "off-1", role: "officer", tenants: ["tenant-a"] });
    const res = await requestJson(server, "GET", "/api/nagarpranali/complaints", {
      token: officer,
      headers: { "X-Tenant-Id": "tenant-b" },
    });
    assert.equal(res.status, 403);
    assert.equal(res.body.code, "not_a_member");
  });

  await t.test("12. Missing tenant membership (empty tenants array or required flag) returns 403 not_a_member", async () => {
    const emptyTenants = signToken({ sub: "off-1", role: "officer", tenants: [] });
    const res1 = await requestJson(server, "GET", "/api/nagarpranali/complaints", {
      token: emptyTenants,
      headers: { "X-Tenant-Id": "tenant-a" },
    });
    assert.equal(res1.status, 403);
    assert.equal(res1.body.code, "not_a_member");

    process.env.REQUIRE_TENANT_MEMBERSHIP = "true";
    const noTenantsClaim = signToken({ sub: "off-1", role: "officer" });
    const res2 = await requestJson(server, "GET", "/api/nagarpranali/complaints", {
      token: noTenantsClaim,
    });
    delete process.env.REQUIRE_TENANT_MEMBERSHIP;
    assert.equal(res2.status, 403);
    assert.equal(res2.body.code, "not_a_member");
  });

  await t.test("13. Cross-jurisdiction access via requireJurisdiction returns 403 jurisdiction_denied", async () => {
    const wardA = signToken({ sub: "off-1", role: "officer", jurisdiction_ids: ["Ward-A"] });
    const res = await requestJson(server, "GET", "/api/test/jurisdiction/Ward-B", { token: wardA });
    assert.equal(res.status, 403);
    assert.equal(res.body.code, "jurisdiction_denied");
  });

  await t.test("14. Empty jurisdiction scope fails closed (403 jurisdiction_denied)", async () => {
    const noScope = signToken({ sub: "off-1", role: "officer", jurisdiction_ids: [] });
    const listRes = await requestJson(server, "GET", "/api/nagarpranali/complaints", { token: noScope });
    assert.equal(listRes.status, 403);
    assert.equal(listRes.body.code, "jurisdiction_denied");

    const routeRes = await requestJson(server, "GET", "/api/test/jurisdiction/Ward-A", { token: noScope });
    assert.equal(routeRes.status, 403);
    assert.equal(routeRes.body.code, "jurisdiction_denied");
  });

  await t.test("15. Unresolved target jurisdiction fails closed (403 jurisdiction_denied)", async () => {
    const wardA = signToken({ sub: "off-1", role: "officer", jurisdiction_ids: ["Ward-A"] });
    const res = await requestJson(server, "GET", "/api/test/jurisdiction/unresolved", { token: wardA });
    assert.equal(res.status, 403);
    assert.equal(res.body.code, "jurisdiction_denied");
  });

  await t.test("16. Wildcard authorization: admin with '*' allowed; officer with '*' denied (403)", async () => {
    const adminWild = signToken({ sub: "adm-1", role: "admin", jurisdiction_ids: ["*"] });
    const admRes = await requestJson(server, "GET", "/api/test/jurisdiction/Ward-B", { token: adminWild });
    assert.equal(admRes.status, 200);

    const officerWild = signToken({ sub: "off-1", role: "officer", jurisdiction_ids: ["*"] });
    const offRes = await requestJson(server, "GET", "/api/test/jurisdiction/Ward-B", { token: officerWild });
    assert.equal(offRes.status, 403);
    assert.equal(offRes.body.code, "jurisdiction_denied");
  });

  await t.test("17. Password-change-required blocks ops & query-string bypass, allows exact /auth/password & /auth/me", async () => {
    const mustChange = signToken({ sub: "off-2", role: "officer", must_change_password: true });

    const bypassAttempt = await requestJson(
      server,
      "GET",
      "/api/nagarpranali/complaints?next=/auth/me",
      { token: mustChange }
    );
    assert.equal(bypassAttempt.status, 403);
    assert.equal(bypassAttempt.body.code, "password_change_required");

    const meRes = await requestJson(server, "GET", "/api/v2/auth/me", { token: mustChange });
    assert.equal(meRes.status, 200);

    const pwRes = await requestJson(server, "POST", "/api/v2/auth/password", { token: mustChange });
    assert.equal(pwRes.status, 200);
  });

  await t.test("18. Cross-ward complaint update denied (403 jurisdiction_denied)", async () => {
    const wardA = signToken({ sub: "off-1", role: "officer", jurisdiction_ids: ["Ward-A"] });
    const res = await requestJson(server, "PATCH", "/api/nagarpranali/complaints/comp-ward-b", {
      token: wardA,
      body: { status: "Resolved" },
    });
    assert.equal(res.status, 403);
    assert.equal(res.body.code, "jurisdiction_denied");
  });

  await t.test("19. Cross-ward artifact retrieval denied (403); matching ward allowed (200)", async () => {
    const wardA = signToken({ sub: "off-1", role: "officer", jurisdiction_ids: ["Ward-A"] });

    const denied = await requestJson(server, "GET", "/api/nagarpranali/artifacts/art-ward-b", {
      token: wardA,
    });
    assert.equal(denied.status, 403);
    assert.equal(denied.body.code, "jurisdiction_denied");

    const allowed = await requestJson(server, "GET", "/api/nagarpranali/artifacts/art-ward-a", {
      token: wardA,
    });
    assert.equal(allowed.status, 200);
    assert.equal(allowed.body.artifact.artifact_id, "art-ward-a");
  });

  await t.test("20. Audit event creation, immutability, and zero token leakage", async () => {
    clearAuditEventsForTest();
    const secretToken = signToken({ sub: "off-1", role: "officer" }, { expiresIn: "-5s" });
    await requestJson(server, "GET", "/api/nagarpranali/complaints", {
      token: secretToken,
      headers: { "x-correlation-id": "corr-123_abc" },
    });

    const events = getAuditEvents();
    assert.equal(events.length, 1);
    assert.match(events[0].event_id, /^[0-9a-f-]{36}$/i);
    assert.ok(!Number.isNaN(Date.parse(events[0].timestamp_utc)));
    assert.equal(events[0].correlation_id, "corr-123_abc");
    assert.equal(Object.isFrozen(events[0]), true);
    assert.equal(JSON.stringify(events[0]).includes(secretToken), false);
  });

  await t.test("21. Audit retention caps at MAX_IN_MEMORY_EVENTS (1000 FIFO)", async () => {
    clearAuditEventsForTest();
    for (let i = 0; i < MAX_IN_MEMORY_EVENTS + 25; i += 1) {
      recordAuthAuditEvent({
        eventType: "auth.test.retention",
        actorId: `u-${i}`,
        outcome: "allowed",
      });
    }
    const events = getAuditEvents();
    assert.equal(events.length, MAX_IN_MEMORY_EVENTS);
    assert.equal(events[0].actor_id, "u-25");
    assert.equal(events[events.length - 1].actor_id, `u-${MAX_IN_MEMORY_EVENTS + 24}`);
  });

  await t.test("22. Public complaint tracking requires matching email and exposes only approved fields", async () => {
    const missingEmail = await requestJson(server, "GET", "/api/nagarpranali/track/NP-001");
    assert.equal(missingEmail.status, 400);

    const wrongEmail = await requestJson(
      server,
      "GET",
      "/api/nagarpranali/track/NP-001?email=other@example.com"
    );
    assert.equal(wrongEmail.status, 404);

    const valid = await requestJson(
      server,
      "GET",
      "/api/nagarpranali/track/NP-001?email=citizen@example.com"
    );
    assert.equal(valid.status, 200);
    assert.equal(valid.body.complaint.complaintNumber, "NP-001");
    assert.equal(valid.body.complaint.citizenEmail, undefined);
    assert.equal(valid.body.complaint.citizenPhone, undefined);
  });
});
