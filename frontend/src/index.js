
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
import NagarpranaliAdditionalComplaints from "./nagarpranali/NagarpranaliAdditionalComplaints";
import NagarpranaliWorkspace from "./pages/NagarpranaliWorkspace";

// ======================================================
// ROLE CONFIGURATION
// ======================================================

// SUPER ADMIN

const SUPER_ADMIN_ROLES = [
  "super_admin",
];

// ADMIN

const ADMIN_ROLES = [
  "admin",
  "director",
  "eo",
];

// MANAGER

const MANAGER_ROLES = [
  "manager",
];

// OFFICER - RETAINED FOR EXISTING ACCOUNTS

const OFFICER_ROLES = [
  "officer",
  "director",
  "eo",
];

// PRINCIPAL SECRETARY

const PRINCIPAL_SECRETARY_ROLES = [
  "principal_secretary",
  "principal-secretary",
  "principal secretary",
];

// CITIZEN

const CITIZEN_ROLES = [
  "citizen",
];

// GROUND WORKER

const GROUND_WORKER_ROLES = [
  "operator",
  "field_agent",
  "cleaning_crew",
  "ground_worker",
  "field_worker",
];

// ======================================================
// CITY STAFF ROLES
// ======================================================

const CITY_STAFF_ROLES = [
  ...SUPER_ADMIN_ROLES,
  ...ADMIN_ROLES,
  ...MANAGER_ROLES,
  ...OFFICER_ROLES,
  ...PRINCIPAL_SECRETARY_ROLES,
];

// ======================================================
// ALL STAFF ROLES
// ======================================================

const ALL_STAFF_ROLES = [
  ...CITY_STAFF_ROLES,
  ...GROUND_WORKER_ROLES,
];

const ALL_AUTHENTICATED_ROLES = [
  ...ALL_STAFF_ROLES,
  ...CITIZEN_ROLES,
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

      <Route
        path="/nagarpranali/service/:complaintType"
        element={<NagarpranaliAdditionalComplaints />}
      />

      <Route
        path="/nagarpranali/workspace"
        element={
          <StaffOnly allowedRoles={ALL_AUTHENTICATED_ROLES}>
            <NagarpranaliWorkspace initialTab="urban" />
          </StaffOnly>
        }
      />

      <Route
        path="/nagarpranali/rural"
        element={
          <StaffOnly allowedRoles={ALL_AUTHENTICATED_ROLES}>
            <NagarpranaliWorkspace initialTab="rural" />
          </StaffOnly>
        }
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
          SUPER ADMIN DASHBOARD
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
          OFFICER DASHBOARD
          LEGACY ROUTE
      ========================================== */}

      <Route
        path="/role-dashboard/officer"
        element={
          <StaffOnly allowedRoles={OFFICER_ROLES}>
            <RoleBasedDashboard role="officer" />
          </StaffOnly>
        }
      />

      {/* ==========================================
          PRINCIPAL SECRETARY DASHBOARD

          Accessible to authorized city staff,
          including Admin, Manager and Super Admin.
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
          MAIN DASHBOARD
      ========================================== */}

      <Route
        path="/dashboard"
        element={
          <StaffOnly allowedRoles={ALL_STAFF_ROLES}>
            <MainCommandDashboard />
          </StaffOnly>
        }
      />

      {/* SUPPORT NESTED DASHBOARD URLS */}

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
