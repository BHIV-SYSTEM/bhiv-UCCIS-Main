import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  ClipboardList,
  Users,
  FileText,
  MapPin,
  Droplets,
  Truck,
  Route,
  AlertTriangle,
  LogOut,
  Camera,
  CheckCircle2,
  Clock,
} from "lucide-react";

import FieldOperationsDashboard from "./FieldOperationsDashboard";
import "./RoleBasedAccess.css";

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
}

function DashboardLayout({ title, description, role, children }) {
  const navigate = useNavigate();
  const user = getStoredUser();

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  }

  return (
    <div className="rb-dashboard">
      <header className="rb-header">
        <div className="rb-brand">
          <div className="rb-logo">U</div>
          <div>
            <strong>UCCIS Maharashtra</strong>
            <small>{role} Portal</small>
          </div>
        </div>

        <div className="rb-account">
          <span>{user.name || user.email || role}</span>
          <button type="button" onClick={logout}>
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </header>

      <main className="rb-main">
        <div className="rb-page-heading">
          <span>{role.toUpperCase()} WORKSPACE</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>

        {children}
      </main>
    </div>
  );
}

function DashboardCard({ icon: Icon, title, description }) {
  return (
    <div className="rb-card">
      <div className="rb-card-icon">
        <Icon size={22} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

function ModuleCard({ icon: Icon, title, description, onClick }) {
  return (
    <button
      type="button"
      className="rb-module-card"
      onClick={onClick}
    >
      <span className="rb-module-icon">
        <Icon size={22} />
      </span>
      <strong>{title}</strong>
      <small>{description}</small>
      <b>Open Module →</b>
    </button>
  );
}

function AdminDashboard() {
  const navigate = useNavigate();

  return (
    <DashboardLayout
      role="Admin"
      title="City Administration"
      description="Manage authorized municipal operations and city services."
    >
      <div className="rb-card-grid">
        <DashboardCard
          icon={Building2}
          title="City Management"
          description="Access your assigned city workspace."
        />
        <DashboardCard
          icon={ClipboardList}
          title="Complaint Management"
          description="Review and manage civic complaints."
        />
        <DashboardCard
          icon={Users}
          title="Staff Management"
          description="Manage authorized city staff."
        />
        <DashboardCard
          icon={FileText}
          title="Reports"
          description="Access available city reports."
        />
      </div>

      <h2 className="rb-section-title">Administration Modules</h2>

      <div className="rb-module-grid">
        <ModuleCard
          icon={Truck}
          title="Garbage Complaints"
          description="Garbage and sanitation register"
          onClick={() => navigate("/nagarpranali/operations")}
        />

        <ModuleCard
          icon={Route}
          title="Road Complaints"
          description="Road and infrastructure register"
          onClick={() => navigate("/nagarpranali/road/operations")}
        />

        <ModuleCard
          icon={Droplets}
          title="Water Services"
          description="Water service operations"
          onClick={() => navigate("/nagarpranali/water")}
        />

        <ModuleCard
          icon={Building2}
          title="AIS Intelligence"
          description="View available intelligence data"
          onClick={() => navigate("/ais")}
        />
      </div>
    </DashboardLayout>
  );
}

function ManagerDashboard() {
  const navigate = useNavigate();

  return (
    <DashboardLayout
      role="Manager"
      title="Department Management"
      description="Coordinate department work, review tasks and monitor team progress."
    >
      <div className="rb-card-grid">
        <DashboardCard
          icon={ClipboardList}
          title="Team Assignments"
          description="Review work assigned to your department."
        />
        <DashboardCard
          icon={Clock}
          title="Pending Tasks"
          description="Review outstanding department work."
        />
        <DashboardCard
          icon={CheckCircle2}
          title="Completed Tasks"
          description="Review completed activities."
        />
        <DashboardCard
          icon={AlertTriangle}
          title="Escalations"
          description="Review issues requiring attention."
        />
      </div>

      <h2 className="rb-section-title">Department Modules</h2>

      <div className="rb-module-grid">
        <ModuleCard
          icon={ClipboardList}
          title="Complaint Register"
          description="Review complaints"
          onClick={() => navigate("/nagarpranali/operations")}
        />

        <ModuleCard
          icon={Users}
          title="Field Operations"
          description="Open field execution workspace"
          onClick={() =>
            navigate("/role-dashboard/ground-worker")
          }
        />

        <ModuleCard
          icon={FileText}
          title="AIS Reports"
          description="View intelligence records"
          onClick={() => navigate("/ais")}
        />
      </div>
    </DashboardLayout>
  );
}

function GroundWorkerDashboard() {
  return (
    <DashboardLayout
      role="Ground Worker"
      title="My Field Operations"
      description="View assigned field work, update task progress and submit completion evidence."
    >
      <div className="rb-card-grid">
        <DashboardCard
          icon={ClipboardList}
          title="Assigned Tasks"
          description="View tasks assigned to your account."
        />
        <DashboardCard
          icon={Clock}
          title="Task Progress"
          description="Update the progress of your work."
        />
        <DashboardCard
          icon={Camera}
          title="Work Evidence"
          description="Upload field photos and proof."
        />
        <DashboardCard
          icon={MapPin}
          title="Field Location"
          description="View or update field location."
        />
      </div>

      <section className="rb-field-panel">
        <h2>Field Task Workspace</h2>
        <p>
          Use the existing field operations components to view
          assigned tasks and submit field updates.
        </p>

        <FieldOperationsDashboard />
      </section>
    </DashboardLayout>
  );
}

function CitizenDashboard() {
  const navigate = useNavigate();

  return (
    <DashboardLayout
      role="Citizen"
      title="Citizen Services"
      description="Report municipal issues and access civic complaint services."
    >
      <section className="rb-citizen-welcome">
        <div>
          <h2>How can we help you?</h2>
          <p>
            Select a service to report an issue to the concerned
            municipal department.
          </p>
        </div>
        <span>🏙️</span>
      </section>

      <div className="rb-module-grid">
        <ModuleCard
          icon={Truck}
          title="Garbage Collection"
          description="Missed collection and overflowing bins"
          onClick={() => navigate("/nagarpranali")}
        />

        <ModuleCard
          icon={Route}
          title="Road Complaint"
          description="Potholes and damaged roads"
          onClick={() => navigate("/nagarpranali/road")}
        />

        <ModuleCard
          icon={Droplets}
          title="Water Services"
          description="Water supply and leakage issues"
          onClick={() => navigate("/nagarpranali/water")}
        />

        <ModuleCard
          icon={AlertTriangle}
          title="Flooding & Drainage"
          description="Waterlogging and blocked drains"
          onClick={() => navigate("/nagarpranali/flooding")}
        />
      </div>
    </DashboardLayout>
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
      return (
        <div className="rb-dashboard">
          Unsupported dashboard role.
        </div>
      );
  }
}