import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../components/Login.jsx";
import Register from "../components/Register.jsx";

import Dashboard from "../pages/Dashboard.jsx";
import AISDashboard from "../pages/AISDashboard.jsx";
import MainCommandDashboard from "../components/MainCommandDashboard.jsx";

import NagarpranaliGarbage from "../nagarpranali/NagarpranaliGarbage.js";
import NagarpranaliRoad from "../nagarpranali/NagarpranaliRoad.js";
import NagarpranaliWater from "../nagarpranali/NagarpranaliWater.js";
import NagarpranaliFlooding from "../nagarpranali/NagarpranaliFlooding.js";

import MinisterDashboard from "../components/MinisterDashboard";
import ReplayCenter from "../components/ReplayCenter";
import MinisterOperationalCenter from "../components/MinisterOperationalCenter";
import PrincipalSecretaryDashboard from "../components/PrincipalSecretaryDashboard";
import OSDOperationalCenter from "../components/OSDOperationalCenter";
import FieldOperationsDashboard from "../components/FieldOperationsDashboard";
import ReplayStoryPage from "../components/ReplayStoryPage";
import ReplayValidationPage from "../components/ReplayValidationPage";
import LiveOperationsPage from "../components/LiveOperationsPage";

import TechnicalInspectionPage from "../technical/pages/TechnicalInspectionPage";
import AdminModePage from "../technical/pages/AdminModePage";
import AuditModePage from "../technical/pages/AuditModePage";

import ReliabilityOperationsPage from "../components/ReliabilityOperationsPage";
import MinisterialPilotProofPage from "../components/MinisterialPilotProofPage";
import UCCISUnifiedDashboard from "../components/UCCISUnifiedDashboard";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public authentication */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Nagarpranali citizen complaint forms */}
      <Route path="/nagarpranali" element={<NagarpranaliGarbage />} />
      <Route path="/nagarpranali/operations" element={<NagarpranaliGarbage operationsMode />} />
      <Route path="/nagarpranali/road" element={<NagarpranaliRoad />} />
      <Route path="/nagarpranali/road/operations" element={<NagarpranaliRoad operationsMode />} />
      <Route path="/nagarpranali/water" element={<NagarpranaliWater />} />
      <Route path="/nagarpranali/flooding" element={<NagarpranaliFlooding />} />

      {/* Main dashboards */}
      <Route path="/command-center" element={<MainCommandDashboard />} />
      <Route path="/uccis-dashboard" element={<UCCISUnifiedDashboard />} />
      <Route path="/modules" element={<Dashboard />} />
      <Route path="/ais" element={<AISDashboard />} />
      <Route path="/phase/*" element={<Dashboard />} />

      {/* Phase 1 */}
      <Route path="/dashboard" element={<MinisterDashboard />} />
      <Route path="/replay" element={<ReplayCenter />} />

      {/* Phase 2 */}
      <Route path="/minister" element={<MinisterOperationalCenter />} />

      {/* Phase 3 */}
      <Route path="/secretary" element={<PrincipalSecretaryDashboard />} />

      {/* Phase 4 */}
      <Route path="/osd" element={<OSDOperationalCenter />} />
      <Route path="/field" element={<FieldOperationsDashboard />} />

      {/* Phase 5 */}
      <Route path="/replay-story" element={<ReplayStoryPage />} />

      {/* Phase 6 */}
      <Route path="/replay-validation" element={<ReplayValidationPage />} />

      {/* Phase 7 */}
      <Route path="/live" element={<LiveOperationsPage />} />

      {/* Phase 8 */}
      <Route path="/technical-inspection" element={<TechnicalInspectionPage />} />
      <Route path="/admin" element={<AdminModePage />} />
      <Route path="/audit" element={<AuditModePage />} />

      {/* Phase 9 */}
      <Route path="/reliability" element={<ReliabilityOperationsPage />} />

      {/* Phase 10 */}
      <Route path="/pilot-proof" element={<MinisterialPilotProofPage />} />

      {/* Unknown routes */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
