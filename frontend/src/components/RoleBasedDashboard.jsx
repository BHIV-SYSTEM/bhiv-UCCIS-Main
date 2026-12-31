import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Activity,
  AlertTriangle,
  Building2,
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock,
  Droplets,
  FileText,
  Flower2,
  MapPin,
  Route,
  Search,
  Trees,
  Truck,
  Users,
  Waves,
} from "lucide-react";

import EcosystemShell, { ProvenanceBadge } from "./EcosystemShell";
import FieldOperationsDashboard from "./FieldOperationsDashboard";
import "./RoleBasedAccess.css";

const API_ROOT = (process.env.REACT_APP_API_URL || "http://localhost:5000")
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/api$/i, "");

function useLiveComplaintSummary(enabled) {
  const [summary, setSummary] = useState({
    loading: Boolean(enabled),
    status: enabled ? "LIVE" : "SIMULATED",
    freshness: "—",
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
  });

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    const token = localStorage.getItem("token");

    axios
      .get(`${API_ROOT}/api/nagarpranali/complaints`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        timeout: 12000,
      })
      .then((res) => {
        if (!active) return;
        const rows = res.data?.complaints || [];
        const resolved = rows.filter((r) => r.status === "Resolved").length;
        const inProgress = rows.filter((r) =>
          ["Assigned", "In Progress"].includes(r.status)
        ).length;
        const open = rows.filter((r) => r.status === "Submitted").length;

        setSummary({
          loading: false,
          status: "LIVE",
          freshness: new Date().toLocaleTimeString(),
          total: rows.length,
          open,
          inProgress,
          resolved,
        });
      })
      .catch(() => {
        if (!active) return;
        setSummary((prev) => ({
          ...prev,
          loading: false,
          status: "BLOCKED",
          freshness: "API Unavailable",
        }));
      });

    return () => {
      active = false;
    };
  }, [enabled]);

  return summary;
}

function DashboardCard({ icon: Icon, title, metric, description, status = "LIVE", source, freshness }) {
  return (
    <div className="rb-card" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div className="rb-card-icon" style={{ marginBottom: 4 }}>
        <Icon size={22} />
      </div>
      <h3>{title}</h3>
      {metric !== undefined && (
        <strong style={{ fontSize: 26, color: "#f8fafc" }}>{metric}</strong>
      )}
      <p>{description}</p>
      {source && (
        <div style={{ marginTop: "auto", paddingTop: 6 }}>
          <ProvenanceBadge compact status={status} source={source} freshness={freshness} />
        </div>
      )}
    </div>
  );
}

function ModuleCard({ icon: Icon, title, description, badge, onClick }) {
  return (
    <button type="button" className="rb-module-card" onClick={onClick}>
      <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span className="rb-module-icon">
          <Icon size={22} />
        </span>
        {badge && (
          <span
            className={`eco-badge ${
              badge === "LIVE"
                ? "eco-badge--live"
                : badge === "SIMULATED"
                ? "eco-badge--simulated"
                : "eco-badge--partial"
            }`}
          >
            {badge}
          </span>
        )}
      </div>
      <strong>{title}</strong>
      <small>{description}</small>
      <b>Open Module →</b>
    </button>
  );
}

function AdminDashboard() {
  const navigate = useNavigate();
  const summary = useLiveComplaintSummary(true);

  return (
    <EcosystemShell
      roleLabel="Admin"
      title="City Administration"
      subtitle="Manage authorized municipal operations, urban/rural workflows, and live civic complaints."
      domainMode="urban"
    >
      <div className="rb-card-grid">
        <DashboardCard
          icon={Building2}
          title="Total Civic Complaints"
          metric={summary.loading ? "…" : summary.total}
          description="Live municipal cases in Nagarpranali register."
          status={summary.status}
          source="MongoDB · Nagarpranali"
          freshness={summary.freshness}
        />
        <DashboardCard
          icon={ClipboardList}
          title="Submitted / Unassigned"
          metric={summary.loading ? "…" : summary.open}
          description="Cases awaiting department assignment."
          status={summary.status}
          source="MongoDB · Nagarpranali"
          freshness={summary.freshness}
        />
        <DashboardCard
          icon={Clock}
          title="Assigned / In Progress"
          metric={summary.loading ? "…" : summary.inProgress}
          description="Active field resolution workflows."
          status={summary.status}
          source="MongoDB · Nagarpranali"
          freshness={summary.freshness}
        />
        <DashboardCard
          icon={CheckCircle2}
          title="Resolved Cases"
          metric={summary.loading ? "…" : summary.resolved}
          description="Verified closures recorded in backend."
          status={summary.status}
          source="MongoDB · Nagarpranali"
          freshness={summary.freshness}
        />
      </div>

      <h2 className="rb-section-title">Administration Modules</h2>

      <div className="rb-module-grid">
        <ModuleCard
          icon={Building2}
          title="Nagarpranali Urban & Rural Workspace"
          description="Unified Urban operations, Rural GP hierarchy, and BIQOS/Niyantran/Pravah status"
          badge="LIVE"
          onClick={() => navigate("/nagarpranali/workspace")}
        />
        <ModuleCard
          icon={Trees}
          title="Rural Development (GP / Village)"
          description="Village/GP hierarchy, water quality, budget, recharge & field workflows"
          badge="SIMULATED"
          onClick={() => navigate("/nagarpranali/rural")}
        />
        <ModuleCard
          icon={Truck}
          title="Garbage Complaints Register"
          description="Sanitation complaints, priority & staff assignment"
          badge="LIVE"
          onClick={() => navigate("/nagarpranali/operations")}
        />
        <ModuleCard
          icon={Route}
          title="Road Complaints Register"
          description="Road damage and infrastructure register"
          badge="LIVE"
          onClick={() => navigate("/nagarpranali/road/operations")}
        />
        <ModuleCard
          icon={Activity}
          title="AIS Intelligence"
          description="Maritime & telemetry intelligence dataset"
          badge="LIVE"
          onClick={() => navigate("/ais")}
        />
      </div>
    </EcosystemShell>
  );
}

function ManagerDashboard() {
  const navigate = useNavigate();
  const summary = useLiveComplaintSummary(true);

  return (
    <EcosystemShell
      roleLabel="Manager"
      title="Department Management"
      subtitle="Coordinate department work, review live complaints, and monitor field verification."
      domainMode="urban"
    >
      <div className="rb-card-grid">
        <DashboardCard
          icon={ClipboardList}
          title="Department Queue"
          metric={summary.loading ? "…" : summary.total}
          description="Total complaints visible in operations register."
          status={summary.status}
          source="MongoDB · Nagarpranali"
          freshness={summary.freshness}
        />
        <DashboardCard
          icon={Clock}
          title="Pending Assignment"
          metric={summary.loading ? "…" : summary.open}
          description="New reports waiting for field owner."
          status={summary.status}
          source="MongoDB · Nagarpranali"
          freshness={summary.freshness}
        />
        <DashboardCard
          icon={Activity}
          title="Active Field Work"
          metric={summary.loading ? "…" : summary.inProgress}
          description="Tasks currently assigned or in progress."
          status={summary.status}
          source="MongoDB · Nagarpranali"
          freshness={summary.freshness}
        />
        <DashboardCard
          icon={CheckCircle2}
          title="Resolved & Closed"
          metric={summary.loading ? "…" : summary.resolved}
          description="Completed department work."
          status={summary.status}
          source="MongoDB · Nagarpranali"
          freshness={summary.freshness}
        />
      </div>

      <h2 className="rb-section-title">Department Modules</h2>

      <div className="rb-module-grid">
        <ModuleCard
          icon={Building2}
          title="Nagarpranali Operations Workspace"
          description="Assign complaints, manage workflow lifecycle & verify closures"
          badge="LIVE"
          onClick={() => navigate("/nagarpranali/workspace")}
        />
        <ModuleCard
          icon={Trees}
          title="Rural GP Operations"
          description="Village/GP water quality, stress & maintenance monitoring"
          badge="SIMULATED"
          onClick={() => navigate("/nagarpranali/rural")}
        />
        <ModuleCard
          icon={ClipboardList}
          title="Sanitation Register"
          description="Review and assign garbage complaints"
          badge="LIVE"
          onClick={() => navigate("/nagarpranali/operations")}
        />
        <ModuleCard
          icon={FileText}
          title="AIS Intelligence Reports"
          description="View intelligence records"
          badge="LIVE"
          onClick={() => navigate("/ais")}
        />
      </div>
    </EcosystemShell>
  );
}

function GroundWorkerDashboard() {
  const navigate = useNavigate();

  return (
    <EcosystemShell
      roleLabel="Ground Worker"
      title="My Field Operations"
      subtitle="View assigned field work, acknowledge tasks, upload verification evidence, and close work."
      domainMode="urban"
    >
      <div className="rb-card-grid">
        <DashboardCard
          icon={ClipboardList}
          title="Assigned Tasks"
          metric="1"
          description="Controlled test task loaded from field adapter."
          status="SIMULATED"
          source="fieldTaskAdapter"
          freshness="Static Baseline"
        />
        <DashboardCard
          icon={Clock}
          title="Task Progress"
          metric="Interactive"
          description="Acknowledge and transition task to closure below."
          status="SIMULATED"
          source="Local Field State"
          freshness="Session"
        />
        <DashboardCard
          icon={Camera}
          title="Work Evidence"
          metric="Ready"
          description="Attach field photo and verification notes below."
          status="SIMULATED"
          source="ProofUploadPanel"
          freshness="Session"
        />
        <DashboardCard
          icon={MapPin}
          title="Live Complaint Register"
          metric="Open"
          description="Jump to live Nagarpranali register to update field status."
          status="LIVE"
          source="MongoDB · Nagarpranali"
          freshness="On demand"
        />
      </div>

      <div style={{ marginTop: 22, display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button
          type="button"
          className="eco-nav-btn is-active"
          onClick={() => navigate("/nagarpranali/workspace")}
        >
          <Building2 size={15} />
          <span>Open Live Urban &amp; Rural Workspace</span>
        </button>
      </div>

      <section className="rb-field-panel">
        <h2>Field Task Workspace</h2>
        <FieldOperationsDashboard />
      </section>
    </EcosystemShell>
  );
}

function CitizenDashboard() {
  const navigate = useNavigate();
  const [trackRef, setTrackRef] = useState("");
  const [trackEmail, setTrackEmail] = useState("");
  const [tracked, setTracked] = useState(null);
  const [trackError, setTrackError] = useState("");
  const [tracking, setTracking] = useState(false);

  async function handleTrack(e) {
    e.preventDefault();
    setTrackError("");
    setTracked(null);
    setTracking(true);
    try {
      const res = await axios.get(
        `${API_ROOT}/api/nagarpranali/track/${encodeURIComponent(trackRef.trim())}`,
        { params: { email: trackEmail.trim() }, timeout: 15000 }
      );
      setTracked(res.data?.complaint || null);
    } catch (err) {
      setTrackError(
        err.response?.data?.message || "Unable to find this complaint reference."
      );
    } finally {
      setTracking(false);
    }
  }

  return (
    <EcosystemShell
      roleLabel="Citizen"
      title="Citizen Services"
      subtitle="Submit civic complaints, track live status, and view rural/urban service portals."
      domainMode="urban"
    >
      {/* LIVE COMPLAINT TRACKER */}
      <section className="rb-field-panel" style={{ marginTop: 0, marginBottom: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
          <div>
            <h2 style={{ margin: "0 0 4px" }}>Track Existing Complaint</h2>
            <ProvenanceBadge compact status="LIVE" source="MongoDB · /api/nagarpranali/track" freshness="Real-time" />
          </div>
          <button
            type="button"
            className="eco-nav-btn"
            onClick={() => navigate("/nagarpranali/rural")}
          >
            <Trees size={15} />
            <span>View Rural GP Portal</span>
          </button>
        </div>

        <form
          onSubmit={handleTrack}
          style={{ display: "flex", gap: 10, flexWrap: "wrap" }}
        >
          <input
            required
            value={trackRef}
            onChange={(e) => setTrackRef(e.target.value)}
            placeholder="Reference number (e.g. NPR-GC-...)"
            style={{
              flex: "1 1 220px",
              height: 42,
              padding: "0 12px",
              borderRadius: 9,
              border: "1px solid #29475c",
              background: "#071422",
              color: "#f1f5f9",
            }}
          />
          <input
            required
            type="email"
            value={trackEmail}
            onChange={(e) => setTrackEmail(e.target.value)}
            placeholder="Email used when submitting"
            style={{
              flex: "1 1 220px",
              height: 42,
              padding: "0 12px",
              borderRadius: 9,
              border: "1px solid #29475c",
              background: "#071422",
              color: "#f1f5f9",
            }}
          />
          <button
            type="submit"
            disabled={tracking}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              height: 42,
              padding: "0 18px",
              borderRadius: 9,
              border: "none",
              background: "linear-gradient(135deg, #0284c7, #2563eb)",
              color: "#fff",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <Search size={15} />
            <span>{tracking ? "Checking..." : "Track Status"}</span>
          </button>
        </form>

        {trackError && (
          <div style={{ marginTop: 10, color: "#fca5a5", fontSize: 13 }}>
            {trackError}
          </div>
        )}

        {tracked && (
          <div
            style={{
              marginTop: 12,
              padding: 14,
              borderRadius: 10,
              background: "#071422",
              border: "1px solid #28536a",
            }}
          >
            <strong>{tracked.complaintNumber}</strong> ·{" "}
            <span style={{ color: "#34d399", fontWeight: 700 }}>{tracked.status}</span>
            <p style={{ margin: "6px 0 4px", fontSize: 13, color: "#cbd5e1" }}>
              {tracked.category} · {tracked.location}
            </p>
            <small style={{ color: "#94a3b8" }}>
              Updated: {new Date(tracked.updatedAt).toLocaleString()}
            </small>
          </div>
        )}
      </section>

      <h2 className="rb-section-title">Report a Civic Issue</h2>

      <div className="rb-module-grid">
        <ModuleCard
          icon={Truck}
          title="Garbage Collection"
          description="Missed collection and overflowing bins"
          badge="LIVE"
          onClick={() => navigate("/nagarpranali")}
        />
        <ModuleCard
          icon={Route}
          title="Road Complaint"
          description="Potholes and damaged roads"
          badge="LIVE"
          onClick={() => navigate("/nagarpranali/road")}
        />
        <ModuleCard
          icon={Droplets}
          title="Water Services"
          description="Water supply and leakage issues"
          badge="LIVE"
          onClick={() => navigate("/nagarpranali/water")}
        />
        <ModuleCard
          icon={AlertTriangle}
          title="Flooding & Drainage"
          description="Waterlogging and blocked drains"
          badge="LIVE"
          onClick={() => navigate("/nagarpranali/flooding")}
        />
        <ModuleCard
          icon={Droplets}
          title="Urban Water Supply"
          description="Pipeline leaks, low pressure & water quality"
          badge="LIVE"
          onClick={() => navigate("/nagarpranali/service/urban-water")}
        />
        <ModuleCard
          icon={Waves}
          title="Sewerage Services"
          description="Sewer overflow, blocked lines & open manholes"
          badge="LIVE"
          onClick={() => navigate("/nagarpranali/service/sewerage")}
        />
        <ModuleCard
          icon={Users}
          title="Public Sanitation"
          description="Public area cleanliness & toilet maintenance"
          badge="LIVE"
          onClick={() => navigate("/nagarpranali/service/sanitation")}
        />
        <ModuleCard
          icon={Flower2}
          title="Urban Beautification"
          description="Parks, footpaths & street furniture maintenance"
          badge="LIVE"
          onClick={() => navigate("/nagarpranali/service/beautification")}
        />
      </div>
    </EcosystemShell>
  );
}

export default function RoleBasedDashboard({ role }) {
  switch (role) {
    case "admin":
      return <AdminDashboard />;

    case "manager":
      return <ManagerDashboard />;

    case "ground-worker":
      return <GroundWorkerDashboard />;

    case "citizen":
      return <CitizenDashboard />;

    default:
      return <div className="rb-dashboard">Unsupported dashboard role.</div>;
  }
}
