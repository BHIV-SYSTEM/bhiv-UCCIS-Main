import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Droplets,
  FileCheck2,
  FlaskConical,
  Gauge,
  MapPin,
  RefreshCw,
  Search,
  Server,
  Trees,
  Truck,
  Waves,
  Wrench,
} from "lucide-react";
import EcosystemShell, { ProvenanceBadge } from "../components/EcosystemShell";
import "./NagarpranaliWorkspace.css";

const API_ROOT = (process.env.REACT_APP_API_URL || "http://localhost:5000")
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/api$/i, "");

const URBAN_STATUSES = ["Submitted", "Assigned", "In Progress", "Resolved", "Rejected"];
const URBAN_PRIORITIES = ["Normal", "High", "Urgent"];

const STAFF_ROLES = [
  "super_admin",
  "admin",
  "manager",
  "director",
  "officer",
  "eo",
  "operator",
  "field_agent",
  "field_worker",
  "ground_worker",
  "cleaning_crew",
  "principal_secretary",
];

// Controlled synthetic Rural GP dataset — ALWAYS visibly tagged SIMULATED per PDF mandate.
const RURAL_HIERARCHY = {
  Pune: {
    Haveli: {
      "Wagholi GP": {
        Wagholi: {
          population: 18420,
          waterSource: { name: "Bhama Askhed PWS + 4 Borewells", status: "Operational", supplyHours: "3.5 hrs/day", source: "JJM Simulated Dataset", freshness: "Simulated · Baseline" },
          waterQuality: { lastTested: "Turbidity 1.4 NTU · Residual Cl 0.3 mg/L", status: "Sample Compliant", incidentCount: 1, source: "WQMIS Simulated Feed", freshness: "Simulated · Baseline" },
          waterBudget: { demandMLD: 2.4, availableMLD: 2.1, stressLevel: "Moderate Stress (87%)", source: "GSDA Simulated Budget", freshness: "Simulated · Baseline" },
          infrastructure: [
            { id: "INF-R1", asset: "ESR Tank 2.5 LL", state: "Routine Maintenance Due", owner: "GP Water Committee" },
            { id: "INF-R2", asset: "Rising Main Valve #4", state: "Operational", owner: "MJP Rural Sub-Div" },
          ],
          recharge: { structures: "3 Percolation Tanks, 2 Check Dams", capacityPct: 68, source: "GSDA Recharge Register (Simulated)", freshness: "Simulated · Baseline" },
          sanitation: { odfPlusStatus: "Model (Aspiring)", greywaterCoverage: "74%", drainCleaning: "Scheduled Weekly", source: "SBM-G Simulated Register", freshness: "Simulated · Baseline" },
          programmes: [
            { code: "JJM", name: "Jal Jeevan Mission (FHTC)", progress: "82%" },
            { code: "SBMG", name: "Swachh Bharat Mission (G)", progress: "74%" },
            { code: "MGNREGA", name: "Water Conservation Works", progress: "65%" },
          ],
        },
        Kesnand: {
          population: 7650,
          waterSource: { name: "Community Borewell Grid (3 Wells)", status: "Low Yield Alert", supplyHours: "1.5 hrs/day", source: "JJM Simulated Dataset", freshness: "Simulated · Baseline" },
          waterQuality: { lastTested: "Nitrate borderline (46 mg/L)", status: "Incident Open", incidentCount: 2, source: "WQMIS Simulated Feed", freshness: "Simulated · Baseline" },
          waterBudget: { demandMLD: 1.0, availableMLD: 0.68, stressLevel: "High Stress (68%)", source: "GSDA Simulated Budget", freshness: "Simulated · Baseline" },
          infrastructure: [
            { id: "INF-R3", asset: "Handpump Cluster Ward 2", state: "Repair In Progress", owner: "Block Mech Unit" },
          ],
          recharge: { structures: "2 Check Dams, 1 Gabion Bund", capacityPct: 44, source: "GSDA Recharge Register (Simulated)", freshness: "Simulated · Baseline" },
          sanitation: { odfPlusStatus: "Rising", greywaterCoverage: "61%", drainCleaning: "Pending Verification", source: "SBM-G Simulated Register", freshness: "Simulated · Baseline" },
          programmes: [
            { code: "JJM", name: "Jal Jeevan Mission (FHTC)", progress: "61%" },
            { code: "SBMG", name: "Swachh Bharat Mission (G)", progress: "61%" },
            { code: "MGNREGA", name: "Check Dam Desilting", progress: "52%" },
          ],
        },
      },
    },
  },
  Nashik: {
    Igatpuri: {
      "Ghoti GP": {
        "Ghoti Bk": {
          population: 14200,
          waterSource: { name: "Darna Gravity Piped Scheme", status: "Operational", supplyHours: "4.0 hrs/day", source: "JJM Simulated Dataset", freshness: "Simulated · Baseline" },
          waterQuality: { lastTested: "Turbidity 2.1 NTU · E.coli Absent", status: "Safe", incidentCount: 0, source: "WQMIS Simulated Feed", freshness: "Simulated · Baseline" },
          waterBudget: { demandMLD: 1.85, availableMLD: 1.92, stressLevel: "Safe Surplus (104%)", source: "GSDA Simulated Budget", freshness: "Simulated · Baseline" },
          infrastructure: [
            { id: "INF-R4", asset: "Rapid Sand Filter Unit", state: "Operational", owner: "GP Water Committee" },
          ],
          recharge: { structures: "4 Contour Trenches, 2 Farm Ponds", capacityPct: 81, source: "GSDA Recharge Register (Simulated)", freshness: "Simulated · Baseline" },
          sanitation: { odfPlusStatus: "Model", greywaterCoverage: "86%", drainCleaning: "Verified", source: "SBM-G Simulated Register", freshness: "Simulated · Baseline" },
          programmes: [
            { code: "JJM", name: "Jal Jeevan Mission (FHTC)", progress: "91%" },
            { code: "SBMG", name: "Swachh Bharat Mission (G)", progress: "86%" },
            { code: "MGNREGA", name: "Soak Pit Saturation", progress: "84%" },
          ],
        },
      },
    },
  },
};

const CITIZEN_SERVICES = [
  { label: "Garbage Collection", path: "/nagarpranali" },
  { label: "Road Damage", path: "/nagarpranali/road" },
  { label: "Water Services", path: "/nagarpranali/water" },
  { label: "Flooding & Drainage", path: "/nagarpranali/flooding" },
  { label: "Urban Water", path: "/nagarpranali/service/urban-water" },
  { label: "Sewerage", path: "/nagarpranali/service/sewerage" },
  { label: "Sanitation", path: "/nagarpranali/service/sanitation" },
  { label: "Beautification", path: "/nagarpranali/service/beautification" },
];

function authHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
}

export default function NagarpranaliWorkspace({ initialTab = "urban" }) {
  const navigate = useNavigate();
  const user = useMemo(getStoredUser, []);
  const roleKey = String(user.role || "").toLowerCase();
  const isStaff = STAFF_ROLES.includes(roleKey);

  const [activeTab, setActiveTab] = useState(initialTab);

  // Urban complaints state (LIVE MongoDB backend)
  const [complaints, setComplaints] = useState([]);
  const [urbanLoading, setUrbanLoading] = useState(false);
  const [urbanError, setUrbanError] = useState("");
  const [urbanFreshness, setUrbanFreshness] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [busyId, setBusyId] = useState("");
  const [urbanNotice, setUrbanNotice] = useState("");

  // Rural GP Hierarchy state
  const districts = Object.keys(RURAL_HIERARCHY);
  const [district, setDistrict] = useState(districts[0]);
  const blocks = Object.keys(RURAL_HIERARCHY[district] || {});
  const [block, setBlock] = useState(blocks[0]);
  const gps = Object.keys(RURAL_HIERARCHY[district]?.[block] || {});
  const [gp, setGp] = useState(gps[0]);
  const villages = Object.keys(RURAL_HIERARCHY[district]?.[block]?.[gp] || {});
  const [village, setVillage] = useState(villages[0]);

  // Rural citizen / field workflow state (controlled test workflow)
  const [ruralWorkflows, setRuralWorkflows] = useState([
    {
      id: "RUR-WQ-101",
      village: "Kesnand",
      category: "Water Quality Incident",
      issue: "Nitrate borderline reading (46 mg/L) at Borewell #2",
      status: "Field Verification Pending",
      evidenceNote: "",
    },
    {
      id: "RUR-INF-102",
      village: "Wagholi",
      category: "Infrastructure Maintenance",
      issue: "Quarterly chlorination & ESR tank valve servicing",
      status: "Assigned to GP Committee",
      evidenceNote: "",
    },
  ]);
  const [newRuralIssue, setNewRuralIssue] = useState({
    category: "Water Supply / Source",
    issue: "",
  });
  const [ruralNotice, setRuralNotice] = useState("");

  // Live backend / integration systems check
  const [integrations, setIntegrations] = useState([]);
  const [healthStatus, setHealthStatus] = useState(null);
  const [statusFreshness, setStatusFreshness] = useState("");

  const loadUrbanComplaints = useCallback(async () => {
    if (!isStaff) return;
    setUrbanLoading(true);
    setUrbanError("");
    try {
      const params = {};
      if (statusFilter !== "All") params.status = statusFilter;
      if (searchTerm.trim()) params.search = searchTerm.trim();

      const res = await axios.get(`${API_ROOT}/api/nagarpranali/complaints`, {
        headers: authHeaders(),
        params,
        timeout: 15000,
      });
      setComplaints(res.data?.complaints || []);
      setUrbanFreshness(new Date().toLocaleTimeString());
    } catch (err) {
      setUrbanError(
        err.response?.data?.message ||
          "Could not load live urban complaints from /api/nagarpranali/complaints."
      );
    } finally {
      setUrbanLoading(false);
    }
  }, [isStaff, statusFilter, searchTerm]);

  const loadEcosystemChecks = useCallback(async () => {
    try {
      const [healthRes, intRes] = await Promise.allSettled([
        axios.get(`${API_ROOT}/api/health`, { timeout: 8000 }),
        axios.get(`${API_ROOT}/api/integrations/systems`, { timeout: 8000 }),
      ]);
      if (healthRes.status === "fulfilled") {
        setHealthStatus(healthRes.value.data);
      } else {
        setHealthStatus(null);
      }
      if (intRes.status === "fulfilled") {
        setIntegrations(intRes.value.data?.systems || []);
      }
      setStatusFreshness(new Date().toLocaleTimeString());
    } catch {
      // Handled via settled states
    }
  }, []);

  useEffect(() => {
    loadUrbanComplaints();
    loadEcosystemChecks();
  }, [loadUrbanComplaints, loadEcosystemChecks]);

  // Hierarchy cascade handlers
  function handleDistrictChange(nextDistrict) {
    setDistrict(nextDistrict);
    const nextBlocks = Object.keys(RURAL_HIERARCHY[nextDistrict] || {});
    const b = nextBlocks[0] || "";
    setBlock(b);
    const nextGps = Object.keys(RURAL_HIERARCHY[nextDistrict]?.[b] || {});
    const g = nextGps[0] || "";
    setGp(g);
    const nextVillages = Object.keys(RURAL_HIERARCHY[nextDistrict]?.[b]?.[g] || {});
    setVillage(nextVillages[0] || "");
  }

  function handleBlockChange(nextBlock) {
    setBlock(nextBlock);
    const nextGps = Object.keys(RURAL_HIERARCHY[district]?.[nextBlock] || {});
    const g = nextGps[0] || "";
    setGp(g);
    const nextVillages = Object.keys(RURAL_HIERARCHY[district]?.[nextBlock]?.[g] || {});
    setVillage(nextVillages[0] || "");
  }

  function handleGpChange(nextGp) {
    setGp(nextGp);
    const nextVillages = Object.keys(RURAL_HIERARCHY[district]?.[block]?.[nextGp] || {});
    setVillage(nextVillages[0] || "");
  }

  async function updateUrbanComplaint(id, patch) {
    setBusyId(id);
    setUrbanError("");
    setUrbanNotice("");
    try {
      await axios.patch(`${API_ROOT}/api/nagarpranali/complaints/${id}`, patch, {
        headers: authHeaders(),
        timeout: 15000,
      });
      setUrbanNotice("Complaint workflow updated and persisted to MongoDB.");
      await loadUrbanComplaints();
    } catch (err) {
      setUrbanError(
        err.response?.data?.message || "Failed to update complaint status."
      );
    } finally {
      setBusyId("");
    }
  }

  function handleAddRuralWorkflow(e) {
    e.preventDefault();
    if (!newRuralIssue.issue.trim()) return;
    const item = {
      id: `RUR-${Math.floor(100 + Math.random() * 900)}`,
      village,
      category: newRuralIssue.category,
      issue: newRuralIssue.issue.trim(),
      status: "Submitted (Simulated)",
      evidenceNote: "",
    };
    setRuralWorkflows((prev) => [item, ...prev]);
    setNewRuralIssue({ category: "Water Supply / Source", issue: "" });
    setRuralNotice(`Recorded ${item.id} in simulated GP field queue for ${village}.`);
  }

  function advanceRuralWorkflow(id, nextStatus) {
    setRuralWorkflows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, status: nextStatus } : row))
    );
    setRuralNotice(`Updated ${id} → ${nextStatus} (controlled test workflow).`);
  }

  const villageData =
    RURAL_HIERARCHY[district]?.[block]?.[gp]?.[village] ||
    RURAL_HIERARCHY.Pune.Haveli["Wagholi GP"].Wagholi;

  const ruralJurisdictionLabel = `${district} > ${block} > ${gp} > ${village}`;

  const statusCounts = URBAN_STATUSES.reduce((acc, s) => {
    acc[s] = complaints.filter((c) => c.status === s).length;
    return acc;
  }, {});

  return (
    <EcosystemShell
      roleLabel={user.role || "Operator"}
      title="Nagarpranali Urban & Rural Operations"
      subtitle="Unified domain operations, jurisdiction-aware workflows, provenance badges, and suite status truth."
      domainMode={activeTab === "rural" ? "rural" : "urban"}
      jurisdiction={activeTab === "rural" ? ruralJurisdictionLabel : undefined}
    >
      {/* MODE TABS */}
      <div className="npw-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "urban"}
          className={`npw-tab ${activeTab === "urban" ? "is-active" : ""}`}
          onClick={() => setActiveTab("urban")}
        >
          <Building2 size={16} />
          <span>Urban Operations</span>
          <span className="eco-badge eco-badge--live">LIVE</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "rural"}
          className={`npw-tab ${activeTab === "rural" ? "is-active" : ""}`}
          onClick={() => setActiveTab("rural")}
        >
          <Trees size={16} />
          <span>Rural Development (GP / Village)</span>
          <span className="eco-badge eco-badge--simulated">SIMULATED UI</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "readiness"}
          className={`npw-tab ${activeTab === "readiness" ? "is-active" : ""}`}
          onClick={() => setActiveTab("readiness")}
        >
          <Activity size={16} />
          <span>BIQOS · Niyantran · Pravah Status</span>
        </button>
      </div>

      {/* ====================================================
          TAB 1: NAGARPRANALI URBAN OPERATIONS
      ==================================================== */}
      {activeTab === "urban" && (
        <div className="npw-section">
          <div className="npw-panel">
            <div className="npw-panel-head">
              <div>
                <h2>Urban Governance &amp; Complaint Lifecycle</h2>
                <ProvenanceBadge
                  status={urbanError ? "BLOCKED" : isStaff ? "LIVE" : "PARTIAL"}
                  source="MongoDB · /api/nagarpranali/complaints"
                  freshness={urbanFreshness || "On load"}
                />
              </div>
              {isStaff && (
                <button
                  type="button"
                  className="npw-btn"
                  onClick={loadUrbanComplaints}
                  disabled={urbanLoading}
                >
                  <RefreshCw size={14} />
                  <span>{urbanLoading ? "Refreshing..." : "Refresh Live Data"}</span>
                </button>
              )}
            </div>

            {/* ALL 8 CITIZEN SERVICE ENTRY POINTS */}
            <div className="npw-service-strip">
              <span className="npw-strip-label">Citizen Service Portals:</span>
              {CITIZEN_SERVICES.map((svc) => (
                <button
                  key={svc.path}
                  type="button"
                  className="npw-chip-btn"
                  onClick={() => navigate(svc.path)}
                >
                  {svc.label}
                </button>
              ))}
            </div>

            {!isStaff ? (
              <div className="npw-notice">
                <AlertTriangle size={16} />
                <span>
                  Staff operations register is restricted to authorized municipal roles. Use the citizen service buttons above to submit or track a complaint.
                </span>
              </div>
            ) : (
              <>
                <div className="npw-kpi-row">
                  {URBAN_STATUSES.map((s) => (
                    <div key={s} className="npw-kpi-card">
                      <span>{s}</span>
                      <strong>{statusCounts[s] || 0}</strong>
                    </div>
                  ))}
                </div>

                <div className="npw-toolbar">
                  <select
                    aria-label="Filter by status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="All">All Statuses</option>
                    {URBAN_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <div className="npw-search-box">
                    <Search size={15} />
                    <input
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search reference, ward, location, citizen..."
                    />
                  </div>
                </div>

                {urbanError && <div className="npw-error">{urbanError}</div>}
                {urbanNotice && <div className="npw-success">{urbanNotice}</div>}

                {urbanLoading ? (
                  <div className="npw-empty">Loading live Nagarpranali complaints...</div>
                ) : complaints.length === 0 ? (
                  <div className="npw-empty">
                    No urban complaints match the current filter. Submit one from any Citizen Service Portal above to test the live end-to-end lifecycle.
                  </div>
                ) : (
                  <div className="npw-table-wrap">
                    <table className="npw-table">
                      <thead>
                        <tr>
                          <th>Reference</th>
                          <th>Category &amp; Jurisdiction</th>
                          <th>Citizen / Issue</th>
                          <th>Priority</th>
                          <th>Assigned Owner</th>
                          <th>Workflow Stage</th>
                        </tr>
                      </thead>
                      <tbody>
                        {complaints.map((item) => (
                          <tr key={item._id}>
                            <td>
                              <strong>{item.complaintNumber}</strong>
                              <small>{new Date(item.createdAt).toLocaleString()}</small>
                            </td>
                            <td>
                              <strong>{item.category}</strong>
                              <small>
                                <MapPin size={11} /> {item.location}
                                {item.ward ? ` · ${item.ward}` : ""}
                              </small>
                            </td>
                            <td>
                              <strong>{item.citizenName}</strong>
                              <small>{item.description}</small>
                            </td>
                            <td>
                              <select
                                aria-label="Priority"
                                value={item.priority || "Normal"}
                                disabled={busyId === item._id}
                                onChange={(e) =>
                                  updateUrbanComplaint(item._id, {
                                    priority: e.target.value,
                                  })
                                }
                              >
                                {URBAN_PRIORITIES.map((p) => (
                                  <option key={p} value={p}>
                                    {p}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td>
                              <input
                                aria-label="Assigned owner"
                                defaultValue={item.assignedTo || ""}
                                placeholder="Assign officer/crew"
                                disabled={busyId === item._id}
                                onBlur={(e) => {
                                  if (e.target.value !== (item.assignedTo || "")) {
                                    updateUrbanComplaint(item._id, {
                                      assignedTo: e.target.value,
                                    });
                                  }
                                }}
                              />
                            </td>
                            <td>
                              <select
                                aria-label="Workflow status"
                                value={item.status}
                                disabled={busyId === item._id}
                                onChange={(e) =>
                                  updateUrbanComplaint(item._id, {
                                    status: e.target.value,
                                  })
                                }
                              >
                                {URBAN_STATUSES.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* ====================================================
          TAB 2: RURAL DEVELOPMENT (VILLAGE / GP HIERARCHY)
      ==================================================== */}
      {activeTab === "rural" && (
        <div className="npw-section">
          <div className="npw-notice npw-notice--warn">
            <AlertTriangle size={16} />
            <span>
              <strong>Controlled Test Mode (SIMULATED):</strong> Rural GP indicators below demonstrate the full UI/UX hierarchy and workflow. External government connectors (JJM, SBM-G, GSDA, eGramSwaraj, MGNREGA) remain marked <strong>BLOCKED / UNVERIFIED</strong> until backend API credentials are configured.
            </span>
          </div>

          {/* VILLAGE / GP HIERARCHY SELECTOR */}
          <section className="npw-panel">
            <div className="npw-panel-head">
              <div>
                <h2>District → Block → Gram Panchayat → Village Hierarchy</h2>
                <ProvenanceBadge
                  status="SIMULATED"
                  source="Controlled GP Hierarchy Test Model"
                  freshness="Static Baseline"
                />
              </div>
              <span className="npw-pop-pill">
                Village Population: <strong>{villageData.population.toLocaleString("en-IN")}</strong>
              </span>
            </div>

            <div className="npw-hierarchy-grid">
              <label>
                District
                <select value={district} onChange={(e) => handleDistrictChange(e.target.value)}>
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Block / Taluka
                <select value={block} onChange={(e) => handleBlockChange(e.target.value)}>
                  {blocks.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Gram Panchayat
                <select value={gp} onChange={(e) => handleGpChange(e.target.value)}>
                  {gps.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Village
                <select value={village} onChange={(e) => setVillage(e.target.value)}>
                  {villages.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          {/* RURAL INDICATORS WITH SOURCE & FRESHNESS ON EVERY INDICATOR */}
          <div className="npw-rural-grid">
            <article className="npw-indicator-card">
              <div className="npw-ind-head">
                <Droplets size={18} />
                <h3>Water Supply &amp; Source Status</h3>
              </div>
              <strong>{villageData.waterSource.status}</strong>
              <p>{villageData.waterSource.name} · {villageData.waterSource.supplyHours}</p>
              <ProvenanceBadge
                compact
                status="SIMULATED"
                source={villageData.waterSource.source}
                freshness={villageData.waterSource.freshness}
              />
            </article>

            <article className="npw-indicator-card">
              <div className="npw-ind-head">
                <FlaskConical size={18} />
                <h3>Water-Quality Incident</h3>
              </div>
              <strong>{villageData.waterQuality.status}</strong>
              <p>{villageData.waterQuality.lastTested} · Open incidents: {villageData.waterQuality.incidentCount}</p>
              <ProvenanceBadge
                compact
                status="SIMULATED"
                source={villageData.waterQuality.source}
                freshness={villageData.waterQuality.freshness}
              />
            </article>

            <article className="npw-indicator-card">
              <div className="npw-ind-head">
                <Gauge size={18} />
                <h3>Water Stress &amp; Water Budget</h3>
              </div>
              <strong>{villageData.waterBudget.stressLevel}</strong>
              <p>Demand {villageData.waterBudget.demandMLD} MLD vs Available {villageData.waterBudget.availableMLD} MLD</p>
              <ProvenanceBadge
                compact
                status="SIMULATED"
                source={villageData.waterBudget.source}
                freshness={villageData.waterBudget.freshness}
              />
            </article>

            <article className="npw-indicator-card">
              <div className="npw-ind-head">
                <Waves size={18} />
                <h3>Recharge &amp; Conservation</h3>
              </div>
              <strong>{villageData.recharge.capacityPct}% Storage Capacity</strong>
              <p>{villageData.recharge.structures}</p>
              <ProvenanceBadge
                compact
                status="SIMULATED"
                source={villageData.recharge.source}
                freshness={villageData.recharge.freshness}
              />
            </article>

            <article className="npw-indicator-card">
              <div className="npw-ind-head">
                <Truck size={18} />
                <h3>Sanitation &amp; Wastewater</h3>
              </div>
              <strong>ODF+ {villageData.sanitation.odfPlusStatus}</strong>
              <p>Greywater coverage {villageData.sanitation.greywaterCoverage} · Drain cleaning: {villageData.sanitation.drainCleaning}</p>
              <ProvenanceBadge
                compact
                status="SIMULATED"
                source={villageData.sanitation.source}
                freshness={villageData.sanitation.freshness}
              />
            </article>

            <article className="npw-indicator-card">
              <div className="npw-ind-head">
                <Wrench size={18} />
                <h3>Infrastructure Maintenance</h3>
              </div>
              <ul className="npw-mini-list">
                {villageData.infrastructure.map((inf) => (
                  <li key={inf.id}>
                    <b>{inf.asset}</b> — {inf.state} ({inf.owner})
                  </li>
                ))}
              </ul>
              <ProvenanceBadge
                compact
                status="SIMULATED"
                source="GP Asset Register (Simulated)"
                freshness="Simulated · Baseline"
              />
            </article>
          </div>

          {/* PROGRAMME MONITORING + RURAL CITIZEN/FIELD VERIFICATION WORKFLOW */}
          <div className="npw-split-two">
            <section className="npw-panel">
              <div className="npw-panel-head">
                <div>
                  <h3>Programme Monitoring</h3>
                  <ProvenanceBadge
                    compact
                    status="SIMULATED"
                    source="JJM / SBM-G / MGNREGA (Simulated UI)"
                    freshness="Awaiting Govt APIs"
                  />
                </div>
              </div>
              <div className="npw-prog-list">
                {villageData.programmes.map((prog) => (
                  <div key={prog.code} className="npw-prog-row">
                    <div>
                      <strong>{prog.name}</strong>
                      <small>Scheme Code: {prog.code}</small>
                    </div>
                    <span className="npw-prog-val">{prog.progress}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="npw-panel">
              <div className="npw-panel-head">
                <div>
                  <h3>Rural Citizen / Field Verification &amp; Closure</h3>
                  <ProvenanceBadge
                    compact
                    status="SIMULATED"
                    source="Local Controlled Field Queue"
                    freshness="Interactive Session"
                  />
                </div>
              </div>

              {ruralNotice && <div className="npw-success">{ruralNotice}</div>}

              <form className="npw-rural-form" onSubmit={handleAddRuralWorkflow}>
                <select
                  value={newRuralIssue.category}
                  onChange={(e) =>
                    setNewRuralIssue((p) => ({ ...p, category: e.target.value }))
                  }
                >
                  <option>Water Supply / Source</option>
                  <option>Water Quality Incident</option>
                  <option>Infrastructure Maintenance</option>
                  <option>Sanitation / Wastewater</option>
                </select>
                <input
                  value={newRuralIssue.issue}
                  onChange={(e) =>
                    setNewRuralIssue((p) => ({ ...p, issue: e.target.value }))
                  }
                  placeholder={`Log field issue for ${village}...`}
                />
                <button type="submit" className="npw-btn">
                  Log Issue
                </button>
              </form>

              <div className="npw-workflow-list">
                {ruralWorkflows.map((wf) => (
                  <div key={wf.id} className="npw-workflow-item">
                    <div>
                      <strong>
                        {wf.id} · {wf.category} ({wf.village})
                      </strong>
                      <p>{wf.issue}</p>
                      <small>Stage: {wf.status}</small>
                    </div>
                    <div className="npw-wf-actions">
                      <button
                        type="button"
                        onClick={() =>
                          advanceRuralWorkflow(wf.id, "Field Verified (Photo Attached)")
                        }
                      >
                        <ClipboardCheck size={13} /> Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => advanceRuralWorkflow(wf.id, "Closed")}
                      >
                        <CheckCircle2 size={13} /> Close
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ====================================================
          TAB 3: BIQOS, NIYANTRAN & PRAVAH STATUS TRUTH
      ==================================================== */}
      {activeTab === "readiness" && (
        <div className="npw-section">
          <section className="npw-panel">
            <div className="npw-panel-head">
              <div>
                <h2>Live Backend &amp; Ecosystem Status Truth</h2>
                <ProvenanceBadge
                  status={healthStatus?.success ? "LIVE" : "BLOCKED"}
                  source="/api/health + /api/integrations/systems"
                  freshness={statusFreshness || "Checking..."}
                />
              </div>
              <button type="button" className="npw-btn" onClick={loadEcosystemChecks}>
                <RefreshCw size={14} />
                <span>Re-check Connections</span>
              </button>
            </div>

            <div className="npw-table-wrap">
              <table className="npw-table">
                <thead>
                  <tr>
                    <th>Workstream / Integration Link</th>
                    <th>Owner</th>
                    <th>Observed Status</th>
                    <th>Evidence / Blocker</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>BIQOS Entry &amp; Role Auth</strong></td>
                    <td>Riddhi / Rahil + Rhugved</td>
                    <td><span className="eco-badge eco-badge--live">LIVE</span></td>
                    <td>Role dropdown Login, JWT `/api/auth/login`, `/api/v2/auth/me`, RBAC routes active.</td>
                  </tr>
                  <tr>
                    <td><strong>Nagarpranali Urban Operations</strong></td>
                    <td>Madhumati / Rahil + Rhugved</td>
                    <td><span className="eco-badge eco-badge--live">LIVE</span></td>
                    <td>8 citizen services + MongoDB `/api/nagarpranali/complaints` lifecycle active.</td>
                  </tr>
                  <tr>
                    <td><strong>Rural Development (Village/GP UI)</strong></td>
                    <td>Nupur / Rahil + Rhugved</td>
                    <td><span className="eco-badge eco-badge--partial">PARTIAL</span></td>
                    <td>Village/GP UI, 9 indicators &amp; workflows built; govt APIs unconfigured (SIMULATED data labeled).</td>
                  </tr>
                  <tr>
                    <td><strong>Gov Connectors (JJM/SBM-G/GSDA/eGramSwaraj)</strong></td>
                    <td>Backend / Govt API Approvals</td>
                    <td><span className="eco-badge eco-badge--blocked">BLOCKED / UNVERIFIED</span></td>
                    <td>
                      {integrations.length
                        ? `${integrations.filter((s) => s.enabled).length} of ${integrations.length} enabled in /api/integrations/systems.`
                        : "Gateway registered; awaiting API URLs & tokens."}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>Shakti–Niyantran Kendra</strong></td>
                    <td>Raj</td>
                    <td><span className="eco-badge eco-badge--blocked">BLOCKED / UNVERIFIED</span></td>
                    <td>Awaiting external Niyantran suite status feed &amp; approved action endpoint.</td>
                  </tr>
                  <tr>
                    <td><strong>Pravah Build/Runtime Telemetry</strong></td>
                    <td>Rayyan / Alay</td>
                    <td><span className="eco-badge eco-badge--blocked">BLOCKED / UNVERIFIED</span></td>
                    <td>Awaiting Pravah telemetry sink &amp; alert/recovery webhook contract.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {integrations.length > 0 && (
              <div className="npw-connectors">
                <h3>
                  <Server size={15} /> Registered Government Connectors (/api/integrations/systems)
                </h3>
                <div className="npw-connector-grid">
                  {integrations.map((sys) => (
                    <div key={sys.id} className="npw-connector-card">
                      <strong>{sys.name}</strong>
                      <span
                        className={`eco-badge ${
                          sys.enabled && sys.configured
                            ? "eco-badge--live"
                            : "eco-badge--blocked"
                        }`}
                      >
                        {sys.enabled && sys.configured ? "LIVE" : "BLOCKED / UNVERIFIED"}
                      </span>
                      <small>
                        {sys.enabled
                          ? sys.configured
                            ? "Configured"
                            : "Missing base URL / token"
                          : "Disabled in environment"}
                      </small>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </EcosystemShell>
  );
}
