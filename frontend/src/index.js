import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import AISDashboard from "./pages/AISDashboard";
import MainCommandDashboard from "./components/MainCommandDashboard";
import Login from "./components/Login";
import NagarpranaliGarbage from "./nagarpranali/NagarpranaliGarbage";
import NagarpranaliRoad from "./nagarpranali/NagarpranaliRoad";
import NagarpranaliWater from "./nagarpranali/NagarpranaliWater";
import NagarpranaliFlooding from "./nagarpranali/NagarpranaliFlooding";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/nagarpranali" element={<NagarpranaliGarbage />} />
      <Route path="/nagarpranali/operations" element={<NagarpranaliGarbage operationsMode />} />
      <Route
  path="/nagarpranali/road"
  element={<NagarpranaliRoad />}
/>
<Route
  path="/nagarpranali/road/operations"
  element={<NagarpranaliRoad operationsMode />}
/>
      <Route path="/nagarpranali/water" element={<NagarpranaliWater />} />
      <Route path="/nagarpranali/flooding" element={<NagarpranaliFlooding />} />
      <Route path="/ais" element={<AISDashboard />} />
      <Route path="/command-center" element={<MainCommandDashboard />} />
      <Route path="/dashboard/*" element={<MainCommandDashboard />} />
      <Route path="/phase/*" element={<Dashboard />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
