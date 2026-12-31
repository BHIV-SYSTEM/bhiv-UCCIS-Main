import React from "react";
import { CheckCircle2 } from "lucide-react";

export default function AcknowledgementFlowPanel({
  acknowledgement,
  onAcknowledge,
  onComplete,
}) {
  const isAcknowledged = acknowledgement === "Acknowledged";
  const isClosed = acknowledgement === "Verified & Closed";

  return (
    <div className="rb-card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <h3 style={{ margin: 0, fontSize: 16, color: "#f8fafc" }}>
        Acknowledgement &amp; Closure Flow
      </h3>

      <p style={{ margin: 0, fontSize: 13, color: "#cbd5e1" }}>
        Current Status:{" "}
        <strong style={{ color: isClosed ? "#34d399" : isAcknowledged ? "#38bdf8" : "#fbbf24" }}>
          {acknowledgement}
        </strong>
      </p>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button
          type="button"
          disabled={isAcknowledged || isClosed}
          onClick={() => onAcknowledge && onAcknowledge()}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "9px 13px",
            borderRadius: 8,
            border: "none",
            background: isAcknowledged || isClosed ? "#1e3a52" : "#059669",
            color: "#ffffff",
            fontWeight: 700,
            fontSize: 12.5,
            cursor: isAcknowledged || isClosed ? "not-allowed" : "pointer",
          }}
        >
          <CheckCircle2 size={14} />
          <span>{isAcknowledged ? "Acknowledged" : "Acknowledge Task"}</span>
        </button>

        <button
          type="button"
          disabled={isClosed}
          onClick={() => onComplete && onComplete()}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "9px 13px",
            borderRadius: 8,
            border: "1px solid #38bdf8",
            background: isClosed ? "#1e3a52" : "rgba(14, 165, 233, 0.16)",
            color: "#e0f2fe",
            fontWeight: 700,
            fontSize: 12.5,
            cursor: isClosed ? "not-allowed" : "pointer",
          }}
        >
          <span>{isClosed ? "Verified & Closed" : "Mark Verified & Close"}</span>
        </button>
      </div>
    </div>
  );
}
