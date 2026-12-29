
import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../services/api";
import "./Login.css";

// ====================================================
// FIVE AVAILABLE PORTALS
// ====================================================

const ROLES = [
  {
    id: "super-admin",
    name: "Super Admin",
    description:
      "Full access to all departments, modules and system operations.",
    icon: "👑",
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
    description:
      "Manage municipal departments, complaints and administrative operations.",
    icon: "🏛️",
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
    description:
      "Manage department activities, team performance and assigned work.",
    icon: "📊",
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
    description:
      "Simple, mobile-friendly workspace for field operations.",
    icon: "🦺",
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
    description:
      "Submit municipal complaints and track their progress.",
    icon: "👤",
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

const services = [
  {
    title: "Garbage Collection",
    description:
      "Missed collection, overflowing bins and sanitation issues.",
    icon: "♻️",
    path: "/nagarpranali",
  },
  {
    title: "Road Complaint",
    description:
      "Damaged roads, potholes, broken footpaths and road repair issues.",
    icon: "🛣️",
    path: "/nagarpranali/road",
  },
  {
    title: "Water Services",
    description:
      "Water leakage, supply interruptions and water quality issues.",
    icon: "💧",
    path: "/nagarpranali/water",
  },
  {
    title: "Flooding & Drainage",
    description:
      "Waterlogging, flooded roads and overflowing drains.",
    icon: "🌊",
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

  // ====================================================
  // CHANGE PORTAL
  // ====================================================

  function changeRole(roleId) {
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
      "super-admin": [
        "super-admin",
      ],

      admin: [
        "admin",
        "director",
        "eo",
        "principal-secretary",
      ],

      manager: [
        "manager",
      ],

      "ground-worker": [
        "ground-worker",
        "operator",
        "field-agent",
        "field-worker",
        "cleaning-crew",
      ],

      citizen: [
        "citizen",
      ],
    };

    return (allowedRoles[portalId] || []).includes(role);
  }

  // ====================================================
  // LOGIN HANDLER
  // ====================================================

  async function handleLogin(event) {
    event.preventDefault();

    if (inFlight.current) return;

    if (!email.trim() || !password) {
      setError("Enter your email address and password.");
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
      const response = await API.post("/auth/login", {
        email: email.trim(),
        password,
      });

      const data = response.data || {};
      const token = data.token || data.accessToken;
      const user = data.user;

      if (!token) {
        throw new Error(
          data.message ||
            "The server did not return a login token."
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

      const dashboardPath =
        dashboardRoutes[normalizedUserRole];

      if (!dashboardPath) {
        throw new Error(
          "No dashboard is configured for this account."
        );
      }

      // Store authentication details.
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // Navigate to the appropriate dashboard.
      navigate(dashboardPath, {
        replace: true,
      });

    } catch (err) {
      const status = err.response?.status;

      setError(
        status === 429
          ? "Too many login attempts. Please wait before trying again."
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
      <main className="login-page role-selection-page">

        <section className="role-selection-container">

          <div className="login-logo">U</div>

          <h1>UCCIS</h1>

          <p className="login-subtitle">
            Unified Civic Command & Intelligence System
          </p>

          <div className="login-heading">
            <h2>Select Your Portal</h2>

            <p>
              Choose your role to access the appropriate UCCIS
              workspace.
            </p>
          </div>

          <div className="role-selection-grid">

            {ROLES.map((role) => (
              <button
                type="button"
                key={role.id}
                className="role-selection-card"
                onClick={() => changeRole(role.id)}
              >

                <span className="role-selection-icon">
                  {role.icon}
                </span>

                <span className="role-selection-title">
                  {role.name}
                </span>

                <span className="role-selection-description">
                  {role.description}
                </span>

                <ul className="role-feature-list">
                  {role.features.map((feature) => (
                    <li key={feature}>
                      {feature}
                    </li>
                  ))}
                </ul>

                <span className="role-selection-action">
                  Continue →
                </span>

              </button>
            ))}

          </div>

          <p className="login-bottom">
            UCCIS · Unified Civic Command & Intelligence System
          </p>

        </section>

      </main>
    );
  }

  // ====================================================
  // ROLE-SPECIFIC LOGIN SCREEN
  // ====================================================

  return (
    <main className="login-page">

      <section className="login-card">

        <div className="login-logo">U</div>

        <h1>UCCIS</h1>

        <p className="login-subtitle">
          Unified Civic Command & Intelligence System
        </p>

        <div className="login-heading">

          <span className="role-portal-label">
            {selectedRole.name.toUpperCase()} PORTAL
          </span>

          <h2>Welcome Back</h2>

          <p>
            Sign in to access your municipal workspace.
          </p>

        </div>

        {/* SELECTED PORTAL FEATURES */}

        <div className="selected-role-features">

          <h3>Portal Access</h3>

          <ul className="role-feature-list">
            {selectedRole.features.map((feature) => (
              <li key={feature}>
                {feature}
              </li>
            ))}
          </ul>

        </div>

        {/* LOGIN FORM */}

        <form onSubmit={handleLogin}>

          <div className="login-field">

            <label htmlFor="uccis-email">
              Email Address
            </label>

            <input
              id="uccis-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="Enter your email"
              required
              disabled={loading}
            />

          </div>

          <div className="login-field">

            <label htmlFor="uccis-password">
              Password
            </label>

            <div className="password-wrapper">

              <input
                id="uccis-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="Enter your password"
                required
                disabled={loading}
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword((value) => !value)
                }
                disabled={loading}
              >
                {showPassword ? "Hide" : "Show"}
              </button>

            </div>

          </div>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <button
            className="login-button"
            type="submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

        </form>

        <div className="login-footer">
          Authorized UCCIS portal access
        </div>

        <button
          type="button"
          className="login-staff-button"
          onClick={() => changeRole("")}
          disabled={loading}
        >
          ← Change Portal
        </button>

      </section>

      {/* CITIZEN COMPLAINT SERVICES */}

      <section className="citizen-services">

        <div className="citizen-services-heading">

          <h3>Citizen Complaint Services</h3>

          <p>
            Choose a service to report an issue to the
            concerned department.
          </p>

        </div>

        <div className="complaint-options">

          {services.map((service) => (
            <button
              type="button"
              className="complaint-card"
              key={service.path}
              onClick={() => navigate(service.path)}
            >

              <span className="complaint-icon">
                {service.icon}
              </span>

              <span className="complaint-card-title">
                {service.title}
              </span>

              <span className="complaint-card-description">
                {service.description}
              </span>

              <span className="complaint-card-action">
                Submit your report →
              </span>

            </button>
          ))}

        </div>

        {/* QUICK LINKS */}

        <div className="login-quick-links">

          <button
            type="button"
            className="login-staff-button"
            onClick={() =>
              navigate("/nagarpranali/operations")
            }
          >
            Open Complaint Register
          </button>

          <button
            type="button"
            className="login-staff-button"
            onClick={() => navigate("/ais")}
          >
            AIS Intelligence Dashboard
          </button>

        </div>

      </section>

      <p className="login-bottom">
        NAGARPRANALI+ · Unified Municipal Citizen Services
      </p>

    </main>
  );
}
