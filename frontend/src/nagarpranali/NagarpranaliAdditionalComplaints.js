import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API_BASE = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).trim().replace(/\/+$/, "").replace(/\/api$/, "") +
  "/api/nagarpranali";

const COMPLAINT_TYPES = {
  "urban-water": {
    title: "Urban Water Complaint",
    category: "Urban water complaint",
    endpoint: "/urban-water",
    department: "Urban Water Supply Department",
    icon: "💧",
    description: "Report urban water supply and distribution problems.",
    options: [
      "Water pipeline leakage",
      "Irregular water supply",
      "Low water pressure",
      "Contaminated water",
      "Damaged public water connection",
      "Other urban water issue"
    ]
  },

  sewerage: {
    title: "Sewerage Complaint",
    category: "Sewerage complaint",
    endpoint: "/sewerage-sanitation",
    complaintType: "sewerage",
    department: "Sewerage and Drainage Department",
    icon: "🚰",
    description: "Report sewerage and drainage-related problems.",
    options: [
      "Sewerage overflow",
      "Blocked sewer line",
      "Damaged sewerage pipeline",
      "Open manhole",
      "Bad smell from sewer",
      "Other sewerage issue"
    ]
  },

  sanitation: {
    title: "Sanitation Complaint",
    category: "Sanitation complaint",
    endpoint: "/sewerage-sanitation",
    complaintType: "sanitation",
    department: "Sanitation Department",
    icon: "🧹",
    description: "Report public sanitation and cleanliness problems.",
    options: [
      "Unclean public area",
      "Public toilet maintenance",
      "Improper waste disposal",
      "Unhygienic public space",
      "Missed sanitation service",
      "Other sanitation issue"
    ]
  },

  beautification: {
    title: "Beautification Complaint",
    category: "Beautification complaint",
    endpoint: "/beautification",
    department: "Urban Beautification and Public Spaces Department",
    icon: "🌳",
    description: "Report maintenance issues affecting public spaces.",
    options: [
      "Damaged public garden",
      "Park maintenance",
      "Damaged footpath",
      "Damaged street furniture",
      "Tree plantation maintenance",
      "Public space cleanliness",
      "Other beautification issue"
    ]
  }
};

const initialForm = {
  citizenName: "",
  citizenEmail: "",
  phone: "",
  category: "",
  ward: "",
  location: "",
  description: "",
  priority: "Normal"
};

export default function NagarpranaliAdditionalComplaints() {
  const navigate = useNavigate();
  const { complaintType: routeType } = useParams();

  const config = COMPLAINT_TYPES[routeType];

  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [reference, setReference] = useState("");

  if (!config) {
    return (
      <main style={{ padding: 30 }}>
        <h2>Complaint category not found</h2>
        <button onClick={() => navigate("/login")}>
          Back to Login
        </button>
      </main>
    );
  }

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const submitComplaint = async (event) => {
    event.preventDefault();

    setFeedback("");
    setReference("");

    if (
      !form.citizenName.trim() ||
      !form.citizenEmail.trim() ||
      !form.phone.trim() ||
      !form.location.trim() ||
      !form.description.trim() ||
      !form.category
    ) {
      setFeedback("Please complete all required fields.");
      return;
    }

    if (!/^[0-9]{10}$/.test(form.phone.trim())) {
      setFeedback("Enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        citizenName: form.citizenName.trim(),
        citizenEmail: form.citizenEmail.trim(),
        citizenPhone: form.phone.trim(),
        phone: form.phone.trim(),
        category: config.category,
        complaintCategory: form.category,
        complaintType: config.complaintType || undefined,
        department: config.department,
        ward: form.ward.trim(),
        location: form.location.trim(),
        description: form.description.trim(),
        priority: form.priority,
        source: `Nagarpranali+ ${config.title} Portal`
      };

      const response = await fetch(
        `${API_BASE}${config.endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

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
        result.complaintNumber ||
        result.grievanceId ||
        result.ticketId ||
        result.id ||
        result._id ||
        "";

      setReference(complaintReference);
      setFeedback("Your complaint was submitted successfully.");
      setForm(initialForm);

    } catch (error) {
      console.error("Complaint submission error:", error);

      setFeedback(
        `Complaint not submitted: ${error.message}`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <h2>NAGARPRANALI+</h2>
          <p>Unified Municipal Citizen Services</p>
        </div>

        <button
          type="button"
          style={styles.backButton}
          onClick={() => navigate("/login")}
        >
          ← Back to Login
        </button>
      </header>

      <section style={styles.hero}>
        <div style={{ fontSize: 48 }}>{config.icon}</div>

        <h1>{config.title}</h1>

        <p>{config.description}</p>

        <p>
          Department: <strong>{config.department}</strong>
        </p>
      </section>

      <main style={styles.card}>
        <h2>Register Your Complaint</h2>

        <form onSubmit={submitComplaint}>
          <label style={styles.label}>
            Citizen Name *
            <input
              style={styles.input}
              name="citizenName"
              value={form.citizenName}
              onChange={updateField}
              required
            />
          </label>

          <label style={styles.label}>
            Email Address *
            <input
              style={styles.input}
              type="email"
              name="citizenEmail"
              value={form.citizenEmail}
              onChange={updateField}
              required
            />
          </label>

          <label style={styles.label}>
            Mobile Number *
            <input
              style={styles.input}
              type="tel"
              name="phone"
              maxLength="10"
              value={form.phone}
              onChange={updateField}
              required
            />
          </label>

          <label style={styles.label}>
            Complaint Category *
            <select
              style={styles.input}
              name="category"
              value={form.category}
              onChange={updateField}
              required
            >
              <option value="">Select complaint category</option>

              {config.options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label style={styles.label}>
            Ward Number / Name
            <input
              style={styles.input}
              name="ward"
              value={form.ward}
              onChange={updateField}
            />
          </label>

          <label style={styles.label}>
            Complaint Location *
            <input
              style={styles.input}
              name="location"
              value={form.location}
              onChange={updateField}
              placeholder="Enter street, area or landmark"
              required
            />
          </label>

          <label style={styles.label}>
            Priority
            <select
              style={styles.input}
              name="priority"
              value={form.priority}
              onChange={updateField}
            >
              <option value="Normal">Normal</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
          </label>

          <label style={styles.label}>
            Complaint Description *
            <textarea
              style={styles.textarea}
              name="description"
              value={form.description}
              onChange={updateField}
              rows="5"
              placeholder="Describe your complaint..."
              required
            />
          </label>

          <button
            type="submit"
            style={styles.submitButton}
            disabled={submitting}
          >
            {submitting
              ? "Submitting..."
              : `Submit ${config.title}`}
          </button>
        </form>

        {feedback && (
          <div
            role="status"
            style={styles.feedback}
          >
            <strong>{feedback}</strong>

            {reference && (
              <p>
                Complaint Reference: <strong>{reference}</strong>
              </p>
            )}
          </div>
        )}
      </main>

      <footer style={styles.footer}>
        © {new Date().getFullYear()} Nagarpranali+ |
        Unified Municipal Citizen Services
      </footer>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f3f6fb",
    color: "#172033",
    fontFamily: "Arial, sans-serif",
    paddingBottom: 30
  },
  header: {
    background: "#12345a",
    color: "#fff",
    padding: "18px 5%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 15
  },
  backButton: {
    padding: "10px 18px",
    border: "1px solid white",
    borderRadius: 7,
    background: "transparent",
    color: "white",
    cursor: "pointer"
  },
  hero: {
    textAlign: "center",
    padding: "40px 20px",
    background: "#e4eefb"
  },
  card: {
    background: "white",
    maxWidth: 720,
    margin: "30px auto",
    padding: 30,
    borderRadius: 12,
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)"
  },
  label: {
    display: "block",
    marginTop: 18,
    fontWeight: 600
  },
  input: {
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    padding: 12,
    marginTop: 8,
    border: "1px solid #ccd5e0",
    borderRadius: 7,
    fontSize: 15
  },
  textarea: {
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    padding: 12,
    marginTop: 8,
    border: "1px solid #ccd5e0",
    borderRadius: 7,
    fontSize: 15,
    resize: "vertical"
  },
  submitButton: {
    marginTop: 24,
    width: "100%",
    padding: 14,
    border: 0,
    borderRadius: 7,
    background: "#145ca8",
    color: "white",
    fontSize: 16,
    fontWeight: 600,
    cursor: "pointer"
  },
  feedback: {
    marginTop: 20,
    padding: 15,
    borderRadius: 7,
    background: "#eef4fb"
  },
  footer: {
    textAlign: "center",
    padding: 20,
    color: "#586579"
  }
};