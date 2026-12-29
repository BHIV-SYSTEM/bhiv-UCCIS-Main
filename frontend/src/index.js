
import React from "react";
import ReactDOM from "react-dom/client";

import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

// ======================================================
// DASHBOARD IMPORTS
// ======================================================

import AISDashboard from "./pages/AISDashboard";
import MainCommandDashboard from "./components/MainCommandDashboard";

import Login from "./components/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleBasedDashboard from "./components/RoleBasedDashboard";

// ======================================================
// NAGARPRANALI IMPORTS
// ======================================================

import NagarpranaliGarbage from "./nagarpranali/NagarpranaliGarbage";
import NagarpranaliRoad from "./nagarpranali/NagarpranaliRoad";
import NagarpranaliWater from "./nagarpranali/NagarpranaliWater";
import NagarpranaliFlooding from "./nagarpranali/NagarpranaliFlooding";

// ======================================================
// ROLE CONFIGURATION
// ======================================================

const SUPER_ADMIN_ROLES = [
  "super_admin",
];

const ADMIN_ROLES = [
  "admin",
  "director",
  "eo",
];

const MANAGER_ROLES = [
  "manager",
  "officer",
];

// Principal Secretary role
const PRINCIPAL_SECRETARY_ROLES = [
  "principal_secretary",
  "principal-secretary",
  "principal secretary",
];

const CITIZEN_ROLES = [
  "citizen",
];

const GROUND_WORKER_ROLES = [
  "operator",
  "field_agent",
  "cleaning_crew",
  "ground_worker",
  "field_worker",
];

const CITY_STAFF_ROLES = [
  ...SUPER_ADMIN_ROLES,
  ...ADMIN_ROLES,
  ...MANAGER_ROLES,
  ...PRINCIPAL_SECRETARY_ROLES,
];

const ALL_STAFF_ROLES = [
  ...CITY_STAFF_ROLES,
  ...GROUND_WORKER_ROLES,
];

// ======================================================
// STAFF ACCESS WRAPPER
// ======================================================

function StaffOnly({
  children,
  allowedRoles = ALL_STAFF_ROLES,
}) {
  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      {children}
    </ProtectedRoute>
  );
}

// ======================================================
// APP ROUTES
// ======================================================

function App() {
  return (
    <Routes>

      {/* ==========================================
          LOGIN
      ========================================== */}

      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/login/:role"
        element={<Login />}
      />

      {/* ==========================================
          PUBLIC CITIZEN COMPLAINT FORMS
      ========================================== */}

      <Route
        path="/nagarpranali"
        element={<NagarpranaliGarbage />}
      />

      <Route
        path="/nagarpranali/road"
        element={<NagarpranaliRoad />}
      />

      <Route
        path="/nagarpranali/water"
        element={<NagarpranaliWater />}
      />

      <Route
        path="/nagarpranali/flooding"
        element={<NagarpranaliFlooding />}
      />

      {/* ==========================================
          STAFF COMPLAINT REGISTERS
      ========================================== */}

      <Route
        path="/nagarpranali/operations"
        element={
          <StaffOnly allowedRoles={CITY_STAFF_ROLES}>
            <NagarpranaliGarbage operationsMode />
          </StaffOnly>
        }
      />

      <Route
        path="/nagarpranali/road/operations"
        element={
          <StaffOnly allowedRoles={CITY_STAFF_ROLES}>
            <NagarpranaliRoad operationsMode />
          </StaffOnly>
        }
      />

      {/* ==========================================
          SUPER ADMIN COMMAND CENTER
      ========================================== */}

      <Route
        path="/command-center"
        element={
          <StaffOnly allowedRoles={SUPER_ADMIN_ROLES}>
            <MainCommandDashboard />
          </StaffOnly>
        }
      />

      {/* ==========================================
          PRINCIPAL SECRETARY DASHBOARD
          Uses MainCommandDashboard
      ========================================== */}

      <Route
        path="/principal-secretary"
        element={
          <StaffOnly allowedRoles={CITY_STAFF_ROLES}>
            <MainCommandDashboard />
          </StaffOnly>
        }
      />

      {/* ==========================================
          ADMIN DASHBOARD
      ========================================== */}

      <Route
        path="/role-dashboard/admin"
        element={
          <StaffOnly allowedRoles={ADMIN_ROLES}>
            <RoleBasedDashboard role="admin" />
          </StaffOnly>
        }
      />

      {/* ==========================================
          MANAGER DASHBOARD
      ========================================== */}

      <Route
        path="/role-dashboard/manager"
        element={
          <StaffOnly allowedRoles={MANAGER_ROLES}>
            <RoleBasedDashboard role="manager" />
          </StaffOnly>
        }
      />

      {/* ==========================================
          CITIZEN DASHBOARD
      ========================================== */}

      <Route
        path="/role-dashboard/citizen"
        element={
          <StaffOnly allowedRoles={CITIZEN_ROLES}>
            <RoleBasedDashboard role="citizen" />
          </StaffOnly>
        }
      />

      {/* ==========================================
          GROUND WORKER DASHBOARD
      ========================================== */}

      <Route
        path="/role-dashboard/ground-worker"
        element={
          <StaffOnly allowedRoles={GROUND_WORKER_ROLES}>
            <RoleBasedDashboard role="ground-worker" />
          </StaffOnly>
        }
      />

      {/* ==========================================
          AIS INTELLIGENCE DASHBOARD
      ========================================== */}

      <Route
        path="/ais"
        element={
          <StaffOnly allowedRoles={CITY_STAFF_ROLES}>
            <AISDashboard />
          </StaffOnly>
        }
      />

      {/* ==========================================
          MAIN PRINCIPAL SECRETARY DASHBOARD
          This is the dashboard shown in screenshot 2
      ========================================== */}

      <Route
        path="/dashboard"
        element={
          <StaffOnly allowedRoles={ALL_STAFF_ROLES}>
            <MainCommandDashboard />
          </StaffOnly>
        }
      />

      {/* Support nested dashboard URLs */}

      <Route
        path="/dashboard/*"
        element={
          <StaffOnly allowedRoles={ALL_STAFF_ROLES}>
            <MainCommandDashboard />
          </StaffOnly>
        }
      />

      {/* ==========================================
          UNKNOWN ROUTES
      ========================================== */}

      <Route
        path="/phase/*"
        element={<Navigate to="/login" replace />}
      />

      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />

    </Routes>
  );
}

// ======================================================
// APPLICATION ENTRY POINT
// ======================================================

const root = ReactDOM.createRoot(
  document.getElementById("root")
);

root.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
