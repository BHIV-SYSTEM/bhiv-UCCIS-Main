import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  ChevronDown,
  Crown,
  Eye,
  EyeOff,
  HardHat,
  Loader2,
  Lock,
  Mail,
  Shield,
  ShieldCheck,
  User,
} from "lucide-react";
import API from "../services/api";
import "./Login.css";

// ====================================================
// ROLE OPTIONS FOR CUSTOM DROPDOWN
// ====================================================

const ROLES = [
  {
    id: "super-admin",
    name: "Super Admin",
    hint: "System Command",
    Icon: Crown,
  },
  {
    id: "admin",
    name: "Admin",
    hint: "Department Ops",
    Icon: Building2,
  },
  {
    id: "manager",
    name: "Manager",
    hint: "Team Oversight",
    Icon: BarChart3,
  },
  {
    id: "ground-worker",
    name: "Ground Worker",
    hint: "Field Execution",
    Icon: HardHat,
  },
  {
    id: "citizen",
    name: "Citizen",
    hint: "Public Services",
    Icon: User,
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

function resolveRouteRole(routeRole) {
  const normalized = normalizeRole(routeRole);
  if (normalized === "officer") return "admin";
  return ROLES.some((r) => r.id === normalized) ? normalized : "";
}

// ====================================================
// LOGIN COMPONENT
// ====================================================

export default function Login() {
  const navigate = useNavigate();
  const { role: routeRole } = useParams();

  const inFlight = useRef(false);
  const dropdownRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const nameRef = useRef(null);

  const [selectedRoleId, setSelectedRoleId] = useState(() =>
    resolveRouteRole(routeRole)
  );
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const resolved = resolveRouteRole(routeRole);
    if (resolved) {
      setSelectedRoleId(resolved);
    }
  }, [routeRole]);

  // Close custom dropdown on outside click or Escape
  useEffect(() => {
    if (!roleMenuOpen) return;

    function handlePointerDown(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setRoleMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setRoleMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [roleMenuOpen]);

  const selectedRole = ROLES.find((r) => r.id === selectedRoleId) || null;
  const SelectedRoleIcon = selectedRole?.Icon || Shield;
  const isCitizen = selectedRoleId === "citizen";
  const isSignUpMode = isCitizen && authMode === "register";

  // ====================================================
  // ROLE CHANGE
  // ====================================================

  function handleSelectRole(nextRole) {
    setSelectedRoleId(nextRole);
    setRoleMenuOpen(false);
    setError("");
    if (nextRole !== "citizen") {
      setAuthMode("login");
    }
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
  // SIGN IN / CITIZEN SIGN UP HANDLER
  // ====================================================

  async function handleSubmit(event) {
    event.preventDefault();

    if (inFlight.current) return;

    const currentName = (name || nameRef.current?.value || "").trim();
    const currentEmail = (email || emailRef.current?.value || "").trim();
    const currentPassword = password || passwordRef.current?.value || "";

    if (!selectedRoleId) {
      setError("Please select a role.");
      return;
    }

    if (isSignUpMode && !currentName) {
      setError("Enter your full name.");
      return;
    }

    if (!currentEmail || !currentPassword) {
      setError("Enter your email address and password.");
      return;
    }

    if (isSignUpMode && currentPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    inFlight.current = true;
    setLoading(true);
    setError("");

    try {
      const endpoint = isSignUpMode ? "/auth/register" : "/auth/login";
      const payload = isSignUpMode
        ? {
            name: currentName,
            email: currentEmail,
            password: currentPassword,
          }
        : {
            email: currentEmail,
            password: currentPassword,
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

      if (!isRoleAllowedForPortal(user.role, selectedRoleId)) {
        throw new Error("This account does not match the selected role.");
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

  return (
    <main className="uccis-signin-page">
      <div className="uccis-backdrop-grid" aria-hidden="true" />

      <section className="uccis-signin-card" aria-label="UCCIS Sign In">
        <div className="uccis-card-accent" aria-hidden="true" />

        {/* BRAND HEADER */}
        <header className="uccis-signin-header">
          <div className="uccis-signin-logo" aria-hidden="true">
            <ShieldCheck size={28} strokeWidth={2.2} />
          </div>
          <h1>UCCIS</h1>
          <p className="uccis-signin-brand-sub">
            Unified Civic Command &amp; Intelligence System
          </p>
          <p className="uccis-signin-subtitle">
            {isSignUpMode
              ? "Create your citizen account to continue"
              : "Sign in to access your role-based workspace"}
          </p>
        </header>

        {/* SIGN-IN FORM */}
        <form
          className="uccis-signin-form"
          onSubmit={handleSubmit}
          autoComplete="off"
          noValidate
        >
          {/* CUSTOM STYLED ROLE DROPDOWN */}
          <div className="uccis-field" ref={dropdownRef}>
            <label id="uccis-role-label" htmlFor="uccis-role-trigger">
              Role
            </label>

            <div className={`uccis-dropdown ${roleMenuOpen ? "is-open" : ""}`}>
              <button
                id="uccis-role-trigger"
                type="button"
                className={`uccis-dropdown-trigger ${
                  selectedRole ? "has-value" : ""
                }`}
                aria-haspopup="listbox"
                aria-expanded={roleMenuOpen}
                aria-labelledby="uccis-role-label uccis-role-trigger"
                onClick={() => setRoleMenuOpen((open) => !open)}
                disabled={loading}
              >
                <span className="uccis-dropdown-value">
                  <span
                    className={`uccis-role-chip ${
                      selectedRole ? "is-selected" : ""
                    }`}
                  >
                    <SelectedRoleIcon size={17} />
                  </span>
                  <span className="uccis-dropdown-text">
                    {selectedRole ? selectedRole.name : "Select your role"}
                  </span>
                </span>

                <span className="uccis-dropdown-right">
                  {selectedRole && (
                    <span className="uccis-role-pill">{selectedRole.hint}</span>
                  )}
                  <ChevronDown size={18} className="uccis-dropdown-chevron" />
                </span>
              </button>

              {roleMenuOpen && (
                <div
                  className="uccis-dropdown-menu"
                  role="listbox"
                  aria-labelledby="uccis-role-label"
                >
                  {ROLES.map((role) => {
                    const RoleIcon = role.Icon;
                    const isSelected = role.id === selectedRoleId;

                    return (
                      <button
                        key={role.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`uccis-dropdown-option ${
                          isSelected ? "is-selected" : ""
                        }`}
                        onClick={() => handleSelectRole(role.id)}
                      >
                        <span className="uccis-option-left">
                          <span className="uccis-option-icon">
                            <RoleIcon size={16} />
                          </span>
                          <span className="uccis-option-meta">
                            <span className="uccis-option-name">
                              {role.name}
                            </span>
                            <span className="uccis-option-hint">
                              {role.hint}
                            </span>
                          </span>
                        </span>

                        {isSelected && (
                          <Check size={16} className="uccis-option-check" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* FULL NAME (CITIZEN SIGN UP ONLY) */}
          {isSignUpMode && (
            <div className="uccis-field">
              <label htmlFor="uccis-name">Full Name</label>
              <div className="uccis-input-box">
                <User size={18} className="uccis-field-icon" />
                <input
                  ref={nameRef}
                  id="uccis-name"
                  name="uccis_citizen_name"
                  type="text"
                  autoComplete="off"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter full name"
                  required
                  disabled={loading}
                />
              </div>
            </div>
          )}

          {/* EMAIL */}
          <div className="uccis-field">
            <label htmlFor="uccis-email">Email Address</label>
            <div className="uccis-input-box">
              <Mail size={18} className="uccis-field-icon" />
              <input
                ref={emailRef}
                id="uccis-email"
                name="uccis_login_email"
                type="email"
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email address"
                required
                disabled={loading}
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div className="uccis-field">
            <label htmlFor="uccis-password">Password</label>
            <div className="uccis-input-box">
              <Lock size={18} className="uccis-field-icon" />
              <input
                ref={passwordRef}
                id="uccis-password"
                name="uccis_login_secret"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                disabled={loading}
              />
              <button
                type="button"
                className="uccis-eye-toggle"
                onClick={() => setShowPassword((v) => !v)}
                disabled={loading}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="uccis-signin-error" role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          <button
            className="uccis-signin-btn"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <span className="uccis-btn-inner">
                <Loader2 size={18} className="uccis-spin" />
                <span>{isSignUpMode ? "Creating Account..." : "Signing In..."}</span>
              </span>
            ) : (
              <span className="uccis-btn-inner">
                <span>{isSignUpMode ? "Sign Up" : "Sign In"}</span>
                <ArrowRight size={17} />
              </span>
            )}
          </button>
        </form>

        {/* SUBTLE CITIZEN SIGN-UP TOGGLE ONLY WHEN CITIZEN IS SELECTED */}
        {isCitizen && (
          <div className="uccis-signin-footer">
            {isSignUpMode ? (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  className="uccis-link-btn"
                  onClick={() => {
                    setAuthMode("login");
                    setError("");
                  }}
                >
                  Sign In
                </button>
              </>
            ) : (
              <>
                New citizen?{" "}
                <button
                  type="button"
                  className="uccis-link-btn"
                  onClick={() => {
                    setAuthMode("register");
                    setError("");
                  }}
                >
                  Create an account
                </button>
              </>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
