import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  Database,
  Layers,
  LogOut,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Trees,
  Truck,
} from "lucide-react";
import "./EcosystemShell.css";

export const STATUS_META = {
  LIVE: { label: "LIVE", className: "eco-badge--live" },
  PARTIAL: { label: "PARTIAL", className: "eco-badge--partial" },
  SIMULATED: { label: "SIMULATED", className: "eco-badge--simulated" },
  BLOCKED: { label: "BLOCKED / UNVERIFIED", className: "eco-badge--blocked" },
};

export function ProvenanceBadge({
  status = "SIMULATED",
  source = "Local UI State",
  freshness,
  compact = false,
}) {
  const meta = STATUS_META[status] || STATUS_META.UNVERIFIED || STATUS_META.BLOCKED;
  const displayTime = freshness || "Snapshot";

  return (
    <div
      className={`eco-provenance ${compact ? "eco-provenance--compact" : ""}`}
      title={`Status: ${meta.label} | Source: ${source} | Freshness: ${displayTime}`}
    >
      <span className={`eco-badge ${meta.className}`}>{meta.label}</span>
      <span className="eco-prov-meta">
        <Database size={12} />
        <span>{source}</span>
      </span>
      <span className="eco-prov-meta">
        <Clock size={12} />
        <span>{displayTime}</span>
      </span>
    </div>
  );
}

const URBAN_JURISDICTIONS = [
  "Mumbai · Ward A (Colaba)",
  "Pune · Shivajinagar Ward",
  "Nagpur · Dharampeth Zone",
  "Nashik · Panchavati Ward",
  "Thane · Sector 7 East",
];

const RURAL_JURISDICTIONS = [
  "Pune > Haveli > Wagholi GP > Wagholi",
  "Nashik > Igatpuri > Ghoti GP > Ghoti Bk",
  "Kolhapur > Karvir > Uchgaon GP > Uchgaon",
  "Nagpur > Hingna > Wanadongri GP > Wanadongri",
];

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
}

export default function EcosystemShell({
  roleLabel,
  title,
  subtitle,
  domainMode = "urban",
  jurisdiction,
  onJurisdictionChange,
  children,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getStoredUser();

  const [localJurisdiction, setLocalJurisdiction] = useState(
    domainMode === "rural" ? RURAL_JURISDICTIONS[0] : URBAN_JURISDICTIONS[0]
  );
  const [suiteOpen, setSuiteOpen] = useState(false);

  const activeJurisdiction = jurisdiction || localJurisdiction;
  const setActiveJurisdiction = onJurisdictionChange || setLocalJurisdiction;
  const jurisdictionList =
    domainMode === "rural" ? RURAL_JURISDICTIONS : URBAN_JURISDICTIONS;

  const userRole = String(user.role || roleLabel || "staff").toLowerCase();
  const isSuperAdmin = userRole === "super_admin";
  const isStaff = !["citizen", ""].includes(userRole);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  }

  const navLinks = [
    {
      label: "Role Home",
      path:
        isSuperAdmin
          ? "/command-center"
          : userRole === "admin" || userRole === "director" || userRole === "eo"
          ? "/role-dashboard/admin"
          : userRole === "manager"
          ? "/role-dashboard/manager"
          : ["ground_worker", "operator", "field_agent", "field_worker", "cleaning_crew"].includes(userRole)
          ? "/role-dashboard/ground-worker"
          : "/role-dashboard/citizen",
      Icon: Compass,
      visible: true,
    },
    {
      label: "Nagarpranali Urban & Rural",
      path: "/nagarpranali/workspace",
      Icon: domainMode === "rural" ? Trees : Building2,
      visible: true,
    },
    {
      label: "Complaint Register",
      path: "/nagarpranali/operations",
      Icon: Truck,
      visible: isStaff,
    },
    {
      label: "Command Center",
      path: "/command-center",
      Icon: ShieldAlert,
      visible: isSuperAdmin,
    },
  ].filter((item) => item.visible);

  return (
    <div className="eco-shell">
      {/* BIQOS IDENTITY & JURISDICTION BAR */}
      <header className="eco-header">
        <div className="eco-header-left">
          <div className="eco-brand-badge">N+</div>
          <div>
            <div className="eco-brand-title">
              <strong>NAGARPRANALI</strong>
              <span className="eco-biqos-pill">
                <Layers size={12} />
                <span>BIQOS Context</span>
              </span>
            </div>
            <small className="eco-brand-sub">
              BHIV Civic Operations · Role &amp; Jurisdiction Governed
            </small>
          </div>
        </div>

        <nav className="eco-nav" aria-label="Workspace navigation">
          {navLinks.map(({ label, path, Icon }) => {
            const active = location.pathname === path;
            return (
              <button
                key={path}
                type="button"
                className={`eco-nav-btn ${active ? "is-active" : ""}`}
                onClick={() => navigate(path)}
              >
                <Icon size={15} />
                <span>{label}</span>
              </button>
            );
          })}
          <button
            type="button"
            className={`eco-nav-btn ${suiteOpen ? "is-active" : ""}`}
            onClick={() => setSuiteOpen((v) => !v)}
          >
            <Activity size={15} />
            <span>Suite Truth</span>
          </button>
        </nav>

        <div className="eco-header-right">
          <label className="eco-jurisdiction-picker" aria-label="Active jurisdiction">
            <MapPin size={14} />
            <select
              value={activeJurisdiction}
              onChange={(e) => setActiveJurisdiction(e.target.value)}
            >
              {jurisdictionList.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <div className="eco-user-chip">
            <ShieldCheck size={14} />
            <div>
              <strong>{user.name || user.email || "Authenticated User"}</strong>
              <small>{roleLabel || user.role || "Verified"}</small>
            </div>
          </div>

          <button
            type="button"
            className="eco-logout-btn"
            onClick={handleLogout}
            title="Sign Out"
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* SUITE STATUS TRUTH DRAWER (NO FALSE LIVE CLAIMS) */}
      {suiteOpen && (
        <section className="eco-suite-drawer" aria-label="BIQOS Suite Integration Status">
          <div className="eco-suite-grid">
            <div className="eco-suite-item">
              <span className="eco-badge eco-badge--live">LIVE</span>
              <strong>BIQOS / Auth Session</strong>
              <small>JWT + RBAC verified via /api/auth/me</small>
            </div>
            <div className="eco-suite-item">
              <span className="eco-badge eco-badge--live">LIVE</span>
              <strong>Nagarpranali Urban API</strong>
              <small>MongoDB complaint lifecycle &amp; tracking</small>
            </div>
            <div className="eco-suite-item">
              <span className="eco-badge eco-badge--partial">PARTIAL</span>
              <strong>Rural GP / Water Workflows</strong>
              <small>UI hierarchy active; govt APIs blocked pending tokens</small>
            </div>
            <div className="eco-suite-item">
              <span className="eco-badge eco-badge--blocked">BLOCKED / UNVERIFIED</span>
              <strong>Niyantran Kendra &amp; Pravah</strong>
              <small>External suite feeds awaiting Raj &amp; Rayyan/Alay endpoints</small>
            </div>
          </div>
        </section>
      )}

      {/* PAGE HEADER */}
      <div className="eco-main">
        <div className="eco-page-head">
          <div>
            <span className="eco-eyebrow">
              {roleLabel ? `${roleLabel.toUpperCase()} WORKSPACE` : "OPERATIONAL WORKSPACE"} ·{" "}
              {activeJurisdiction}
            </span>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <div className="eco-guard-note">
            <CheckCircle2 size={14} />
            <span>UI visibility is advisory · Server enforces role &amp; action authority</span>
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}
