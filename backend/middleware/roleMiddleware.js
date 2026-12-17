const { recordAuthAuditEvent } = require("./authAudit");

/**
 * Enforce role against server-verified req.user.role (never trust client-supplied req.headers.role).
 */
function roleMiddleware(role) {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      recordAuthAuditEvent({
        eventType: "auth.token.rejected",
        action: req.method,
        resource: req.originalUrl || req.url,
        outcome: "denied",
        reasonCode: "sign_in_required",
      });
      return res.status(401).json({
        success: false,
        code: "sign_in_required",
        message: "Authentication required",
      });
    }

    if (String(req.user.role).toLowerCase() !== String(role).toLowerCase()) {
      recordAuthAuditEvent({
        eventType: "authz.privilege_escalation_attempt",
        actorId: req.user.id,
        actorRole: req.user.role,
        tenantId: req.user.tenantId || null,
        action: req.method,
        resource: req.originalUrl || req.url,
        outcome: "denied",
        reasonCode: "insufficient_permission",
      });
      return res.status(403).json({
        success: false,
        code: "insufficient_permission",
        message: "Forbidden",
      });
    }

    next();
  };
}

module.exports = roleMiddleware;
