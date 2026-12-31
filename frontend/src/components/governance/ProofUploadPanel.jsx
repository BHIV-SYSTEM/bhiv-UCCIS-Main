import React, { useState } from "react";
import { CheckCircle2, Upload } from "lucide-react";

export default function ProofUploadPanel({ onProofUploaded }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [note, setNote] = useState("");
  const [uploadedProofs, setUploadedProofs] = useState([]);
  const [feedback, setFeedback] = useState("");

  function handleUpload() {
    if (!selectedFile && !note.trim()) {
      setFeedback("Select an image/document or enter a field verification note first.");
      return;
    }

    const entry = {
      id: `PROOF-${Date.now().toString().slice(-5)}`,
      fileName: selectedFile ? selectedFile.name : "Field Verification Note",
      note: note.trim() || "Attached site evidence",
      timestamp: new Date().toLocaleTimeString(),
    };

    setUploadedProofs((prev) => [entry, ...prev]);
    setSelectedFile(null);
    setNote("");
    setFeedback(`Recorded ${entry.id} (${entry.fileName}) in controlled local session.`);

    if (typeof onProofUploaded === "function") {
      onProofUploaded(entry);
    }
  }

  return (
    <div className="rb-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <h3 style={{ margin: 0, fontSize: 16, color: "#f8fafc" }}>
        Field Evidence &amp; Proof Upload
      </h3>

      <input
        type="file"
        accept="image/*,.pdf"
        onChange={(e) => {
          setSelectedFile(e.target.files?.[0] || null);
          setFeedback("");
        }}
        style={{
          padding: 8,
          borderRadius: 8,
          border: "1px solid #29475c",
          background: "#071422",
          color: "#cbd5e1",
          fontSize: 12,
        }}
      />

      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Verification note (e.g., Drain cleared, valve tested)"
        style={{
          padding: "9px 11px",
          borderRadius: 8,
          border: "1px solid #29475c",
          background: "#071422",
          color: "#f1f5f9",
          fontSize: 12.5,
        }}
      />

      <button
        type="button"
        onClick={handleUpload}
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 7,
          padding: "10px 14px",
          borderRadius: 8,
          border: "none",
          background: "linear-gradient(135deg, #0284c7, #2563eb)",
          color: "#ffffff",
          fontWeight: 700,
          fontSize: 13,
          cursor: "pointer",
        }}
      >
        <Upload size={15} />
        <span>Upload Operational Proof</span>
      </button>

      {feedback && (
        <div
          role="status"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontSize: 12,
            color: "#6ee7b7",
          }}
        >
          <CheckCircle2 size={14} />
          <span>{feedback}</span>
        </div>
      )}

      {uploadedProofs.length > 0 && (
        <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: "#94a3b8" }}>
          {uploadedProofs.map((p) => (
            <li key={p.id}>
              <strong style={{ color: "#e2e8f0" }}>{p.fileName}</strong> — {p.note} ({p.timestamp})
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
