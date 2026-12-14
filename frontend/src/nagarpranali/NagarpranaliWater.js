
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./NagarpranaliWater.css";

const API_BASE = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).trim().replace(/\/+$/, "").replace(/\/api$/, "") + "/api/nagarpranali";

const initialForm = {
  citizenName: "",
  citizenEmail: "",
  phone: "",
  category: "Water Leakage",
  ward: "",
  location: "",
  description: "",
  priority: "Normal"
};

export default function NagarpranaliWater() {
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

      const response = await fetch(`${API_BASE}/water`, {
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
          department: "Water Supply and Drainage Department",
          ward: complaint.ward.trim(),
          location: complaint.location.trim(),
          description: complaint.description.trim(),
          priority: complaint.priority,
          source: "Nagarpranali+ Water Complaint Portal",
          complaintType: "Water"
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
        "Your water complaint was submitted successfully."
      );

      setComplaint(initialForm);

    } catch (error) {
      console.error("Water complaint submission error:", error);

      setFeedback(
        `Complaint not submitted: ${error.message}. Please check the backend POST /api/nagarpranali/water endpoint.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="water-page">

      {/* HEADER */}
      <header className="water-header">
        <div className="water-brand">
          <div className="water-brand-icon">💧</div>

          <div>
            <h2>NAGARPRANALI+</h2>
            <p>Unified Municipal Citizen Services</p>
          </div>
        </div>

        <button
          type="button"
          className="water-back-button"
          onClick={() => navigate("/login")}
        >
          ← Back to Login
        </button>
      </header>

      {/* HERO SECTION */}
      <section className="water-hero">
        <div className="water-hero-content">
          <span className="water-eyebrow">
            MUNICIPAL WATER SERVICES
          </span>

          <h1>Water Complaint Portal</h1>

          <p>
            Report water leakage, supply interruptions,
            contaminated water and drainage problems.
            Help your municipality resolve water-related issues.
          </p>

          <div className="water-hero-tags">
            <span>💧 Water Leakage</span>
            <span>🚰 Water Supply</span>
            <span>🌊 Waterlogging</span>
          </div>
        </div>

        <div className="water-hero-illustration">
          <div className="water-circle water-circle-one"></div>
          <div className="water-circle water-circle-two"></div>
          <div className="water-drop">💧</div>
        </div>
      </section>

      {/* SERVICE TYPES */}
      <section className="water-service-section">
        <h2>Water Services</h2>
        <p>Select the appropriate complaint category in the form.</p>

        <div className="water-service-grid">
          <div className="water-service-card">
            <span>🚰</span>
            <h3>Water Leakage</h3>
            <p>Leaking pipelines, taps and public water connections.</p>
          </div>

          <div className="water-service-card">
            <span>🚱</span>
            <h3>Water Supply</h3>
            <p>No water supply or irregular water availability.</p>
          </div>

          <div className="water-service-card">
            <span>🧪</span>
            <h3>Water Quality</h3>
            <p>Dirty, contaminated or unusual-smelling water.</p>
          </div>

          <div className="water-service-card">
            <span>🌊</span>
            <h3>Drainage & Waterlogging</h3>
            <p>Blocked drains and accumulated water on roads.</p>
          </div>
        </div>
      </section>

      {/* COMPLAINT FORM */}
      <main className="water-main">

        <section className="water-form-card">
          <div className="water-section-heading">
            <div className="water-heading-icon">📝</div>

            <div>
              <h2>Register Water Complaint</h2>
              <p>
                Enter the details below to register your complaint.
              </p>
            </div>
          </div>

          <form onSubmit={submitComplaint}>

            <div className="water-form-grid">

              <div className="water-field">
                <label htmlFor="citizenName">
                  Citizen Name <span>*</span>
                </label>

                <input
                  id="citizenName"
                  name="citizenName"
                  value={complaint.citizenName}
                  onChange={updateField}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="water-field">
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

              <div className="water-field">
                <label htmlFor="phone">
                  Mobile Number <span>*</span>
                </label>

                <input
                  id="phone"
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

              <div className="water-field">
                <label htmlFor="category">
                  Complaint Category <span>*</span>
                </label>

                <select
                  id="category"
                  name="category"
                  value={complaint.category}
                  onChange={updateField}
                  required
                >
                  <option>Water Leakage</option>
                  <option>Water Supply Interruption</option>
                  <option>Contaminated Water</option>
                  <option>Low Water Pressure</option>
                  <option>Drainage Blockage</option>
                  <option>Water Accumulation</option>
                  <option>Other Water Issue</option>
                </select>
              </div>

              <div className="water-field">
                <label htmlFor="ward">
                  Ward Number / Name
                </label>

                <input
                  id="ward"
                  name="ward"
                  value={complaint.ward}
                  onChange={updateField}
                  placeholder="Enter ward number or name"
                />
              </div>

              <div className="water-field">
                <label htmlFor="priority">
                  Complaint Priority
                </label>

                <select
                  id="priority"
                  name="priority"
                  value={complaint.priority}
                  onChange={updateField}
                >
                  <option value="Normal">Normal</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>

              <div className="water-field water-full-width">
                <label htmlFor="location">
                  Exact Complaint Location <span>*</span>
                </label>

                <input
                  id="location"
                  name="location"
                  value={complaint.location}
                  onChange={updateField}
                  placeholder="Street, area, landmark or nearby location"
                  required
                />
              </div>

              <div className="water-field water-full-width">
                <label htmlFor="description">
                  Describe the Water Problem <span>*</span>
                </label>

                <textarea
                  id="description"
                  name="description"
                  rows="5"
                  value={complaint.description}
                  onChange={updateField}
                  placeholder="Explain the issue, when it started and how it is affecting the area..."
                  required
                />
              </div>

            </div>

            <div className="water-form-note">
              <span>ℹ️</span>
              Please provide the correct location and contact details
              so the municipal team can investigate the issue.
            </div>

            <button
              type="submit"
              className="water-submit-button"
              disabled={submitting}
            >
              {submitting
                ? "Submitting Complaint..."
                : "💧 Submit Water Complaint"}
            </button>

          </form>

          {/* RESPONSE MESSAGE */}
          {feedback && (
            <div
              className={`water-feedback ${
                reference ? "water-success" : "water-error"
              }`}
              role="status"
            >
              <strong>{feedback}</strong>

              {reference && (
                <div className="water-reference">
                  Complaint Reference: {reference}
                </div>
              )}
            </div>
          )}

        </section>

        {/* INFORMATION PANEL */}
        <aside className="water-info-card">

          <div className="water-info-icon">🏙️</div>

          <h2>How It Works</h2>

          <div className="water-process">

            <div className="water-process-item">
              <span>1</span>
              <div>
                <h3>Submit Complaint</h3>
                <p>Provide your water issue and location.</p>
              </div>
            </div>

            <div className="water-process-item">
              <span>2</span>
              <div>
                <h3>Department Review</h3>
                <p>The complaint is reviewed by the relevant team.</p>
              </div>
            </div>

            <div className="water-process-item">
              <span>3</span>
              <div>
                <h3>Field Inspection</h3>
                <p>Municipal staff can inspect the reported issue.</p>
              </div>
            </div>

            <div className="water-process-item">
              <span>4</span>
              <div>
                <h3>Resolution</h3>
                <p>The complaint can be updated after the work is completed.</p>
              </div>
            </div>

          </div>

          <div className="water-help-box">
            <strong>Need urgent assistance?</strong>
            <p>
              For dangerous flooding, electrical hazards or
              immediate threats to life, contact local emergency
              services rather than relying only on this form.
            </p>
          </div>

        </aside>

      </main>

      {/* FOOTER */}
      <footer className="water-footer">
        <p>
          © {new Date().getFullYear()} Nagarpranali+ |
          Unified Municipal Citizen Services
        </p>
        <span>Building cleaner, safer and smarter cities.</span>
      </footer>

    </div>
  );
}
