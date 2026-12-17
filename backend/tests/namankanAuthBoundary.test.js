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
const { getAuditEvents, clearAuditEventsForTest } = require("../middleware/authAudit");
const CivicComplaint = require("../models/CivicComplaint");
const complaintRoutes = require("../api/nagarpranali/complaint.routes");

function signToken(payload, options = {}) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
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
  app.get("/api/operations/run", requireAuth, allowRoles("admin"), (req, res) => {
    res.json({ success: true, executedBy: req.user.id });
  });
  app.get("/api/test/role-header-spoof", requireAuth, roleMiddleware("admin"), (req, res) => {
    res.json({ success: true });
  });
  app.get(
    "/api/test/jurisdiction/:ward",
    requireAuth,
    requireJurisdiction((req) => req.params.ward),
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

test("Namankan / Gov-Ops Auth Boundary — 5 Mandatory Security Cases", async (t) => {
  // Stub CivicComplaint DB calls for isolated boundary testing without external MongoDB
  const origFind = CivicComplaint.find;
  const origFindById = CivicComplaint.findById;

  CivicComplaint.find = (filter) => ({
    sort: () => ({
      limit: () => ({
        lean: async () => [{ _id: "c-1", ward: "Ward-A", filterApplied: filter }],
      }),
    }),
  });

  CivicComplaint.findById = async (id) => {
    if (id === "comp-ward-b") {
      return { _id: "comp-ward-b", ward: "Ward-B", status: "Submitted", save: async () => {} };
    }
    if (id === "comp-ward-a") {
      return { _id: "comp-ward-a", ward: "Ward-A", status: "Submitted", save: async () => {} };
    }
    return null;
  };

  const app = createTestServer();
  const server = await new Promise((resolve) => {
    const s = http.createServer(app);
    s.listen(0, "127.0.0.1", () => resolve(s));
  });

  t.after(async () => {
    CivicComplaint.find = origFind;
    CivicComplaint.findById = origFindById;
    await new Promise((resolve) => server.close(resolve));
  });

  await t.test("1. Authorised access: valid officer + matching jurisdiction succeeds (200)", async () => {
    clearAuditEventsForTest();
    const token = signToken({
      sub: "off-1",
      role: "officer",
      tenants: ["government"],
      jurisdiction_ids: ["Ward-A"],
    });

    const listRes = await requestJson(server, "GET", "/api/nagarpranali/complaints", {
      token,
      headers: { "X-Tenant-Id": "government" },
    });
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.success, true);
    assert.deepEqual(listRes.body.complaints[0].filterApplied.ward, { $in: ["Ward-A"] });

    const patchRes = await requestJson(server, "PATCH", "/api/nagarpranali/complaints/comp-ward-a", {
      token,
      headers: { "X-Tenant-Id": "government" },
      body: { status: "In Progress" },
    });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.success, true);
  });

  await t.test("2. Unauthorised access: missing token is rejected (401 sign_in_required) + audited", async () => {
    clearAuditEventsForTest();
    const res = await requestJson(server, "GET", "/api/nagarpranali/complaints");
    assert.equal(res.status, 401);
    assert.equal(res.body.code, "sign_in_required");

    const events = getAuditEvents();
    assert.equal(events.length, 1);
    assert.equal(events[0].event_type, "auth.token.rejected");
    assert.equal(events[0].outcome, "denied");
  });

  await t.test("3. Privilege escalation attempts: citizen & header-spoof & officer->admin blocked (403) + audited", async () => {
    clearAuditEventsForTest();
    const citizenToken = signToken({ sub: "cit-1", role: "citizen" });
    const officerToken = signToken({ sub: "off-1", role: "officer" });

    // Citizen trying staff complaint list
    const citList = await requestJson(server, "GET", "/api/nagarpranali/complaints", { token: citizenToken });
    assert.equal(citList.status, 403);
    assert.equal(citList.body.code, "insufficient_permission");

    // Citizen trying staff complaint update
    const citPatch = await requestJson(server, "PATCH", "/api/nagarpranali/complaints/comp-ward-a", {
      token: citizenToken,
      body: { status: "Resolved" },
    });
    assert.equal(citPatch.status, 403);

    // Officer spoofing `role: admin` HTTP header against roleMiddleware("admin")
    const headerSpoof = await requestJson(server, "GET", "/api/test/role-header-spoof", {
      token: officerToken,
      headers: { role: "admin" },
    });
    assert.equal(headerSpoof.status, 403);
    assert.equal(headerSpoof.body.code, "insufficient_permission");

    // Officer calling admin-only /api/operations/run
    const opRun = await requestJson(server, "GET", "/api/operations/run", { token: officerToken });
    assert.equal(opRun.status, 403);

    const events = getAuditEvents();
    assert.equal(events.filter((e) => e.event_type === "authz.privilege_escalation_attempt").length, 4);
  });

  await t.test("4. Expired credentials: expired JWT rejected (401 token_expired) + audited", async () => {
    clearAuditEventsForTest();
    const expiredToken = signToken({ sub: "off-1", role: "officer" }, { expiresIn: "-10s" });
    const res = await requestJson(server, "GET", "/api/nagarpranali/complaints", { token: expiredToken });
    assert.equal(res.status, 401);
    assert.equal(res.body.code, "token_expired");

    const events = getAuditEvents();
    assert.equal(events[0].event_type, "auth.token.expired");
  });

  await t.test("5. Jurisdiction & tenant boundaries: cross-ward, cross-tenant & password_change_required blocked (403) + audited", async () => {
    clearAuditEventsForTest();
    const wardAOfficer = signToken({
      sub: "off-1",
      role: "officer",
      tenants: ["tenant-a"],
      jurisdiction_ids: ["Ward-A"],
    });

    // Cross-jurisdiction PATCH on Ward-B complaint
    const crossWard = await requestJson(server, "PATCH", "/api/nagarpranali/complaints/comp-ward-b", {
      token: wardAOfficer,
      headers: { "X-Tenant-Id": "tenant-a" },
      body: { status: "Resolved" },
    });
    assert.equal(crossWard.status, 403);
    assert.equal(crossWard.body.code, "jurisdiction_denied");

    // Route-level requireJurisdiction check
    const routeWard = await requestJson(server, "GET", "/api/test/jurisdiction/Ward-B", {
      token: wardAOfficer,
      headers: { "X-Tenant-Id": "tenant-a" },
    });
    assert.equal(routeWard.status, 403);
    assert.equal(routeWard.body.code, "jurisdiction_denied");

    // Cross-tenant header check
    const crossTenant = await requestJson(server, "GET", "/api/nagarpranali/complaints", {
      token: wardAOfficer,
      headers: { "X-Tenant-Id": "tenant-b" },
    });
    assert.equal(crossTenant.status, 403);
    assert.equal(crossTenant.body.code, "not_a_member");

    // First sign-in must_change_password enforcement
    const mustChangeToken = signToken({ sub: "off-2", role: "officer", must_change_password: true });
    const blockedFirstLogin = await requestJson(server, "GET", "/api/nagarpranali/complaints", {
      token: mustChangeToken,
    });
    assert.equal(blockedFirstLogin.status, 403);
    assert.equal(blockedFirstLogin.body.code, "password_change_required");

    const events = getAuditEvents();
    assert.equal(events.filter((e) => e.event_type === "authz.denied.jurisdiction").length, 2);
    assert.equal(events.filter((e) => e.event_type === "authz.denied.tenant").length, 1);
    assert.equal(events.filter((e) => e.event_type === "authz.denied.password_change_required").length, 1);
  });
});
