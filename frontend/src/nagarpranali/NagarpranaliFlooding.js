
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./NagarpranaliFlooding.css";

const API_BASE = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).trim().replace(/\/+$/, "").replace(/\/api$/, "") + "/api/nagarpranali";

const initialForm = {
  citizenName: "",
  citizenEmail: "",
  phone: "",
  category: "Road Flooding",
  ward: "",
  location: "",
  description: "",
  severity: "Moderate",
  waterLevel: "",
  duration: ""
};

export default function NagarpranaliFlooding() {
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [reference, setReference] = useState("");

  const updateField = (event) => {
    const { name, value } = event.target;

    setComplaint((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const submitComplaint = async (event) => {
    event.preventDefault();

    setFeedback("");
    setReference("");

    if (
      !complaint.citizenName.trim() ||
      !complaint.phone.trim() ||
      !complaint.location.trim() ||
      !complaint.description.trim()
    ) {
      setFeedback("Please complete all required fields.");
      return;
    }

    if (!/^[0-9]{10}$/.test(complaint.phone.trim())) {
      setFeedback("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`${API_BASE}/flooding`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          citizenName: complaint.citizenName.trim(),
          citizenEmail: complaint.citizenEmail.trim(),
          citizenPhone: complaint.phone.trim(),
          category: complaint.category,
          department: "Flood Control and Drainage Department",
          ward: complaint.ward.trim(),
          location: complaint.location.trim(),
          description: complaint.description.trim(),
          priority:
            complaint.severity === "Critical"
              ? "Urgent"
              : complaint.severity === "High"
              ? "High"
              : "Normal",
          severity: complaint.severity,
          waterLevel: complaint.waterLevel,
          duration: complaint.duration,
          source: "Nagarpranali+ Flooding Complaint Portal",
          complaintType: "Flooding"
        })
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.message ||
          result.error ||
          `Server error: ${response.status}`
        );
      }

      const complaintReference =
        result.complaint?.complaintNumber ||
        result.grievanceId ||
        result.ticketId ||
        result.complaintNumber ||
        result.id ||
        result._id ||
        "";

      setReference(complaintReference);

      setFeedback(
        "Your flooding complaint was submitted successfully."
      );

      setComplaint(initialForm);

    } catch (error) {
      console.error("Flooding complaint submission error:", error);

      setFeedback(
        `Complaint not submitted: ${error.message}. Please check the backend POST /api/nagarpranali/flooding endpoint.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flood-page">

      {/* HEADER */}
      <header className="flood-header">
        <div className="flood-brand">
          <div className="flood-brand-icon">🌊</div>

          <div>
            <h2>NAGARPRANALI+</h2>
            <p>Unified Municipal Citizen Services</p>
          </div>
        </div>

        <button
          type="button"
          className="flood-back-button"
          onClick={() => navigate("/login")}
        >
          ← Back to Login
        </button>
      </header>

      {/* HERO */}
      <section className="flood-hero">
        <div className="flood-hero-content">
          <span className="flood-eyebrow">
            URBAN FLOOD MANAGEMENT
          </span>

          <h1>Flooding Complaint Portal</h1>

          <p>
            Report waterlogged streets, overflowing drains,
            flooded roads and rainwater entering homes.
            Help municipal teams respond to flooding incidents.
          </p>

          <div className="flood-hero-tags">
            <span>🌧️ Heavy Rainfall</span>
            <span>🌊 Waterlogging</span>
            <span>🚧 Flooded Roads</span>
          </div>
        </div>

        <div className="flood-hero-illustration">
          <div className="flood-circle flood-circle-one"></div>
          <div className="flood-circle flood-circle-two"></div>
          <div className="flood-hero-icon">🌊</div>
        </div>
      </section>

      {/* FLOODING SERVICE TYPES */}
      <section className="flood-service-section">
        <h2>Flooding Issues</h2>

        <p>
          Select the complaint category that best describes your issue.
        </p>

        <div className="flood-service-grid">

          <div className="flood-service-card">
            <span>🌧️</span>
            <h3>Rainwater Accumulation</h3>
            <p>
              Excess rainwater collecting in streets and public areas.
            </p>
          </div>

          <div className="flood-service-card">
            <span>🚧</span>
            <h3>Road Flooding</h3>
            <p>
              Roads and underpasses becoming difficult or unsafe to use.
            </p>
          </div>

          <div className="flood-service-card">
            <span>🏠</span>
            <h3>Residential Flooding</h3>
            <p>
              Water entering houses, shops and residential buildings.
            </p>
          </div>

          <div className="flood-service-card">
            <span>🕳️</span>
            <h3>Drain Overflow</h3>
            <p>
              Overflowing stormwater drains and blocked drainage systems.
            </p>
          </div>

        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="flood-main">

        {/* COMPLAINT FORM */}
        <section className="flood-form-card">

          <div className="flood-section-heading">
            <div className="flood-heading-icon">📝</div>

            <div>
              <h2>Register Flooding Complaint</h2>
              <p>
                Provide the incident details and exact location.
              </p>
            </div>
          </div>

          <form onSubmit={submitComplaint}>

            <div className="flood-form-grid">

              {/* CITIZEN NAME */}
              <div className="flood-field">
                <label htmlFor="floodCitizenName">
                  Citizen Name <span>*</span>
                </label>

                <input
                  id="floodCitizenName"
                  name="citizenName"
                  value={complaint.citizenName}
                  onChange={updateField}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="flood-field">
                <label htmlFor="citizenEmail">Email Address <span>*</span></label>
                <input
                  id="citizenEmail"
                  name="citizenEmail"
                  type="email"
                  value={complaint.citizenEmail}
                  onChange={updateField}
                  placeholder="name@example.com"
                  required
                />
              </div>

              {/* PHONE */}
              <div className="flood-field">
                <label htmlFor="floodPhone">
                  Mobile Number <span>*</span>
                </label>

                <input
                  id="floodPhone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength="10"
                  value={complaint.phone}
                  onChange={updateField}
                  placeholder="10-digit mobile number"
                  required
                />
              </div>

              {/* CATEGORY */}
              <div className="flood-field">
                <label htmlFor="floodCategory">
                  Flooding Category <span>*</span>
                </label>

                <select
                  id="floodCategory"
                  name="category"
                  value={complaint.category}
                  onChange={updateField}
                  required
                >
                  <option>Road Flooding</option>
                  <option>Street Waterlogging</option>
                  <option>Residential Flooding</option>
                  <option>Drain Overflow</option>
                  <option>Stormwater Drain Blockage</option>
                  <option>Underpass Flooding</option>
                  <option>River / Lake Overflow</option>
                  <option>Other Flooding Issue</option>
                </select>
              </div>

              {/* WARD */}
              <div className="flood-field">
                <label htmlFor="floodWard">
                  Ward Number / Name
                </label>

                <input
                  id="floodWard"
                  name="ward"
                  value={complaint.ward}
                  onChange={updateField}
                  placeholder="Enter ward number or name"
                />
              </div>

              {/* SEVERITY */}
              <div className="flood-field">
                <label htmlFor="floodSeverity">
                  Flooding Severity
                </label>

                <select
                  id="floodSeverity"
                  name="severity"
                  value={complaint.severity}
                  onChange={updateField}
                >
                  <option value="Low">Low</option>
                  <option value="Moderate">Moderate</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              {/* WATER LEVEL */}
              <div className="flood-field">
                <label htmlFor="waterLevel">
                  Approximate Water Level
                </label>

                <select
                  id="waterLevel"
                  name="waterLevel"
                  value={complaint.waterLevel}
                  onChange={updateField}
                >
                  <option value="">Select water level</option>
                  <option value="Below ankle">Below ankle</option>
                  <option value="Ankle deep">Ankle deep</option>
                  <option value="Knee deep">Knee deep</option>
                  <option value="Waist deep">Waist deep</option>
                  <option value="Above waist">Above waist</option>
                  <option value="Unknown">Unknown</option>
                </select>
              </div>

              {/* DURATION */}
              <div className="flood-field">
                <label htmlFor="floodDuration">
                  How Long Has It Been Flooded?
                </label>

                <select
                  id="floodDuration"
                  name="duration"
                  value={complaint.duration}
                  onChange={updateField}
                >
                  <option value="">Select duration</option>
                  <option value="Less than 1 hour">Less than 1 hour</option>
                  <option value="1–3 hours">1–3 hours</option>
                  <option value="3–6 hours">3–6 hours</option>
                  <option value="6–12 hours">6–12 hours</option>
                  <option value="More than 12 hours">More than 12 hours</option>
                  <option value="Ongoing">Ongoing</option>
                </select>
              </div>

              {/* LOCATION */}
              <div className="flood-field flood-full-width">
                <label htmlFor="floodLocation">
                  Exact Incident Location <span>*</span>
                </label>

                <input
                  id="floodLocation"
                  name="location"
                  value={complaint.location}
                  onChange={updateField}
                  placeholder="Street, area, landmark or nearby location"
                  required
                />
              </div>

              {/* DESCRIPTION */}
              <div className="flood-field flood-full-width">
                <label htmlFor="floodDescription">
                  Describe the Flooding Incident <span>*</span>
                </label>

                <textarea
                  id="floodDescription"
                  name="description"
                  rows="5"
                  value={complaint.description}
                  onChange={updateField}
                  placeholder="Describe the flooding, affected area, nearby landmarks and any immediate danger..."
                  required
                />
              </div>

            </div>

            {/* SAFETY NOTE */}
            <div className="flood-form-note">
              <span>⚠️</span>

              <p>
                Do not enter floodwater or approach submerged electrical
                equipment. If anyone is in immediate danger, contact
                emergency services directly.
              </p>
            </div>

            {/* SUBMIT */}
            <button
              type="submit"
              className="flood-submit-button"
              disabled={submitting}
            >
              {submitting
                ? "Submitting Complaint..."
                : "🌊 Submit Flooding Complaint"}
            </button>

          </form>

          {/* FEEDBACK */}
          {feedback && (
            <div
              className={`flood-feedback ${
                reference ? "flood-success" : "flood-error"
              }`}
              role="status"
            >
              <strong>{feedback}</strong>

              {reference && (
                <div className="flood-reference">
                  Complaint Reference: {reference}
                </div>
              )}
            </div>
          )}

        </section>

        {/* INFORMATION PANEL */}
        <aside className="flood-info-card">

          <div className="flood-info-icon">🏙️</div>

          <h2>Incident Response Process</h2>

          <div className="flood-process">

            <div className="flood-process-item">
              <span>1</span>

              <div>
                <h3>Report Flooding</h3>
                <p>
                  Submit the incident location and flooding details.
                </p>
              </div>
            </div>

            <div className="flood-process-item">
              <span>2</span>

              <div>
                <h3>Incident Assessment</h3>
                <p>
                  The responsible municipal team reviews the report.
                </p>
              </div>
            </div>

            <div className="flood-process-item">
              <span>3</span>

              <div>
                <h3>Field Inspection</h3>
                <p>
                  Field staff can inspect drainage and water accumulation.
                </p>
              </div>
            </div>

            <div className="flood-process-item">
              <span>4</span>

              <div>
                <h3>Mitigation & Resolution</h3>
                <p>
                  The responsible team can take action and update the status.
                </p>
              </div>
            </div>

          </div>

          <div className="flood-emergency-box">
            <strong>⚠️ Emergency Safety</strong>

            <p>
              This portal is for municipal complaint registration.
              It is not an emergency dispatch service. For immediate
              danger, call India's emergency number 112.
            </p>
          </div>

        </aside>

      </main>

      {/* FOOTER */}
      <footer className="flood-footer">
        <p>
          © {new Date().getFullYear()} Nagarpranali+ |
          Unified Municipal Citizen Services
        </p>

        <span>
          Building safer, smarter and flood-resilient cities.
        </span>
      </footer>

    </div>
  );
}
