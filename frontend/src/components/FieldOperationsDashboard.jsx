import React, { useState } from "react";
import { Clock, MapPin, PhoneCall, Wrench } from "lucide-react";
import { fieldTaskAdapter } from "../governance/adapters/fieldTaskAdapter";
import { ProvenanceBadge } from "./EcosystemShell";
import ProofUploadPanel from "./governance/ProofUploadPanel";
import AcknowledgementFlowPanel from "./governance/AcknowledgementFlowPanel";

export default function FieldOperationsDashboard() {
  const data = fieldTaskAdapter();
  const baseTask = data.assignedTasks[0];

  const [ackStatus, setAckStatus] = useState(baseTask.acknowledgement || "Pending");
  const [proofCount, setProofCount] = useState(0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div>
          <h3 style={{ margin: "0 0 6px", fontSize: 18, color: "#f8fafc" }}>
            Assigned Field Task · {baseTask.taskId}
          </h3>
          <ProvenanceBadge
            status="SIMULATED"
            source="fieldTaskAdapter (Controlled Test Task)"
            freshness="Static Baseline"
          />
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 14,
        }}
      >
        <div className="rb-card">
          <div className="rb-card-icon"><Wrench size={20} /></div>
          <h3>{baseTask.title}</h3>
          <p>Priority: <strong>{baseTask.priority}</strong> · Assigned: {baseTask.assignedOfficer}</p>
        </div>

        <div className="rb-card">
          <div className="rb-card-icon"><MapPin size={20} /></div>
          <h3>Location</h3>
          <p>{baseTask.location}</p>
        </div>

        <div className="rb-card">
          <div className="rb-card-icon"><Clock size={20} /></div>
          <h3>Target ETA</h3>
          <p>{baseTask.eta} · Evidence attached: {proofCount}</p>
        </div>

        <div className="rb-card">
          <div className="rb-card-icon"><PhoneCall size={20} /></div>
          <h3>Escalation Contact</h3>
          <p>{baseTask.escalationContact}</p>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 14,
        }}
      >
        <AcknowledgementFlowPanel
          acknowledgement={ackStatus}
          onAcknowledge={() => setAckStatus("Acknowledged")}
          onComplete={() => setAckStatus("Verified & Closed")}
        />
        <ProofUploadPanel onProofUploaded={() => setProofCount((c) => c + 1)} />
      </div>
    </div>
  );
}
