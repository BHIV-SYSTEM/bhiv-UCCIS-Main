import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../services/api";
import "./Login.css";

const ROLES = [
  {
    id: "super-admin",
    name: "Super Admin",
    icon: "🏛️",
    description: "State-wide command and complete system oversight",
  },
  {
    id: "admin",
    name: "Admin",
    icon: "🏢",
    description: "City administration and municipal operations",
  },
  {
    id: "manager",
    name: "Manager",
    icon: "📊",
    description: "Department and team management",
  },
  {
    id: "citizen",
    name: "Citizen",
    icon: "👤",
    description: "Citizen services and complaint tracking",
  },
  {
    id: "ground-worker",
    name: "Ground Worker",
    icon: "🦺",
    description: "Field assignments and work updates",
  },
];

const ROLE_ALIASES = {
  "super-admin": ["super_admin", "super-admin", "superadmin"],
  admin: ["admin", "city_admin"],
  manager: ["manager", "department_manager"],
  citizen: ["citizen"],
  "ground-worker": [
    "ground_worker",
    "ground-worker",
    "field_worker",
    "field_agent",
    "cleaning_crew",
    "operator",
  ],
};

const DASHBOARD_PATHS = {
  "super-admin": "/command-center",
  admin: "/role-dashboard/admin",
  manager: "/role-dashboard/manager",
  citizen: "/role-dashboard/citizen",
  "ground-worker": "/role-dashboard/ground-worker",
};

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

function normalizeRole(role) {
  return String(role || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
}

function getUserFromResponse(responseData, loginData) {
  return (
    responseData?.user ||
    responseData?.data?.user ||
    responseData?.data ||
    loginData?.user ||
    null
  );
}

export default function Login() {
  const navigate = useNavigate();
  const { role: routeRole } = useParams();

  const inFlight = useRef(false);

  const selectedRole = ROLES.find(
    (item) => item.id === routeRole
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function changeRole(roleId) {
    setEmail("");
    setPassword("");
    setError("");
    navigate(`/login/${roleId}`);
  }

  async function handleLogin(event) {
    event.preventDefault();

    if (inFlight.current || loading) return;

    if (!selectedRole) {
      setError("Please select your login portal.");
      return;
    }

    if (!email.trim() || !password) {
      setError("Enter your email address and password.");
      return;
    }

    inFlight.current = true;
    setLoading(true);
    setError("");

    try {
      console.log("[LOGIN] Sending authentication request...");

      // STEP 1: Authenticate using the existing backend API.
      const response = await API.post("/v2/auth/login", {
        email: email.trim(),
        password,
      });

      const loginData = response.data || {};
      const token = loginData.token || loginData.accessToken;

      console.log("[LOGIN] Authentication response:", {
        success: loginData.success,
        message: loginData.message,
        tokenReceived: Boolean(token),
      });

      if (loginData.success === false || !token) {
        throw new Error(
          loginData.message ||
            "The server did not return a valid login token."
        );
      }

      // STEP 2: Save token before verifying the session.
      localStorage.setItem("token", token);

      // STEP 3: Verify the actual logged-in user.
      console.log("[LOGIN] Verifying authentication...");

      const userResponse = await API.get("/v2/auth/me");
      const currentUser = getUserFromResponse(
        userResponse.data,
        loginData
      );

      if (!currentUser || !currentUser.role) {
        throw new Error(
          "The server did not return a valid user role."
        );
      }

      if (userResponse.data?.success === false) {
        throw new Error(
          userResponse.data.message ||
            "Authentication verification failed."
        );
      }

      // STEP 4: Check that the selected portal matches the
      // actual role returned by the backend.
      const actualRole = normalizeRole(currentUser.role);

      const allowedRoles = ROLE_ALIASES[selectedRole.id].map(
        normalizeRole
      );

      if (!allowedRoles.includes(actualRole)) {
        throw new Error(
          `Your account has the role "${currentUser.role}". ` +
            `Please use the ${currentUser.role} portal instead.`
        );
      }

      // STEP 5: Store verified user and navigate.
      localStorage.setItem("user", JSON.stringify(currentUser));

      console.log("[LOGIN] Authentication verified.");
      console.log("[LOGIN] Verified role:", actualRole);

      navigate(DASHBOARD_PATHS[selectedRole.id], {
        replace: true,
      });
    } catch (err) {
      console.error("[LOGIN ERROR]", {
        status: err.response?.status,
        message:
          err.response?.data?.message || err.message,
      });

      // Do not leave an incomplete session behind.
      localStorage.removeItem("token");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");

      const status = err.response?.status;

      if (status === 401) {
        setError("Invalid email or password, or your session could not be verified.");
      } else if (status === 403) {
        setError("Your account is not authorized to access this portal.");
      } else if (status === 404) {
        setError("Authentication endpoint not found. Please check the backend API routes.");
      } else if (status === 429) {
        setError("Too many login attempts. Please wait before trying again.");
      } else {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to sign in. Please try again."
        );
      }
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }

  // ROLE SELECTION SCREEN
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

                <span className="role-selection-action">
                  Continue →
                </span>
              </button>
            ))}
          </div>

          <p className="login-bottom">
            Government of Maharashtra · UCCIS
          </p>
        </section>
      </main>
    );
  }

  // ROLE-SPECIFIC LOGIN SCREEN
  return (
    <main className="login-page role-login-page">
      <section className="login-card role-login-card">
        <button
          type="button"
          className="role-back-button"
          onClick={() => navigate("/login")}
        >
          ← Change Portal
        </button>

        <div className="login-logo">
          {selectedRole.icon}
        </div>

        <h1>UCCIS</h1>

        <p className="login-subtitle">
          Unified Civic Command & Intelligence System
        </p>

        <div className="login-heading">
          <span className="role-portal-label">
            {selectedRole.name.toUpperCase()} PORTAL
          </span>

          <h2>Welcome Back</h2>

          <p>{selectedRole.description}</p>
        </div>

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
              placeholder="Enter your registered email"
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
            {loading
              ? "Verifying..."
              : `Sign In as ${selectedRole.name}`}
          </button>
        </form>

        <div className="login-footer">
          Authorized access only · UCCIS Maharashtra
        </div>
      </section>
    </main>
  );
}