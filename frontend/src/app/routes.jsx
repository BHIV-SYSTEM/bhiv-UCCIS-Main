
import React from "react";
import {
  Routes,
  Route,
  Navigate
} from "react-router-dom";

/* =========================
   AUTHENTICATION PAGES
========================= */

import Login from "../components/Login";
import Register from "../components/Register";

/* =========================
   EXISTING DASHBOARDS
========================= */

import Dashboard from "../pages/Dashboard";
import AISDashboard from "../pages/AISDashboard";
import MainCommandDashboard from "../components/MainCommandDashboard";

/* =========================
   NAGARPRANALI+ MODULES
========================= */

import NagarpranaliGarbage from "../nagarpranali/NagarpranaliGarbage";
import NagarpranaliRoad from "../nagarpranali/NagarpranaliRoad";
import NagarpranaliWater from "../nagarpranali/NagarpranaliWater";
import NagarpranaliFlooding from "../nagarpranali/NagarpranaliFlooding";

/* =========================
   PHASE 1 — CORE DASHBOARD
========================= */

import MinisterDashboard from "../components/MinisterDashboard";
import ReplayCenter from "../components/ReplayCenter";

/* =========================
   PHASE 2 — MINISTERIAL LAYER
========================= */

import MinisterOperationalCenter from "../components/MinisterOperationalCenter";

/* =========================
   PHASE 3 — SECRETARY LAYER
========================= */

import PrincipalSecretaryDashboard from "../components/PrincipalSecretaryDashboard";

/* =========================
   PHASE 4 — OSD + FIELD
========================= */

import OSDOperationalCenter from "../components/OSDOperationalCenter";
import FieldOperationsDashboard from "../components/FieldOperationsDashboard";

/* =========================
   PHASE 5 — REPLAY STORY
========================= */

import ReplayStoryPage from "../components/ReplayStoryPage";

/* =========================
   PHASE 6 — REPLAY VALIDATION
========================= */

import ReplayValidationPage from "../components/ReplayValidationPage";

/* =========================
   PHASE 7 — LIVE OPERATIONS
========================= */

import LiveOperationsPage from "../components/LiveOperationsPage";

/* =========================
   PHASE 8 — TECHNICAL LAYER
========================= */

import TechnicalInspectionPage from "../technical/pages/TechnicalInspectionPage";
import AdminModePage from "../technical/pages/AdminModePage";
import AuditModePage from "../technical/pages/AuditModePage";

/* =========================
   PHASE 9 — RELIABILITY
========================= */

import ReliabilityOperationsPage from "../components/ReliabilityOperationsPage";

/* =========================
   PHASE 10 — PILOT PROOF
========================= */

import MinisterialPilotProofPage from "../components/MinisterialPilotProofPage";

/* =========================
   UNIFIED DASHBOARD
========================= */

import UCCISUnifiedDashboard from "../components/UCCISUnifiedDashboard";


export default function AppRoutes() {
  return (
    <Routes>

      {/* =========================
          PUBLIC AUTHENTICATION
      ========================= */}

      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      {/* =========================
          NAGARPRANALI+ GARBAGE
      ========================= */}

      {/* Citizen garbage complaint form */}
      <Route
        path="/nagarpranali"
        element={<NagarpranaliGarbage />}
      />

      {/* Garbage department operations */}
      <Route
        path="/nagarpranali/operations"
        element={<NagarpranaliGarbage operationsMode />}
      />

      {/* =========================
          NAGARPRANALI+ ROAD
      ========================= */}

      {/* Citizen road damage / pothole complaint form */}
      <Route
        path="/nagarpranali/road"
        element={<NagarpranaliRoad />}
      />

      {/* Road department operations */}
      <Route
        path="/nagarpranali/road/operations"
        element={<NagarpranaliRoad operationsMode />}
      />

      {/* =========================
          NAGARPRANALI+ WATER
      ========================= */}

      {/* Citizen water leakage / water accumulation complaint */}
      <Route
        path="/nagarpranali/water"
        element={<NagarpranaliWater />}
      />

      {/* =========================
          NAGARPRANALI+ FLOODING
      ========================= */}

      {/* Citizen flooding complaint form */}
      <Route
        path="/nagarpranali/flooding"
        element={<NagarpranaliFlooding />}
      />

      {/* =========================
          MAIN COMMAND CENTER
      ========================= */}

      <Route
        path="/command-center"
        element={<MainCommandDashboard />}
      />

      {/* =========================
          UNIFIED UCCIS DASHBOARD
      ========================= */}

      <Route
        path="/uccis-dashboard"
        element={<UCCISUnifiedDashboard />}
      />

      {/* =========================
          EXISTING MODULE DASHBOARDS
      ========================= */}

      <Route
        path="/modules"
        element={<Dashboard />}
      />

      <Route
        path="/ais"
        element={<AISDashboard />}
      />

      <Route
        path="/phase/*"
        element={<Dashboard />}
      />

      {/* =========================
          PHASE 1
      ========================= */}

      <Route
        path="/dashboard"
        element={<MinisterDashboard />}
      />

      <Route
        path="/replay"
        element={<ReplayCenter />}
      />

      {/* =========================
          PHASE 2
      ========================= */}

      <Route
        path="/minister"
        element={<MinisterOperationalCenter />}
      />

      {/* =========================
          PHASE 3
      ========================= */}

      <Route
        path="/secretary"
        element={<PrincipalSecretaryDashboard />}
      />

      {/* =========================
          PHASE 4
      ========================= */}

      <Route
        path="/osd"
        element={<OSDOperationalCenter />}
      />

      <Route
        path="/field"
        element={<FieldOperationsDashboard />}
      />

      {/* =========================
          PHASE 5
      ========================= */}

      <Route
        path="/replay-story"
        element={<ReplayStoryPage />}
      />

      {/* =========================
          PHASE 6
      ========================= */}

      <Route
        path="/replay-validation"
        element={<ReplayValidationPage />}
      />

      {/* =========================
          PHASE 7
      ========================= */}

      <Route
        path="/live"
        element={<LiveOperationsPage />}
      />

      {/* =========================
          PHASE 8
      ========================= */}

      <Route
        path="/technical-inspection"
        element={<TechnicalInspectionPage />}
      />

      <Route
        path="/admin"
        element={<AdminModePage />}
      />

      <Route
        path="/audit"
        element={<AuditModePage />}
      />

      {/* =========================
          PHASE 9
      ========================= */}

      <Route
        path="/reliability"
        element={<ReliabilityOperationsPage />}
      />

      {/* =========================
          PHASE 10
      ========================= */}

      <Route
        path="/pilot-proof"
        element={<MinisterialPilotProofPage />}
      />

      {/* =========================
          UNKNOWN ROUTES
      ========================= */}

      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />

    </Routes>
  );
}
