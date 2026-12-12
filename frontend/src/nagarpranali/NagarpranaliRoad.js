
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./NagarpranaliRoad.css";

const API_ROOT = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = `${API_ROOT}/api/nagarpranali`;

const STATUSES = [
  "Submitted",
  "Assigned",
  "In Progress",
  "Resolved",
  "Rejected"
];

const initialForm = {
  citizenName: "",
  citizenEmail: "",
  citizenPhone: "",
  location: "",
  ward: "",
  description: ""
};

function authHeaders() {
  const token = localStorage.getItem("token");

  return token
    ? { Authorization: `Bearer ${token}` }
    : {};
}

export default function NagarpranaliRoad({
  operationsMode = false
}) {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState("");

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [rowBusy, setRowBusy] = useState("");
  const [staffError, setStaffError] = useState("");

  const [trackRef, setTrackRef] = useState("");
  const [trackEmail, setTrackEmail] = useState("");
  const [tracked, setTracked] = useState(null);
  const [trackError, setTrackError] = useState("");

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  // Load road complaints
  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setStaffError("");

    try {
      const params = {
        category: "Road damage / pothole"
      };

      if (filter !== "All") {
        params.status = filter;
      }

      if (search.trim()) {
        params.search = search.trim();
      }

      const response = await axios.get(
        `${API_URL}/complaints`,
        {
          headers: authHeaders(),
          params,
          timeout: 15000
        }
      );

      setComplaints(response.data?.complaints || []);

    } catch (err) {
      setStaffError(
        err.response?.data?.message ||
        "Unable to load road complaints. Please sign in as authorized staff."
      );
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    if (operationsMode) {
      loadComplaints();
    }
  }, [operationsMode, loadComplaints]);

  // Submit road complaint
  const submitComplaint = async (event) => {
    event.preventDefault();

    setError("");
    setReceipt(null);
    setSubmitting(true);

    try {
      const response = await axios.post(
        `${API_URL}/road`,
        form,
        { timeout: 20000 }
      );

      setReceipt(response.data?.complaint || null);
      setForm(initialForm);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not submit your road complaint."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Track complaint
  const trackComplaint = async (event) => {
    event.preventDefault();

    setTrackError("");
    setTracked(null);

    try {
      const response = await axios.get(
        `${API_URL}/track/${encodeURIComponent(trackRef.trim())}`,
        {
          params: {
            email: trackEmail.trim()
          },
          timeout: 15000
        }
      );

      setTracked(response.data?.complaint || null);

    } catch (err) {
      setTrackError(
        err.response?.data?.message ||
        "Unable to find this complaint."
      );
    }
  };

  // Update complaint
  const updateComplaint = async (id, patch) => {
    setRowBusy(id);
    setStaffError("");

    try {
      await axios.patch(
        `${API_URL}/complaints/${id}`,
        patch,
        {
          headers: authHeaders(),
          timeout: 15000
        }
      );

      await loadComplaints();

    } catch (err) {
      setStaffError(
        err.response?.data?.message ||
        "Unable to update complaint."
      );
    } finally {
      setRowBusy("");
    }
  };

  // STAFF OPERATIONS PAGE
  if (operationsMode) {
    const counts = STATUSES.reduce((acc, status) => {
      acc[status] = complaints.filter(
        c => c.status === status
      ).length;

      return acc;
    }, {});

    return (
      <main className="np-page">
        <header className="np-topbar">
          <Link to="/command-center" className="np-brand">
            <span className="np-mark">N+</span>
            <span>
              <b>NAGARPRANALI+</b>
              <small>Road infrastructure operations</small>
            </span>
          </Link>

          <Link
            to="/nagarpranali/road"
            className="np-top-link"
          >
            Road complaint form
          </Link>
        </header>

        <section className="np-container np-wide">
          <div className="np-heading">
            <div>
              <span className="np-eyebrow">
                ROADS & INFRASTRUCTURE DEPARTMENT
              </span>

              <h1>Road Complaint Register</h1>

              <p>
                Review citizen reports, assign officers
                and record verified progress.
              </p>
            </div>

            <button
              className="np-secondary"
              onClick={loadComplaints}
            >
              ↻ Refresh
            </button>
          </div>

          {staffError && (
            <div className="np-alert np-error">
              {staffError}
            </div>
          )}

          <div className="np-stats">
            {STATUSES.map(status => (
              <div className="np-stat" key={status}>
                <span>{status}</span>
                <strong>{counts[status] || 0}</strong>
              </div>
            ))}
          </div>

          <div className="np-toolbar">
            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
            >
              <option>All</option>
              {STATUSES.map(status => (
                <option key={status}>{status}</option>
              ))}
            </select>

            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search complaint, citizen or location..."
            />
          </div>

          {loading ? (
            <div className="np-empty">
              Loading road complaints...
            </div>
          ) : complaints.length === 0 ? (
            <div className="np-empty">
              No road complaints found.
            </div>
          ) : (
            <div className="np-table-wrap">
              <table className="np-table">
                <thead>
                  <tr>
                    <th>Complaint</th>
                    <th>Citizen / Location</th>
                    <th>Issue</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Assigned Officer</th>
                    <th>Update Status</th>
                  </tr>
                </thead>

                <tbody>
                  {complaints.map(item => (
                    <tr key={item._id}>
                      <td>
                        <b>{item.complaintNumber}</b>
                        <small>
                          {new Date(item.createdAt).toLocaleString()}
                        </small>
                      </td>

                      <td>
                        {item.citizenName}
                        <small>{item.citizenEmail}</small>
                        <small>
                          {item.location}
                          {item.ward ? ` · ${item.ward}` : ""}
                        </small>
                      </td>

                      <td>{item.description}</td>

                      <td>
                        <select
                          value={item.priority}
                          disabled={rowBusy === item._id}
                          onChange={e =>
                            updateComplaint(item._id, {
                              priority: e.target.value
                            })
                          }
                        >
                          <option>Normal</option>
                          <option>High</option>
                          <option>Urgent</option>
                        </select>
                      </td>

                      <td>
                        <span
                          className={`np-status np-${item.status
                            .toLowerCase()
                            .replace(/\s+/g, "-")}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td>
                        <input
                          defaultValue={item.assignedTo || ""}
                          placeholder="Officer / crew"
                          disabled={rowBusy === item._id}
                          onBlur={e => {
                            if (
                              e.target.value !==
                              (item.assignedTo || "")
                            ) {
                              updateComplaint(item._id, {
                                assignedTo: e.target.value
                              });
                            }
                          }}
                        />
                      </td>

                      <td>
                        <select
                          value={item.status}
                          disabled={rowBusy === item._id}
                          onChange={e =>
                            updateComplaint(item._id, {
                              status: e.target.value
                            })
                          }
                        >
                          {STATUSES.map(status => (
                            <option key={status}>{status}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="np-note">
            Road complaint records are retrieved from MongoDB.
            Only authorized UCCIS staff can access this register.
          </p>
        </section>
      </main>
    );
  }

  // CITIZEN ROAD COMPLAINT PAGE
  return (
    <main className="np-page">
      <header className="np-topbar">
        <Link to="/command-center" className="np-brand">
          <span className="np-mark">N+</span>
          <span>
            <b>NAGARPRANALI+</b>
            <small>Road safety and infrastructure reporting</small>
          </span>
        </Link>

        <div className="np-top-actions">
          <Link to="/command-center" className="np-top-link">
            ← UCCIS Dashboard
          </Link>

          <Link to="/nagarpranali" className="np-top-link">
            Garbage complaint
          </Link>

          <Link
            to="/nagarpranali/road/operations"
            className="np-top-link"
          >
            Staff operations
          </Link>
        </div>
      </header>

      <section className="np-container">
        <div className="np-hero">
          <span className="np-eyebrow">CITIZEN SERVICE</span>

          <h1>Report Road Damage or Potholes</h1>

          <p>
            Report damaged roads, dangerous potholes
            and unsafe road conditions in your area.
          </p>
        </div>

        <div className="np-form-card">
          <div className="np-form-title">
            <div className="np-icon">🛣️</div>

            <div>
              <h2>Road Damage Complaint</h2>
              <p>Fields marked * are required</p>
            </div>
          </div>

          {receipt && (
            <div className="np-alert np-success">
              <b>Complaint submitted successfully!</b>
              <br />

              Reference number:
              <strong>{receipt.complaintNumber}</strong>

              <br />

              Status: {receipt.status}

              <br />

              Please save your reference number.
            </div>
          )}

          {error && (
            <div className="np-alert np-error">
              {error}
            </div>
          )}

          <form
            onSubmit={submitComplaint}
            className="np-form"
          >
            <div className="np-grid">
              <label>
                Full Name *
                <input
                  required
                  maxLength="120"
                  value={form.citizenName}
                  onChange={e =>
                    setForm({
                      ...form,
                      citizenName: e.target.value
                    })
                  }
                  placeholder="Enter your name"
                />
              </label>

              <label>
                Email Address *
                <input
                  required
                  type="email"
                  value={form.citizenEmail}
                  onChange={e =>
                    setForm({
                      ...form,
                      citizenEmail: e.target.value
                    })
                  }
                  placeholder="name@example.com"
                />
              </label>

              <label>
                Mobile Number
                <input
                  type="tel"
                  value={form.citizenPhone}
                  onChange={e =>
                    setForm({
                      ...form,
                      citizenPhone: e.target.value
                    })
                  }
                  placeholder="Enter mobile number"
                />
              </label>

              <label>
                Ward / Area
                <input
                  value={form.ward}
                  onChange={e =>
                    setForm({
                      ...form,
                      ward: e.target.value
                    })
                  }
                  placeholder="Ward number or area"
                />
              </label>
            </div>

            <label>
              Exact Road Location / Landmark *
              <input
                required
                maxLength="300"
                value={form.location}
                onChange={e =>
                  setForm({
                    ...form,
                    location: e.target.value
                  })
                }
                placeholder="Road name, landmark, locality"
              />
            </label>

            <label>
              Describe the Road Damage *
              <textarea
                required
                minLength="10"
                maxLength="2000"
                rows="4"
                value={form.description}
                onChange={e =>
                  setForm({
                    ...form,
                    description: e.target.value
                  })
                }
                placeholder="Describe the pothole or road damage..."
              />
            </label>

            <div className="np-form-foot">
              <span>
                Category:
                <b> Road damage / pothole</b>
                <br />
                Department:
                <b> Roads & Infrastructure</b>
                <br />
                Priority:
                <b> High</b>
              </span>

              <button
                type="submit"
                disabled={submitting}
              >
                {submitting
                  ? "Submitting..."
                  : "Submit Road Complaint →"}
              </button>
            </div>
          </form>
        </div>

        <div className="np-track-card">
          <h2>Track Your Road Complaint</h2>

          <p>
            Enter your complaint reference and registered email.
          </p>

          <form
            className="np-track-form"
            onSubmit={trackComplaint}
          >
            <input
              required
              value={trackRef}
              onChange={e => setTrackRef(e.target.value)}
              placeholder="NPR-RD-12345678"
            />

            <input
              required
              type="email"
              value={trackEmail}
              onChange={e => setTrackEmail(e.target.value)}
              placeholder="Registered email"
            />

            <button type="submit">
              Track Status
            </button>
          </form>

          {trackError && (
            <div className="np-alert np-error">
              {trackError}
            </div>
          )}

          {tracked && (
            <div className="np-track-result">
              <b>{tracked.complaintNumber}</b>

              <span className="np-status">
                {tracked.status}
              </span>

              <p>{tracked.category} · {tracked.location}</p>

              {tracked.resolutionNote && (
                <p>{tracked.resolutionNote}</p>
              )}

              <small>
                Last updated:
                {new Date(tracked.updatedAt).toLocaleString()}
              </small>
            </div>
          )}
        </div>

        <div className="np-privacy">
          Your contact details are used to process your complaint.
          Avoid including sensitive personal information.
        </div>
      </section>
    </main>
  );
}
