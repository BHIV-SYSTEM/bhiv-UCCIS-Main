
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Login.css";

// ======================================================
// CITIZEN COMPLAINT SERVICES
// ======================================================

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

// ======================================================
// LOGIN COMPONENT
// ======================================================

export default function Login() {
  const navigate = useNavigate();
  const inFlight = useRef(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ====================================================
  // HANDLE LOGIN
  // ====================================================

  async function handleLogin(event) {
    event.preventDefault();

    if (inFlight.current) return;

    if (!email.trim() || !password) {
      setError("Enter your email address and password.");
      return;
    }

    inFlight.current = true;
    setLoading(true);
    setError("");

    try {
      console.log("[LOGIN] Sending authentication request...");

      // ------------------------------------------------
      // STEP 1: AUTHENTICATE USER
      // ------------------------------------------------

      const response = await API.post("/v2/auth/login", {
        email: email.trim(),
        password,
      });

      const data = response.data || {};

      console.log("[LOGIN] Authentication response:", {
        success: data.success,
        message: data.message,
        user: data.user,
        tokenReceived: Boolean(data.token || data.accessToken),
      });

      const token = data.token || data.accessToken;

      if (!data.success || !token) {
        throw new Error(
          data.message ||
            "The server did not return a valid login token."
        );
      }

      // ------------------------------------------------
      // STEP 2: SAVE TOKEN
      // ------------------------------------------------

      localStorage.setItem("token", token);

      if (data.user) {
        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );
      }

      console.log("[LOGIN] Token saved successfully.");

      // ------------------------------------------------
      // STEP 3: VERIFY AUTHENTICATED USER
      //
      // Requires the API request interceptor to attach:
      // Authorization: Bearer <token>
      // ------------------------------------------------

      console.log("[LOGIN] Verifying authentication...");

      const userResponse = await API.get("/v2/auth/me");

      const currentUserData = userResponse.data || {};

      if (currentUserData.success === false) {
        throw new Error(
          currentUserData.message ||
            "Authentication verification failed."
        );
      }

      const currentUser =
        currentUserData.user ||
        currentUserData.data?.user ||
        currentUserData.data ||
        data.user;

      if (currentUser) {
        localStorage.setItem(
          "user",
          JSON.stringify(currentUser)
        );
      }

      console.log("[LOGIN] Authentication verified.");

      // ------------------------------------------------
      // STEP 4: NAVIGATE TO COMMAND CENTER
      // ------------------------------------------------

      navigate("/command-center", {
        replace: true,
      });

    } catch (err) {
      console.error("[LOGIN ERROR]", {
        status: err.response?.status,
        message: err.response?.data?.message || err.message,
      });

      const status = err.response?.status;

      // Clear invalid or unverified login session.
      localStorage.removeItem("token");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");

      if (status === 401) {
        setError(
          "Login was accepted, but token verification failed. Please check the backend JWT verification configuration."
        );
      } else if (status === 403) {
        setError(
          "You are not authorized to access this system."
        );
      } else if (status === 404) {
        setError(
          "Authentication endpoint not found. Please check the backend API routes."
        );
      } else if (status === 429) {
        setError(
          "Too many login attempts. Please wait before trying again."
        );
      } else {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to sign in. Check the backend connection."
        );
      }

    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }

  // ====================================================
  // COMPONENT UI
  // ====================================================

  return (
    <main className="login-page">

      {/* LOGIN CARD */}

      <section className="login-card">

        <div className="login-logo">U</div>

        <h1>UCCIS</h1>

        <p className="login-subtitle">
          Unified Civic Command & Intelligence System
        </p>

        <div className="login-heading">
          <h2>Welcome Back</h2>

          <p>
            Sign in to access municipal operations and intelligence.
          </p>
        </div>

        {/* LOGIN FORM */}

        <form onSubmit={handleLogin}>

          {/* EMAIL */}

          <div className="login-field">

            <label htmlFor="uccis-email">
              Email Address
            </label>

            <input
              id="uccis-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              disabled={loading}
            />

          </div>

          {/* PASSWORD */}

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
                onChange={(e) => setPassword(e.target.value)}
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

          {/* ERROR MESSAGE */}

          {error && (
            <div
              className="login-error"
              role="alert"
            >
              {error}
            </div>
          )}

          {/* SIGN IN BUTTON */}

          <button
            className="login-button"
            type="submit"
            disabled={loading}
          >
            {loading ? "Verifying..." : "Sign In"}
          </button>

        </form>

        <div className="login-footer">
          Authorized municipal staff access
        </div>

      </section>

      {/* CITIZEN SERVICES */}

      <section className="citizen-services">

        <div className="citizen-services-heading">

          <h3>Citizen Complaint Services</h3>

          <p>
            Choose a service to report an issue to the concerned department.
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

      {/* FOOTER */}

      <p className="login-bottom">
        NAGARPRANALI+ · Unified Municipal Citizen Services
      </p>

    </main>
  );
}
