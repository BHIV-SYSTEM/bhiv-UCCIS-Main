import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./NagarpranaliGarbage.css";

const API_ROOT = (process.env.REACT_APP_API_URL || "http://localhost:5000").trim().replace(/\/+$/, "").replace(/\/api$/i, "");
const API_URL = `${API_ROOT}/api/nagarpranali`;
const STATUSES = ["Submitted", "Assigned", "In Progress", "Resolved", "Rejected"];

function authHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default function NagarpranaliGarbage({ operationsMode = false }) {
  const [form, setForm] = useState({ citizenName: "", citizenEmail: "", citizenPhone: "", location: "", ward: "", description: "" });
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
    try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
  }, []);

  const loadComplaints = useCallback(async () => {
    setLoading(true); setStaffError("");
    try {
      const params = {};
      if (filter !== "All") params.status = filter;
      if (search.trim()) params.search = search.trim();
      const response = await axios.get(`${API_URL}/complaints`, { headers: authHeaders(), params, timeout: 15000 });
      setComplaints(response.data?.complaints || []);
    } catch (err) {
      setStaffError(err.response?.data?.message || "Unable to load complaints. Sign in with an authorized UCCIS staff account.");
    } finally { setLoading(false); }
  }, [filter, search]);

  useEffect(() => { if (operationsMode) loadComplaints(); }, [operationsMode, loadComplaints]);

  const submitComplaint = async (event) => {
    event.preventDefault(); setError(""); setReceipt(null); setSubmitting(true);
    try {
      const response = await axios.post(`${API_URL}/garbage`, form, { timeout: 20000 });
      setReceipt(response.data?.complaint || null);
      setForm({ citizenName: "", citizenEmail: "", citizenPhone: "", location: "", ward: "", description: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit your complaint. Please check that the backend is running.");
    } finally { setSubmitting(false); }
  };

  const trackComplaint = async (event) => {
    event.preventDefault(); setTrackError(""); setTracked(null);
    try {
      const response = await axios.get(`${API_URL}/track/${encodeURIComponent(trackRef.trim())}`, { params: { email: trackEmail.trim() }, timeout: 15000 });
      setTracked(response.data?.complaint || null);
    } catch (err) { setTrackError(err.response?.data?.message || "Unable to find this complaint."); }
  };

  const updateComplaint = async (id, patch) => {
    setRowBusy(id); setStaffError("");
    try {
      await axios.patch(`${API_URL}/complaints/${id}`, patch, { headers: authHeaders(), timeout: 15000 });
      await loadComplaints();
    } catch (err) {
      setStaffError(err.response?.data?.message || "Unable to update this complaint.");
    } finally { setRowBusy(""); }
  };

  if (operationsMode) {
    const counts = STATUSES.reduce((acc, status) => { acc[status] = complaints.filter(c => c.status === status).length; return acc; }, {});
    return (
      <main className="np-page">
        <header className="np-topbar"><Link to="/login" className="np-brand"><span className="np-mark">N+</span><span><b>NAGARPRANALI+</b><small>Urban civic service operations</small></span></Link><Link to="/nagarpranali" className="np-top-link">Citizen complaint form</Link></header>
        <section className="np-container np-wide">
          <div className="np-heading"><div><span className="np-eyebrow">SANITATION DEPARTMENT</span><h1>Garbage Complaint Register</h1><p>Review citizen reports, assign field ownership and record verified progress.</p></div><button className="np-secondary" onClick={loadComplaints}>↻ Refresh</button></div>
          {staffError && <div className="np-alert np-error">{staffError}</div>}
          <div className="np-stats">{STATUSES.map(status => <div className="np-stat" key={status}><span>{status}</span><strong>{counts[status] || 0}</strong></div>)}</div>
          <div className="np-toolbar"><select value={filter} onChange={e => setFilter(e.target.value)}><option>All</option>{STATUSES.map(s => <option key={s}>{s}</option>)}</select><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search complaint, citizen, location..." /></div>
          {loading ? <div className="np-empty">Loading complaint register...</div> : complaints.length === 0 ? <div className="np-empty">No complaints found for this filter.</div> : (
            <div className="np-table-wrap"><table className="np-table"><thead><tr><th>Complaint</th><th>Citizen / Location</th><th>Issue</th><th>Priority</th><th>Status</th><th>Assigned to</th><th>Update</th></tr></thead><tbody>
              {complaints.map(item => <tr key={item._id}><td><b>{item.complaintNumber}</b><small>{new Date(item.createdAt).toLocaleString()}</small></td><td>{item.citizenName}<small>{item.citizenEmail}</small><small>{item.location}{item.ward ? ` · ${item.ward}` : ""}</small></td><td>{item.description}</td><td><select aria-label="Priority" value={item.priority} disabled={rowBusy === item._id} onChange={e => updateComplaint(item._id, { priority: e.target.value })}><option>Normal</option><option>High</option><option>Urgent</option></select></td><td><span className={`np-status np-${item.status.toLowerCase().replace(/\s+/g, "-")}`}>{item.status}</span></td><td><input aria-label="Assigned staff" defaultValue={item.assignedTo || ""} placeholder="Officer / crew" onBlur={e => { if (e.target.value !== (item.assignedTo || "")) updateComplaint(item._id, { assignedTo: e.target.value }); }} /></td><td><select aria-label="Complaint status" value={item.status} disabled={rowBusy === item._id} onChange={e => updateComplaint(item._id, { status: e.target.value })}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select></td></tr>)}
            </tbody></table></div>
          )}
          <p className="np-note">Data shown here is retrieved from the MongoDB-backed Nagarpranali complaint register. Only authorized staff can access this screen.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="np-page">
      <header className="np-topbar"><Link to="/login" className="np-brand"><span className="np-mark">N+</span><span><b>NAGARPRANALI+</b><small>Integrated urban civic services</small></span></Link><Link to="/nagarpranali/operations" className="np-top-link">Staff operations ↗</Link></header>
      <section className="np-container">
        <div className="np-hero"><span className="np-eyebrow">CITIZEN SERVICE</span><h1>Report a garbage collection issue</h1><p>Tell us what happened and where. Your report will be sent to the Sanitation Department.</p><div className="np-step"><span>1</span><div><b>Submit your report</b><small>Provide your contact and location details</small></div><span className="np-step-arrow">→</span><span>2</span><div><b>Department review</b><small>Staff assign and update the complaint</small></div></div></div>
        <div className="np-form-card"><div className="np-form-title"><div className="np-icon">♻</div><div><h2>Garbage collection complaint</h2><p>Fields marked * are required</p></div></div>
          {receipt && <div className="np-alert np-success"><b>Complaint submitted successfully.</b><br/>Your reference number is <strong>{receipt.complaintNumber}</strong>. Current status: {receipt.status}. Please save this number for follow-up.</div>}
          {error && <div className="np-alert np-error">{error}</div>}
          <form onSubmit={submitComplaint} className="np-form">
            <div className="np-grid"><label>Full name *<input required maxLength="120" value={form.citizenName} onChange={e => setForm({ ...form, citizenName: e.target.value })} placeholder="Enter your name" /></label><label>Email address *<input required type="email" maxLength="180" value={form.citizenEmail} onChange={e => setForm({ ...form, citizenEmail: e.target.value })} placeholder="name@example.com" /></label><label>Mobile number<input type="tel" maxLength="20" value={form.citizenPhone} onChange={e => setForm({ ...form, citizenPhone: e.target.value })} placeholder="Enter contact number" /></label><label>Ward / Area<input maxLength="100" value={form.ward} onChange={e => setForm({ ...form, ward: e.target.value })} placeholder="Ward number or area name" /></label></div>
            <label>Exact location / landmark *<input required maxLength="300" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Street, landmark, locality" /></label>
            <label>Describe the garbage issue *<textarea required minLength="10" maxLength="2000" rows="4" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="For example: Garbage has not been collected for three days near..." /></label>
            <div className="np-form-foot"><span>Category: <b>Garbage collection</b><br/>Department: <b>Sanitation Department</b></span><button type="submit" disabled={submitting}>{submitting ? "Submitting..." : "Submit complaint →"}</button></div>
          </form>
        </div>
        <div className="np-track-card"><h2>Track an existing complaint</h2><p>Enter the reference number from your receipt and the email address used when submitting.</p><form className="np-track-form" onSubmit={trackComplaint}><input required value={trackRef} onChange={e => setTrackRef(e.target.value)} placeholder="Complaint reference (e.g. NPR-GC-12345678)"/><input required type="email" value={trackEmail} onChange={e => setTrackEmail(e.target.value)} placeholder="Registered email address"/><button type="submit">Track status</button></form>{trackError && <div className="np-alert np-error">{trackError}</div>}{tracked && <div className="np-track-result"><b>{tracked.complaintNumber}</b><span className={`np-status np-${tracked.status.toLowerCase().replace(/\s+/g, "-")}`}>{tracked.status}</span><p>{tracked.category} · {tracked.location}</p>{tracked.resolutionNote && <p>{tracked.resolutionNote}</p>}<small>Last updated: {new Date(tracked.updatedAt).toLocaleString()}</small></div>}</div>
        <div className="np-privacy">Your contact details are used to process this civic complaint. Do not include sensitive personal information in the description.</div>
      </section>
    </main>
  );
}
