import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardList,
  Construction,
  Crown,
  Droplets,
  Eye,
  EyeOff,
  HardHat,
  LayoutDashboard,
  Lock,
  Mail,
  ShieldCheck,
  Trash2,
  User,
  UserPlus,
  Waves,
} from "lucide-react";
import API from "../services/api";
import "./Login.css";

// ====================================================
// FIVE AVAILABLE PORTALS
// ====================================================

const ROLES = [
  {
    id: "super-admin",
    name: "Super Admin",
    badge: "COMMAND",
    accent: "indigo",
    Icon: Crown,
    description:
      "Full access to all departments, modules and system operations.",
    features: [
      "All Departments and Modules",
      "All Users and Roles",
      "AIS Intelligence Dashboard",
      "Garbage, Road, Water and Flood Complaints",
      "System Monitoring, Reports and Settings",
    ],
  },
  {
    id: "admin",
    name: "Admin",
    badge: "ADMINISTRATION",
    accent: "sky",
    Icon: Building2,
    description:
      "Manage municipal departments, complaints and administrative operations.",
    features: [
      "Department Management",
      "Complaint Monitoring",
      "Approvals and Execution",
      "Department-Level Reports",
      "Administrative Operations",
    ],
  },
  {
    id: "manager",
    name: "Manager",
    badge: "OPERATIONS",
    accent: "emerald",
    Icon: BarChart3,
    description:
      "Manage department activities, team performance and assigned work.",
    features: [
      "Department Overview",
      "Team Performance",
      "Assigned Tasks",
      "Pending Complaints",
      "Department Reports",
    ],
  },
  {
    id: "ground-worker",
    name: "Ground Worker",
    badge: "FIELD OPS",
    accent: "amber",
    Icon: HardHat,
    description:
      "Simple, mobile-friendly workspace for field operations.",
    features: [
      "My Assigned Work",
      "Today's Tasks",
      "Update Work Status",
      "Upload Completion Photos",
      "Report Field Issues",
    ],
  },
  {
    id: "citizen",
    name: "Citizen",
    badge: "PUBLIC PORTAL",
    accent: "violet",
    Icon: User,
    description:
      "Submit municipal complaints and track their progress.",
    features: [
      "Submit Complaints",
      "Track Complaint Status",
      "View Complaint History",
      "Receive Updates",
    ],
  },
];

// ====================================================
// CITIZEN COMPLAINT SERVICES
// ====================================================

const SERVICES = [
  {
    title: "Garbage Collection",
    description:
      "Missed collection, overflowing bins and sanitation issues.",
    Icon: Trash2,
    accent: "emerald",
    path: "/nagarpranali",
  },
  {
    title: "Road Complaint",
    description:
      "Damaged roads, potholes, broken footpaths and road repair issues.",
    Icon: Construction,
    accent: "amber",
    path: "/nagarpranali/road",
  },
  {
    title: "Water Services",
    description:
      "Water leakage, supply interruptions and water quality issues.",
    Icon: Droplets,
    accent: "sky",
    path: "/nagarpranali/water",
  },
  {
    title: "Flooding & Drainage",
    description:
      "Waterlogging, flooded roads and overflowing drains.",
    Icon: Waves,
    accent: "indigo",
    path: "/nagarpranali/flooding",
  },
];

// ====================================================
// ROLE NORMALIZATION
// ====================================================

function normalizeRole(role) {
  return String(role || "")
    .trim()
    .toLowerCase()
    .replace(/_/g, "-")
    .replace(/\s+/g, "-");
}

// ====================================================
// LOGIN COMPONENT
// ====================================================

export default function Login() {
  const navigate = useNavigate();
  const { role: routeRole } = useParams();

  const inFlight = useRef(false);

  const [authMode, setAuthMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ====================================================
  // SELECTED PORTAL
  // ====================================================

  const normalizedRouteRole = normalizeRole(routeRole);

  // Support the old officer URL by showing the Admin portal.
  const selectedRoleId =
    normalizedRouteRole === "officer"
      ? "admin"
      : normalizedRouteRole;

  const selectedRole = ROLES.find(
    (role) => role.id === selectedRoleId
  );

  const isCitizenPortal = selectedRole?.id === "citizen";
  const isSignUpMode = isCitizenPortal && authMode === "register";

  // ====================================================
  // CHANGE PORTAL
  // ====================================================

  function changeRole(roleId) {
    setAuthMode("login");
    setName("");
    setEmail("");
    setPassword("");
    setShowPassword(false);
    setError("");

    if (!roleId) {
      navigate("/login");
      return;
    }

    navigate(`/login/${roleId}`);
  }

  // ====================================================
  // DASHBOARD ROUTES
  // ====================================================

  const dashboardRoutes = {
    "super-admin": "/command-center",

    admin: "/role-dashboard/admin",
    director: "/role-dashboard/admin",
    eo: "/role-dashboard/admin",
    "principal-secretary": "/principal-secretary",

    manager: "/role-dashboard/manager",

    "ground-worker": "/role-dashboard/ground-worker",
    operator: "/role-dashboard/ground-worker",
    "field-agent": "/role-dashboard/ground-worker",
    "field-worker": "/role-dashboard/ground-worker",
    "cleaning-crew": "/role-dashboard/ground-worker",

    citizen: "/role-dashboard/citizen",
  };

  // ====================================================
  // PORTAL ROLE VALIDATION
  // ====================================================

  function isRoleAllowedForPortal(userRole, portalId) {
    const role = normalizeRole(userRole);

    const allowedRoles = {
      "super-admin": ["super-admin"],
      admin: ["admin", "director", "eo", "principal-secretary"],
      manager: ["manager"],
      "ground-worker": [
        "ground-worker",
        "operator",
        "field-agent",
        "field-worker",
        "cleaning-crew",
      ],
      citizen: ["citizen"],
    };

    return (allowedRoles[portalId] || []).includes(role);
  }

  // ====================================================
  // LOGIN & CITIZEN SIGN-UP HANDLER
  // ====================================================

  async function handleSubmit(event) {
    event.preventDefault();

    if (inFlight.current) return;

    if (isSignUpMode && !name.trim()) {
      setError("Enter your full name.");
      return;
    }

    if (!email.trim() || !password) {
      setError("Enter your email address and password.");
      return;
    }

    if (isSignUpMode && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (!selectedRole) {
      setError("Please select a valid portal.");
      return;
    }

    inFlight.current = true;
    setLoading(true);
    setError("");

    try {
      const endpoint = isSignUpMode ? "/auth/register" : "/auth/login";
      const payload = isSignUpMode
        ? {
            name: name.trim(),
            email: email.trim(),
            password,
          }
        : {
            email: email.trim(),
            password,
          };

      const response = await API.post(endpoint, payload);

      const data = response.data || {};
      const token = data.token || data.accessToken;
      const user = data.user;

      if (!token) {
        throw new Error(
          data.message || "The server did not return a login token."
        );
      }

      if (!user || !user.role) {
        throw new Error(
          "The server did not return the authenticated user's role."
        );
      }

      // Check whether the account matches the selected portal.
      if (!isRoleAllowedForPortal(user.role, selectedRole.id)) {
        throw new Error(
          "This account does not have access to the selected portal."
        );
      }

      const normalizedUserRole = normalizeRole(user.role);
      const dashboardPath = dashboardRoutes[normalizedUserRole];

      if (!dashboardPath) {
        throw new Error("No dashboard is configured for this account.");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      navigate(dashboardPath, { replace: true });
    } catch (err) {
      const status = err.response?.status;

      setError(
        status === 429
          ? "Too many attempts. Please wait before trying again."
          : err.response?.data?.message ||
              err.message ||
              "Unable to sign in. Check the backend connection."
      );
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }

  // ====================================================
  // PORTAL SELECTION SCREEN
  // ====================================================

  if (!selectedRole) {
    return (
      <main className="uccis-auth-page">
        <div className="uccis-shell uccis-shell--wide">
          {/* TOP BRAND HEADER */}
          <header className="uccis-topbar">
            <div className="uccis-brand">
              <div className="uccis-brand-mark" aria-hidden="true">
                <span>U</span>
              </div>
              <div className="uccis-brand-text">
                <h1>UCCIS</h1>
                <p>Unified Civic Command &amp; Intelligence System</p>
              </div>
            </div>

            <div className="uccis-status-pill">
              <ShieldCheck size={15} />
              <span>Role-Based Municipal Access</span>
            </div>
          </header>

          {/* PORTAL SELECTION HEADER */}
          <section className="uccis-portal-panel">
            <div className="uccis-section-head">
              <div>
                <span className="uccis-eyebrow">WORKSPACE PORTALS</span>
                <h2>Select Your Portal</h2>
                <p>
                  Choose your assigned role to open the corresponding UCCIS
                  workspace.
                </p>
              </div>
            </div>

            {/* SYMMETRICAL 5-CARD GRID (3 TOP + 2 BOTTOM) */}
            <div className="uccis-portal-grid">
              {ROLES.map((role, index) => {
                const RoleIcon = role.Icon;
                const spanClass =
                  index < 3
                    ? "uccis-portal-card--top"
                    : "uccis-portal-card--bottom";

                return (
                  <button
                    type="button"
                    key={role.id}
                    className={`uccis-portal-card uccis-accent--${role.accent} ${spanClass}`}
                    onClick={() => changeRole(role.id)}
                  >
                    <div className="uccis-portal-card-head">
                      <div className="uccis-icon-badge">
                        <RoleIcon size={20} />
                      </div>
                      <span className="uccis-role-badge">{role.badge}</span>
                    </div>

                    <h3 className="uccis-portal-title">{role.name}</h3>
                    <p className="uccis-portal-desc">{role.description}</p>

                    <ul className="uccis-feature-list">
                      {role.features.map((feature) => (
                        <li key={feature}>
                          <CheckCircle2 size={14} className="uccis-check-icon" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="uccis-portal-action">
                      <span>Continue to {role.name}</span>
                      <ArrowRight size={15} />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* FOOTER */}
          <footer className="uccis-page-footer">
            <span>UCCIS · Unified Civic Command &amp; Intelligence System</span>
            <div className="uccis-footer-links">
              <button
                type="button"
                className="uccis-text-link"
                onClick={() => navigate("/nagarpranali")}
              >
                Citizen Complaint Services
              </button>
              <span className="uccis-dot" aria-hidden="true">·</span>
              <button
                type="button"
                className="uccis-text-link"
                onClick={() => navigate("/ais")}
              >
                AIS Intelligence
              </button>
            </div>
          </footer>
        </div>
      </main>
    );
  }

  // ====================================================
  // ROLE-SPECIFIC LOGIN SCREEN
  // ====================================================

  const SelectedIcon = selectedRole.Icon;

  return (
    <main className="uccis-auth-page">
      <div className="uccis-shell">
        {/* TOP NAVIGATION BAR */}
        <header className="uccis-topbar">
          <div className="uccis-brand">
            <div className="uccis-brand-mark" aria-hidden="true">
              <span>U</span>
            </div>
            <div className="uccis-brand-text">
              <h1>UCCIS</h1>
              <p>Unified Civic Command &amp; Intelligence System</p>
            </div>
          </div>

          <button
            type="button"
            className="uccis-back-btn"
            onClick={() => changeRole("")}
            disabled={loading}
          >
            <ArrowLeft size={15} />
            <span>Change Portal</span>
          </button>
        </header>

        {/* SPLIT AUTHENTICATION WORKSPACE */}
        <section className="uccis-auth-split">
          {/* LEFT: PORTAL CONTEXT & CAPABILITIES */}
          <aside className={`uccis-context-pane uccis-accent--${selectedRole.accent}`}>
            <div className="uccis-context-top">
              <div className="uccis-icon-badge uccis-icon-badge--lg">
                <SelectedIcon size={24} />
              </div>
              <span className="uccis-role-badge">
                {selectedRole.name.toUpperCase()} PORTAL
              </span>
            </div>

            <h2 className="uccis-context-title">{selectedRole.name} Workspace</h2>
            <p className="uccis-context-desc">{selectedRole.description}</p>

            <div className="uccis-capabilities-box">
              <h3>Portal Access &amp; Capabilities</h3>
              <ul className="uccis-feature-list">
                {selectedRole.features.map((feature) => (
                  <li key={feature}>
                    <CheckCircle2 size={15} className="uccis-check-icon" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="uccis-context-note">
              <ShieldCheck size={16} />
              <span>
                Role-verified JWT session with protected municipal access.
              </span>
            </div>
          </aside>

          {/* RIGHT: SIGN-IN / CITIZEN SIGN-UP FORM */}
          <div className="uccis-form-pane">
            <div className="uccis-form-head">
              <h2>{isSignUpMode ? "Create Citizen Account" : "Welcome Back"}</h2>
              <p>
                {isSignUpMode
                  ? "Register to submit municipal complaints and track status updates."
                  : `Sign in to access your ${selectedRole.name} workspace.`}
              </p>
            </div>

            {isCitizenPortal && (
              <div className="uccis-mode-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isSignUpMode}
                  className={`uccis-mode-tab ${!isSignUpMode ? "is-active" : ""}`}
                  onClick={() => {
                    setAuthMode("login");
                    setError("");
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSignUpMode}
                  className={`uccis-mode-tab ${isSignUpMode ? "is-active" : ""}`}
                  onClick={() => {
                    setAuthMode("register");
                    setError("");
                  }}
                >
                  <UserPlus size={14} />
                  <span>Sign Up</span>
                </button>
              </div>
            )}

            <form className="uccis-form" onSubmit={handleSubmit} noValidate>
              {isSignUpMode && (
                <div className="uccis-field">
                  <label htmlFor="uccis-name">Full Name</label>
                  <div className="uccis-input-group">
                    <User size={16} className="uccis-input-icon" />
                    <input
                      id="uccis-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                      disabled={loading}
                    />
                  </div>
                </div>
              )}

              <div className="uccis-field">
                <label htmlFor="uccis-email">Email Address</label>
                <div className="uccis-input-group">
                  <Mail size={16} className="uccis-input-icon" />
                  <input
                    id="uccis-email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@uccis.in"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="uccis-field">
                <label htmlFor="uccis-password">Password</label>
                <div className="uccis-input-group">
                  <Lock size={16} className="uccis-input-icon" />
                  <input
                    id="uccis-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      isSignUpMode ? "new-password" : "current-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      isSignUpMode
                        ? "Minimum 8 characters"
                        : "Enter your password"
                    }
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="uccis-eye-btn"
                    onClick={() => setShowPassword((v) => !v)}
                    disabled={loading}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="uccis-error" role="alert">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <button
                className="uccis-submit-btn"
                type="submit"
                disabled={loading}
              >
                {loading
                  ? isSignUpMode
                    ? "Creating Account..."
                    : "Signing In..."
                  : isSignUpMode
                  ? "Create Citizen Account"
                  : "Sign In"}
              </button>
            </form>

            <div className="uccis-form-footer">
              Authorized UCCIS portal access ·{" "}
              <button
                type="button"
                className="uccis-inline-link"
                onClick={() => changeRole("")}
                disabled={loading}
              >
                Switch role
              </button>
            </div>
          </div>
        </section>

        {/* CITIZEN COMPLAINT SERVICES */}
        <section className="uccis-services-section">
          <div className="uccis-services-head">
            <div>
              <h3>Citizen Complaint Services</h3>
              <p>
                Report civic issues directly to the concerned municipal
                department.
              </p>
            </div>

            <div className="uccis-quick-actions">
              <button
                type="button"
                className="uccis-secondary-btn"
                onClick={() => navigate("/nagarpranali/operations")}
              >
                <ClipboardList size={15} />
                <span>Complaint Register</span>
              </button>
              <button
                type="button"
                className="uccis-secondary-btn"
                onClick={() => navigate("/ais")}
              >
                <LayoutDashboard size={15} />
                <span>AIS Intelligence</span>
              </button>
            </div>
          </div>

          <div className="uccis-services-grid">
            {SERVICES.map((service) => {
              const ServiceIcon = service.Icon;
              return (
                <button
                  type="button"
                  className={`uccis-service-card uccis-accent--${service.accent}`}
                  key={service.path}
                  onClick={() => navigate(service.path)}
                >
                  <div className="uccis-icon-badge">
                    <ServiceIcon size={18} />
                  </div>
                  <h4>{service.title}</h4>
                  <p>{service.description}</p>
                  <span className="uccis-service-link">
                    Submit report <ArrowRight size={14} />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <footer className="uccis-page-footer">
          <span>NAGARPRANALI+ · Unified Municipal Citizen Services</span>
          <span>UCCIS v2</span>
        </footer>
      </div>
    </main>
  );
}
