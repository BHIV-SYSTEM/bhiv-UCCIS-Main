const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { recordAuthAuditEvent } = require("./authAudit");

const WILDCARD_ROLES = new Set(["admin", "super_admin"]);
const PASSWORD_CHANGE_EXEMPT_ROUTES = new Set([
  "POST /api/v2/auth/password",
  "POST /api/auth/password",
  "POST /auth/password",
  "GET /api/v2/auth/me",
  "GET /api/auth/me",
  "GET /auth/me",
]);

function normalizeScopeList(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => String(item).trim()).filter(Boolean);
}

function sanitizeCorrelationId(raw) {
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (/^[A-Za-z0-9._-]{1,64}$/.test(trimmed)) {
      return trimmed;
    }
  }
  return crypto.randomUUID();
}

function isWildcardAuthorized(user) {
  const role = String(user?.role || "").toLowerCase();
  const scope = Array.isArray(user?.jurisdictionScope) ? user.jurisdictionScope : [];
  return WILDCARD_ROLES.has(role) && scope.includes("*");
}

function isPasswordChangeExempt(method, originalUrl) {
  const pathOnly = String(originalUrl || "").split("?")[0];
  const key = `${String(method || "GET").toUpperCase()} ${pathOnly}`;
  return PASSWORD_CHANGE_EXEMPT_ROUTES.has(key);
}

/**
 * Verify Bearer JWT server-side (signature, algorithm, expiration, and issuer/audience).
 * Never trust client-supplied role headers or unverified tenant/jurisdiction claims.
 */
exports.requireAuth = (req, res, next) => {
  const correlationId = sanitizeCorrelationId(
    req.headers["x-request-id"] || req.headers["x-correlation-id"]
  );
  const resource = String(req.originalUrl || req.url || "").split("?")[0];

  try {
    const authorization = req.headers.authorization || "";
    const [scheme, token] = authorization.split(" ");

    if (scheme !== "Bearer" || !token) {
      recordAuthAuditEvent({
        eventType: "auth.token.rejected",
        action: req.method,
        resource,
        outcome: "denied",
        reasonCode: "sign_in_required",
        correlationId,
      });
      return res.status(401).json({
        success: false,
        code: "sign_in_required",
        message: "Authentication required",
      });
    }

    const publicKey = process.env.JWT_PUBLIC_KEY;
    const secret = process.env.JWT_SECRET;
    const verificationKey = publicKey || secret;

    if (!verificationKey) {
      console.error("JWT_SECRET / JWT_PUBLIC_KEY is not configured");
      return res.status(500).json({
        success: false,
        code: "auth_not_configured",
        message: "Authentication is not configured",
      });
    }

    if (
      process.env.NODE_ENV === "production" &&
      process.env.REQUIRE_JWT_ISSUER_AUDIENCE === "true" &&
      (!process.env.JWT_ISSUER || !process.env.JWT_AUDIENCE)
    ) {
      console.error("JWT_ISSUER and JWT_AUDIENCE are required in production");
      return res.status(500).json({
        success: false,
        code: "auth_not_configured",
        message: "Authentication issuer/audience is not configured",
      });
    }

    const verifyOptions = {
      algorithms: publicKey ? ["RS256", "ES256"] : ["HS256"],
    };
    if (process.env.JWT_ISSUER) verifyOptions.issuer = process.env.JWT_ISSUER;
    if (process.env.JWT_AUDIENCE) verifyOptions.audience = process.env.JWT_AUDIENCE;

    const decoded = jwt.verify(token, verificationKey, verifyOptions);

    if (!decoded.sub || !decoded.role) {
      recordAuthAuditEvent({
        eventType: "auth.token.rejected",
        action: req.method,
        resource,
        outcome: "denied",
        reasonCode: "invalid_token_claims",
        correlationId,
      });
      return res.status(401).json({
        success: false,
        code: "sign_in_required",
        message: "Invalid authentication token",
      });
    }

    // Validate requested X-Tenant-Id against token memberships (fail-closed if tenants array is present or required)
    const requestedTenant = req.headers["x-tenant-id"] ? String(req.headers["x-tenant-id"]).trim() : null;
    const hasTenantsClaim = Array.isArray(decoded.tenants);
    const tokenTenants = normalizeScopeList(decoded.tenants);

    if (process.env.REQUIRE_TENANT_MEMBERSHIP === "true" && (!requestedTenant || !hasTenantsClaim)) {
      recordAuthAuditEvent({
        eventType: "authz.denied.tenant",
        actorId: decoded.sub,
        actorRole: decoded.role,
        tenantId: requestedTenant,
        action: req.method,
        resource,
        outcome: "denied",
        reasonCode: "not_a_member",
        correlationId,
      });
      return res.status(403).json({
        success: false,
        code: "not_a_member",
        message: "Tenant membership is required",
      });
    }

    if (requestedTenant && hasTenantsClaim && !tokenTenants.includes(requestedTenant)) {
      recordAuthAuditEvent({
        eventType: "authz.denied.tenant",
        actorId: decoded.sub,
        actorRole: decoded.role,
        tenantId: requestedTenant,
        action: req.method,
        resource,
        outcome: "denied",
        reasonCode: "not_a_member",
        correlationId,
      });
      return res.status(403).json({
        success: false,
        code: "not_a_member",
        message: "You are not a member of this organisation",
      });
    }

    const jurisdictionScope = normalizeScopeList(
      decoded.jurisdiction_ids || (decoded.jurisdiction_id ? [decoded.jurisdiction_id] : [])
    );

    if (decoded.must_change_password === true && !isPasswordChangeExempt(req.method, req.originalUrl || req.url)) {
      recordAuthAuditEvent({
        eventType: "authz.denied.password_change_required",
        actorId: decoded.sub,
        actorRole: decoded.role,
        tenantId: requestedTenant || decoded.tenant_id || null,
        action: req.method,
        resource,
        outcome: "denied",
        reasonCode: "password_change_required",
        correlationId,
      });
      return res.status(403).json({
        success: false,
        code: "password_change_required",
        message: "Password change is required before continuing",
      });
    }

    req.user = {
      id: String(decoded.sub),
      role: String(decoded.role),
      tenantId: requestedTenant || (decoded.tenant_id ? String(decoded.tenant_id) : null),
      jurisdictionScope,
      correlationId,
    };

    if (process.env.AUTH_AUDIT_LOG_SUCCESS === "true") {
      recordAuthAuditEvent({
        eventType: "auth.token.verified",
        actorId: req.user.id,
        actorRole: req.user.role,
        tenantId: req.user.tenantId,
        action: req.method,
        resource,
        outcome: "allowed",
        correlationId,
      });
    }

    next();
  } catch (error) {
    const isExpired = error && error.name === "TokenExpiredError";
    const reasonCode = isExpired ? "token_expired" : "sign_in_required";

    recordAuthAuditEvent({
      eventType: isExpired ? "auth.token.expired" : "auth.token.rejected",
      action: req.method,
      resource,
      outcome: "denied",
      reasonCode,
      correlationId,
    });

    return res.status(401).json({
      success: false,
      code: reasonCode,
      message: isExpired ? "Authentication token has expired" : "Invalid or expired token",
    });
  }
};

exports.allowRoles = (...roles) => (req, res, next) => {
  const normalizedAllowed = roles.map((r) => String(r).toLowerCase());
  const userRole = String(req.user?.role || "").toLowerCase();

  if (!req.user || !normalizedAllowed.includes(userRole)) {
    recordAuthAuditEvent({
      eventType: "authz.privilege_escalation_attempt",
      actorId: req.user?.id || null,
      actorRole: req.user?.role || null,
      tenantId: req.user?.tenantId || null,
      action: req.method,
      resource: String(req.originalUrl || req.url || "").split("?")[0],
      outcome: "denied",
      reasonCode: "insufficient_permission",
      correlationId: req.user?.correlationId || null,
    });

    return res.status(403).json({
      success: false,
      code: "insufficient_permission",
      message: "You do not have permission to access this resource",
    });
  }

  next();
};

/**
 * Fail-closed jurisdiction boundary enforcement using req.user.jurisdictionScope from validated JWT.
 * Empty scope or unresolved target jurisdiction is denied unless user is an explicit wildcard admin.
 */
exports.requireJurisdiction = (resolveTargetJurisdiction) => async (req, res, next) => {
  try {
    if (isWildcardAuthorized(req.user)) {
      return next();
    }

    const scope = Array.isArray(req.user?.jurisdictionScope) ? req.user.jurisdictionScope : [];
    const targetJurisdiction = await Promise.resolve(resolveTargetJurisdiction(req));

    const normalizedScope = scope
      .filter((j) => j !== "*")
      .map((j) => j.toLowerCase());
    const normalizedTarget = targetJurisdiction ? String(targetJurisdiction).trim().toLowerCase() : "";

    if (normalizedScope.length === 0 || !normalizedTarget || !normalizedScope.includes(normalizedTarget)) {
      recordAuthAuditEvent({
        eventType: "authz.denied.jurisdiction",
        actorId: req.user?.id || null,
        actorRole: req.user?.role || null,
        tenantId: req.user?.tenantId || null,
        jurisdictionId: targetJurisdiction || null,
        action: req.method,
        resource: String(req.originalUrl || req.url || "").split("?")[0],
        outcome: "denied",
        reasonCode: "jurisdiction_denied",
        correlationId: req.user?.correlationId || null,
      });

      return res.status(403).json({
        success: false,
        code: "jurisdiction_denied",
        message: "Access denied for this jurisdiction",
      });
    }

    return next();
  } catch (err) {
    return next(err);
  }
};

exports.isWildcardAuthorized = isWildcardAuthorized;
