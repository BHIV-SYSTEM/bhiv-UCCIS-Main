
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link } from "react-router-dom";
import { getAISData, getAISStats } from "../services/aisApi";
import "./AISDashboard.css";

// ====================================================
// DEFAULT AIS STATISTICS
// ====================================================

const EMPTY_STATS = {
  totalRecords: 0,
  uniqueVessels: 0,
  averageSOG: 0,
  firstTimestamp: null,
  lastTimestamp: null,
  vesselTypes: {},
};

// ====================================================
// AIS DASHBOARD
// ====================================================

function AISDashboard() {
  const [stats, setStats] = useState(EMPTY_STATS);
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [vesselType, setVesselType] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ====================================================
  // LOAD AIS DATA
  // ====================================================

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [statsResponse, dataResponse] = await Promise.all([
        getAISStats(),
        getAISData({ limit: 200 }),
      ]);

      setStats({
        ...EMPTY_STATS,
        ...(statsResponse?.stats || {}),
        vesselTypes: statsResponse?.stats?.vesselTypes || {},
      });

      setRows(
        Array.isArray(dataResponse?.data)
          ? dataResponse.data
          : []
      );

    } catch (err) {
      console.error("AIS dashboard error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to connect to the UCCIS backend. Make sure the backend is running on port 5000."
      );

    } finally {
      setLoading(false);
    }
  }, []);

  // ====================================================
  // INITIAL DATA LOAD
  // ====================================================

  useEffect(() => {
    load();
  }, [load]);

  // ====================================================
  // FILTER AIS RECORDS
  // ====================================================

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();

    return rows.filter((row) => {
      const mmsi = String(row?.MMSI ?? "").toLowerCase();
      const timestamp = String(
        row?.BaseDateTime ?? ""
      ).toLowerCase();

      const matchesSearch =
        !term ||
        mmsi.includes(term) ||
        timestamp.includes(term);

      const matchesType =
        !vesselType ||
        String(row?.VesselType ?? "") === vesselType;

      return matchesSearch && matchesType;
    });
  }, [rows, search, vesselType]);

  // ====================================================
  // VESSEL TYPE OPTIONS
  // ====================================================

  const vesselTypeOptions = useMemo(() => {
    return Object.keys(stats.vesselTypes || {}).sort(
      (a, b) => Number(a) - Number(b)
    );
  }, [stats.vesselTypes]);

  // ====================================================
  // SAFE NUMBER FORMATTING
  // ====================================================

  const formatNumber = (value, decimals = 0) => {
    const number = Number(value);

    return Number.isFinite(number)
      ? number.toLocaleString(undefined, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : "0";
  };

  // ====================================================
  // COMPONENT UI
  // ====================================================

  return (
    <div className="ais-dashboard">

      {/* HEADER */}

      <header className="ais-header">

        <div>
          <div className="ais-eyebrow">
            UCCIS • LIVE DATA SOURCE
          </div>

          <h1>AIS Intelligence Dashboard</h1>

          <p>
            Automatic Identification System records
            connected directly to the UCCIS backend.
          </p>
        </div>

        <div className="ais-header-actions">

          {/* BACK TO PRINCIPAL SECRETARY DASHBOARD */}

          <Link
            className="ais-back"
            to="/principal-secretary"
          >
            ← UCCIS Dashboard
          </Link>

          {/* REFRESH AIS */}

          <button
            type="button"
            className="ais-refresh"
            onClick={load}
            disabled={loading}
          >
            {loading ? "Loading…" : "↻ Refresh"}
          </button>

        </div>

      </header>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="ais-error" role="alert">
          <strong>AIS connection error</strong>
          <span>{error}</span>
        </div>
      )}

      <main className="ais-content">

        {/* KPI CARDS */}

        <section className="ais-kpis">

          <div className="ais-card">
            <span>Total AIS Records</span>

            <strong>
              {formatNumber(stats.totalRecords)}
            </strong>
          </div>

          <div className="ais-card">
            <span>Unique Vessels</span>

            <strong>
              {formatNumber(stats.uniqueVessels)}
            </strong>
          </div>

          <div className="ais-card">
            <span>Average SOG</span>

            <strong>
              {formatNumber(stats.averageSOG, 1)}
              {" "}
              <small>knots</small>
            </strong>
          </div>

          <div className="ais-card">
            <span>Vessel Types</span>

            <strong>
              {vesselTypeOptions.length}
            </strong>
          </div>

        </section>

        {/* AIS DATA EXPLORER */}

        <section className="ais-panel">

          <div className="ais-panel-heading">

            <div>
              <h2>AIS Data Explorer</h2>

              <p>
                Data is served by Express from{" "}
                <code>backend/data/AIS_file.csv</code>.
              </p>
            </div>

            <span className="ais-source">
              CSV → Express API → React
            </span>

          </div>

          {/* FILTERS */}

          <div className="ais-filters">

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search MMSI or timestamp…"
              aria-label="Search MMSI or timestamp"
            />

            <select
              value={vesselType}
              onChange={(event) =>
                setVesselType(event.target.value)
              }
              aria-label="Filter by vessel type"
            >
              <option value="">
                All vessel types
              </option>

              {vesselTypeOptions.map((type) => (
                <option key={type} value={type}>
                  Type {type}
                </option>
              ))}

            </select>

            <span className="ais-result-count">
              Showing {filteredRows.length} of {rows.length} loaded records
            </span>

          </div>

          {/* AIS TABLE */}

          <div className="ais-table-wrap">

            <table>

              <thead>
                <tr>
                  <th>MMSI</th>
                  <th>Date / Time</th>
                  <th>Latitude</th>
                  <th>Longitude</th>
                  <th>SOG</th>
                  <th>Vessel Type</th>
                </tr>
              </thead>

              <tbody>

                {filteredRows.map((row, index) => {

                  const latitude = Number(row?.LAT);
                  const longitude = Number(row?.LON);
                  const speed = Number(row?.SOG);

                  return (
                    <tr
                      key={`${row?.MMSI ?? "unknown"}-${row?.BaseDateTime ?? index}-${index}`}
                    >

                      <td
                        className="ais-mono"
                        style={{ color: "#000000" }}
                      >
                        {row?.MMSI ?? "N/A"}
                      </td>

                      <td style={{ color: "#000000" }}>
                        {row?.BaseDateTime ?? "N/A"}
                      </td>

                      <td style={{ color: "#000000" }}>
                        {Number.isFinite(latitude)
                          ? latitude.toFixed(5)
                          : "N/A"}
                      </td>

                      <td style={{ color: "#000000" }}>
                        {Number.isFinite(longitude)
                          ? longitude.toFixed(5)
                          : "N/A"}
                      </td>

                      <td style={{ color: "#000000" }}>
                        {Number.isFinite(speed)
                          ? `${speed.toFixed(1)} kn`
                          : "N/A"}
                      </td>

                      <td style={{ color: "#000000" }}>
                        <span className="ais-type">
                          {row?.VesselType ?? "N/A"}
                        </span>
                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

            {loading && (
              <div className="ais-empty">
                Loading AIS records...
              </div>
            )}

            {!loading && !error && !filteredRows.length && (
              <div className="ais-empty">
                No AIS records match your filters.
              </div>
            )}

            {!loading && error && !rows.length && (
              <div className="ais-empty">
                AIS data could not be loaded.
              </div>
            )}

          </div>

        </section>

      </main>

    </div>
  );
}

export default AISDashboard;
