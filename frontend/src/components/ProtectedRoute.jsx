
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import API from "../services/api";

function normalizeRole(role) {
  return String(role || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
}

export default function ProtectedRoute({
  children,
  allowedRoles = [],
}) {
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      const token =
        localStorage.getItem("token") ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("authToken");

      if (!token) {
        if (active) {
          setAuthorized(false);
          setChecking(false);
        }
        return;
      }

      try {
        const response = await API.get("/v2/auth/me");
        const data = response.data || {};

        const user =
          data.user ||
          data.data?.user ||
          data.data ||
          null;

        if (data.success === false || !user || !user.role) {
          throw new Error("Unable to verify user session.");
        }

        localStorage.setItem("user", JSON.stringify(user));

        const actualRole = normalizeRole(user.role);

        const permittedRoles = allowedRoles.map(normalizeRole);

        const roleAllowed =
          permittedRoles.length === 0 ||
          permittedRoles.includes(actualRole);

        if (active) {
          setAuthorized(roleAllowed);
          setChecking(false);
        }

      } catch (error) {
        console.error("[PROTECTED ROUTE]", {
          status: error.response?.status,
          message: error.response?.data?.message || error.message,
        });

        const status = error.response?.status;

        // Clear the session only when the server rejects authentication.
        if (status === 401 || status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("accessToken");
          localStorage.removeItem("authToken");
          localStorage.removeItem("user");
        }

        if (active) {
          setAuthorized(false);
          setChecking(false);
        }
      }
    }

    verifySession();

    return () => {
      active = false;
    };
  }, [allowedRoles]);

  if (checking) {
    return (
      <main className="page-center" role="status">
        Verifying your session...
      </main>
    );
  }

  if (!authorized) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
