const jwt = require("jsonwebtoken");
const { recordAuthAuditEvent } = require("./authAudit");

function normalizeScopeList(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => String(item).trim()).filter(Boolean);
}

/**
 * Verify Bearer JWT server-side (signature, expiration, and optional issuer/audience).
 * Never trust client-supplied role headers or unverified tenant/jurisdiction claims.
 */
exports.requireAuth = (req, res, next) => {
  const correlationId = req.headers["x-request-id"] || req.headers["x-correlation-id"] || null;
  const resource = req.originalUrl || req.url;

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

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not configured");
      return res.status(500).json({
        success: false,
        code: "auth_not_configured",
        message: "Authentication is not configured",
      });
    }

    const verifyOptions = {};
    if (process.env.JWT_ISSUER) verifyOptions.issuer = process.env.JWT_ISSUER;
    if (process.env.JWT_AUDIENCE) verifyOptions.audience = process.env.JWT_AUDIENCE;

    const decoded = jwt.verify(token, process.env.JWT_SECRET, verifyOptions);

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

    // Validate requested X-Tenant-Id against token memberships if present
    const requestedTenant = req.headers["x-tenant-id"] ? String(req.headers["x-tenant-id"]).trim() : null;
    const tokenTenants = normalizeScopeList(decoded.tenants);
    if (requestedTenant && tokenTenants.length > 0 && !tokenTenants.includes(requestedTenant)) {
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

    if (decoded.must_change_password === true && !resource.includes("/auth/password") && !resource.includes("/auth/me")) {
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
      id: decoded.sub,
      role: String(decoded.role),
      tenantId: requestedTenant || (decoded.tenant_id ? String(decoded.tenant_id) : null),
      jurisdictionScope,
      correlationId,
    };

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
      resource: req.originalUrl || req.url,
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
 * Enforce jurisdiction boundary server-side using req.user.jurisdictionScope from validated JWT.
 */
exports.requireJurisdiction = (resolveTargetJurisdiction) => async (req, res, next) => {
  try {
    const scope = Array.isArray(req.user?.jurisdictionScope) ? req.user.jurisdictionScope : [];
    if (scope.includes("*")) {
      return next();
    }

    const targetJurisdiction = await Promise.resolve(resolveTargetJurisdiction(req));
    if (!targetJurisdiction) {
      return next();
    }

    const normalizedScope = scope.map((j) => j.toLowerCase());
    const normalizedTarget = String(targetJurisdiction).trim().toLowerCase();

    if (!normalizedScope.includes(normalizedTarget)) {
      recordAuthAuditEvent({
        eventType: "authz.denied.jurisdiction",
        actorId: req.user?.id || null,
        actorRole: req.user?.role || null,
        tenantId: req.user?.tenantId || null,
        jurisdictionId: targetJurisdiction,
        action: req.method,
        resource: req.originalUrl || req.url,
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
