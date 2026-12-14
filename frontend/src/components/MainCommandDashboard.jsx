import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity, AlertTriangle, Bell, Building2, CalendarDays, CheckCircle2,
  ChevronDown, ClipboardCheck, CloudRain, Droplets, FileBarChart2, FileText,
  Gauge, Home, Landmark, Leaf, MapPinned, Menu, Network, Search, Settings,
  ShieldAlert, Truck, Users, Wallet, Waves, X, Zap, LogOut, BriefcaseBusiness,
  CircleHelp, RefreshCw, ExternalLink
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import './MainCommandDashboard.css';
// import './CityOperationsProfessional.css';

const navGroups = [
  { title: 'EXECUTIVE SUMMARY', items: [
    { label: 'State Overview', icon: Landmark, key: 'overview' },
    { label: 'Department Performance', icon: Gauge, key: 'departments' },
    { label: 'Zone Intelligence', icon: MapPinned, key: 'zones' },
    { label: 'Alerts & Escalations', icon: ShieldAlert, key: 'alerts', count: 23 },
    { label: 'Projects Monitoring', icon: BriefcaseBusiness, key: 'projects' },
    { label: 'Field Execution', icon: ClipboardCheck, key: 'field' },
    { label: 'Grievances', icon: CircleHelp, key: 'grievances' },
    { label: 'City Operations & Portals', icon: Building2, key: 'city-operations' },
    { label: 'Key Reports', icon: FileBarChart2, key: 'reports' },
  ]},
];

const initialAlerts = [
  { title: 'Flood Alert – Kolhapur', detail: 'High Risk', time: '10:15 AM', level: 'high', icon: CloudRain },
  { title: 'Water Supply Disruption – Pune City', detail: 'Low Pressure', time: '09:45 AM', level: 'medium', icon: Droplets },
  { title: 'Waste Management – Nagpur', detail: 'Capacity Exceeded', time: '09:30 AM', level: 'medium', icon: Truck },
  { title: 'Sewerage Overflow – Mumbai Western Express Hwy', detail: 'System Alert', time: '09:20 AM', level: 'high', icon: Waves },
  { title: 'Building Plan Approval Delay – Thane', detail: '32 Pending Cases', time: '09:10 AM', level: 'medium', icon: Building2 },
];

const departments = [
  { name: 'Water Supply', value: 76, color: '#2789d8' },
  { name: 'Sewerage & Sanitation', value: 72, color: '#21a66a' },
  { name: 'Urban Development', value: 68, color: '#d59c12' },
  { name: 'Roads & Infrastructure', value: 65, color: '#8c5bd2' },
  { name: 'Environment', value: 61, color: '#159eae' },
  { name: 'Housing', value: 58, color: '#e47b27' },
  { name: 'Urban Transport', value: 55, color: '#bf4b91' },
];

const kpis = [
  { label: 'Water Supply Coverage', value: 87, target: 100, color: '#22b573' },
  { label: 'Sewerage Treatment', value: 76, target: 100, color: '#22b573' },
  { label: 'Waste Processing', value: 68, target: 100, color: '#22b573' },
  { label: 'Road Infrastructure', value: 72, target: 100, color: '#22b573' },
  { label: 'Grievance Resolution', value: 74, target: 100, color: '#d99b20' },
];

const projectsStatus = [
  { name: 'Completed', value: 256, color: '#21a66a' },
  { name: 'In Progress', value: 732, color: '#2789d8' },
  { name: 'Delayed', value: 187, color: '#d59c12' },
  { name: 'Not Started', value: 72, color: '#d94b4b' },
];
const delays = [
  { name: 'Land Acquisition', count: 125 }, { name: 'Utility Shifting', count: 98 },
  { name: 'Approval Delays', count: 87 }, { name: 'Contractor Performance', count: 76 },
  { name: 'Fund Release Delays', count: 62 },
];
const grievanceTrend = [
  { day: '14 May', received: 3100, resolved: 2500, pending: 900 },
  { day: '15 May', received: 3900, resolved: 3100, pending: 1100 },
  { day: '16 May', received: 3400, resolved: 2800, pending: 1000 },
  { day: '17 May', received: 4600, resolved: 3600, pending: 1300 },
  { day: '18 May', received: 4100, resolved: 3300, pending: 1200 },
  { day: '19 May', received: 4900, resolved: 3900, pending: 1500 },
  { day: '20 May', received: 4200, resolved: 3500, pending: 1400 },
];
const fieldStatus = [
  { name: 'Completed', value: 2245, color: '#21a66a' },
  { name: 'In Progress', value: 1152, color: '#2789d8' },
  { name: 'Pending', value: 345, color: '#d59c12' },
  { name: 'Overdue', value: 110, color: '#d94b4b' },
];
const escalations = [
  { title: 'Drainage Overflow – Dadar (Mumbai)', time: '10:28 AM', level: 'High' },
  { title: 'Water Leakage – Pimpri Chinchwad', time: '09:55 AM', level: 'Medium' },
  { title: 'Garbage Overflow – Nagpur', time: '09:40 AM', level: 'Medium' },
  { title: 'Road Damage – Aurangabad', time: '09:15 AM', level: 'Low' },
  { title: 'Street Light Outage – Nashik', time: '08:50 AM', level: 'Medium' },
];

function Panel({ title, children, className = '', action }) {
  return <section className={`mc-panel ${className}`}>
    <div className="mc-panel-heading"><h2>{title}</h2>{action || null}</div>
    {children}
  </section>;
}
function Donut({ data, total, centerLabel = 'Total' }) {
  return <div className="mc-donut-wrap"><div className="mc-donut">
    <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="94%" paddingAngle={2} stroke="none">{data.map((entry) => <Cell key={entry.name} fill={entry.color} />)}</Pie><Tooltip contentStyle={{ background: '#081827', border: '1px solid #24415a', color: '#eef7ff', fontSize: 11 }} /></PieChart></ResponsiveContainer>
    <div className="mc-donut-center"><strong>{Number(total).toLocaleString('en-IN')}</strong><span>{centerLabel}</span></div>
  </div><div className="mc-legend">{data.map((item) => <div className="mc-legend-row" key={item.name}><i style={{ background: item.color }} /><span>{item.name}</span><b>{Number(item.value).toLocaleString('en-IN')}</b></div>)}</div></div>;
}
function MiniMap() {
  const districts = [
    [91,25,'#d59c12'],[133,36,'#21a66a'],[182,28,'#21a66a'],[225,39,'#d59c12'],[77,64,'#21a66a'],[119,76,'#d59c12'],[168,67,'#21a66a'],[211,76,'#21a66a'],[57,104,'#d59c12'],[101,117,'#d94b4b'],[149,111,'#d59c12'],[193,117,'#d59c12'],[231,111,'#21a66a'],[82,148,'#d59c12'],[126,158,'#d94b4b'],[175,150,'#d59c12'],[207,164,'#21a66a'],[97,191,'#d59c12'],[151,200,'#21a66a'],[184,213,'#21a66a']
  ];
  return <div className="mc-map-wrap"><svg className="mc-map" viewBox="0 0 300 245" role="img" aria-label="Illustrative Maharashtra district risk map">
    <defs><linearGradient id="mcLand" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#103858"/><stop offset="1" stopColor="#09253e"/></linearGradient></defs>
    <path d="M71 10 L112 14 L137 5 L164 17 L192 14 L220 29 L252 24 L269 45 L257 70 L277 91 L256 112 L261 136 L240 149 L231 175 L205 186 L190 218 L165 231 L148 214 L127 220 L107 202 L83 204 L68 182 L45 174 L38 151 L22 134 L33 109 L24 88 L41 67 L37 44 L56 31 Z" fill="url(#mcLand)" stroke="#2c648a" strokeWidth="1.5"/>
    {Array.from({length: 11}, (_, i) => <path key={`h${i}`} d={`M${34 + i*2} ${45+i*15} Q150 ${30+i*14} ${260-i*2} ${43+i*14}`} fill="none" stroke="#1a496b" strokeWidth=".8" />)}
    {Array.from({length: 8}, (_, i) => <path key={`v${i}`} d={`M${52+i*26} 25 Q${40+i*25} 120 ${72+i*20} 210`} fill="none" stroke="#1a496b" strokeWidth=".8" />)}
    {districts.map(([x,y,color], i) => <g key={i}><circle cx={x} cy={y} r="7" fill={color} opacity=".18"/><circle cx={x} cy={y} r="3.8" fill={color} stroke="#cdeaff" strokeWidth=".5"/></g>)}
    <g fill="#d8e9f7" fontSize="8" fontWeight="600"><text x="37" y="109">MUMBAI</text><text x="111" y="153">PUNE</text><text x="177" y="79">AMRAVATI</text><text x="186" y="129">NANDED</text><text x="80" y="190">KOLHAPUR</text><text x="146" y="185">SOLAPUR</text><text x="70" y="51">NASHIK</text><text x="121" y="91">AURANGABAD</text></g>
  </svg><div className="mc-map-key"><span><i className="low"/>Low Risk</span><span><i className="medium"/>Moderate Risk</span><span><i className="high"/>High Risk</span></div></div>;
}


const AIS_API_BASE = (process.env.REACT_APP_API_URL || 'http://localhost:5000')
  .trim()
  .replace(/\/+$/, '');

function getAISApiCandidates(path) {
  if (AIS_API_BASE.endsWith('/api')) {
    return [`${AIS_API_BASE}${path}`];
  }
  return [`${AIS_API_BASE}/api${path}`, `${AIS_API_BASE}${path}`];
}

function parseAISCSV(text) {
  const lines = String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) return [];

  // Handles quoted CSV values, commas inside quotes, and escaped double quotes.
  const parseLine = (line) => {
    const values = [];
    let value = '';
    let quoted = false;
    for (let i = 0; i < line.length; i += 1) {
      const char = line[i];
      if (char === '"') {
        if (quoted && line[i + 1] === '"') {
          value += '"';
          i += 1;
        } else {
          quoted = !quoted;
        }
      } else if (char === ',' && !quoted) {
        values.push(value.trim());
        value = '';
      } else {
        value += char;
      }
    }
    values.push(value.trim());
    return values;
  };

  const headers = parseLine(lines[0]).map((header) => header.replace(/^"|"$/g, '').trim());
  return lines.slice(1).map((line) => {
    const values = parseLine(line);
    const row = {};
    headers.forEach((header, index) => {
      const value = values[index] ?? '';
      row[header] = value === '' ? null : value;
    });
    return row;
  }).filter((row) => Object.values(row).some((value) => value !== null));
}

function normalizeAISRows(payload) {
  if (Array.isArray(payload)) return payload;
  if (typeof payload === 'string') return parseAISCSV(payload);
  if (!payload || typeof payload !== 'object') return [];
  for (const key of ['records', 'vessels', 'items', 'results', 'data']) {
    if (Array.isArray(payload[key])) return payload[key];
  }
  if (payload.data && typeof payload.data === 'object') {
    for (const key of ['records', 'vessels', 'items', 'results']) {
      if (Array.isArray(payload.data[key])) return payload.data[key];
    }
  }
  return [];
}

function numberFrom(row, keys) {
  for (const key of keys) {
    const value = row?.[key];
    if (value !== undefined && value !== null && value !== '' && Number.isFinite(Number(value))) {
      return Number(value);
    }
  }
  return null;
}

function getAISScore(row) {
  // Prefer a genuine AIS-derived score if the backend provides one.
  const direct = numberFrom(row, [
    'performanceScore', 'performance_score', 'score', 'riskScore', 'risk_score',
    'qualityScore', 'quality_score', 'complianceScore', 'compliance_score'
  ]);
  if (direct !== null) return Math.max(0, Math.min(100, direct));

  // Otherwise derive a transparent data-availability score from real AIS fields.
  // This is NOT an operational department-performance score.
  const candidateGroups = [
    ['mmsi', 'MMSI', 'imo', 'IMO', 'vesselId', 'vessel_id'],
    ['vesselName', 'vessel_name', 'name', 'shipname', 'ship_name'],
    ['latitude', 'lat', 'LAT'],
    ['longitude', 'lon', 'lng', 'LON'],
    ['timestamp', 'BaseDateTime', 'basedatetime', 'lastSeen', 'last_seen', 'updatedAt', 'updated_at'],
    ['status', 'navigationStatus', 'navigation_status', 'VesselType']
  ];
  const present = candidateGroups.filter((keys) =>
    keys.some((key) => row?.[key] !== undefined && row?.[key] !== null && row?.[key] !== '')
  ).length;
  return Math.round((present / candidateGroups.length) * 100);
}

function getAISLabel(row, index) {
  return row?.department || row?.departmentName || row?.department_name ||
    row?.vesselName || row?.vessel_name || row?.name ||
    row?.mmsi || row?.MMSI || `AIS record ${index + 1}`;
}


function getAISField(row, keys, fallback = '—') {
  for (const key of keys) {
    const value = row?.[key];
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return fallback;
}

function getAISDepartment(row) {
  return String(row?.department || row?.departmentName || row?.department_name || '').trim();
}

function getAISVesselName(row, index = 0) {
  return String(
    row?.vesselName || row?.vessel_name || row?.shipName || row?.ship_name ||
    row?.name || row?.mmsi || row?.MMSI || `AIS record ${index + 1}`
  );
}

function getAISCoordinates(row) {
  const latitude = getAISField(row, ['latitude', 'lat', 'LAT'], null);
  const longitude = getAISField(row, ['longitude', 'lon', 'lng', 'LON'], null);
  if (latitude === null || longitude === null) return '—';
  return `${latitude}, ${longitude}`;
}

function getAISStatus(row) {
  return getAISField(row, ['status', 'navigationStatus', 'navigation_status', 'navStatus'], 'Unknown');
}

function AISPerformanceChart({ selectedDepartment }) {
  const [aisRows, setAisRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchAIS() {
      setLoading(true);
      setError('');

      // Try common AIS route shapes. Keep the base URL compatible with
      // REACT_APP_API_URL values that either include /api or stop at the host.
      const base = AIS_API_BASE;
      const csvUrl = `${process.env.PUBLIC_URL || ''}/AIS_file(20261029-073355).csv`;
      const candidates = [
            csvUrl,
            ...(base.endsWith('/api') ? [
            `${base}/ais?limit=500`,
            `${base}/ais`,
            `${base}/vessels?limit=500`,
            `${base}/ais/vessels?limit=500`,
            `${base}/v1/ais?limit=500`,
          ]
        : [
            `${base}/api/ais?limit=500`,
            `${base}/api/ais`,
            `${base}/api/vessels?limit=500`,
            `${base}/api/ais/vessels?limit=500`,
            `${base}/api/v1/ais?limit=500`,
            `${base}/ais?limit=500`,
            `${base}/ais`,
            `${base}/vessels?limit=500`,
          ]),
      ];

      let lastError = null;
      for (const url of candidates) {
        try {
          const response = await fetch(url, {
            headers: { Accept: 'application/json' },
          });
          if (!response.ok) {
            lastError = new Error(`${response.status} ${response.statusText} (${url})`);
            continue;
          }

          const payload = url.toLowerCase().endsWith('.csv')
            ? await response.text()
            : await response.json();
          const rows = normalizeAISRows(payload);

          if (!cancelled) {
            if (rows.length) {
              setAisRows(rows);
              setError('');
              setLoading(false);
              return;
            }
            lastError = new Error(`The endpoint responded but did not contain AIS records (${url}).`);
          }
        } catch (err) {
          lastError = err;
        }
      }

      if (!cancelled) {
        setAisRows([]);
        setError(lastError?.message || 'No AIS endpoint responded.');
        setLoading(false);
      }
    }

    fetchAIS();
    return () => { cancelled = true; };
  }, [refreshKey]);

  const chartData = useMemo(() => {
    if (!aisRows.length) return [];

    // Filter by department only when the AIS API actually provides a
    // department field. Vessel-only AIS feeds do not have department names,
    // so filtering those rows by the dashboard department selector would
    // incorrectly produce an empty chart.
    const rowsHaveDepartment = aisRows.some((row) =>
      row?.department || row?.departmentName || row?.department_name
    );
    const rows = selectedDepartment === 'All Departments' || !rowsHaveDepartment
      ? aisRows
      : aisRows.filter((row) =>
          String(row?.department || row?.departmentName || row?.department_name || '')
            .toLowerCase() === selectedDepartment.toLowerCase()
        );

    const grouped = new Map();
    rows.forEach((row, index) => {
      const departmentName = row?.department || row?.departmentName || row?.department_name;
      const label = departmentName
        ? String(departmentName)
        : (row?.vesselName || row?.vessel_name || row?.shipName || row?.ship_name ||
           row?.name || row?.mmsi || row?.MMSI || `AIS record ${index + 1}`);
      const score = getAISScore(row);
      const current = grouped.get(label) || { label, scoreSum: 0, count: 0 };
      current.scoreSum += score;
      current.count += 1;
      grouped.set(label, current);
    });

    return Array.from(grouped.values())
      .slice(0, 20)
      .map((item) => ({
        department: item.label.length > 22 ? `${item.label.slice(0, 20)}…` : item.label,
        score: Math.round(item.scoreSum / item.count),
        target: 100,
        records: item.count,
      }));
  }, [aisRows, selectedDepartment]);

  const hasAISScore = aisRows.some((row) =>
    numberFrom(row, [
      'performanceScore', 'performance_score', 'score', 'riskScore', 'risk_score',
      'qualityScore', 'quality_score', 'complianceScore', 'compliance_score',
    ]) !== null
  );
  const rowsHaveDepartment = aisRows.some((row) =>
    row?.department || row?.departmentName || row?.department_name
  );

  return (
    <Panel
      title="PERFORMANCE SCORE VS TARGET — AIS DATA"
      className="mc-dept-chart-panel"
      action={
        <button
          type="button"
          onClick={() => setRefreshKey((value) => value + 1)}
          disabled={loading}
          style={{
            background: 'transparent',
            color: '#9bc9eb',
            border: '1px solid #294b65',
            borderRadius: 6,
            padding: '5px 8px',
            cursor: loading ? 'wait' : 'pointer',
            fontSize: 11,
          }}
        >
          {loading ? 'Loading…' : 'Refresh AIS'}
        </button>
      }
    >
      {loading ? (
        <div style={{ padding: 20, color: '#a9bdce', fontSize: 12 }}>
          Loading AIS records…
        </div>
      ) : error ? (
        <div role="alert" style={{ padding: 14, color: '#ffb0b0', fontSize: 12 }}>
          <strong>Could not load AIS data.</strong>
          <p>{error}</p>
          <p>
            Check that the backend is running, set <code>REACT_APP_API_URL</code>
            to the backend URL, and confirm which AIS route your server exposes.
          </p>
        </div>
      ) : chartData.length === 0 ? (
        <div style={{ padding: 20, color: '#a9bdce', fontSize: 12 }}>
          No AIS records match this department.
        </div>
      ) : (
        <>
          <div className="mc-dept-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 12, left: -15, bottom: 35 }}
              >
                <CartesianGrid stroke="#18334a" strokeDasharray="3 3" />
                <XAxis
                  dataKey="department"
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                  height={55}
                  tick={{ fill: '#a9bdce', fontSize: 10 }}
                />
                <YAxis domain={[0, 100]} tick={{ fill: '#a9bdce', fontSize: 10 }} unit="%" />
                <Tooltip
                  contentStyle={{
                    background: '#071827',
                    border: '1px solid #23415a',
                    color: '#eef7ff',
                    fontSize: 11,
                  }}
                  formatter={(value, name, item) =>
                    name === 'AIS data score'
                      ? [`${value}% (${item.payload.records} record${item.payload.records === 1 ? '' : 's'})`, name]
                      : [`${value}%`, name]
                  }
                />
                <Legend wrapperStyle={{ color: '#bfd0de', fontSize: 10 }} />
                <Bar dataKey="score" name="AIS data score" fill="#2789d8" radius={[3, 3, 0, 0]} />
                <Bar dataKey="target" name="Reference target" fill="#21a66a" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mc-dept-data-note" style={{ marginTop: 10 }}>
            <Activity size={14} />
            {hasAISScore
              ? 'AIS data score uses a score field returned by the backend. Reference target is 100%.'
              : 'No score field was returned by the AIS API. Bars show AIS field completeness (0–100%), not government department performance.'}
            {!rowsHaveDepartment
              ? ' The AIS feed has no department field, so the department dropdown cannot filter these vessel records; the chart shows AIS records instead.'
              : ''}
          </div>
        </>
      )}
    </Panel>
  );
}

function AISDepartmentRegister({ selectedDepartment }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadRegister() {
      setLoading(true);
      setError('');

      const base = AIS_API_BASE;
      const csvUrl = `${process.env.PUBLIC_URL || ''}/AIS_file(20261029-073355).csv`;
      const candidates = [
            csvUrl,
            ...(base.endsWith('/api') ? [
            `${base}/ais?limit=500`,
            `${base}/ais`,
            `${base}/vessels?limit=500`,
            `${base}/ais/vessels?limit=500`,
            `${base}/v1/ais?limit=500`,
          ]
        : [
            `${base}/api/ais?limit=500`,
            `${base}/api/ais`,
            `${base}/api/vessels?limit=500`,
            `${base}/api/ais/vessels?limit=500`,
            `${base}/api/v1/ais?limit=500`,
            `${base}/ais?limit=500`,
            `${base}/ais`,
            `${base}/vessels?limit=500`,
          ]),
      ];

      let lastError = null;
      for (const url of candidates) {
        try {
          const response = await fetch(url, { headers: { Accept: 'application/json' } });
          if (!response.ok) {
            lastError = new Error(`${response.status} ${response.statusText} (${url})`);
            continue;
          }
          const payload = url.toLowerCase().endsWith('.csv')
            ? await response.text()
            : await response.json();
          const records = normalizeAISRows(payload);
          if (records.length) {
            if (!cancelled) {
              setRows(records);
              setError('');
              setLoading(false);
            }
            return;
          }
          lastError = new Error(`No AIS records were found in the response from ${url}.`);
        } catch (err) {
          lastError = err;
        }
      }

      if (!cancelled) {
        setRows([]);
        setError(lastError?.message || 'No AIS API endpoint responded.');
        setLoading(false);
      }
    }

    loadRegister();
    return () => { cancelled = true; };
  }, [refreshKey]);

  const rowsHaveDepartment = rows.some((row) => getAISDepartment(row));
  const filteredRows = useMemo(() => {
    if (selectedDepartment === 'All Departments' || !rowsHaveDepartment) return rows;
    return rows.filter((row) => getAISDepartment(row).toLowerCase() === selectedDepartment.toLowerCase());
  }, [rows, rowsHaveDepartment, selectedDepartment]);

  const tableRows = filteredRows.slice(0, 200);

  return (
    <Panel
      title="AIS DATA REGISTER"
      className="mc-dept-register"
      action={
        <button
          type="button"
          onClick={() => setRefreshKey((value) => value + 1)}
          disabled={loading}
          style={{
            background: 'transparent',
            color: '#9bc9eb',
            border: '1px solid #294b65',
            borderRadius: 6,
            padding: '5px 8px',
            cursor: loading ? 'wait' : 'pointer',
            fontSize: 11,
          }}
        >
          {loading ? 'Loading…' : 'Refresh AIS'}
        </button>
      }
    >
      {loading ? (
        <div style={{ padding: 18, color: '#a9bdce', fontSize: 12 }}>Loading AIS register…</div>
      ) : error ? (
        <div role="alert" style={{ padding: 14, color: '#ffb0b0', fontSize: 12 }}>
          <strong>Unable to load the AIS register.</strong>
          <p>{error}</p>
          <p>Verify the backend URL and the AIS endpoint response format.</p>
        </div>
      ) : tableRows.length === 0 ? (
        <div style={{ padding: 18, color: '#a9bdce', fontSize: 12 }}>
          No AIS records available for this selection.
        </div>
      ) : (
        <>
          <div className="mc-dept-data-note" style={{ margin: '0 0 10px' }}>
            <Activity size={14} />
            Showing {tableRows.length.toLocaleString('en-IN')} of {filteredRows.length.toLocaleString('en-IN')} matching AIS record(s).
            {!rowsHaveDepartment
              ? ' This AIS feed has no department field, so records are shown by vessel and cannot be filtered by department.'
              : ''}
          </div>
          <div className="mc-dept-table-wrap">
            <table className="mc-dept-table">
              <thead>
                <tr>
                  <th>Vessel / Record</th>
                  <th>MMSI</th>
                  <th>Latitude, Longitude</th>
                  <th>Speed (knots)</th>
                  <th>Vessel Type</th>
                  <th>Last Update</th>
                  <th>AIS Data Score</th>
                </tr>
              </thead>
              <tbody>
                {tableRows.map((row, index) => {
                  const mmsi = getAISField(row, ['mmsi', 'MMSI', 'vesselId', 'vessel_id']);
                  const lastUpdate = getAISField(row, ['timestamp', 'BaseDateTime', 'basedatetime', 'lastSeen', 'last_seen', 'updatedAt', 'updated_at', 'positionTime']);
                  const speed = getAISField(row, ['SOG', 'sog', 'speedOverGround', 'speed_over_ground', 'speed']);
                  const vesselType = getAISField(row, ['VesselType', 'vesselType', 'vessel_type', 'shipType', 'ship_type']);
                  const score = getAISScore(row);
                  const label = getAISVesselName(row, index);
                  return (
                    <tr key={`${mmsi}-${index}`}>
                      <td>{label}</td>
                      <td>{mmsi}</td>
                      <td>{getAISCoordinates(row)}</td>
                      <td>{speed === '—' ? '—' : `${speed} kn`}</td>
                      <td>{String(vesselType)}</td>
                      <td>{String(lastUpdate)}</td>
                      <td>
                        <div className="mc-dept-table-score">
                          <div><i style={{ width: `${score}%`, background: score >= 80 ? '#21a66a' : score >= 50 ? '#d59c12' : '#d94b4b' }} /></div>
                          <strong>{score}%</strong>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mc-dept-data-note" style={{ marginTop: 10 }}>
            Source: uploaded AIS CSV (MMSI, BaseDateTime, LAT, LON, SOG, VesselType). AIS Data Score is calculated from field completeness, not a vessel-risk or department-performance score.
          </div>
        </>
      )}
    </Panel>
  );
}

function normalizeZoneRows(payload) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== 'object') return [];

  for (const key of ['zones', 'projects', 'records', 'items', 'results', 'data']) {
    if (Array.isArray(payload[key])) return payload[key];
  }
  if (payload.data && typeof payload.data === 'object') {
    for (const key of ['zones', 'projects', 'records', 'items', 'results']) {
      if (Array.isArray(payload.data[key])) return payload.data[key];
    }
  }
  return [];
}

function getZoneValue(row, keys, fallback = '—') {
  for (const key of keys) {
    const value = row?.[key];
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return fallback;
}

function getZoneRisk(row) {
  const raw = String(getZoneValue(row, [
    'riskLevel', 'risk_level', 'risk', 'severity', 'priority'
  ], 'Unknown')).toLowerCase();

  const numeric = Number(getZoneValue(row, ['riskScore', 'risk_score', 'score'], NaN));
  if (Number.isFinite(numeric)) {
    if (numeric >= 75) return { label: 'High', className: 'high', score: numeric };
    if (numeric >= 40) return { label: 'Moderate', className: 'medium', score: numeric };
    return { label: 'Low', className: 'low', score: numeric };
  }
  if (/critical|high|severe|red|danger/.test(raw)) return { label: 'High', className: 'high', score: null };
  if (/medium|moderate|warning|amber/.test(raw)) return { label: 'Moderate', className: 'medium', score: null };
  if (/low|normal|safe|green/.test(raw)) return { label: 'Low', className: 'low', score: null };
  return { label: 'Unknown', className: 'unknown', score: null };
}

function ZoneIntelligenceView() {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('All Risks');
  const [refreshKey, setRefreshKey] = useState(0);
  const [sourceUrl, setSourceUrl] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadZones() {
      setLoading(true);
      setError('');

      const base = AIS_API_BASE;
      const csvUrl = `${process.env.PUBLIC_URL || ''}/AIS_file(20261029-073355).csv`;
      const candidates = [
        csvUrl,
        ...(base.endsWith('/api')
          ? [
              `${base}/zones/intelligence`,
              `${base}/zones`,
              `${base}/zone-intelligence`,
              `${base}/v1/zones/intelligence`,
            ]
          : [
              `${base}/api/zones/intelligence`,
              `${base}/api/zones`,
              `${base}/api/zone-intelligence`,
              `${base}/api/v1/zones/intelligence`,
              `${base}/zones/intelligence`,
              `${base}/zones`,
            ]),
      ];

      let lastError = null;
      for (const url of candidates) {
        try {
          const response = await fetch(url, { headers: { Accept: 'application/json' } });
          if (!response.ok) {
            lastError = new Error(`${response.status} ${response.statusText} (${url})`);
            continue;
          }
          const payload = url.toLowerCase().endsWith('.csv')
            ? await response.text()
            : await response.json();
          const rows = url.toLowerCase().endsWith('.csv')
            ? normalizeAISRows(payload)
            : normalizeZoneRows(payload);
          if (rows.length) {
            if (!cancelled) {
              setZones(rows);
              setSourceUrl(url);
              setError('');
              setLoading(false);
            }
            return;
          }
          lastError = new Error(`The endpoint responded but no zone array was found (${url}).`);
        } catch (err) {
          lastError = err;
        }
      }

      if (!cancelled) {
        setZones([]);
        setError(lastError?.message || 'No Zone Intelligence API endpoint responded.');
        setLoading(false);
      }
    }

    loadZones();
    return () => { cancelled = true; };
  }, [refreshKey]);

  const enrichedZones = useMemo(() => zones.map((zone, index) => {
    const risk = getZoneRisk(zone);
    return {
      raw: zone,
      id: String(getZoneValue(zone, ['_id', 'id', 'zoneId', 'zone_id', 'code', 'MMSI', 'mmsi'], `zone-${index}`)),
      name: String(getZoneValue(zone, ['zoneName', 'zone_name', 'name', 'zone', 'district', 'city', 'vesselName', 'vessel_name', 'MMSI', 'mmsi'], `AIS record ${index + 1}`)),
      city: String(getZoneValue(zone, ['city', 'district', 'location', 'region', 'area'], 'AIS vessel feed')),
      risk,
      score: risk.score,
      status: String(getZoneValue(zone, ['status', 'healthStatus', 'health_status', 'operationalStatus'], 'AIS position recorded')),
      alerts: Number(getZoneValue(zone, ['activeAlerts', 'active_alerts', 'alertsCount', 'alertCount', 'alerts'], 0)) || 0,
      latitude: getZoneValue(zone, ['latitude', 'lat', 'LAT', 'centerLatitude', 'center_latitude'], null),
      longitude: getZoneValue(zone, ['longitude', 'lon', 'LON', 'lng', 'centerLongitude', 'center_longitude'], null),
      updated: String(getZoneValue(zone, ['updatedAt', 'updated_at', 'lastUpdated', 'last_updated', 'timestamp', 'BaseDateTime'], '—')),
      description: String(getZoneValue(zone, ['description', 'summary', 'recommendation', 'insight'], `MMSI: ${getZoneValue(zone, ['MMSI', 'mmsi'], '—')} · Speed: ${getZoneValue(zone, ['SOG', 'sog'], '—')} kn · Vessel type: ${getZoneValue(zone, ['VesselType', 'vesselType'], '—')}`)),
    };
  }), [zones]);

  const filteredZones = useMemo(() => enrichedZones.filter((zone) => {
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || `${zone.name} ${zone.city} ${zone.status} ${zone.description}`.toLowerCase().includes(query);
    const matchesRisk = riskFilter === 'All Risks' || zone.risk.label === riskFilter;
    return matchesSearch && matchesRisk;
  }), [enrichedZones, search, riskFilter]);

  const highRisk = enrichedZones.filter((zone) => zone.risk.label === 'High').length;
  const moderateRisk = enrichedZones.filter((zone) => zone.risk.label === 'Moderate').length;
  const lowRisk = enrichedZones.filter((zone) => zone.risk.label === 'Low').length;
  const totalAlerts = enrichedZones.reduce((sum, zone) => sum + zone.alerts, 0);
  const aisSource = sourceUrl.toLowerCase().endsWith('.csv');
  const withCoordinates = enrichedZones.filter((zone) => zone.latitude !== null && zone.longitude !== null).length;
  const movingVessels = zones.filter((row) => Number(getZoneValue(row, ['SOG', 'sog'], 0)) > 0).length;

  return (
    <div className="mc-department-page mc-zone-intelligence-page">
      <div className="mc-department-page-head">
        <div>
          <div className="mc-page-eyebrow">EXECUTIVE SUMMARY / {aisSource ? 'AIS VESSEL INTELLIGENCE' : 'LIVE ZONE MONITORING'}</div>
          <h2>Zone Intelligence</h2>
          <p>{aisSource ? 'AIS position coverage from your CSV. The supplied dataset contains vessel positions, timestamps, speed and vessel type—not Maharashtra zone-risk scores.' : 'Review zone risk, operational status, active alerts and latest intelligence from the UCCIS backend.'}</p>
        </div>
        <button
          type="button"
          onClick={() => setRefreshKey((value) => value + 1)}
          disabled={loading}
          style={{
            background: 'transparent', color: '#9bc9eb', border: '1px solid #294b65',
            borderRadius: 6, padding: '9px 12px', cursor: loading ? 'wait' : 'pointer',
          }}
        >
          {loading ? 'Loading…' : 'Refresh Zones'}
        </button>
      </div>

      <div className="mc-department-summary-grid">
        <div className="mc-dept-summary-card"><span>{aisSource ? 'AIS RECORDS' : 'ZONES TRACKED'}</span><strong>{loading ? '…' : enrichedZones.length.toLocaleString('en-IN')}</strong><small>{aisSource ? 'Rows loaded from AIS CSV' : 'Records returned by API'}</small></div>
        <div className="mc-dept-summary-card"><span>{aisSource ? 'WITH COORDINATES' : 'HIGH RISK ZONES'}</span><strong className={aisSource ? '' : 'red-text'}>{loading ? '…' : (aisSource ? withCoordinates : highRisk).toLocaleString('en-IN')}</strong><small>{aisSource ? 'Latitude and longitude available' : 'Requires priority review'}</small></div>
        <div className="mc-dept-summary-card"><span>{aisSource ? 'MOVING VESSELS' : 'MODERATE RISK'}</span><strong className="orange-text">{loading ? '…' : (aisSource ? movingVessels : moderateRisk).toLocaleString('en-IN')}</strong><small>{aisSource ? 'SOG greater than 0 knots' : 'Monitor and follow up'}</small></div>
        <div className="mc-dept-summary-card"><span>{aisSource ? 'RISK SCORES PROVIDED' : 'ACTIVE ALERTS'}</span><strong>{loading ? '…' : (aisSource ? enrichedZones.filter((zone) => zone.score !== null).length : totalAlerts).toLocaleString('en-IN')}</strong><small>{aisSource ? 'CSV does not provide zone-risk scores' : `${lowRisk.toLocaleString('en-IN')} low-risk zones`}</small></div>
      </div>

      <Panel title={aisSource ? 'AIS VESSEL POSITION REGISTER' : 'ZONE INTELLIGENCE REGISTER'} className="mc-dept-register">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
          <input
            aria-label="Search zones"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search zone, city or status…"
            style={{ flex: '1 1 220px', minWidth: 0, padding: '10px 12px', borderRadius: 7, border: '1px solid #294b65', background: '#071827', color: '#eef7ff' }}
          />
          <select
            aria-label="Filter by risk"
            value={riskFilter}
            onChange={(event) => setRiskFilter(event.target.value)}
            style={{ padding: '10px 12px', borderRadius: 7, border: '1px solid #294b65', background: '#071827', color: '#eef7ff' }}
          >
            <option>All Risks</option>
            <option>High</option>
            <option>Moderate</option>
            <option>Low</option>
            <option>Unknown</option>
          </select>
        </div>

        {loading ? (
          <div style={{ padding: 18, color: '#a9bdce', fontSize: 12 }}>Loading zone intelligence from backend…</div>
        ) : error ? (
          <div role="alert" style={{ padding: 14, color: '#ffb0b0', fontSize: 12 }}>
            <strong>Could not load Zone Intelligence.</strong>
            <p>{error}</p>
            <p>Check that the backend is running and that one of the zone routes returns a JSON array or an object containing a zones, records, items, results or data array.</p>
          </div>
        ) : filteredZones.length === 0 ? (
          <div style={{ padding: 18, color: '#a9bdce', fontSize: 12 }}>No zones match the current filters.</div>
        ) : (
          <>
            <div className="mc-dept-data-note" style={{ margin: '0 0 10px' }}>
              <Activity size={14} /> Showing {filteredZones.length.toLocaleString('en-IN')} zone record(s).
              {sourceUrl ? ` Source: ${sourceUrl}` : ''}
            </div>
            <div className="mc-dept-table-wrap">
              <table className="mc-dept-table">
                <thead>
                  <tr>
                    <th>{aisSource ? 'MMSI / Vessel' : 'Zone'}</th><th>{aisSource ? 'Feed / Area' : 'City / District'}</th><th>{aisSource ? 'Risk Level' : 'Risk Level'}</th><th>{aisSource ? 'Risk Score' : 'Risk Score'}</th>
                    <th>{aisSource ? 'Speed / Type' : 'Status'}</th><th>{aisSource ? 'Alerts' : 'Active Alerts'}</th><th>Coordinates</th><th>{aisSource ? 'AIS Timestamp' : 'Last Update'}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredZones.map((zone) => (
                    <tr key={zone.id}>
                      <td><strong>{zone.name}</strong>{zone.description !== '—' && <small style={{ display: 'block', color: '#8ea7bc', marginTop: 4 }}>{zone.description}</small>}</td>
                      <td>{zone.city}</td>
                      <td><span className={`mc-severity-dot ${zone.risk.className}`} style={{ display: 'inline-block', marginRight: 7 }} />{zone.risk.label}</td>
                      <td>{zone.score === null ? '—' : zone.score}</td>
                      <td>{aisSource ? `${getZoneValue(zone.raw, ['SOG', 'sog'], '—')} kn / type ${getZoneValue(zone.raw, ['VesselType', 'vesselType'], '—')}` : zone.status}</td>
                      <td>{zone.alerts.toLocaleString('en-IN')}</td>
                      <td>{zone.latitude === null || zone.longitude === null ? '—' : `${zone.latitude}, ${zone.longitude}`}</td>
                      <td>{zone.updated}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Panel>

      <div className="mc-dept-data-note">
        <Activity size={14} /> {aisSource
          ? 'Source: public/AIS_file(20261029-073355).csv. The CSV contains global vessel AIS data (MMSI, BaseDateTime, LAT, LON, SOG, VesselType); it does not contain Maharashtra zones or risk scores, so risk remains Unknown unless a real risk field is supplied.'
          : 'Risk labels use values returned by the API where possible; numeric risk scores are categorized as Low (below 40), Moderate (40–74), and High (75 or above). Verify these thresholds against your backend risk model.'}
      </div>
    </div>
  );
}


function AlertsEscalationsView({ alerts, setAlerts }) {
  const [query, setQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All Severities');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [activeTab, setActiveTab] = useState('alerts');
  const [feedback, setFeedback] = useState('');

  const normalizedAlerts = useMemo(() => alerts.map((item, index) => ({
    ...item,
    id: item.id || `${item.title}-${index}`,
    status: item.status || 'Open',
    level: String(item.level || 'medium').toLowerCase(),
  })), [alerts]);

  const visibleAlerts = normalizedAlerts.filter((item) => {
    const matchesQuery = `${item.title} ${item.detail} ${item.time}`.toLowerCase().includes(query.trim().toLowerCase());
    const matchesSeverity = severityFilter === 'All Severities' ||
      item.level === severityFilter.toLowerCase();
    const matchesStatus = statusFilter === 'All Statuses' || item.status === statusFilter;
    return matchesQuery && matchesSeverity && matchesStatus;
  });

  const countBySeverity = (level) => normalizedAlerts.filter((item) => item.level === level).length;
  const openCount = normalizedAlerts.filter((item) => item.status !== 'Acknowledged' && item.status !== 'Resolved').length;
  const acknowledgedCount = normalizedAlerts.filter((item) => item.status === 'Acknowledged').length;
  const criticalCount = countBySeverity('critical');

  const updateAlertStatus = (id, status) => {
    setAlerts((current) => current.map((item, index) => {
      const itemId = item.id || `${item.title}-${index}`;
      return itemId === id ? { ...item, id: itemId, status } : item;
    }));
    setFeedback(`Alert marked as ${status.toLowerCase()}.`);
  };

  const severityColor = (level) => ({
    critical: '#ff6464',
    high: '#ff7777',
    medium: '#e9b34d',
    low: '#54c99a',
  }[level] || '#9bb4c9');

  return (
    <div className="mc-department-page mc-alerts-page">
      <div className="mc-department-page-head">
        <div>
          <div className="mc-page-eyebrow">EXECUTIVE SUMMARY / OPERATIONS</div>
          <h2>Alerts &amp; Escalations</h2>
          <p>Review active operational alerts, track acknowledgement, and monitor escalation priorities.</p>
        </div>
        <button type="button" onClick={() => { setQuery(''); setSeverityFilter('All Severities'); setStatusFilter('All Statuses'); setFeedback('Filters reset.'); }}
          style={{ background: 'transparent', color: '#9bc9eb', border: '1px solid #294b65', borderRadius: 6, padding: '9px 12px', cursor: 'pointer' }}>
          Reset Filters
        </button>
      </div>

      <div className="mc-department-summary-grid">
        <div className="mc-dept-summary-card"><span>OPEN ALERTS</span><strong className="red-text">{openCount}</strong><small>Awaiting action or review</small></div>
        <div className="mc-dept-summary-card"><span>HIGH PRIORITY</span><strong className="red-text">{countBySeverity('high') + criticalCount}</strong><small>High and critical severity</small></div>
        <div className="mc-dept-summary-card"><span>MEDIUM PRIORITY</span><strong className="orange-text">{countBySeverity('medium')}</strong><small>Needs monitoring</small></div>
        <div className="mc-dept-summary-card"><span>ACKNOWLEDGED</span><strong>{acknowledgedCount}</strong><small>Reviewed by the dashboard user</small></div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        <button type="button" onClick={() => setActiveTab('alerts')} style={{ padding: '9px 14px', borderRadius: 7, border: '1px solid #294b65', background: activeTab === 'alerts' ? '#16466a' : '#071827', color: '#eef7ff', cursor: 'pointer' }}>Operational Alerts ({normalizedAlerts.length})</button>
        <button type="button" onClick={() => setActiveTab('escalations')} style={{ padding: '9px 14px', borderRadius: 7, border: '1px solid #294b65', background: activeTab === 'escalations' ? '#16466a' : '#071827', color: '#eef7ff', cursor: 'pointer' }}>Recent Escalations ({escalations.length})</button>
      </div>

      {feedback && <div className="mc-notice" role="status" style={{ marginBottom: 14 }}><span>{feedback}</span><button type="button" onClick={() => setFeedback('')} aria-label="Dismiss message"><X size={15} /></button></div>}

      {activeTab === 'alerts' ? (
        <Panel title="OPERATIONAL ALERT REGISTER" className="mc-dept-register">
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
            <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search alerts" placeholder="Search alert, location or detail…"
              style={{ flex: '1 1 220px', minWidth: 0, padding: '10px 12px', borderRadius: 7, border: '1px solid #294b65', background: '#071827', color: '#eef7ff' }} />
            <select value={severityFilter} onChange={(event) => setSeverityFilter(event.target.value)} aria-label="Filter severity"
              style={{ padding: '10px 12px', borderRadius: 7, border: '1px solid #294b65', background: '#071827', color: '#eef7ff' }}>
              <option>All Severities</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option>
            </select>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter alert status"
              style={{ padding: '10px 12px', borderRadius: 7, border: '1px solid #294b65', background: '#071827', color: '#eef7ff' }}>
              <option>All Statuses</option><option>Open</option><option>Acknowledged</option><option>Resolved</option>
            </select>
          </div>
          {visibleAlerts.length === 0 ? (
            <div style={{ padding: 22, color: '#a9bdce', fontSize: 13 }}>No alerts match the selected filters.</div>
          ) : (
            <div className="mc-dept-table-wrap">
              <table className="mc-dept-table">
                <thead><tr><th>Alert</th><th>Details</th><th>Time</th><th>Severity</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {visibleAlerts.map((item) => {
                    const Icon = item.icon || AlertTriangle;
                    return <tr key={item.id}>
                      <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Icon size={16} color={severityColor(item.level)} /><strong>{item.title}</strong></div></td>
                      <td>{item.detail || 'No additional details'}</td>
                      <td>{item.time || '—'}</td>
                      <td><span style={{ color: severityColor(item.level), fontWeight: 700, textTransform: 'capitalize' }}>{item.level}</span></td>
                      <td><span style={{ color: item.status === 'Resolved' ? '#54c99a' : item.status === 'Acknowledged' ? '#9bc9eb' : '#e9b34d', fontWeight: 600 }}>{item.status}</span></td>
                      <td><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {item.status !== 'Acknowledged' && item.status !== 'Resolved' && <button type="button" onClick={() => updateAlertStatus(item.id, 'Acknowledged')} style={{ border: '1px solid #315c78', background: '#0b2b42', color: '#cce8fa', borderRadius: 5, padding: '5px 7px', cursor: 'pointer' }}>Acknowledge</button>}
                        {item.status !== 'Resolved' && <button type="button" onClick={() => updateAlertStatus(item.id, 'Resolved')} style={{ border: '1px solid #28684f', background: '#103b30', color: '#a9f0cf', borderRadius: 5, padding: '5px 7px', cursor: 'pointer' }}>Resolve</button>}
                      </div></td>
                    </tr>;
                  })}
                </tbody>
              </table>
            </div>
          )}
          <div className="mc-dept-data-note" style={{ marginTop: 10 }}><Activity size={14} /> Showing {visibleAlerts.length} of {normalizedAlerts.length} alerts. Status changes apply in this dashboard session only; connect a secured backend endpoint to persist them.</div>
        </Panel>
      ) : (
        <Panel title="RECENT ESCALATIONS REGISTER" className="mc-dept-register">
          <div className="mc-dept-table-wrap">
            <table className="mc-dept-table">
              <thead><tr><th>Escalation</th><th>Reported Time</th><th>Priority</th><th>Recommended Action</th></tr></thead>
              <tbody>{escalations.map((item) => <tr key={item.title}>
                <td><strong>{item.title}</strong></td><td>{item.time}</td>
                <td><span style={{ color: severityColor(item.level.toLowerCase()), fontWeight: 700 }}>{item.level}</span></td>
                <td>{item.level === 'High' ? 'Immediate review and assign an owner' : item.level === 'Medium' ? 'Assign for follow-up and monitor' : 'Add to routine inspection queue'}</td>
              </tr>)}</tbody>
            </table>
          </div>
          <div className="mc-dept-data-note" style={{ marginTop: 10 }}><AlertTriangle size={14} /> Escalation entries are currently illustrative constants in this component. Connect the escalation API for live records and persisted actions.</div>
        </Panel>
      )}
    </div>
  );
}



function ProjectsMonitoringView() {
  const [records, setRecords] = useState([]);
  const [sourceType, setSourceType] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadMonitoringData() {
      setLoading(true);
      setError('');
      const base = AIS_API_BASE;
      const csvUrl = `${process.env.PUBLIC_URL || ''}/AIS_file(20261029-073355).csv`;
      const projectUrls = base.endsWith('/api')
        ? [`${base}/projects`, `${base}/projects/monitoring`, `${base}/v1/projects`]
        : [`${base}/api/projects`, `${base}/api/projects/monitoring`, `${base}/api/v1/projects`, `${base}/projects`];

      // Prefer real project API data. If unavailable, use the supplied AIS CSV
      // as a vessel-monitoring register without inventing project fields.
      const candidates = [
        ...projectUrls.map((url) => ({ url, kind: 'projects' })),
        { url: csvUrl, kind: 'ais' },
      ];
      let lastError = null;

      for (const candidate of candidates) {
        try {
          const response = await fetch(candidate.url, {
            headers: { Accept: candidate.kind === 'ais' ? 'text/csv,text/plain,*/*' : 'application/json' },
          });
          if (!response.ok) {
            lastError = new Error(`${response.status} ${response.statusText} (${candidate.url})`);
            continue;
          }

          const payload = candidate.kind === 'ais' ? await response.text() : await response.json();
          const rows = candidate.kind === 'ais' ? normalizeAISRows(payload) : normalizeZoneRows(payload);
          if (!rows.length) {
            lastError = new Error(`No records found at ${candidate.url}`);
            continue;
          }

          if (!cancelled) {
            setRecords(rows);
            setSourceType(candidate.kind);
            setSourceUrl(candidate.url);
            setError('');
            setLoading(false);
          }
          return;
        } catch (err) {
          lastError = err;
        }
      }

      if (!cancelled) {
        setRecords([]);
        setSourceType('');
        setSourceUrl('');
        setError(lastError?.message || 'No project API or AIS CSV source responded.');
        setLoading(false);
      }
    }

    loadMonitoringData();
    return () => { cancelled = true; };
  }, [refreshKey]);

  const isAIS = sourceType === 'ais';
  const getStatus = (row) => String(getZoneValue(row, [
    'status', 'projectStatus', 'project_status', 'implementationStatus', 'implementation_status'
  ], 'Unknown'));
  const getProjectName = (row, index) => String(getZoneValue(row, [
    'projectName', 'project_name', 'name', 'title', 'project', 'workName', 'work_name',
    'MMSI', 'mmsi'
  ], `Record ${index + 1}`));
  const getBudget = (row) => numberFrom(row, ['budget', 'allocatedBudget', 'allocated_budget', 'projectCost', 'project_cost', 'estimatedCost', 'estimated_cost']);
  const getProgress = (row) => numberFrom(row, ['progress', 'progressPercent', 'progress_percent', 'completion', 'completionPercent', 'completion_percent']);
  const getProjectDate = (row) => String(getZoneValue(row, [
    'updatedAt', 'updated_at', 'lastUpdated', 'last_updated', 'BaseDateTime', 'startDate', 'start_date'
  ], '—'));

  const visibleRecords = useMemo(() => records.filter((row, index) => {
    const searchText = `${getProjectName(row, index)} ${getZoneValue(row, ['department', 'departmentName', 'department_name', 'district', 'city', 'location', 'MMSI'], '')} ${getZoneValue(row, ['description', 'summary', 'VesselType', 'VesselType'], '')}`.toLowerCase();
    const matchesQuery = searchText.includes(query.trim().toLowerCase());
    const status = getStatus(row).toLowerCase();
    const matchesStatus = statusFilter === 'All Statuses' ||
      (statusFilter === 'Unknown' ? status === 'unknown' : status.includes(statusFilter.toLowerCase()));
    return matchesQuery && (isAIS ? statusFilter === 'All Statuses' || statusFilter === 'Unknown' : matchesStatus);
  }), [records, query, statusFilter, isAIS]);

  const withCoordinates = records.filter((row) =>
    numberFrom(row, ['latitude', 'lat', 'LAT']) !== null &&
    numberFrom(row, ['longitude', 'lon', 'lng', 'LON']) !== null
  ).length;
  const movingRecords = records.filter((row) => (numberFrom(row, ['SOG', 'sog', 'speed']) || 0) > 0).length;
  const projectStatuses = records.reduce((counts, row) => {
    const status = getStatus(row).toLowerCase();
    if (status.includes('complete')) counts.completed += 1;
    else if (status.includes('progress') || status.includes('active')) counts.inProgress += 1;
    else if (status.includes('delay') || status.includes('overdue')) counts.delayed += 1;
    return counts;
  }, { completed: 0, inProgress: 0, delayed: 0 });
  const budgetTotal = records.reduce((sum, row) => sum + (getBudget(row) || 0), 0);
  const progressRows = records.map(getProgress).filter((value) => value !== null);
  const averageProgress = progressRows.length
    ? Math.round(progressRows.reduce((sum, value) => sum + value, 0) / progressRows.length)
    : null;
  const vesselTypes = new Set(records.map((row) => getZoneValue(row, ['VesselType', 'vesselType', 'vessel_type'], '')).filter(Boolean)).size;

  return (
    <div className="mc-department-page mc-projects-page">
      <div className="mc-department-page-head">
        <div>
          <div className="mc-page-eyebrow">EXECUTIVE SUMMARY / DELIVERY MONITORING</div>
          <h2>Projects Monitoring</h2>
          <p>{isAIS
            ? 'AIS CSV is connected as a vessel-monitoring feed. It provides position, speed and vessel type, but it does not contain project names, budgets, milestones or completion statuses.'
            : 'Monitor projects returned by the configured UCCIS project API, including status, budget, progress and location where those fields are supplied.'}</p>
        </div>
        <button type="button" onClick={() => setRefreshKey((value) => value + 1)} disabled={loading}
          style={{ background: 'transparent', color: '#9bc9eb', border: '1px solid #294b65', borderRadius: 6, padding: '9px 12px', cursor: loading ? 'wait' : 'pointer' }}>
          {loading ? 'Loading…' : 'Refresh Data'}
        </button>
      </div>

      <div className="mc-department-summary-grid">
        <div className="mc-dept-summary-card"><span>{isAIS ? 'AIS RECORDS' : 'PROJECT RECORDS'}</span><strong>{loading ? '…' : records.length.toLocaleString('en-IN')}</strong><small>{isAIS ? 'Loaded from AIS CSV' : 'Returned by project API'}</small></div>
        <div className="mc-dept-summary-card"><span>{isAIS ? 'WITH COORDINATES' : 'COMPLETED PROJECTS'}</span><strong>{loading ? '…' : (isAIS ? withCoordinates : projectStatuses.completed).toLocaleString('en-IN')}</strong><small>{isAIS ? 'Latitude and longitude present' : 'Based on API status fields'}</small></div>
        <div className="mc-dept-summary-card"><span>{isAIS ? 'MOVING VESSELS' : 'IN PROGRESS'}</span><strong className="orange-text">{loading ? '…' : (isAIS ? movingRecords : projectStatuses.inProgress).toLocaleString('en-IN')}</strong><small>{isAIS ? 'Speed over ground above 0 knots' : 'Based on API status fields'}</small></div>
        <div className="mc-dept-summary-card"><span>{isAIS ? 'VESSEL TYPES' : 'DELAYED PROJECTS'}</span><strong className="red-text">{loading ? '…' : (isAIS ? vesselTypes : projectStatuses.delayed).toLocaleString('en-IN')}</strong><small>{isAIS ? 'Distinct types in the feed' : 'Based on API status fields'}</small></div>
      </div>

      {!isAIS && records.length > 0 && (
        <div className="mc-department-summary-grid" style={{ marginTop: 12 }}>
          <div className="mc-dept-summary-card"><span>AVERAGE PROGRESS</span><strong>{averageProgress === null ? '—' : `${averageProgress}%`}</strong><small>{progressRows.length} record(s) contain progress</small></div>
          <div className="mc-dept-summary-card"><span>TOTAL BUDGET / COST</span><strong>{budgetTotal ? `₹ ${budgetTotal.toLocaleString('en-IN')}` : '—'}</strong><small>Sum of available numeric budget fields</small></div>
          <div className="mc-dept-summary-card"><span>PROJECTS WITH PROGRESS</span><strong>{progressRows.length}</strong><small>Progress fields supplied by API</small></div>
          <div className="mc-dept-summary-card"><span>PROJECTS WITH LOCATION</span><strong>{withCoordinates}</strong><small>Latitude and longitude supplied</small></div>
        </div>
      )}

      <Panel title={isAIS ? 'AIS VESSEL MONITORING REGISTER' : 'PROJECT MONITORING REGISTER'} className="mc-dept-register">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
          <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search projects or AIS records"
            placeholder={isAIS ? 'Search MMSI, vessel type or coordinates…' : 'Search project, department or location…'}
            style={{ flex: '1 1 220px', minWidth: 0, padding: '10px 12px', borderRadius: 7, border: '1px solid #294b65', background: '#071827', color: '#eef7ff' }} />
          {!isAIS && <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter project status"
            style={{ padding: '10px 12px', borderRadius: 7, border: '1px solid #294b65', background: '#071827', color: '#eef7ff' }}>
            <option>All Statuses</option><option>Completed</option><option>In Progress</option><option>Delayed</option><option>Unknown</option>
          </select>}
        </div>

        {loading ? (
          <div style={{ padding: 18, color: '#a9bdce', fontSize: 12 }}>Loading project API and AIS data…</div>
        ) : error ? (
          <div role="alert" style={{ padding: 14, color: '#ffb0b0', fontSize: 12 }}>
            <strong>Unable to load monitoring data.</strong><p>{error}</p>
            <p>Place <code>AIS_file(20261029-073355).csv</code> in the React app's <code>public</code> folder, or expose a project endpoint such as <code>/api/projects</code>.</p>
          </div>
        ) : visibleRecords.length === 0 ? (
          <div style={{ padding: 18, color: '#a9bdce', fontSize: 12 }}>No records match the current search or status filter.</div>
        ) : (
          <>
            <div className="mc-dept-data-note" style={{ marginBottom: 10 }}><Activity size={14} /> Showing {visibleRecords.length.toLocaleString('en-IN')} of {records.length.toLocaleString('en-IN')} records. Source: {sourceUrl}</div>
            <div className="mc-dept-table-wrap">
              <table className="mc-dept-table">
                {isAIS ? (
                  <>
                    <thead><tr><th>MMSI / Record</th><th>Vessel Type</th><th>Speed</th><th>Latitude</th><th>Longitude</th><th>AIS Timestamp</th><th>Project Status</th></tr></thead>
                    <tbody>{visibleRecords.slice(0, 250).map((row, index) => <tr key={`${getZoneValue(row, ['MMSI', 'mmsi'], 'ais')}-${index}`}>
                      <td><strong>{getProjectName(row, index)}</strong></td>
                      <td>{getZoneValue(row, ['VesselType', 'vesselType', 'vessel_type'])}</td>
                      <td>{getZoneValue(row, ['SOG', 'sog', 'speed'])} kn</td>
                      <td>{getZoneValue(row, ['LAT', 'lat', 'latitude'])}</td>
                      <td>{getZoneValue(row, ['LON', 'lon', 'lng', 'longitude'])}</td>
                      <td>{getProjectDate(row)}</td>
                      <td>Not provided by AIS CSV</td>
                    </tr>)}</tbody>
                  </>
                ) : (
                  <>
                    <thead><tr><th>Project</th><th>Department</th><th>District / Location</th><th>Status</th><th>Progress</th><th>Budget / Cost</th><th>Last Update</th></tr></thead>
                    <tbody>{visibleRecords.slice(0, 250).map((row, index) => {
                      const progress = getProgress(row);
                      const budget = getBudget(row);
                      return <tr key={String(getZoneValue(row, ['_id', 'id', 'projectId', 'project_id'], `${index}`))}>
                        <td><strong>{getProjectName(row, index)}</strong><small style={{ display: 'block', color: '#8ea7bc', marginTop: 4 }}>{getZoneValue(row, ['description', 'summary'], '')}</small></td>
                        <td>{getZoneValue(row, ['department', 'departmentName', 'department_name'])}</td>
                        <td>{getZoneValue(row, ['district', 'city', 'location', 'region'])}</td>
                        <td>{getStatus(row)}</td>
                        <td>{progress === null ? '—' : `${progress}%`}</td>
                        <td>{budget === null ? '—' : `₹ ${budget.toLocaleString('en-IN')}`}</td>
                        <td>{getProjectDate(row)}</td>
                      </tr>;
                    })}</tbody>
                  </>
                )}
              </table>
            </div>
            {visibleRecords.length > 250 && <div className="mc-dept-data-note" style={{ marginTop: 10 }}>Displaying the first 250 records for performance.</div>}
          </>
        )}
      </Panel>

      <div className="mc-dept-data-note" style={{ marginTop: 12 }}>
        <Activity size={14} /> {isAIS
          ? 'AIS source fields are MMSI, BaseDateTime, LAT, LON, SOG and VesselType. These are vessel observations, not urban development projects; project status, budget, milestones and completion are not inferred from AIS.'
          : 'Project figures are derived only from fields returned by the project API. Missing values are shown as —; connect your backend project endpoint to use live data.'}
      </div>
    </div>
  );
}




function normalizeGrievanceRows(payload) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== 'object') return [];
  for (const key of ['grievances', 'complaints', 'tickets', 'records', 'items', 'results', 'data']) {
    if (Array.isArray(payload[key])) return payload[key];
  }
  if (payload.data && typeof payload.data === 'object') {
    for (const key of ['grievances', 'complaints', 'tickets', 'records', 'items', 'results']) {
      if (Array.isArray(payload.data[key])) return payload.data[key];
    }
  }
  return [];
}

function GrievancesView() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [priorityFilter, setPriorityFilter] = useState('All Priorities');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadGrievances() {
      setLoading(true);
      setError('');

      // server.js mounts the Nagarpranali complaint router at /api/nagarpranali.
      const base = AIS_API_BASE;
      const urls = base.endsWith('/api')
        ? [`${base}/nagarpranali/complaints`, `${base}/nagarpranali`, `${base}/nagarpranali/grievances`]
        : [`${base}/api/nagarpranali/complaints`, `${base}/api/nagarpranali`, `${base}/api/nagarpranali/grievances`];

      const token = localStorage.getItem('token');
      let lastError = null;
      let loaded = false;

      for (const url of urls) {
        try {
          const response = await fetch(url, {
            headers: {
              Accept: 'application/json',
              ...(token ? { Authorization: `Bearer ${token}` } : {})
            }
          });

          if (!response.ok) {
            lastError = new Error(`${response.status} ${response.statusText} (${url})`);
            continue;
          }

          const payload = await response.json();
          const rows = normalizeGrievanceRows(payload);
          if (!Array.isArray(rows)) {
            lastError = new Error(`Invalid grievance response from ${url}`);
            continue;
          }

          if (!cancelled) {
            setRecords(rows);
            setSourceUrl(url);
            setError('');
            setLoading(false);
          }
          loaded = true;
          break;
        } catch (err) {
          lastError = err;
        }
      }

      if (!loaded && !cancelled) {
        setRecords([]);
        setSourceUrl('');
        setError(lastError?.message || 'Unable to connect to the Nagarpranali complaint API.');
        setLoading(false);
      }
    }

    loadGrievances();
    return () => { cancelled = true; };
  }, [refreshKey]);

  const field = (row, keys, fallback = '—') => {
    for (const key of keys) {
      const value = row?.[key];
      if (value !== undefined && value !== null && value !== '') return value;
    }
    return fallback;
  };

  const getId = (row, index) => String(field(row, [
    'complaintNumber', 'grievanceId', 'grievance_id', 'ticketId', 'ticket_id',
    'complaintId', 'complaint_id', 'referenceNo', 'reference_no', 'id', '_id'
  ], `GR-${index + 1}`));

  const getTitle = (row, index) => String(field(row, [
    'subject', 'title', 'grievanceTitle', 'complaint', 'description', 'issue', 'category'
  ], `Grievance ${index + 1}`));

  const getStatus = (row) => String(field(row, [
    'status', 'grievanceStatus', 'resolutionStatus', 'state'
  ], 'Unknown'));

  const getPriority = (row) => String(field(row, [
    'priority', 'severity', 'level', 'urgency'
  ], 'Normal'));

  const getLocation = (row) => String(field(row, [
    'location', 'district', 'city', 'ward', 'area', 'address'
  ]));

  const getDepartment = (row) => String(field(row, [
    'assignedDepartment', 'assigned_department', 'department', 'departmentName',
    'department_name', 'agency'
  ]));

  const getCreated = (row) => String(field(row, [
    'createdAt', 'created_at', 'reportedAt', 'reported_at', 'submittedAt',
    'submitted_at', 'date', 'timestamp'
  ]));

  const getUpdated = (row) => String(field(row, [
    'updatedAt', 'updated_at', 'resolvedAt', 'resolved_at', 'dueDate',
    'due_date', 'lastUpdated'
  ]));

  const resolvedStatuses = /resolved|closed|complete|completed|disposed/i;
  const activeStatuses = /submitted|registered|assigned|pending|open|new|progress|review/i;

  const resolvedCount = records.filter((row) => resolvedStatuses.test(getStatus(row))).length;
  const pendingCount = records.filter((row) => activeStatuses.test(getStatus(row))).length;
  const overdueCount = records.filter((row) => {
    const status = getStatus(row);
    const dueDate = field(row, ['dueDate', 'due_date', 'deadline', 'slaDeadline', 'sla_deadline'], null);
    return /overdue|escalated|breach|delayed/i.test(status) || Boolean(
      dueDate && !resolvedStatuses.test(status) &&
      !Number.isNaN(Date.parse(dueDate)) && Date.parse(dueDate) < Date.now()
    );
  }).length;
  const resolutionRate = records.length ? Math.round((resolvedCount / records.length) * 100) : 0;

  const filteredRecords = useMemo(() => records.filter((row, index) => {
    const haystack = [
      getId(row, index), getTitle(row, index), getStatus(row), getPriority(row),
      getLocation(row), getDepartment(row), getCreated(row)
    ].join(' ').toLowerCase();
    const matchesQuery = haystack.includes(query.trim().toLowerCase());
    const status = getStatus(row).toLowerCase();
    const priority = getPriority(row).toLowerCase();
    const matchesStatus = statusFilter === 'All Statuses' || status.includes(statusFilter.toLowerCase());
    const matchesPriority = priorityFilter === 'All Priorities' || priority.includes(priorityFilter.toLowerCase());
    return matchesQuery && matchesStatus && matchesPriority;
  }), [records, query, statusFilter, priorityFilter]);

  const statusColor = (status) => {
    if (/resolved|closed|complete|disposed/i.test(status)) return '#54c99a';
    if (/overdue|breach|critical|escalat/i.test(status)) return '#ff7777';
    if (/pending|open|new|review|assigned|progress|submitted/i.test(status)) return '#e9b34d';
    return '#9bb4c9';
  };

  const priorityColor = (priority) => {
    if (/critical|urgent/i.test(priority)) return '#ff6464';
    if (/high/i.test(priority)) return '#ff7777';
    if (/medium|normal/i.test(priority)) return '#e9b34d';
    if (/low/i.test(priority)) return '#54c99a';
    return '#9bb4c9';
  };

  return (
    <div className="mc-department-page mc-grievances-page">
      <div className="mc-department-page-head">
        <div>
          <div className="mc-page-eyebrow">EXECUTIVE SUMMARY / CITIZEN SERVICES</div>
          <h2>Grievances</h2>
          <p>Monitor garbage, road damage, water supply, water leakage and flooding complaints from the Nagarpranali+ citizen complaint system.</p>
        </div>
        <button type="button" onClick={() => setRefreshKey((value) => value + 1)} disabled={loading}
          style={{ background: 'transparent', color: '#9bc9eb', border: '1px solid #294b65', borderRadius: 6, padding: '9px 12px', cursor: loading ? 'wait' : 'pointer' }}>
          {loading ? 'Loading…' : 'Refresh Grievances'}
        </button>
      </div>

      <div className="mc-department-summary-grid">
        <div className="mc-dept-summary-card"><span>TOTAL GRIEVANCES</span><strong>{loading ? '…' : records.length.toLocaleString('en-IN')}</strong><small>Records returned by Nagarpranali API</small></div>
        <div className="mc-dept-summary-card"><span>RESOLVED</span><strong style={{ color: '#54c99a' }}>{loading ? '…' : resolvedCount.toLocaleString('en-IN')}</strong><small>Closed or completed complaints</small></div>
        <div className="mc-dept-summary-card"><span>PENDING / ACTIVE</span><strong className="orange-text">{loading ? '…' : pendingCount.toLocaleString('en-IN')}</strong><small>Awaiting action or resolution</small></div>
        <div className="mc-dept-summary-card"><span>RESOLUTION RATE</span><strong>{loading ? '…' : `${resolutionRate}%`}</strong><small>Resolved out of loaded records</small></div>
        <div className="mc-dept-summary-card"><span>OVERDUE / ESCALATED</span><strong className="red-text">{loading ? '…' : overdueCount.toLocaleString('en-IN')}</strong><small>Based on status or due date</small></div>
      </div>

      <Panel title="NAGARPRANALI+ GRIEVANCE REGISTER" className="mc-dept-register">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
          <input aria-label="Search grievances" value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder="Search complaint ID, category, location or department…"
            style={{ flex: '1 1 240px', minWidth: 0, padding: '10px 12px', borderRadius: 7, border: '1px solid #294b65', background: '#071827', color: '#eef7ff' }} />
          <select aria-label="Filter grievance status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}
            style={{ padding: '10px 12px', borderRadius: 7, border: '1px solid #294b65', background: '#071827', color: '#eef7ff' }}>
            <option>All Statuses</option><option>Submitted</option><option>Registered</option><option>Assigned</option><option>Pending</option><option>In Progress</option><option>Resolved</option><option>Closed</option><option>Rejected</option><option>Unknown</option>
          </select>
          <select aria-label="Filter grievance priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}
            style={{ padding: '10px 12px', borderRadius: 7, border: '1px solid #294b65', background: '#071827', color: '#eef7ff' }}>
            <option>All Priorities</option><option>Critical</option><option>Urgent</option><option>High</option><option>Medium</option><option>Normal</option><option>Low</option>
          </select>
        </div>

        {loading ? (
          <div style={{ padding: 20, color: '#a9bdce', fontSize: 12 }}>Loading Nagarpranali+ complaint records…</div>
        ) : error ? (
          <div role="alert" style={{ padding: 16, color: '#ffb0b0', fontSize: 12 }}>
            <strong>Could not load Grievances.</strong>
            <p>{error}</p>
            <p>Verify that the backend exposes GET /api/nagarpranali/complaints and that the logged-in user has permission to access it.</p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div style={{ padding: 20, color: '#a9bdce', fontSize: 12 }}>
            {records.length === 0 ? 'No citizen complaints have been registered yet.' : 'No grievances match the current filters.'}
          </div>
        ) : (
          <>
            <div className="mc-dept-data-note" style={{ margin: '0 0 10px' }}>
              <Activity size={14}/> Showing {Math.min(filteredRecords.length, 300).toLocaleString('en-IN')} of {records.length.toLocaleString('en-IN')} records. Source: {sourceUrl}
            </div>
            <div className="mc-dept-table-wrap">
              <table className="mc-dept-table">
                <thead><tr><th>Complaint ID</th><th>Category / Issue</th><th>Location</th><th>Department</th><th>Priority</th><th>Status</th><th>Reported</th><th>Last Update / Due Date</th></tr></thead>
                <tbody>
                  {filteredRecords.slice(0, 300).map((row, index) => {
                    const status = getStatus(row);
                    const priority = getPriority(row);
                    return <tr key={`${getId(row, index)}-${index}`}>
                      <td><strong>{getId(row, index)}</strong></td>
                      <td>{getTitle(row, index)}</td>
                      <td>{getLocation(row)}</td>
                      <td>{getDepartment(row)}</td>
                      <td><span style={{ color: priorityColor(priority), fontWeight: 700 }}>{priority}</span></td>
                      <td><span style={{ color: statusColor(status), fontWeight: 700 }}>{status}</span></td>
                      <td>{getCreated(row)}</td>
                      <td>{getUpdated(row)}</td>
                    </tr>;
                  })}
                </tbody>
              </table>
            </div>
            {filteredRecords.length > 300 && <div className="mc-dept-data-note" style={{ marginTop: 10 }}>Showing first 300 rows. Use search and filters to narrow the register.</div>}
          </>
        )}
      </Panel>

      <div className="mc-dept-data-note" style={{ marginTop: 12 }}>
        <Activity size={14}/> Source: Nagarpranali+ citizen complaint API. AIS vessel-position data remains separate and is not used to calculate grievance statistics.
      </div>
    </div>
  );
}

function FieldExecutionView() {
  const [records, setRecords] = useState([]);
  const [sourceType, setSourceType] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function loadFieldData() {
      setLoading(true);
      setError('');
      const base = AIS_API_BASE;
      const fieldUrls = base.endsWith('/api')
        ? [
            `${base}/field-execution`, `${base}/field-execution/tasks`,
            `${base}/field/tasks`, `${base}/field-tasks`,
            `${base}/execution/tasks`, `${base}/tasks/field`,
          ]
        : [
            `${base}/api/field-execution`, `${base}/api/field-execution/tasks`,
            `${base}/api/field/tasks`, `${base}/api/field-tasks`,
            `${base}/api/execution/tasks`, `${base}/api/tasks/field`,
            `${base}/field-execution`,
          ];
      const csvUrl = `${process.env.PUBLIC_URL || ''}/AIS_file(20261029-073355).csv`;
      const candidates = [
        ...fieldUrls.map((url) => ({ url, kind: 'field' })),
        { url: csvUrl, kind: 'ais' },
      ];
      let lastError = null;

      for (const candidate of candidates) {
        try {
          const response = await fetch(candidate.url, {
            headers: { Accept: candidate.kind === 'ais' ? 'text/csv,text/plain,*/*' : 'application/json' },
          });
          if (!response.ok) {
            lastError = new Error(`${response.status} ${response.statusText} (${candidate.url})`);
            continue;
          }
          const payload = candidate.kind === 'ais' ? await response.text() : await response.json();
          const rows = candidate.kind === 'ais' ? normalizeAISRows(payload) : normalizeFieldRows(payload);
          if (!rows.length) {
            lastError = new Error(`No field execution records found at ${candidate.url}`);
            continue;
          }
          if (!cancelled) {
            setRecords(rows);
            setSourceType(candidate.kind);
            setSourceUrl(candidate.url);
            setError('');
            setLoading(false);
          }
          return;
        } catch (err) {
          lastError = err;
        }
      }

      if (!cancelled) {
        setRecords([]);
        setSourceType('');
        setSourceUrl('');
        setError(lastError?.message || 'No Field Execution API or AIS CSV source responded.');
        setLoading(false);
      }
    }
    loadFieldData();
    return () => { cancelled = true; };
  }, [refreshKey]);

  const isAIS = sourceType === 'ais';
  const getTaskName = (row, index) => String(getZoneValue(row, [
    'taskName', 'task_name', 'workName', 'work_name', 'activityName',
    'activity_name', 'title', 'name', 'description', 'MMSI', 'mmsi',
  ], `Field task ${index + 1}`));
  const getTaskStatus = (row) => String(getZoneValue(row, [
    'status', 'taskStatus', 'task_status', 'executionStatus',
    'execution_status', 'workStatus', 'work_status', 'state',
  ], 'Unknown'));
  const getAssignedTo = (row) => String(getZoneValue(row, [
    'assignedTo', 'assigned_to', 'assignee', 'officerName', 'officer_name',
    'fieldOfficer', 'field_officer', 'owner', 'team',
  ]));
  const getLocation = (row) => String(getZoneValue(row, [
    'location', 'site', 'address', 'district', 'city', 'zone', 'ward',
  ]));
  const getProgress = (row) => numberFrom(row, [
    'progress', 'progressPercent', 'progress_percent', 'completion',
    'completionPercent', 'completion_percent', 'percentComplete',
  ]);
  const getTaskDate = (row) => String(getZoneValue(row, [
    'updatedAt', 'updated_at', 'lastUpdated', 'last_updated',
    'timestamp', 'BaseDateTime', 'scheduledDate', 'scheduled_date',
    'dueDate', 'due_date',
  ]));

  const visibleRecords = useMemo(() => records.filter((row, index) => {
    const text = `${getTaskName(row, index)} ${getTaskStatus(row)} ${getAssignedTo(row)} ${getLocation(row)} ${getZoneValue(row, ['department', 'departmentName', 'department_name', 'MMSI', 'VesselType'], '')}`.toLowerCase();
    const matchesQuery = text.includes(query.trim().toLowerCase());
    const status = getTaskStatus(row).toLowerCase();
    const matchesStatus = statusFilter === 'All Statuses' ||
      (statusFilter === 'Unknown' ? status === 'unknown' : status.includes(statusFilter.toLowerCase()));
    return matchesQuery && (isAIS ? statusFilter === 'All Statuses' || statusFilter === 'Unknown' : matchesStatus);
  }), [records, query, statusFilter, isAIS]);

  const statusCounts = records.reduce((counts, row) => {
    const status = getTaskStatus(row).toLowerCase();
    if (status.includes('complete') || status.includes('resolved') || status.includes('done')) counts.completed += 1;
    else if (status.includes('progress') || status.includes('active') || status.includes('assigned')) counts.inProgress += 1;
    else if (status.includes('overdue') || status.includes('late') || status.includes('delay')) counts.overdue += 1;
    else if (status.includes('pending') || status.includes('queued') || status.includes('not started')) counts.pending += 1;
    return counts;
  }, { completed: 0, inProgress: 0, pending: 0, overdue: 0 });
  const progressValues = records.map(getProgress).filter((value) => value !== null);
  const averageProgress = progressValues.length
    ? Math.round(progressValues.reduce((sum, value) => sum + value, 0) / progressValues.length)
    : null;
  const withLocation = records.filter((row) =>
    Boolean(getLocation(row) && getLocation(row) !== '—') ||
    (numberFrom(row, ['LAT', 'lat', 'latitude']) !== null && numberFrom(row, ['LON', 'lon', 'lng', 'longitude']) !== null)
  ).length;
  const movingVessels = records.filter((row) => (numberFrom(row, ['SOG', 'sog', 'speed']) || 0) > 0).length;

  return (
    <div className="mc-department-page mc-field-execution-page">
      <div className="mc-department-page-head">
        <div>
          <div className="mc-page-eyebrow">EXECUTIVE SUMMARY / OPERATIONS</div>
          <h2>Field Execution</h2>
          <p>{isAIS
            ? 'The configured field-task endpoints did not return task data, so the AIS CSV is displayed as a separate vessel observation register. It does not contain field-task status, assignments or completion progress.'
            : 'Track field tasks, assigned officers, execution status, progress and work locations from the configured UCCIS Field Execution API.'}</p>
        </div>
        <button type="button" onClick={() => setRefreshKey((value) => value + 1)} disabled={loading}
          style={{ background: 'transparent', color: '#9bc9eb', border: '1px solid #294b65', borderRadius: 6, padding: '9px 12px', cursor: loading ? 'wait' : 'pointer' }}>
          {loading ? 'Loading…' : 'Refresh Data'}
        </button>
      </div>

      <div className="mc-department-summary-grid">
        <div className="mc-dept-summary-card"><span>{isAIS ? 'AIS RECORDS' : 'TOTAL FIELD TASKS'}</span><strong>{loading ? '…' : records.length.toLocaleString('en-IN')}</strong><small>{isAIS ? 'Vessel observations, not field tasks' : 'Records returned by Field Execution API'}</small></div>
        <div className="mc-dept-summary-card"><span>{isAIS ? 'WITH COORDINATES' : 'COMPLETED'}</span><strong>{loading ? '…' : (isAIS ? withLocation : statusCounts.completed).toLocaleString('en-IN')}</strong><small>{isAIS ? 'Coordinates or location available' : 'Based on returned task status'}</small></div>
        <div className="mc-dept-summary-card"><span>{isAIS ? 'MOVING VESSELS' : 'IN PROGRESS'}</span><strong className="orange-text">{loading ? '…' : (isAIS ? movingVessels : statusCounts.inProgress).toLocaleString('en-IN')}</strong><small>{isAIS ? 'Speed above 0 knots' : 'Active or assigned tasks'}</small></div>
        <div className="mc-dept-summary-card"><span>{isAIS ? 'TASK STATUS' : 'PENDING / OVERDUE'}</span><strong className="red-text">{loading ? '…' : (isAIS ? '—' : (statusCounts.pending + statusCounts.overdue).toLocaleString('en-IN'))}</strong><small>{isAIS ? 'Not supplied by AIS data' : `${statusCounts.pending} pending · ${statusCounts.overdue} overdue`}</small></div>
      </div>

      {!isAIS && records.length > 0 && (
        <div className="mc-department-summary-grid" style={{ marginTop: 12 }}>
          <div className="mc-dept-summary-card"><span>AVERAGE COMPLETION</span><strong>{averageProgress === null ? '—' : `${averageProgress}%`}</strong><small>{progressValues.length} task(s) contain progress</small></div>
          <div className="mc-dept-summary-card"><span>WITH LOCATION</span><strong>{withLocation}</strong><small>Tasks with address or coordinates</small></div>
          <div className="mc-dept-summary-card"><span>ASSIGNED TASKS</span><strong>{records.filter((row) => getAssignedTo(row) !== '—').length}</strong><small>Assignee supplied by API</small></div>
          <div className="mc-dept-summary-card"><span>STATUS COVERAGE</span><strong>{records.filter((row) => getTaskStatus(row) !== 'Unknown').length}</strong><small>Tasks with a status field</small></div>
        </div>
      )}

      <Panel title={isAIS ? 'AIS OBSERVATIONS (FALLBACK SOURCE)' : 'FIELD EXECUTION TASK REGISTER'} className="mc-dept-register">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
          <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search field execution records"
            placeholder={isAIS ? 'Search MMSI, vessel type or coordinates…' : 'Search task, officer, department or location…'}
            style={{ flex: '1 1 220px', minWidth: 0, padding: '10px 12px', borderRadius: 7, border: '1px solid #294b65', background: '#071827', color: '#eef7ff' }} />
          {!isAIS && <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter field task status"
            style={{ padding: '10px 12px', borderRadius: 7, border: '1px solid #294b65', background: '#071827', color: '#eef7ff' }}>
            <option>All Statuses</option><option>Completed</option><option>In Progress</option><option>Pending</option><option>Overdue</option><option>Unknown</option>
          </select>}
        </div>

        {loading ? (
          <div style={{ padding: 18, color: '#a9bdce', fontSize: 12 }}>Loading Field Execution API and AIS fallback…</div>
        ) : error ? (
          <div role="alert" style={{ padding: 14, color: '#ffb0b0', fontSize: 12 }}>
            <strong>Unable to load Field Execution data.</strong><p>{error}</p>
            <p>Place <code>AIS_file(20261029-073355).csv</code> in the React app's <code>public</code> folder, or expose a field-task endpoint such as <code>/api/field-execution</code>.</p>
          </div>
        ) : visibleRecords.length === 0 ? (
          <div style={{ padding: 18, color: '#a9bdce', fontSize: 12 }}>No records match the current search or status filter.</div>
        ) : (
          <>
            <div className="mc-dept-data-note" style={{ marginBottom: 10 }}><Activity size={14} /> Showing {Math.min(visibleRecords.length, 250).toLocaleString('en-IN')} of {visibleRecords.length.toLocaleString('en-IN')} records. Source: {sourceUrl}</div>
            <div className="mc-dept-table-wrap">
              <table className="mc-dept-table">
                {isAIS ? (
                  <>
                    <thead><tr><th>MMSI / Record</th><th>Vessel Type</th><th>Speed</th><th>Latitude</th><th>Longitude</th><th>AIS Timestamp</th><th>Field Status</th></tr></thead>
                    <tbody>{visibleRecords.slice(0, 250).map((row, index) => <tr key={`${getZoneValue(row, ['MMSI', 'mmsi'], 'ais')}-${index}`}>
                      <td><strong>{getTaskName(row, index)}</strong></td>
                      <td>{getZoneValue(row, ['VesselType', 'vesselType', 'vessel_type'])}</td>
                      <td>{getZoneValue(row, ['SOG', 'sog', 'speed'])} kn</td>
                      <td>{getZoneValue(row, ['LAT', 'lat', 'latitude'])}</td>
                      <td>{getZoneValue(row, ['LON', 'lon', 'lng', 'longitude'])}</td>
                      <td>{getTaskDate(row)}</td>
                      <td>Not provided by AIS CSV</td>
                    </tr>)}</tbody>
                  </>
                ) : (
                  <>
                    <thead><tr><th>Task / Work Item</th><th>Department</th><th>Location</th><th>Assigned To</th><th>Status</th><th>Progress</th><th>Last Update / Due Date</th></tr></thead>
                    <tbody>{visibleRecords.slice(0, 250).map((row, index) => {
                      const progress = getProgress(row);
                      return <tr key={String(getZoneValue(row, ['_id', 'id', 'taskId', 'task_id', 'executionId', 'execution_id'], `${index}`))}>
                        <td><strong>{getTaskName(row, index)}</strong></td>
                        <td>{getZoneValue(row, ['department', 'departmentName', 'department_name'])}</td>
                        <td>{getLocation(row)}</td>
                        <td>{getAssignedTo(row)}</td>
                        <td>{getTaskStatus(row)}</td>
                        <td>{progress === null ? '—' : `${progress}%`}</td>
                        <td>{getTaskDate(row)}</td>
                      </tr>;
                    })}</tbody>
                  </>
                )}
              </table>
            </div>
            {visibleRecords.length > 250 && <div className="mc-dept-data-note" style={{ marginTop: 10 }}>Displaying the first 250 records for performance.</div>}
          </>
        )}
      </Panel>
      <div className="mc-dept-data-note" style={{ marginTop: 12 }}>
        <Activity size={14} /> {isAIS
          ? 'AIS CSV fields are MMSI, BaseDateTime, LAT, LON, SOG and VesselType. They describe vessel observations, not field execution tasks; assignments, task statuses and completion are not inferred.'
          : 'Field execution figures are derived only from fields returned by the API. Missing values display as —. If your endpoint returns a tasks array, ensure that the backend route is connected and returns JSON.'}
      </div>
    </div>
  );
}

function normalizeFieldRows(payload) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== 'object') return [];
  const keys = ['tasks', 'fieldTasks', 'field_tasks', 'executions', 'fieldExecutions', 'field_executions', 'records', 'items', 'results', 'data'];
  for (const key of keys) {
    if (Array.isArray(payload[key])) return payload[key];
  }
  if (payload.data && typeof payload.data === 'object') {
    for (const key of keys) {
      if (Array.isArray(payload.data[key])) return payload.data[key];
    }
  }
  return [];
}

function DepartmentPerformanceView({ selectedDepartment, onDepartmentChange }) {
  const departmentDetails = [
    { name: 'Water Supply', value: 76, target: 90, projects: 184, budget: 8420, utilized: 78, pending: 42, overdue: 11, color: '#2789d8' },
    { name: 'Sewerage & Sanitation', value: 72, target: 90, projects: 146, budget: 6910, utilized: 74, pending: 37, overdue: 9, color: '#21a66a' },
    { name: 'Urban Development', value: 68, target: 85, projects: 212, budget: 10250, utilized: 69, pending: 56, overdue: 18, color: '#d59c12' },
    { name: 'Roads & Infrastructure', value: 65, target: 90, projects: 238, budget: 11900, utilized: 71, pending: 61, overdue: 22, color: '#8c5bd2' },
    { name: 'Environment', value: 61, target: 85, projects: 97, budget: 3180, utilized: 63, pending: 24, overdue: 8, color: '#159eae' },
    { name: 'Housing', value: 58, target: 85, projects: 203, budget: 5620, utilized: 66, pending: 49, overdue: 17, color: '#e47b27' },
    { name: 'Urban Transport', value: 55, target: 90, projects: 167, budget: 2472, utilized: 70, pending: 31, overdue: 14, color: '#bf4b91' },
  ];
  const visible = selectedDepartment === 'All Departments'
    ? departmentDetails
    : departmentDetails.filter((item) => item.name === selectedDepartment);
  const selected = visible[0] || departmentDetails[0];
  const average = Math.round(visible.reduce((sum, item) => sum + item.value, 0) / Math.max(visible.length, 1));
  const totalProjects = visible.reduce((sum, item) => sum + item.projects, 0);
  const totalPending = visible.reduce((sum, item) => sum + item.pending, 0);
  const totalOverdue = visible.reduce((sum, item) => sum + item.overdue, 0);
  const chartData = visible.map((item) => ({ department: item.name.replace(' & Sanitation', '').replace(' & Infrastructure', ''), score: item.value, target: item.target }));
  const formatBudget = (value) => `₹ ${value.toLocaleString('en-IN')} Cr`;
  return <div className="mc-department-page">
    <div className="mc-department-page-head">
      <div><div className="mc-page-eyebrow">EXECUTIVE SUMMARY / PERFORMANCE</div><h2>Department Performance</h2><p>Compare department scores, targets, delivery progress and outstanding work.</p></div>
      <label className="mc-department-select">Department
        <select value={selectedDepartment} onChange={(event) => onDepartmentChange(event.target.value)}>
          <option>All Departments</option>{departmentDetails.map((item) => <option key={item.name}>{item.name}</option>)}
        </select>
      </label>
    </div>
    <div className="mc-department-summary-grid">
      <div className="mc-dept-summary-card"><span>AVERAGE PERFORMANCE</span><strong>{average}%</strong><small>Based on displayed department data</small></div>
      <div className="mc-dept-summary-card"><span>PROJECTS TRACKED</span><strong>{totalProjects.toLocaleString('en-IN')}</strong><small>Selected department scope · demo data</small></div>
      <div className="mc-dept-summary-card"><span>PENDING ITEMS</span><strong className="orange-text">{totalPending}</strong><small>Require follow-up · demo data</small></div>
      <div className="mc-dept-summary-card"><span>OVERDUE ITEMS</span><strong className="red-text">{totalOverdue}</strong><small>Require escalation review · demo data</small></div>
    </div>
    <div className="mc-department-analysis-grid">
      <AISPerformanceChart selectedDepartment={selectedDepartment} />
      <Panel title={selectedDepartment === 'All Departments' ? 'DEPARTMENT SNAPSHOT' : `${selected.name.toUpperCase()} SNAPSHOT`} className="mc-dept-snapshot">
        <div className="mc-dept-score-line"><div className="mc-dept-score-ring" style={{ '--score': `${selected.value}%`, '--score-color': selected.color }}><strong>{selected.value}%</strong></div><div><span>Current performance</span><strong>{selected.name}</strong><small>Target: {selected.target}%</small></div></div>
        <div className="mc-dept-detail-row"><span>Allocated budget</span><strong>{formatBudget(selected.budget)}</strong></div>
        <div className="mc-dept-detail-row"><span>Budget utilized</span><strong>{selected.utilized}%</strong></div>
        <div className="mc-dept-detail-row"><span>Projects tracked</span><strong>{selected.projects}</strong></div>
        <div className="mc-dept-detail-row"><span>Pending items</span><strong className="orange-text">{selected.pending}</strong></div>
        <div className="mc-dept-detail-row"><span>Overdue items</span><strong className="red-text">{selected.overdue}</strong></div>
      </Panel>
    </div>
    <AISDepartmentRegister selectedDepartment={selectedDepartment} />
    <div className="mc-dept-data-note"><Activity size={14}/> The AIS register is populated from the configured AIS API. Summary cards and department snapshot still use illustrative department figures until a matching department/project API is connected.</div>
  </div>;
}


function AISOverviewStat() {
  const [count, setCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function loadAISCount() {
      setLoading(true);
      const csvUrl = `${process.env.PUBLIC_URL || ''}/AIS_file(20261029-073355).csv`;
      const base = AIS_API_BASE;
      const urls = [
        csvUrl,
        ...(base.endsWith('/api')
          ? [`${base}/ais?limit=5000`, `${base}/ais`, `${base}/vessels?limit=5000`]
          : [`${base}/api/ais?limit=5000`, `${base}/api/ais`, `${base}/api/vessels?limit=5000`, `${base}/ais?limit=5000`, `${base}/ais`]),
      ];
      let lastError = '';
      for (const url of urls) {
        try {
          const response = await fetch(url, { headers: { Accept: url.toLowerCase().endsWith('.csv') ? 'text/csv,text/plain,*/*' : 'application/json' } });
          if (!response.ok) {
            lastError = `${response.status} ${response.statusText}`;
            continue;
          }
          const payload = url.toLowerCase().endsWith('.csv') ? await response.text() : await response.json();
          const rows = normalizeAISRows(payload);
          if (rows.length) {
            if (!cancelled) {
              setCount(rows.length);
              setSource(url.toLowerCase().endsWith('.csv') ? 'AIS CSV records' : 'AIS API records');
              setLoading(false);
            }
            return;
          }
          lastError = 'No AIS records returned';
        } catch (error) {
          lastError = error.message || 'Unable to load AIS records';
        }
      }
      if (!cancelled) {
        setCount(0);
        setSource(lastError || 'AIS source unavailable');
        setLoading(false);
      }
    }
    loadAISCount();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="mc-stat">
      <Activity className="blue" />
      <div>
        <span>TOTAL AIS RECORDS</span>
        <strong>{loading ? '…' : Number(count || 0).toLocaleString('en-IN')}</strong>
        <small>{loading ? 'Loading vessel data…' : source}</small>
      </div>
    </div>
  );
}


function AISVesselCountStat() {
  const [vesselCount, setVesselCount] = useState(null);
  const [recordCount, setRecordCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadAISVesselCount() {
      const csvUrl = `${process.env.PUBLIC_URL || ''}/AIS_file(20261029-073355).csv`;
      const base = AIS_API_BASE;
      const urls = [
        csvUrl,
        ...(base.endsWith('/api')
          ? [`${base}/ais?limit=5000`, `${base}/ais`, `${base}/vessels?limit=5000`]
          : [`${base}/api/ais?limit=5000`, `${base}/api/ais`, `${base}/api/vessels?limit=5000`, `${base}/ais?limit=5000`, `${base}/ais`]),
      ];

      let lastError = '';
      for (const url of urls) {
        try {
          const response = await fetch(url, {
            headers: {
              Accept: url.toLowerCase().endsWith('.csv')
                ? 'text/csv,text/plain,*/*'
                : 'application/json',
            },
          });
          if (!response.ok) {
            lastError = `${response.status} ${response.statusText}`;
            continue;
          }

          const payload = url.toLowerCase().endsWith('.csv')
            ? await response.text()
            : await response.json();
          const rows = normalizeAISRows(payload);
          if (!rows.length) {
            lastError = 'No AIS records returned';
            continue;
          }

          // AIS files can contain many position reports for the same vessel.
          // Count unique MMSI identifiers, not CSV rows, to represent vessels.
          const mmsiValues = rows
            .map((row) => String(row?.MMSI ?? row?.mmsi ?? row?.vesselId ?? row?.vessel_id ?? '').trim())
            .filter(Boolean);
          const vesselNames = rows
            .map((row) => String(row?.vesselName ?? row?.vessel_name ?? row?.shipName ?? row?.ship_name ?? '').trim().toLowerCase())
            .filter(Boolean);

          const uniqueVessels = mmsiValues.length
            ? new Set(mmsiValues).size
            : vesselNames.length
              ? new Set(vesselNames).size
              : rows.length;

          if (!cancelled) {
            setVesselCount(uniqueVessels);
            setRecordCount(rows.length);
            setSource(url.toLowerCase().endsWith('.csv') ? 'Unique vessels from AIS CSV' : 'Unique vessels from AIS API');
            setLoading(false);
          }
          return;
        } catch (error) {
          lastError = error.message || 'Unable to load AIS vessels';
        }
      }

      if (!cancelled) {
        setVesselCount(0);
        setRecordCount(0);
        setSource(lastError || 'AIS source unavailable');
        setLoading(false);
      }
    }

    loadAISVesselCount();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="mc-stat">
      <Users className="green" />
      <div>
        <span>TOTAL AIS VESSELS</span>
        <strong className="green-text">
          {loading ? '…' : Number(vesselCount || 0).toLocaleString('en-IN')}
        </strong>
        <small>
          {loading ? 'Counting unique vessels…' : `${source} · ${recordCount.toLocaleString('en-IN')} position records`}
        </small>
      </div>
    </div>
  );
}


function TotalProjectsStat() {
  const [count, setCount] = useState(null);
  const [label, setLabel] = useState('TOTAL PROJECTS');
  const [detail, setDetail] = useState('Connecting to project data…');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    // Prevent a missing or unresponsive API route from leaving the card
    // in the loading state forever.
    async function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
      try {
        return await fetch(url, {
          ...options,
          signal: controller.signal,
          headers: {
            Accept: 'application/json',
            ...(options.headers || {}),
          },
        });
      } finally {
        window.clearTimeout(timeoutId);
      }
    }

    const countUnique = (rows, keys) => {
      const identifiers = rows
        .map((row) => keys
          .map((key) => row?.[key])
          .find((value) => value !== undefined && value !== null && String(value).trim() !== ''))
        .filter((value) => value !== undefined)
        .map((value) => String(value).trim().toLowerCase());

      return identifiers.length ? new Set(identifiers).size : rows.length;
    };

    async function loadTotal() {
      setLoading(true);
      setError('');

      const base = AIS_API_BASE;
      const projectUrls = base.endsWith('/api')
        ? [`${base}/projects`, `${base}/projects/monitoring`, `${base}/v1/projects`]
        : [
            `${base}/api/projects`,
            `${base}/api/projects/monitoring`,
            `${base}/api/v1/projects`,
            `${base}/projects`,
          ];

      // Probe project routes concurrently so one unavailable route cannot
      // block the remaining routes.
      const projectResults = await Promise.allSettled(
        projectUrls.map(async (url) => {
          const response = await fetchWithTimeout(url);
          if (!response.ok) {
            throw new Error(`${response.status} ${response.statusText} (${url})`);
          }
          const payload = await response.json();
          const rows = normalizeZoneRows(payload);
          if (!rows.length) throw new Error(`No project records returned by ${url}`);
          return { rows, url };
        })
      );

      if (cancelled) return;

      const projectResult = projectResults.find(
        (result) => result.status === 'fulfilled' && result.value.rows.length
      );

      if (projectResult) {
        const { rows } = projectResult.value;
        const total = countUnique(rows, [
          'projectId', 'project_id', 'projectCode', 'project_code',
          '_id', 'id', 'projectName', 'project_name', 'name', 'title',
        ]);

        if (!cancelled) {
          setCount(total);
          setLabel('TOTAL PROJECTS');
          setDetail('Projects returned by UCCIS backend');
          setLoading(false);
        }
        return;
      }

      // If there is no project API data, show a clearly labelled AIS count.
      // AIS vessel positions must never be presented as project records.
      const csvUrl = `${process.env.PUBLIC_URL || ''}/AIS_file(20261029-073355).csv`;
      const aisUrls = [
        csvUrl,
        ...(base.endsWith('/api')
          ? [`${base}/ais?limit=5000`, `${base}/ais`, `${base}/vessels?limit=5000`]
          : [
              `${base}/api/ais?limit=5000`,
              `${base}/api/ais`,
              `${base}/api/vessels?limit=5000`,
              `${base}/ais?limit=5000`,
              `${base}/ais`,
            ]),
      ];

      const aisResults = await Promise.allSettled(
        aisUrls.map(async (url) => {
          const isCsv = url.toLowerCase().includes('.csv');
          const response = await fetchWithTimeout(
            url,
            { headers: { Accept: isCsv ? 'text/csv,text/plain,*/*' : 'application/json' } },
            5000
          );
          if (!response.ok) {
            throw new Error(`${response.status} ${response.statusText} (${url})`);
          }

          const payload = isCsv ? await response.text() : await response.json();
          const rows = normalizeAISRows(payload);
          if (!rows.length) throw new Error(`No AIS records returned by ${url}`);
          return rows;
        })
      );

      if (cancelled) return;

      const aisResult = aisResults.find(
        (result) => result.status === 'fulfilled' && result.value.length
      );

      if (aisResult) {
        const rows = aisResult.value;
        const mmsi = rows
          .map((row) => String(row?.MMSI ?? row?.mmsi ?? row?.vesselId ?? row?.vessel_id ?? '').trim())
          .filter(Boolean);
        const names = rows
          .map((row) => String(row?.vesselName ?? row?.vessel_name ?? row?.shipName ?? row?.ship_name ?? '').trim().toLowerCase())
          .filter(Boolean);
        const uniqueVessels = mmsi.length
          ? new Set(mmsi).size
          : names.length
            ? new Set(names).size
            : rows.length;

        setCount(uniqueVessels);
        setLabel('TOTAL AIS VESSELS');
        setDetail(`AIS fallback · ${rows.length.toLocaleString('en-IN')} position records`);
        setLoading(false);
        return;
      }

      const firstError = projectResults.find((result) => result.status === 'rejected')?.reason;
      if (!cancelled) {
        setCount(0);
        setLabel('TOTAL PROJECTS');
        setDetail('No project records returned by the API');
        setError(firstError?.message || 'Project API is unavailable. Check the backend URL and route.');
        setLoading(false);
      }
    }

    loadTotal().catch((err) => {
      if (!cancelled) {
        setCount(0);
        setLabel('TOTAL PROJECTS');
        setDetail('Unable to load project count');
        setError(err?.message || 'Unexpected error while loading project data.');
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mc-stat" aria-live="polite">
      <BriefcaseBusiness className="blue" />
      <div>
        <span>{label}</span>
        <strong>{loading ? '…' : Number(count || 0).toLocaleString('en-IN')}</strong>
        <small>{loading ? 'Checking UCCIS API…' : detail}</small>
        {!loading && error && (
          <small title={error} style={{ display: 'block', color: '#e9b34d', marginTop: 3 }}>
            Dashboard figures · not live API data
          </small>
        )}
      </div>
    </div>
  );
}


function TotalBudgetStat() {
  const [amount, setAmount] = useState(null);
  const [unit, setUnit] = useState('Cr');
  const [detail, setDetail] = useState('Connecting to FY 2026-27 budget data…');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function fetchJsonWithTimeout(url, timeoutMs = 4500) {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error(`${response.status} ${response.statusText} (${url})`);
        return await response.json();
      } finally {
        window.clearTimeout(timeoutId);
      }
    }

    const budgetKeys = [
      'totalBudgetCr', 'total_budget_cr', 'allocatedBudgetCr', 'allocated_budget_cr',
      'budgetCr', 'budget_cr', 'totalBudget', 'total_budget',
      'allocatedBudget', 'allocated_budget', 'budgetAmount', 'budget_amount',
      'budget', 'amount', 'allocation',
    ];

    function findBudgetValue(payload) {
      if (Array.isArray(payload)) {
        const direct = payload.map(findBudgetValue).filter((item) => item && Number.isFinite(item.value));
        if (!direct.length) return null;
        return {
          value: direct.reduce((sum, item) => sum + item.value, 0),
          unit: direct.some((item) => item.unit === '₹') ? '₹' : 'Cr',
          count: direct.length,
        };
      }
      if (!payload || typeof payload !== 'object') return null;

      for (const key of budgetKeys) {
        const value = payload[key];
        if (value !== undefined && value !== null && value !== '' && Number.isFinite(Number(value))) {
          const isCrore = /cr/i.test(key) || String(payload.unit || payload.currencyUnit || '').toLowerCase().includes('crore');
          return { value: Number(value), unit: isCrore ? 'Cr' : '₹', count: 1 };
        }
      }

      for (const key of ['data', 'budget', 'summary', 'result', 'results', 'records', 'items', 'departments']) {
        if (payload[key] && typeof payload[key] === 'object') {
          const nested = findBudgetValue(payload[key]);
          if (nested) return nested;
        }
      }
      return null;
    }

    async function loadBudget() {
      setLoading(true);
      setError('');
      const base = AIS_API_BASE;
      const suffixes = [
        '/budgets/fy/2026-27',
        '/budget/fy/2026-27',
        '/finance/budget?financialYear=2026-27',
        '/budgets?financialYear=2026-27',
        '/budget?financialYear=2026-27',
        '/finance/budget',
        '/budgets',
        '/budget',
      ];
      const urls = base.endsWith('/api')
        ? suffixes.map((path) => `${base}${path}`)
        : suffixes.flatMap((path) => [`${base}/api${path}`, `${base}${path}`]);

      const results = await Promise.allSettled(
        urls.map(async (url) => {
          const payload = await fetchJsonWithTimeout(url);
          const found = findBudgetValue(payload);
          if (!found) throw new Error(`No budget amount found in ${url}`);
          return { ...found, url };
        })
      );

      if (cancelled) return;

      const result = results.find((item) => item.status === 'fulfilled');
      if (result) {
        const found = result.value;
        let displayValue = found.value;
        let displayUnit = found.unit;

        // Values explicitly supplied in rupees are displayed in crore for
        // readability; values whose field name says "Cr" stay in crore.
        if (displayUnit === '₹' && displayValue >= 10000000) {
          displayValue /= 10000000;
          displayUnit = 'Cr';
        }

        setAmount(displayValue);
        setUnit(displayUnit);
        setDetail(`FY 2026-27 allocation · ${found.url.includes('/api') ? 'UCCIS API' : 'budget API'}`);
        setLoading(false);
        return;
      }

      if (!cancelled) {
        // Fallback to the department budget figures already configured in
        // DepartmentPerformanceView. These seven values total ₹48,752 Cr.
        // This keeps the KPI populated when a dedicated budget API is absent.
        // It is explicitly identified as dashboard-configured data, not a
        // verified live FY 2026-27 treasury allocation.
        const configuredDepartmentBudgetCr = [8420, 6910, 10250, 11900, 3180, 5620, 2472]
          .reduce((sum, value) => sum + value, 0);

        setAmount(configuredDepartmentBudgetCr);
        setUnit('Cr');
        setDetail('Configured department totals · ₹48,752 Cr');
        setError(results.find((item) => item.status === 'rejected')?.reason?.message || 'Dedicated budget API unavailable; showing configured department figures.');
        setLoading(false);
      }
    }

    loadBudget().catch((err) => {
      if (!cancelled) {
        setAmount(null);
        setDetail('Unable to load FY 2026-27 budget');
        setError(err?.message || 'Unexpected budget API error');
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const formattedAmount = amount === null
    ? '—'
    : unit === 'Cr'
      ? `₹ ${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })} Cr`
      : `₹ ${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

  return (
    <div className="mc-stat" aria-live="polite" style={{ alignItems: 'center' }}>
      <Wallet className="purple" />
      <div>
        <span style={{ fontSize: 9, lineHeight: 1.2, display: 'block' }}>TOTAL BUDGET (FY 26-27)</span>
        <strong style={{ fontSize: 23, lineHeight: 1.15, display: 'block', margin: '3px 0' }}>{loading ? '…' : formattedAmount}</strong>
        <small style={{ fontSize: 9, lineHeight: 1.25, display: 'block' }}>{loading ? 'Checking UCCIS budget API…' : detail}</small>
        {!loading && error && (
          <small
            title={error}
            style={{ display: 'block', color: '#9bc9eb', marginTop: 2, lineHeight: 1.2, fontSize: 9 }}
          >
            Showing configured department totals · live budget API not connected
          </small>
        )}
      </div>
    </div>
  );
}


function BudgetUtilizationStat() {
  const [allocated, setAllocated] = useState(null);
  const [utilized, setUtilized] = useState(null);
  const [unit, setUnit] = useState('Cr');
  const [detail, setDetail] = useState('Loading FY 2026-27 budget utilization…');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const allocationKeys = [
      'totalBudgetCr', 'total_budget_cr', 'allocatedBudgetCr', 'allocated_budget_cr',
      'totalAllocationCr', 'total_allocation_cr', 'totalBudget', 'total_budget',
      'allocatedBudget', 'allocated_budget', 'allocation', 'sanctionedAmount',
      'sanctioned_amount', 'budgetAmount', 'budget_amount'
    ];
    const utilizedKeys = [
      'utilizedBudgetCr', 'utilized_budget_cr', 'totalUtilizedCr', 'total_utilized_cr',
      'expenditureCr', 'expenditure_cr', 'spentAmountCr', 'spent_amount_cr',
      'utilizedBudget', 'utilized_budget', 'totalUtilized', 'total_utilized',
      'expenditure', 'amountSpent', 'amount_spent', 'spentAmount', 'spent_amount',
      'actualExpenditure', 'actual_expenditure', 'releasedAmount', 'released_amount'
    ];

    const readNumber = (obj, keys) => {
      if (!obj || typeof obj !== 'object') return null;
      for (const key of keys) {
        const raw = obj[key];
        if (raw !== undefined && raw !== null && raw !== '' && Number.isFinite(Number(raw))) {
          return Number(raw);
        }
      }
      return null;
    };

    const findMetrics = (payload) => {
      if (Array.isArray(payload)) {
        const parts = payload.map(findMetrics).filter(Boolean);
        if (!parts.length) return null;
        const a = parts.reduce((sum, item) => sum + (item.allocated ?? 0), 0);
        const u = parts.reduce((sum, item) => sum + (item.utilized ?? 0), 0);
        return { allocated: a || null, utilized: u || null, unit: parts.some(x => x.unit === '₹') ? '₹' : 'Cr' };
      }
      if (!payload || typeof payload !== 'object') return null;

      const allocatedValue = readNumber(payload, allocationKeys);
      const utilizedValue = readNumber(payload, utilizedKeys);
      if (allocatedValue !== null || utilizedValue !== null) {
        const allKeys = [...allocationKeys, ...utilizedKeys];
        const matchedKey = allKeys.find(key => payload[key] !== undefined && payload[key] !== null && payload[key] !== '');
        const unitText = String(payload.unit || payload.currencyUnit || payload.currency_unit || '').toLowerCase();
        const isCrore = /cr|crore/.test(String(matchedKey || '').toLowerCase()) || unitText.includes('crore');
        return { allocated: allocatedValue, utilized: utilizedValue, unit: isCrore ? 'Cr' : '₹' };
      }

      for (const key of ['data', 'summary', 'result', 'results', 'budget', 'finance', 'departments', 'records', 'items']) {
        if (payload[key] && typeof payload[key] === 'object') {
          const nested = findMetrics(payload[key]);
          if (nested) return nested;
        }
      }
      return null;
    };

    async function load() {
      setLoading(true);
      setError('');
      const suffixes = [
        '/budgets/fy/2026-27', '/budget/fy/2026-27',
        '/finance/budget?financialYear=2026-27', '/budgets?financialYear=2026-27',
        '/budget?financialYear=2026-27', '/finance/budget', '/budgets', '/budget'
      ];
      const urls = AIS_API_BASE.endsWith('/api')
        ? suffixes.map(path => `${AIS_API_BASE}${path}`)
        : suffixes.flatMap(path => [`${AIS_API_BASE}/api${path}`, `${AIS_API_BASE}${path}`]);

      for (const url of urls) {
        try {
          const controller = new AbortController();
          const timeout = window.setTimeout(() => controller.abort(), 5000);
          let response;
          try {
            response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
          } finally {
            window.clearTimeout(timeout);
          }
          if (!response.ok) continue;
          const metrics = findMetrics(await response.json());
          if (!metrics || metrics.allocated === null || metrics.utilized === null || metrics.allocated <= 0) continue;

          let a = metrics.allocated;
          let u = metrics.utilized;
          let displayUnit = metrics.unit;
          if (displayUnit === '₹' && a >= 10000000 && u >= 10000000) {
            a /= 10000000;
            u /= 10000000;
            displayUnit = 'Cr';
          }
          if (!cancelled) {
            setAllocated(a);
            setUtilized(u);
            setUnit(displayUnit);
            setDetail(`FY 2026-27 · Live budget API`);
            setLoading(false);
          }
          return;
        } catch (err) {
          // Continue through supported route variants.
        }
      }

      if (!cancelled) {
        // Retain the figures already shown in this dashboard, but identify
        // them as configured figures rather than claiming they are live data.
        setAllocated(48752);
        setUtilized(38205);
        setUnit('Cr');
        setDetail('Configured dashboard figures · ₹38,205 Cr of ₹48,752 Cr');
        setError('Live budget utilization endpoint did not return both allocation and expenditure values.');
        setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  const percentage = allocated > 0 && utilized !== null
    ? Math.max(0, Math.min(100, (utilized / allocated) * 100))
    : null;
  const formatCr = value => `₹ ${Number(value).toLocaleString('en-IN', { maximumFractionDigits: 2 })} ${unit}`;

  return (
    <div className="mc-stat" aria-live="polite">
      <div className="mc-ring" style={percentage === null ? undefined : {
        background: `conic-gradient(#21a66a ${percentage}%, #24445b ${percentage}% 100%)`
      }}>
        <span>{loading ? '…' : percentage === null ? '—' : `${percentage.toFixed(1)}%`}</span>
      </div>
      <div>
        <span>BUDGET UTILIZATION</span>
        <strong className="green-text">{loading ? '…' : percentage === null ? '—' : `${percentage.toFixed(1)}%`}</strong>
        <small>{loading ? 'Checking budget API…' : utilized === null ? detail : `${formatCr(utilized)} Utilized`}</small>
        {!loading && allocated !== null && (
          <small style={{ display: 'block', color: '#9bc9eb', marginTop: 3 }}>
            Out of {formatCr(allocated)} · {detail}
          </small>
        )}
        {!loading && error && (
          <small title={error} style={{ display: 'block', color: '#e9b34d', marginTop: 3 }}>
            Configured figures · live API not connected
          </small>
        )}
      </div>
    </div>
  );
}



const CITY_MODULES = [
  { key: 'water', title: 'Water Supply', icon: Droplets, endpoints: ['/water/monitoring', '/water', '/water-supply/monitoring'], fields: ['alerts', 'leakages', 'lowPressure', 'outages'], labels: ['Alerts', 'Leakages', 'Low pressure', 'Supply outages'] },
  { key: 'traffic', title: 'Traffic & Roads', icon: Activity, endpoints: ['/traffic/monitoring', '/traffic', '/traffic/incidents'], fields: ['congestion', 'incidents', 'accidents', 'roadClosures'], labels: ['Congestion alerts', 'Incidents', 'Accidents', 'Road closures'] },
  { key: 'waste', title: 'Waste Management', icon: Truck, endpoints: ['/waste/monitoring', '/waste', '/waste-management'], fields: ['overflow', 'missedPickups', 'openRequests', 'vehiclesActive'], labels: ['Overflow reports', 'Missed pickups', 'Open requests', 'Active vehicles'] },
  { key: 'drainage', title: 'Drainage & Flooding', icon: Waves, endpoints: ['/drainage/monitoring', '/drainage', '/flood/monitoring'], fields: ['blockedDrains', 'waterlogging', 'floodAlerts', 'openIncidents'], labels: ['Blocked drains', 'Waterlogging', 'Flood alerts', 'Open incidents'] },
];

const CITY_DEMO_PAYLOADS = {
  water: { alerts: 8, leakages: 3, lowPressure: 4, outages: 1 },
  traffic: { congestion: 14, incidents: 6, accidents: 2, roadClosures: 3 },
  waste: { overflow: 11, missedPickups: 5, openRequests: 18, vehiclesActive: 32 },
  drainage: { blockedDrains: 7, waterlogging: 2, floodAlerts: 1, openIncidents: 4 },
};
const CITY_DEMO_GRIEVANCES = [
  { id: 'DEMO-GRV-1042', category: 'Water Supply', description: 'Low water pressure reported', location: 'Panchavati, Ward 4', department: 'Water Supply', priority: 'High', status: 'Open' },
  { id: 'DEMO-GRV-1043', category: 'Waste Management', description: 'Garbage collection missed', location: 'College Road, Ward 7', department: 'Sanitation', priority: 'Medium', status: 'Assigned' },
  { id: 'DEMO-GRV-1044', category: 'Traffic / Road', description: 'Pothole affecting traffic', location: 'Gangapur Road, Ward 9', department: 'Roads', priority: 'High', status: 'In Progress' },
  { id: 'DEMO-GRV-1045', category: 'Drainage / Waterlogging', description: 'Drain cover blocked', location: 'Indira Nagar, Ward 12', department: 'Drainage', priority: 'Medium', status: 'Resolved' },
];
const CITY_DEMO_TASKS = [
  { id: 'DEMO-TASK-201', title: 'Inspect reported water leakage', location: 'Panchavati, Ward 4', status: 'Assigned', priority: 'High' },
  { id: 'DEMO-TASK-202', title: 'Clear overflowing waste point', location: 'College Road, Ward 7', status: 'In Progress', priority: 'Medium' },
  { id: 'DEMO-TASK-203', title: 'Repair pothole barricade', location: 'Gangapur Road, Ward 9', status: 'Pending', priority: 'High' },
];

function CityOperationsPortal() {
  const [role, setRole] = useState('Admin');
  const [city, setCity] = useState('All Cities');
  const [modules, setModules] = useState({});
  const [grievances, setGrievances] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [complaint, setComplaint] = useState({ citizenName: '', phone: '', category: 'Water Supply', description: '', location: '', ward: '' });
  const [submitting, setSubmitting] = useState(false);
  const [taskId, setTaskId] = useState('');
  const [taskStatus, setTaskStatus] = useState('In Progress');
  const [assignment, setAssignment] = useState({ taskTitle: '', location: '', department: 'Water Supply', workerId: '', priority: 'Medium' });
  const [assigning, setAssigning] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [managerDepartment, setManagerDepartment] = useState('All Departments');
  const [managerTaskStatus, setManagerTaskStatus] = useState('All');

  const getApiUrls = (path) => getAISApiCandidates(path);
  const fetchFirst = async (paths) => {
    let lastError = null;
    for (const path of paths) {
      for (const candidateUrl of getApiUrls(path)) {
        // Pass the selected city to backend endpoints. "All Cities" leaves
        // the URL unchanged. The backend must still enforce the user's access.
        const url = city === 'All Cities'
          ? candidateUrl
          : `${candidateUrl}${candidateUrl.includes('?') ? '&' : '?'}city=${encodeURIComponent(city)}`;
        try {
          const response = await fetch(url, { headers: { Accept: 'application/json' } });
          if (!response.ok) { lastError = new Error(`${response.status} ${response.statusText}`); continue; }
          const payload = await response.json();
          return { payload, url };
        } catch (err) { lastError = err; }
      }
    }
    throw lastError || new Error('No configured endpoint responded.');
  };
  const unwrapRows = (payload) => {
    if (Array.isArray(payload)) return payload;
    for (const key of ['records', 'items', 'results', 'data', 'grievances', 'complaints', 'tasks', 'incidents']) {
      if (Array.isArray(payload?.[key])) return payload[key];
      if (Array.isArray(payload?.data?.[key])) return payload.data[key];
    }
    return [];
  };

  useEffect(() => {
    let cancelled = false;
    async function loadCityData() {
      setLoading(true);
      setError('');
      const moduleResults = {};
      const failures = [];
      const requests = CITY_MODULES.map(async (module) => {
        try {
          const result = await fetchFirst(module.endpoints);
          moduleResults[module.key] = { payload: result.payload, source: result.url, connected: true, demo: false };
        } catch (err) {
          moduleResults[module.key] = {
            payload: CITY_DEMO_PAYLOADS[module.key],
            source: 'Built-in demo preview (not live)',
            connected: false,
            demo: true,
            error: err?.message || 'API unavailable'
          };
          failures.push(module.title);
        }
      });
      const grievanceRequest = fetchFirst(['/grievances', '/grievances/dashboard', '/complaints'])
        .then((result) => ({ rows: unwrapRows(result.payload), source: result.url, demo: false }))
        .catch(() => { failures.push('Citizen complaints'); return { rows: CITY_DEMO_GRIEVANCES, source: 'Built-in demo preview (not live)', demo: true }; });
      const taskRequest = fetchFirst(['/field/tasks', '/field-execution/tasks', '/tasks'])
        .then((result) => ({ rows: unwrapRows(result.payload), source: result.url, demo: false }))
        .catch(() => { failures.push('Field tasks'); return { rows: CITY_DEMO_TASKS, source: 'Built-in demo preview (not live)', demo: true }; });
      const [, grievanceResult, taskResult] = await Promise.all([Promise.all(requests), grievanceRequest, taskRequest]);
      if (!cancelled) {
        setModules({
          ...moduleResults,
          grievances: { connected: !grievanceResult.demo, demo: grievanceResult.demo, source: grievanceResult.source },
          fieldTasks: { connected: !taskResult.demo, demo: taskResult.demo, source: taskResult.source }
        });
        setGrievances(grievanceResult.rows);
        setTasks(taskResult.rows);
        if (failures.length) setError(`${failures.length} of 6 service connections are unavailable: ${failures.join(', ')}.`);
        setLoading(false);
      }
    }
    loadCityData();
    return () => { cancelled = true; };
  }, [refreshKey, city]);

  const moduleMetric = (module, index) => {
    const payload = modules[module.key]?.payload;
    const aliases = [module.fields[index], `${module.fields[index]}Count`, `${module.fields[index]}_count`, module.labels[index].toLowerCase().replace(/\s+/g, '_')];
    for (const key of aliases) {
      const value = payload?.[key] ?? payload?.data?.[key] ?? payload?.summary?.[key];
      if (value !== undefined && value !== null && Number.isFinite(Number(value))) return Number(value);
    }
    return null;
  };
  const countOpen = grievances.filter((row) => !/resolved|closed|completed|disposed/i.test(String(row.status || ''))).length;
  const countResolved = grievances.length - countOpen;
  const overdueTasks = tasks.filter((row) => /overdue|late/i.test(String(row.status || ''))).length;
  const unassignedComplaints = grievances.filter((row) =>
    !String(row.assignedTo || row.assignedDepartment || row.department || '').trim()
  ).length;
  const highPriorityComplaints = grievances.filter((row) =>
    /high|critical|urgent/i.test(String(row.priority || row.severity || ''))
  ).length;
  const recordCity = (row) => String(
    row?.city || row?.cityName || row?.municipality || row?.municipalCorporation ||
    row?.ulb || row?.district || row?.locationCity || ''
  ).trim().toLowerCase();
  const cityMatches = (row) => {
    if (city === 'All Cities') return true;
    const actualCity = recordCity(row);
    return actualCity !== '' && actualCity === city.toLowerCase();
  };
  const cityGrievances = grievances.filter(cityMatches);
  const cityTasks = tasks.filter(cityMatches);
  const cityOpen = cityGrievances.filter((row) =>
    !/resolved|closed|completed|disposed/i.test(String(row.status || ''))
  ).length;
  const cityResolved = cityGrievances.length - cityOpen;
  const cityOverdue = cityTasks.filter((row) => /overdue|late/i.test(String(row.status || ''))).length;
  const cityUnassigned = cityGrievances.filter((row) =>
    !String(row.assignedTo || row.assignedDepartment || row.department || '').trim()
  ).length;
  const cityHighPriority = cityGrievances.filter((row) =>
    /high|critical|urgent/i.test(String(row.priority || row.severity || ''))
  ).length;
  const connectedServices = Object.values(modules).filter((item) => item?.connected).length;
  const totalServices = 6;
  const connectionLabel = loading ? 'SYNCING' : connectedServices === totalServices ? 'ALL SERVICES LIVE' : connectedServices > 0 ? 'PARTIAL CONNECTION' : 'DEMO PREVIEW';
  const roleDescriptions = {
    'Super Admin': 'State-wide command view across cities, service departments, risk signals and audit oversight.',
    Admin: 'Municipal corporation operations: service health, complaints, escalations and department accountability.',
    Manager: 'Ward-level execution: triage complaints, assign workers, track service delivery and close the loop.',
    Citizen: 'Report a local issue, provide its location and track the response from your municipality.',
    'Ground Worker': 'Your assigned field jobs, priority, location and task status in one work queue.'
  };
  const cityOptions = ['All Cities', 'Mumbai', 'Pune', 'Nashik', 'Nagpur', 'Thane', 'Kolhapur', 'Chhatrapati Sambhajinagar'];
  const roleOptions = [
    { name: 'Super Admin', detail: 'State command', icon: ShieldAlert },
    { name: 'Admin', detail: 'City control', icon: Landmark },
    { name: 'Manager', detail: 'Department work', icon: BriefcaseBusiness },
    { name: 'Citizen', detail: 'Public services', icon: Users },
    { name: 'Ground Worker', detail: 'Field execution', icon: ClipboardCheck }
  ];
  const panel = { background: 'linear-gradient(145deg,#0a2031,#071827)', border: '1px solid #1b4059', borderRadius: 10, padding: 15, minWidth: 0, boxShadow: '0 8px 22px rgba(0,0,0,.12)' };
  const label = { color: '#91adc3', fontSize: 10, letterSpacing: '.55px', fontWeight: 800, textTransform: 'uppercase' };
  const value = { color: '#f1f7fc', fontSize: 25, fontWeight: 800, display: 'block', marginTop: 7 };
  const inputStyle = { width: '100%', boxSizing: 'border-box', background: '#061725', color: '#eef7ff', border: '1px solid #294b65', borderRadius: 7, padding: '10px 11px', fontSize: 12, outline: 'none' };
  const buttonStyle = { background: '#0c3854', border: '1px solid #2c6688', color: '#e4f4ff', borderRadius: 7, padding: '9px 13px', cursor: 'pointer', fontSize: 11, fontWeight: 700 };
  const statusColor = (status) => /resolved|completed|closed/i.test(String(status)) ? '#55d6a0' : /progress|assigned/i.test(String(status)) ? '#68bdf0' : /high|overdue|blocked/i.test(String(status)) ? '#ff7777' : '#e9b75c';
  const filteredGrievances = grievances.filter((row) => {
    const text = `${row.grievanceId || row.ticketId || row.id || ''} ${row.category || row.subject || ''} ${row.description || row.title || ''} ${row.location || row.address || ''} ${row.status || ''}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (statusFilter === 'All' || String(row.status || '').toLowerCase() === statusFilter.toLowerCase());
  });
  const managerGrievances = filteredGrievances.filter((row) => {
    const inCity = cityMatches(row);
    const dept = String(row.department || row.assignedDepartment || '').trim().toLowerCase();
    const inDepartment = managerDepartment === 'All Departments' || dept === managerDepartment.toLowerCase();
    return inCity && inDepartment;
  });
  const managerTasks = cityTasks.filter((row) => {
    const dept = String(row.department || row.assignedDepartment || '').trim().toLowerCase();
    const inDepartment = managerDepartment === 'All Departments' || dept === managerDepartment.toLowerCase();
    const inStatus = managerTaskStatus === 'All' || String(row.status || '').toLowerCase() === managerTaskStatus.toLowerCase();
    return inDepartment && inStatus;
  });
  const managerOpenComplaints = managerGrievances.filter((row) =>
    !/resolved|closed|completed|disposed/i.test(String(row.status || ''))
  ).length;
  const managerAssignedTasks = managerTasks.filter((row) =>
    String(row.workerName || row.workerId || row.assignedTo || '').trim()
  ).length;
  const managerOverdueTasks = managerTasks.filter((row) =>
    /overdue|late/i.test(String(row.status || ''))
  ).length;
  const managerInProgressTasks = managerTasks.filter((row) =>
    /progress|working/i.test(String(row.status || ''))
  ).length;

  const submitComplaint = async (event) => {
    event.preventDefault();
    if (!complaint.description.trim() || !complaint.location.trim()) {
      setFeedback('Please enter the complaint description and location.');
      return;
    }
    setSubmitting(true);
    setFeedback('');
    try {
      let lastError;
      for (const url of getApiUrls('/grievances')) {
        try {
          const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ ...complaint, city, source: 'Citizen Portal', status: 'Open' })
          });
          if (!response.ok) { lastError = new Error(`${response.status} ${response.statusText}`); continue; }
          const saved = await response.json().catch(() => ({}));
          setFeedback(`Complaint submitted. Reference: ${saved.grievanceId || saved.ticketId || saved.id || 'created by server'}.`);
          setComplaint({ citizenName: '', phone: '', category: 'Water Supply', description: '', location: '', ward: '' });
          setRefreshKey((v) => v + 1);
          return;
        } catch (err) { lastError = err; }
      }
      throw lastError || new Error('No complaint endpoint responded.');
    } catch (err) {
      setFeedback(`Complaint not submitted: ${err?.message || 'API unavailable'}. The backend must expose POST /api/grievances.`);
    } finally { setSubmitting(false); }
  };

  const updateTask = async (event) => {
    event.preventDefault();
    if (!taskId.trim()) { setFeedback('Enter a task ID first.'); return; }
    setFeedback('');
    let lastError;
    for (const url of getApiUrls(`/field/tasks/${encodeURIComponent(taskId)}/status`)) {
      try {
        const response = await fetch(url, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ status: taskStatus, updatedAt: new Date().toISOString() })
        });
        if (!response.ok) { lastError = new Error(`${response.status} ${response.statusText}`); continue; }
        setFeedback(`Task ${taskId} updated to ${taskStatus}.`);
        setRefreshKey((v) => v + 1);
        return;
      } catch (err) { lastError = err; }
    }
    setFeedback(`Task update failed: ${lastError?.message || 'API unavailable'}. Backend route required: PATCH /api/field/tasks/:id/status.`);
  };

  const assignTask = async (event) => {
    event.preventDefault();
    if (!assignment.taskTitle.trim() || !assignment.location.trim()) {
      setFeedback('Enter the task description and work location before assigning.');
      return;
    }
    setAssigning(true);
    setFeedback('');
    try {
      let lastError;
      for (const path of ['/field/tasks/assign', '/tasks/assign']) {
        for (const url of getApiUrls(path)) {
          try {
            const response = await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
              body: JSON.stringify({ ...assignment, city, assignedByRole: 'Manager' })
            });
            if (!response.ok) { lastError = new Error(`${response.status} ${response.statusText}`); continue; }
            const result = await response.json().catch(() => ({}));
            setFeedback(`Task assigned successfully${result.taskId || result.id ? ` · ${result.taskId || result.id}` : ''}.`);
            setAssignment({ taskTitle: '', location: '', department: 'Water Supply', workerId: '', priority: 'Medium' });
            setRefreshKey((v) => v + 1);
            return;
          } catch (err) { lastError = err; }
        }
      }
      throw lastError || new Error('No assignment route responded.');
    } catch (err) {
      setFeedback(`Assignment not saved: ${err?.message || 'API unavailable'}. Backend must expose POST /api/field/tasks/assign.`);
    } finally { setAssigning(false); }
  };

  const metricCards = [
    ...CITY_MODULES.map((module) => ({
      key: module.key, title: module.title, icon: module.icon,
      value: moduleMetric(module, 0), subtitle: module.labels[0],
      connected: Boolean(modules[module.key]?.connected),
      detail: module.labels.map((name, index) => ({ name, value: moduleMetric(module, index) }))
    })),
    { key: 'grievances', title: 'Citizen Complaints', icon: Users, value: grievances.length, subtitle: `${countOpen} open · ${countResolved} resolved`, connected: Boolean(modules.grievances?.connected) },
    { key: 'fieldTasks', title: 'Field Tasks', icon: ClipboardCheck, value: tasks.length, subtitle: `${overdueTasks} overdue · ${tasks.length - overdueTasks} other`, connected: Boolean(modules.fieldTasks?.connected) }
  ];

  return <div className="mc-department-page mc-city-ops-pro" style={{ maxWidth: 1600, margin: '0 auto' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap', marginBottom: 16 }}>
      <div>
        <div className="mc-page-eyebrow">
          {role === 'Super Admin'
            ? 'UCCIS / MAHARASHTRA STATE COMMAND / STATE-WIDE OVERSIGHT'
            : role === 'Admin'
              ? 'UCCIS / MUNICIPAL ADMINISTRATION / CITY CONTROL'
              : 'UCCIS / CITY OPERATIONS / ROLE-BASED WORKSPACE'}
        </div>
        <h2 style={{ margin: '5px 0 4px', fontSize: 25, letterSpacing: '.1px' }}>
          {role === 'Super Admin'
            ? 'Maharashtra State Command Center'
            : role === 'Admin'
              ? 'Municipal Admin Control Center'
              : role === 'Manager'
                ? 'Department & Ward Operations'
                : role === 'Citizen'
                  ? 'Citizen Public Services Portal'
                  : 'Ground Worker Field Execution'}
        </h2>
        <p style={{ margin: 0, color: '#a9c1d4', fontSize: 12 }}>
          {role === 'Super Admin'
            ? 'State-wide oversight of municipal services, city performance, department connectivity, citizen grievances and field execution.'
            : role === 'Admin'
              ? 'Manage municipal services, review complaints, monitor field delivery and track department accountability for the selected city.'
              : role === 'Manager'
                ? 'Coordinate department work, assign field jobs, triage complaints and monitor delivery across your authorized wards.'
                : role === 'Citizen'
                  ? 'Access municipal public services, submit a civic complaint and get a reference to follow up with your municipality.'
                  : 'View field work orders returned for your worker account, update task progress and report completion or blockers.'}
        </p>
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <select aria-label="Select city" value={city} onChange={(e) => setCity(e.target.value)} style={{ ...inputStyle, width: 'auto', minWidth: 165 }}>
          {cityOptions.map((item) => <option key={item}>{item}</option>)}
        </select>
        <button type="button" style={buttonStyle} onClick={() => setRefreshKey((v) => v + 1)} disabled={loading}>
          <RefreshCw size={13} style={{ verticalAlign: 'middle', marginRight: 6 }}/>{loading ? 'Refreshing…' : 'Refresh Data'}
        </button>
      </div>
    </div>

    <section style={{ ...panel, padding: 10, marginBottom: 14 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(145px,1fr))', gap: 7 }}>
        {roleOptions.map(({ name, detail, icon: Icon }) => {
          const selected = role === name;
          return <button key={name} type="button" onClick={() => { setRole(name); setFeedback(''); setQuery(''); setStatusFilter('All'); }} aria-pressed={selected}
            style={{ display: 'flex', alignItems: 'center', gap: 9, textAlign: 'left', padding: '10px 11px', borderRadius: 8, border: `1px solid ${selected ? '#37a6dc' : '#25475f'}`, background: selected ? 'linear-gradient(135deg,#155477,#10344d)' : '#071827', color: '#eef7ff', cursor: 'pointer' }}>
            <Icon size={18} color={selected ? '#79d0ff' : '#9dbbd0'}/>
            <span style={{ display: 'grid', gap: 3 }}><strong style={{ fontSize: 11 }}>{name}</strong><small style={{ color: '#9bb5c9', fontSize: 9 }}>{detail}</small></span>
            {selected && <CheckCircle2 size={14} color="#67d7a7" style={{ marginLeft: 'auto' }}/>}
          </button>;
        })}
      </div>
    </section>

    <section style={{ ...panel, display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, borderColor: '#28516d' }}>
      <div style={{ width: 42, height: 42, flex: '0 0 42px', display: 'grid', placeItems: 'center', borderRadius: 10, background: '#103b57' }}>
        {role === 'Citizen' ? <Users color="#78d1ff"/> : role === 'Ground Worker' ? <ClipboardCheck color="#78d1ff"/> : <Landmark color="#78d1ff"/>}
      </div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ color: '#72c5f5', fontSize: 10, fontWeight: 900, letterSpacing: '.7px' }}>{role === 'Admin' ? 'MUNICIPAL CITY CONTROL' : role === 'Citizen' ? 'PUBLIC SERVICE ACCESS' : role === 'Ground Worker' ? 'FIELD EXECUTION WORKSPACE' : `${role.toUpperCase()} PORTAL`} · {city.toUpperCase()}</div>
        <div style={{ color: '#d7e7f3', fontSize: 12, marginTop: 4 }}>{roleDescriptions[role]}</div>
      </div>
      <span style={{ border: '1px solid #31536b', borderRadius: 20, padding: '6px 10px', color: loading ? '#a9c4d8' : connectedServices === totalServices ? '#69d9ae' : '#f0c16b', fontSize: 9, fontWeight: 800, whiteSpace: 'nowrap' }}>{connectionLabel}</span>
    </section>

    {feedback && <div role="status" className="mc-notice" style={{ marginBottom: 12 }}><span>{feedback}</span><button type="button" onClick={() => setFeedback('')} aria-label="Dismiss"><X size={14}/></button></div>}
    {error && role === 'Admin' && <div role="status" style={{ ...panel, borderColor: '#31536b', marginBottom: 14, padding: 11 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#9bc9e8', fontSize: 10, fontWeight: 900 }}><Activity size={14}/> CITY SERVICE CONNECTIVITY</div>
      <div style={{ color: '#b8cbd9', fontSize: 10, lineHeight: 1.5, marginTop: 5 }}>Some city service endpoints are not connected. Unavailable modules are marked DEMO · NOT LIVE; only valid backend records are shown as LIVE.</div>
    </div>}
    {error && role === 'Citizen' && <div role="status" style={{ ...panel, borderColor: '#31536b', marginBottom: 14, padding: 11 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#9bc9e8', fontSize: 10, fontWeight: 900 }}><Users size={14}/> PUBLIC SERVICE AVAILABILITY</div>
      <div style={{ color: '#b8cbd9', fontSize: 10, lineHeight: 1.5, marginTop: 5 }}>Some municipal services may be temporarily unavailable. Complaint submission confirms only after the grievance service accepts and saves your request.</div>
    </div>}
    {error && role === 'Ground Worker' && <div role="status" style={{ ...panel, borderColor: '#31536b', marginBottom: 14, padding: 11 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#9bc9e8', fontSize: 10, fontWeight: 900 }}><ClipboardCheck size={14}/> FIELD TASK SYNC</div>
      <div style={{ color: '#b8cbd9', fontSize: 10, lineHeight: 1.5, marginTop: 5 }}>The field-task service is not fully connected. Only tasks returned by the authorized worker endpoint can be treated as assigned work.</div>
    </div>}

    {role === 'Super Admin' && <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 10, marginBottom: 14 }}>
        {metricCards.map((item) => {
          const Icon = item.icon;
          return <section key={item.key} style={{ ...panel, padding: 13, borderTop: `2px solid ${item.connected ? '#29b77b' : '#d39b37'}` }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={label}>{item.title}</span><Icon size={17} color="#55bce9"/>
            </div>
            <strong style={{ display: 'block', color: '#f3f8fc', fontSize: 25, marginTop: 9 }}>{loading ? '…' : item.value === null ? '—' : Number(item.value).toLocaleString('en-IN')}</strong>
            <div style={{ color: '#9db6c9', fontSize: 10, marginTop: 3 }}>{item.subtitle}</div>
            <div style={{ color: item.connected ? '#54c99a' : '#e8bd63', fontSize: 9, fontWeight: 800, marginTop: 9 }}>{item.connected ? '● LIVE API' : '● DEMO · NOT LIVE'}</div>
          </section>;
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.5fr) minmax(260px,.8fr)', gap: 12, marginBottom: 14 }}>
        <section style={panel}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <h3 style={{ color: '#e8f4ff', fontSize: 12, margin: 0 }}>CITY SERVICE HEALTH</h3>
            <span style={{ color: '#8faec4', fontSize: 9 }}>{CITY_MODULES.length} SERVICE MODULES</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 9 }}>
            {CITY_MODULES.map((module) => {
              const Icon = module.icon;
              const connected = Boolean(modules[module.key]?.connected);
              return <div key={module.key} style={{ background: '#071827', border: '1px solid #1b4059', borderRadius: 8, padding: 11 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}><Icon size={16} color="#5bc4f2"/><strong style={{ color: '#e0edf7', fontSize: 11 }}>{module.title}</strong><span style={{ marginLeft: 'auto', color: connected ? '#54c99a' : '#e8bd63', fontSize: 8, fontWeight: 900 }}>{connected ? 'LIVE' : 'DEMO'}</span></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
                  {module.labels.map((metricLabel, index) => {
                    const metric = moduleMetric(module, index);
                    return <div key={metricLabel}><div style={{ color: '#8faec4', fontSize: 9 }}>{metricLabel}</div><strong style={{ display: 'block', color: '#f3f8fc', fontSize: 17, marginTop: 3 }}>{loading ? '…' : metric === null ? '—' : metric.toLocaleString('en-IN')}</strong></div>;
                  })}
                </div>
              </div>;
            })}
          </div>
        </section>
        <section style={panel}>
          <h3 style={{ color: '#e8f4ff', fontSize: 12, margin: '0 0 12px' }}>SERVICE RESPONSE SNAPSHOT</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
            <div style={{ background: '#071827', borderRadius: 8, padding: 11 }}><div style={label}>COMPLAINTS</div><strong style={{ ...value, fontSize: 23 }}>{loading ? '…' : grievances.length}</strong><small style={{ color: '#9db6c9', fontSize: 9 }}>Total records</small></div>
            <div style={{ background: '#071827', borderRadius: 8, padding: 11 }}><div style={label}>OPEN</div><strong style={{ ...value, fontSize: 23, color: '#f0bd62' }}>{loading ? '…' : countOpen}</strong><small style={{ color: '#9db6c9', fontSize: 9 }}>Need follow-up</small></div>
            <div style={{ background: '#071827', borderRadius: 8, padding: 11 }}><div style={label}>RESOLVED</div><strong style={{ ...value, fontSize: 23, color: '#58d4a0' }}>{loading ? '…' : countResolved}</strong><small style={{ color: '#9db6c9', fontSize: 9 }}>Closed records</small></div>
            <div style={{ background: '#071827', borderRadius: 8, padding: 11 }}><div style={label}>FIELD TASKS</div><strong style={{ ...value, fontSize: 23 }}>{loading ? '…' : tasks.length}</strong><small style={{ color: '#9db6c9', fontSize: 9 }}>Assigned / tracked</small></div>
          </div>
        </section>
      </div>

      <section style={{ ...panel, marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          <h3 style={{ color: '#e8f4ff', fontSize: 12, margin: 0 }}>CITIZEN GRIEVANCE REGISTER</h3>
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search ID, issue, location…" aria-label="Search complaints" style={{ ...inputStyle, width: 210, padding: '7px 9px', fontSize: 10 }}/>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter complaint status" style={{ ...inputStyle, width: 130, padding: '7px 9px', fontSize: 10 }}>
              <option value="All">All statuses</option><option>Open</option><option>Assigned</option><option>In Progress</option><option>Resolved</option><option>Closed</option>
            </select>
          </div>
        </div>
        {filteredGrievances.length ? <div className="mc-dept-table-wrap"><table className="mc-dept-table"><thead><tr><th>Reference</th><th>Issue</th><th>Location</th><th>Department</th><th>Priority</th><th>Status</th></tr></thead><tbody>
          {filteredGrievances.slice(0, 50).map((row, index) => <tr key={row._id || row.id || row.ticketId || index}>
            <td>{row.grievanceId || row.ticketId || row.id || row._id || `Record ${index + 1}`}</td>
            <td>{row.category || row.subject || row.title || row.description || '—'}</td>
            <td>{row.location || row.address || row.ward || row.city || '—'}</td>
            <td>{row.department || row.assignedDepartment || '—'}</td>
            <td>{row.priority || row.severity || '—'}</td>
            <td><span style={{ color: statusColor(row.status), fontWeight: 800 }}>{row.status || 'Unknown'}</span></td>
          </tr>)}
        </tbody></table></div> : <div style={{ color: '#9bb5c9', fontSize: 11, padding: 14 }}>No complaints match the current filters.</div>}
        <div style={{ color: '#7898b0', fontSize: 9, marginTop: 9 }}>Source: {modules.grievances?.source || 'Waiting for grievance API'} · {modules.grievances?.demo ? 'DEMO RECORDS' : 'API RECORDS'}</div>
      </section>
    </>}


    {role === 'Admin' && <>
      <section style={{ ...panel, marginBottom: 14, borderColor: '#28749a', background: 'linear-gradient(120deg,#0d3048,#081b2a)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ color: '#65c8ff', fontSize: 10, fontWeight: 900, letterSpacing: '.9px' }}>MUNICIPAL ADMINISTRATION / CITY CONTROL</div>
            <h3 style={{ color: '#f1f7fc', fontSize: 18, margin: '6px 0 4px' }}>{city === 'All Cities' ? 'Municipal Operations Control' : `${city} Municipal Operations`}</h3>
            <p style={{ color: '#a9c1d4', fontSize: 11, margin: 0 }}>Manage city services, review citizen issues, monitor field delivery and hold departments accountable.</p>
          </div>
          <div style={{ display: 'flex', gap: 7, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ border: '1px solid #31536b', borderRadius: 20, padding: '7px 10px', color: loading ? '#a9c4d8' : connectedServices === totalServices ? '#69d9ae' : '#f0c16b', fontSize: 9, fontWeight: 900 }}>{connectionLabel}</span>
            <button type="button" style={buttonStyle} onClick={() => setRefreshKey((v) => v + 1)} disabled={loading}><RefreshCw size={13} style={{ verticalAlign: 'middle', marginRight: 6 }}/>{loading ? 'Syncing…' : 'Sync City Data'}</button>
          </div>
        </div>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 10, marginBottom: 14 }}>
        {[
          { title: 'CITY DEPARTMENTS', value: CITY_MODULES.length, note: `${connectedServices} of ${totalServices} service feeds live`, icon: Building2, color: '#65c8ff' },
          { title: 'COMPLAINTS TO REVIEW', value: cityOpen, note: `${cityGrievances.length} total · ${cityResolved} resolved`, icon: Users, color: '#f0bd62' },
          { title: 'UNASSIGNED COMPLAINTS', value: cityUnassigned, note: 'Need department or officer ownership', icon: AlertTriangle, color: '#ff9a76' },
          { title: 'HIGH-PRIORITY COMPLAINTS', value: cityHighPriority, note: 'High, critical or urgent records', icon: ShieldAlert, color: '#ff7777' },
          { title: 'OVERDUE FIELD WORK', value: cityOverdue, note: `${cityTasks.length} total field work orders`, icon: ClipboardCheck, color: '#b79aff' }
        ].map((item) => {
          const Icon = item.icon;
          return <section key={item.title} style={{ ...panel, padding: 14, borderTop: `2px solid ${item.color}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><span style={label}>{item.title}</span><Icon size={17} color={item.color}/></div>
            <strong style={{ display: 'block', color: '#f3f8fc', fontSize: 27, marginTop: 9 }}>{loading ? '…' : Number(item.value).toLocaleString('en-IN')}</strong>
            <small style={{ color: '#9db6c9', fontSize: 10 }}>{item.note}</small>
          </section>;
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.35fr) minmax(280px,.85fr)', gap: 12, marginBottom: 14 }}>
        <section style={panel}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <div><h3 style={{ color: '#e8f4ff', fontSize: 13, margin: 0 }}>DEPARTMENT ACCOUNTABILITY</h3><p style={{ color: '#8faec4', fontSize: 10, margin: '4px 0 0' }}>Service indicators returned by each department endpoint</p></div>
            <span style={{ color: '#8faec4', fontSize: 9 }}> {CITY_MODULES.length} DEPARTMENTS</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 9 }}>
            {CITY_MODULES.map((module) => {
              const Icon = module.icon;
              const connected = Boolean(modules[module.key]?.connected);
              return <article key={module.key} style={{ background: '#061725', border: '1px solid #1b4059', borderRadius: 9, padding: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 11 }}><Icon size={16} color="#62c9f5"/><strong style={{ color: '#e5f2fc', fontSize: 11 }}>{module.title}</strong></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {module.labels.map((name, index) => <div key={name}><div style={{ color: '#8faec4', fontSize: 9 }}>{name}</div><strong style={{ color: '#f3f8fc', display: 'block', fontSize: 18, marginTop: 3 }}>{loading ? '…' : moduleMetric(module, index) === null ? '—' : moduleMetric(module, index).toLocaleString('en-IN')}</strong></div>)}
                </div>
                <div style={{ color: connected ? '#54c99a' : '#e8bd63', fontSize: 9, fontWeight: 900, marginTop: 12 }}>{connected ? '● LIVE DEPARTMENT FEED' : '● DEMO · NOT LIVE'}</div>
              </article>;
            })}
          </div>
        </section>

        <section style={panel}>
          <h3 style={{ color: '#e8f4ff', fontSize: 13, margin: '0 0 12px' }}>ADMIN ACTION CENTRE</h3>
          {[
            { title: 'Open complaints', value: cityOpen, note: 'Review and route unresolved citizen issues', color: '#f0bd62' },
            { title: 'Overdue field work', value: cityOverdue, note: 'Follow up with the responsible field team', color: '#ff8585' },
            { title: 'Departments online', value: connectedServices, note: `Out of ${totalServices} connected service feeds`, color: '#58d4a0' }
          ].map((item) => <div key={item.title} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '12px 0', borderBottom: '1px solid #19384e' }}>
            <div><strong style={{ color: '#dceaf5', fontSize: 11 }}>{item.title}</strong><div style={{ color: '#8faec4', fontSize: 9, marginTop: 4 }}>{item.note}</div></div>
            <strong style={{ color: item.color, fontSize: 22 }}>{loading ? '…' : item.value}</strong>
          </div>)}
          <div style={{ marginTop: 13, padding: 10, borderRadius: 8, background: '#071827', color: '#9db6c9', fontSize: 10, lineHeight: 1.6 }}>
            <strong style={{ color: '#65c8ff' }}>Administrative responsibility</strong><br/>
            Review service exceptions, assign department owners, monitor resolution timelines and verify completion evidence.
          </div>
        </section>
      </div>

      <section style={{ ...panel, marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
          <div><h3 style={{ color: '#e8f4ff', fontSize: 13, margin: 0 }}>CITIZEN COMPLAINTS — ADMIN REVIEW QUEUE</h3><p style={{ color: '#8faec4', fontSize: 10, margin: '4px 0 0' }}>Search, filter and review records received from the grievance service</p></div>
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search reference, issue, location…" aria-label="Search admin complaints" style={{ ...inputStyle, width: 230, padding: '8px 10px', fontSize: 10 }}/>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter admin complaint status" style={{ ...inputStyle, width: 145, padding: '8px 10px', fontSize: 10 }}>
              <option value="All">All statuses</option><option>Open</option><option>Assigned</option><option>In Progress</option><option>Resolved</option><option>Closed</option>
            </select>
          </div>
        </div>
        {(city === 'All Cities' ? filteredGrievances : filteredGrievances.filter(cityMatches)).length ? <div className="mc-dept-table-wrap"><table className="mc-dept-table"><thead><tr><th>Reference</th><th>Complaint</th><th>Location</th><th>Department</th><th>Priority</th><th>Status</th></tr></thead><tbody>
          {(city === 'All Cities' ? filteredGrievances : filteredGrievances.filter(cityMatches)).slice(0, 100).map((row, index) => <tr key={row._id || row.id || row.ticketId || index}>
            <td><strong>{row.grievanceId || row.ticketId || row.id || row._id || `Record ${index + 1}`}</strong></td>
            <td>{row.category || row.subject || row.title || row.description || '—'}</td>
            <td>{row.location || row.address || row.ward || row.city || '—'}</td>
            <td>{row.department || row.assignedDepartment || 'Unassigned'}</td>
            <td>{row.priority || row.severity || '—'}</td>
            <td><span style={{ color: statusColor(row.status), fontWeight: 800 }}>{row.status || 'Unknown'}</span></td>
          </tr>)}
        </tbody></table></div> : <div style={{ color: '#9bb5c9', fontSize: 11, padding: 16 }}>No complaint records match this city and the current filters. If your API records do not include a city / municipality field, add it to the response.</div>}
        <div style={{ color: '#7898b0', fontSize: 9, marginTop: 9 }}>Source: {modules.grievances?.source || 'Waiting for grievance API'} · {modules.grievances?.demo ? 'DEMO RECORDS — NOT LIVE' : 'API RECORDS'}</div>
      </section>

      <section style={panel}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <div><h3 style={{ color: '#e8f4ff', fontSize: 13, margin: 0 }}>FIELD OPERATIONS MONITOR</h3><p style={{ color: '#8faec4', fontSize: 10, margin: '4px 0 0' }}>Work orders and delivery status reported by the field-task service</p></div>
          <span style={{ color: modules.fieldTasks?.connected ? '#54c99a' : '#e8bd63', fontSize: 9, fontWeight: 900 }}>{modules.fieldTasks?.connected ? 'LIVE TASK FEED' : 'DEMO TASK FEED'}</span>
        </div>
        {cityTasks.length ? <div className="mc-dept-table-wrap"><table className="mc-dept-table"><thead><tr><th>Task ID</th><th>Work item</th><th>Location</th><th>Assigned worker</th><th>Priority</th><th>Status</th></tr></thead><tbody>
          {cityTasks.slice(0, 100).map((row, index) => <tr key={row._id || row.id || index}><td>{row.taskId || row.id || row._id || `Task ${index + 1}`}</td><td>{row.title || row.task || row.description || '—'}</td><td>{row.location || row.address || row.ward || '—'}</td><td>{row.workerName || row.workerId || row.assignedTo || '—'}</td><td>{row.priority || '—'}</td><td><span style={{ color: statusColor(row.status), fontWeight: 800 }}>{row.status || 'Assigned'}</span></td></tr>)}
        </tbody></table></div> : <p style={{ color: '#9db6c9', fontSize: 11 }}>No field tasks match this city. Ensure task API records include a city / municipality field.</p>}
      </section>
      <div className="mc-dept-data-note" style={{ marginTop: 10 }}><AlertTriangle size={14}/> City scope: {city}. Requests include a city query parameter and records are filtered by their city / municipality field. Backend authentication and authorization must enforce which cities this administrator may access.</div>
    </>}


    {role === 'Manager' && <>
      <section style={{ ...panel, marginBottom: 14, borderColor: '#28749a', background: 'linear-gradient(120deg,#0d3048,#081b2a)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ color: '#65c8ff', fontSize: 10, fontWeight: 900, letterSpacing: '.9px' }}>WARD OPERATIONS / DEPARTMENT EXECUTION</div>
            <h3 style={{ color: '#f1f7fc', fontSize: 18, margin: '6px 0 4px' }}>{city === 'All Cities' ? 'Manager Department Work Center' : `${city} Department Work Center`}</h3>
            <p style={{ color: '#a9c1d4', fontSize: 11, margin: 0 }}>Triage complaints, assign field workers, monitor work orders and verify service completion.</p>
          </div>
          <div style={{ display: 'flex', gap: 7, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ border: '1px solid #31536b', borderRadius: 20, padding: '7px 10px', color: loading ? '#a9c4d8' : connectedServices === totalServices ? '#69d9ae' : '#f0c16b', fontSize: 9, fontWeight: 900 }}>{connectionLabel}</span>
            <button type="button" style={buttonStyle} onClick={() => setRefreshKey((v) => v + 1)} disabled={loading}><RefreshCw size={13} style={{ verticalAlign: 'middle', marginRight: 6 }}/>{loading ? 'Syncing…' : 'Refresh Department Data'}</button>
          </div>
        </div>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 10, marginBottom: 14 }}>
        {[
          { title: 'COMPLAINTS TO TRIAGE', value: managerOpenComplaints, note: `${managerGrievances.length} complaints in this view`, icon: Users, color: '#f0bd62' },
          { title: 'FIELD WORK ORDERS', value: managerTasks.length, note: 'Tasks in selected city / department', icon: ClipboardCheck, color: '#65c8ff' },
          { title: 'ASSIGNED TO WORKERS', value: managerAssignedTasks, note: 'Work orders with an assigned worker', icon: BriefcaseBusiness, color: '#58d4a0' },
          { title: 'IN PROGRESS', value: managerInProgressTasks, note: 'Work currently being executed', icon: Activity, color: '#8bb8ff' },
          { title: 'OVERDUE TASKS', value: managerOverdueTasks, note: 'Require manager follow-up', icon: AlertTriangle, color: '#ff8585' }
        ].map((item) => {
          const Icon = item.icon;
          return <section key={item.title} style={{ ...panel, padding: 13, borderTop: `2px solid ${item.color}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><span style={label}>{item.title}</span><Icon size={17} color={item.color}/></div>
            <strong style={{ display: 'block', color: '#f3f8fc', fontSize: 26, marginTop: 9 }}>{loading ? '…' : Number(item.value).toLocaleString('en-IN')}</strong>
            <small style={{ color: '#9db6c9', fontSize: 9 }}>{item.note}</small>
          </section>;
        })}
      </div>

      <section style={{ ...panel, marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
          <div><h3 style={{ color: '#e8f4ff', fontSize: 13, margin: 0 }}>DEPARTMENT WORKLOAD</h3><p style={{ color: '#8faec4', fontSize: 10, margin: '4px 0 0' }}>Operational indicators returned by the selected department services</p></div>
          <span style={{ color: '#8faec4', fontSize: 9 }}>{CITY_MODULES.length} SERVICE DEPARTMENTS</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(185px,1fr))', gap: 9 }}>
          {CITY_MODULES.map((module) => {
            const Icon = module.icon;
            const connected = Boolean(modules[module.key]?.connected);
            return <article key={module.key} style={{ background: '#061725', border: '1px solid #1b4059', borderRadius: 9, padding: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10 }}><Icon size={16} color="#62c9f5"/><strong style={{ color: '#e5f2fc', fontSize: 11 }}>{module.title}</strong><span style={{ marginLeft: 'auto', color: connected ? '#54c99a' : '#e8bd63', fontSize: 8, fontWeight: 900 }}>{connected ? 'LIVE' : 'DEMO'}</span></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
                {module.labels.map((name, index) => <div key={name}><div style={{ color: '#8faec4', fontSize: 9 }}>{name}</div><strong style={{ color: '#f3f8fc', display: 'block', fontSize: 17, marginTop: 3 }}>{loading ? '…' : moduleMetric(module, index) === null ? '—' : moduleMetric(module, index).toLocaleString('en-IN')}</strong></div>)}
              </div>
              <div style={{ color: connected ? '#54c99a' : '#e8bd63', fontSize: 9, fontWeight: 900, marginTop: 10 }}>{connected ? '● LIVE DEPARTMENT FEED' : '● DEMO · NOT LIVE'}</div>
            </article>;
          })}
        </div>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.15fr) minmax(280px,.85fr)', gap: 12, marginBottom: 14 }}>
        <section style={panel}>
          <h3 style={{ color: '#e8f4ff', fontSize: 13, margin: '0 0 12px' }}>ASSIGN FIELD WORK</h3>
          <p style={{ color: '#9db6c9', fontSize: 10, margin: '0 0 12px' }}>Create a work order for a department and assign it to a field worker in the selected city.</p>
          <form onSubmit={assignTask} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(175px,1fr))', gap: 9 }}>
            <label style={label}>Task description<input required value={assignment.taskTitle} onChange={(e) => setAssignment((v) => ({ ...v, taskTitle: e.target.value }))} style={{ ...inputStyle, marginTop: 5 }} placeholder="Describe field work"/></label>
            <label style={label}>Location / Ward<input required value={assignment.location} onChange={(e) => setAssignment((v) => ({ ...v, location: e.target.value }))} style={{ ...inputStyle, marginTop: 5 }} placeholder="Area, ward, landmark"/></label>
            <label style={label}>Department<select value={assignment.department} onChange={(e) => setAssignment((v) => ({ ...v, department: e.target.value }))} style={{ ...inputStyle, marginTop: 5 }}>{['Water Supply','Traffic & Roads','Waste Management','Drainage & Flooding','Citizen Complaints','Field Tasks','Roads','Sanitation','Drainage','Streetlight','Traffic'].map((x) => <option key={x}>{x}</option>)}</select></label>
            <label style={label}>Worker ID<input value={assignment.workerId} onChange={(e) => setAssignment((v) => ({ ...v, workerId: e.target.value }))} style={{ ...inputStyle, marginTop: 5 }} placeholder="Assigned worker ID"/></label>
            <label style={label}>Priority<select value={assignment.priority} onChange={(e) => setAssignment((v) => ({ ...v, priority: e.target.value }))} style={{ ...inputStyle, marginTop: 5 }}><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></label>
            <div style={{ display: 'flex', alignItems: 'end' }}><button type="submit" disabled={assigning} style={buttonStyle}>{assigning ? 'Assigning…' : 'Assign Task'}</button></div>
          </form>
          <div style={{ color: '#e8bd63', fontSize: 9, marginTop: 10 }}>Requires POST /api/field/tasks/assign. The backend must validate manager permissions and save the work order.</div>
        </section>

        <section style={panel}>
          <h3 style={{ color: '#e8f4ff', fontSize: 13, margin: '0 0 12px' }}>UPDATE TASK STATUS</h3>
          <p style={{ color: '#9db6c9', fontSize: 10, margin: '0 0 12px' }}>Update an existing field task using its task ID.</p>
          <form onSubmit={updateTask} style={{ display: 'grid', gap: 10 }}>
            <label style={label}>Task ID<input required value={taskId} onChange={(e) => setTaskId(e.target.value)} style={{ ...inputStyle, marginTop: 5 }} placeholder="Enter task ID"/></label>
            <label style={label}>New status<select value={taskStatus} onChange={(e) => setTaskStatus(e.target.value)} style={{ ...inputStyle, marginTop: 5 }}><option>Assigned</option><option>In Progress</option><option>On Hold</option><option>Completed</option><option>Resolved</option></select></label>
            <button type="submit" style={buttonStyle}>Update Task</button>
          </form>
          <div style={{ color: '#8faec4', fontSize: 9, marginTop: 10 }}>Requires PATCH /api/field/tasks/:id/status.</div>
        </section>
      </div>

      <section style={{ ...panel, marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
          <div><h3 style={{ color: '#e8f4ff', fontSize: 13, margin: 0 }}>FIELD WORK ORDER REGISTER</h3><p style={{ color: '#8faec4', fontSize: 10, margin: '4px 0 0' }}>Track assigned workers, priority and delivery progress</p></div>
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            <select value={managerDepartment} onChange={(e) => setManagerDepartment(e.target.value)} aria-label="Filter manager department" style={{ ...inputStyle, width: 175, padding: '8px 10px', fontSize: 10 }}>
              <option>All Departments</option>{CITY_MODULES.map((m) => <option key={m.key}>{m.title}</option>)}
            </select>
            <select value={managerTaskStatus} onChange={(e) => setManagerTaskStatus(e.target.value)} aria-label="Filter field task status" style={{ ...inputStyle, width: 140, padding: '8px 10px', fontSize: 10 }}>
              <option value="All">All task statuses</option><option>Pending</option><option>Assigned</option><option>In Progress</option><option>Completed</option><option>Overdue</option>
            </select>
          </div>
        </div>
        {managerTasks.length ? <div className="mc-dept-table-wrap"><table className="mc-dept-table"><thead><tr><th>Task ID</th><th>Work item</th><th>Department</th><th>Location / Ward</th><th>Assigned worker</th><th>Priority</th><th>Status</th></tr></thead><tbody>
          {managerTasks.slice(0, 100).map((row, index) => <tr key={row._id || row.id || index}>
            <td><strong>{row.taskId || row.id || row._id || `Task ${index + 1}`}</strong></td>
            <td>{row.title || row.task || row.description || '—'}</td>
            <td>{row.department || row.assignedDepartment || '—'}</td>
            <td>{row.location || row.address || row.ward || '—'}</td>
            <td>{row.workerName || row.workerId || row.assignedTo || 'Unassigned'}</td>
            <td>{row.priority || '—'}</td>
            <td><span style={{ color: statusColor(row.status), fontWeight: 800 }}>{row.status || 'Assigned'}</span></td>
          </tr>)}
        </tbody></table></div> : <div style={{ color: '#9bb5c9', fontSize: 11, padding: 15 }}>No field work orders match this city, department and status. Confirm the task API returns city and department fields.</div>}
        <div style={{ color: '#7898b0', fontSize: 9, marginTop: 9 }}>Source: {modules.fieldTasks?.source || 'Waiting for field-task API'} · {modules.fieldTasks?.demo ? 'DEMO RECORDS — NOT LIVE' : 'API RECORDS'}</div>
      </section>

      <section style={{ ...panel, marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
          <div><h3 style={{ color: '#e8f4ff', fontSize: 13, margin: 0 }}>COMPLAINT TRIAGE QUEUE</h3><p style={{ color: '#8faec4', fontSize: 10, margin: '4px 0 0' }}>Review citizen complaints and identify the department responsible</p></div>
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search complaint, reference or location…" aria-label="Search manager complaints" style={{ ...inputStyle, width: 220, padding: '8px 10px', fontSize: 10 }}/>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter manager complaint status" style={{ ...inputStyle, width: 145, padding: '8px 10px', fontSize: 10 }}>
              <option value="All">All complaint statuses</option><option>Open</option><option>Assigned</option><option>In Progress</option><option>Resolved</option><option>Closed</option>
            </select>
          </div>
        </div>
        {managerGrievances.length ? <div className="mc-dept-table-wrap"><table className="mc-dept-table"><thead><tr><th>Reference</th><th>Complaint</th><th>Location / Ward</th><th>Department</th><th>Priority</th><th>Status</th></tr></thead><tbody>
          {managerGrievances.slice(0, 100).map((row, index) => <tr key={row._id || row.id || row.ticketId || index}>
            <td><strong>{row.grievanceId || row.ticketId || row.id || row._id || `Record ${index + 1}`}</strong></td>
            <td>{row.category || row.subject || row.title || row.description || '—'}</td>
            <td>{row.location || row.address || row.ward || row.city || '—'}</td>
            <td>{row.department || row.assignedDepartment || 'Unassigned'}</td>
            <td>{row.priority || row.severity || '—'}</td>
            <td><span style={{ color: statusColor(row.status), fontWeight: 800 }}>{row.status || 'Unknown'}</span></td>
          </tr>)}
        </tbody></table></div> : <div style={{ color: '#9bb5c9', fontSize: 11, padding: 15 }}>No complaints match the selected city, department and filters.</div>}
        <div style={{ color: '#7898b0', fontSize: 9, marginTop: 9 }}>Source: {modules.grievances?.source || 'Waiting for grievance API'} · {modules.grievances?.demo ? 'DEMO RECORDS — NOT LIVE' : 'API RECORDS'}</div>
      </section>
      <div className="mc-dept-data-note" style={{ marginTop: 10 }}><AlertTriangle size={14}/> Manager scope: {city} · {managerDepartment}. API requests include the selected city; backend authorization must restrict the manager to assigned cities, wards and departments. Demo values are preview-only.</div>
    </>}

    {role === 'Citizen' && <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.1fr) minmax(260px,.9fr)', gap: 12 }}>
      <section style={panel}>
        <h3 style={{ color: '#e8f4ff', fontSize: 13, margin: '0 0 5px' }}>REGISTER A CITY SERVICE COMPLAINT</h3>
        <p style={{ color: '#9db6c9', fontSize: 10, margin: '0 0 13px' }}>Share the issue and exact location so the relevant municipal team can investigate.</p>
        <form onSubmit={submitComplaint} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 10 }}>
          <label style={label}>Your name<input required value={complaint.citizenName} onChange={(e) => setComplaint((v) => ({ ...v, citizenName: e.target.value }))} style={{ ...inputStyle, marginTop: 5 }}/></label>
          <label style={label}>Phone number<input value={complaint.phone} onChange={(e) => setComplaint((v) => ({ ...v, phone: e.target.value }))} style={{ ...inputStyle, marginTop: 5 }} inputMode="tel" placeholder="Contact number"/></label>
          <label style={label}>Complaint category<select value={complaint.category} onChange={(e) => setComplaint((v) => ({ ...v, category: e.target.value }))} style={{ ...inputStyle, marginTop: 5 }}>{['Water Supply','Traffic / Road','Waste Management','Drainage / Waterlogging','Streetlight','Other'].map((x) => <option key={x}>{x}</option>)}</select></label>
          <label style={label}>Ward<input value={complaint.ward} onChange={(e) => setComplaint((v) => ({ ...v, ward: e.target.value }))} style={{ ...inputStyle, marginTop: 5 }} placeholder="Ward number / name"/></label>
          <label style={{ ...label, gridColumn: '1 / -1' }}>Location / address<input required value={complaint.location} onChange={(e) => setComplaint((v) => ({ ...v, location: e.target.value }))} style={{ ...inputStyle, marginTop: 5 }} placeholder="Street, area, landmark"/></label>
          <label style={{ ...label, gridColumn: '1 / -1' }}>Describe the issue<textarea required rows={4} value={complaint.description} onChange={(e) => setComplaint((v) => ({ ...v, description: e.target.value }))} style={{ ...inputStyle, marginTop: 5, resize: 'vertical' }} placeholder="What happened? When did it start?"/></label>
          <div style={{ gridColumn: '1 / -1' }}><button type="submit" disabled={submitting} style={buttonStyle}>{submitting ? 'Submitting…' : 'Submit Complaint'}</button></div>
        </form>
        <p style={{ color: '#e8bd63', fontSize: 9, lineHeight: 1.5, marginBottom: 0 }}>Submission requires POST /api/grievances. If the API is unavailable, the complaint is not stored.</p>
      </section>
      <section style={panel}>
        <h3 style={{ color: '#e8f4ff', fontSize: 12, margin: '0 0 12px' }}>TRACK YOUR COMPLAINT</h3>
        <p style={{ color: '#9db6c9', fontSize: 11, lineHeight: 1.6 }}>After you submit a complaint, keep its reference number. Your personal complaint history will appear here when citizen sign-in and complaint-ownership filtering are enabled by the backend.</p>
        <div style={{ background: '#071827', border: '1px solid #1b4059', borderRadius: 8, padding: 12 }}>
          <div style={label}>PERSONAL COMPLAINT HISTORY</div>
          <strong style={{ display: 'block', color: '#f1f7fc', fontSize: 15, marginTop: 6 }}>Account linking required</strong>
          <small style={{ color: '#9db6c9', fontSize: 9 }}>Your private history is not replaced with city-wide complaint totals.</small>
        </div>
      </section>
    </div>}

    {role === 'Ground Worker' && <section style={panel}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <div><h3 style={{ color: '#e8f4ff', fontSize: 13, margin: '0 0 4px' }}>MY ASSIGNED FIELD TASKS</h3><p style={{ color: '#9db6c9', fontSize: 10, margin: 0 }}>Tasks assigned to the signed-in worker by the field-task service.</p></div>
        <span style={{ color: modules.fieldTasks?.connected ? '#54c99a' : '#e8bd63', fontSize: 9, fontWeight: 900 }}>{modules.fieldTasks?.connected ? 'LIVE TASK FEED' : 'DEMO TASK FEED'}</span>
      </div>
      {tasks.length ? <div className="mc-dept-table-wrap"><table className="mc-dept-table"><thead><tr><th>Task ID</th><th>Work item</th><th>Location</th><th>Status</th><th>Priority</th></tr></thead><tbody>
        {tasks.slice(0, 100).map((row, index) => <tr key={row._id || row.id || index}><td>{row.taskId || row.id || row._id || `Task ${index + 1}`}</td><td>{row.title || row.task || row.description || '—'}</td><td>{row.location || row.address || row.ward || '—'}</td><td><span style={{ color: statusColor(row.status), fontWeight: 800 }}>{row.status || 'Assigned'}</span></td><td>{row.priority || '—'}</td></tr>)}
      </tbody></table></div> : <p style={{ color: '#9db6c9', fontSize: 11 }}>No assignments returned by the field task API.</p>}
      <form onSubmit={updateTask} style={{ display: 'grid', gridTemplateColumns: 'minmax(180px,1fr) minmax(160px,.7fr) auto', gap: 8, marginTop: 15 }}>
        <input required value={taskId} onChange={(e) => setTaskId(e.target.value)} placeholder="Enter Task ID" style={inputStyle}/>
        <select value={taskStatus} onChange={(e) => setTaskStatus(e.target.value)} style={inputStyle}><option>In Progress</option><option>Completed</option><option>Blocked</option></select>
        <button type="submit" style={buttonStyle}>Update Task Status</button>
      </form>
      <p style={{ color: '#9db6c9', fontSize: 9, marginBottom: 0, marginTop: 9 }}>Task updates require PATCH /api/field/tasks/:id/status. The backend must verify the signed-in worker owns the task before accepting a status change; add GPS and before/after evidence validation for production.</p>
    </section>}

    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, color: '#7898b0', fontSize: 9, marginTop: 12 }}>
      <span>City selected: {city} · Data refresh: {loading ? 'in progress' : 'complete'}</span>
      <span>AIS vessel data is kept separate from all city-service records.</span>
    </div>
  </div>;
}

function AISCommandOverview() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [source, setSource] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function loadAIS() {
      setLoading(true);
      setError('');
      const csvUrl = `${process.env.PUBLIC_URL || ''}/AIS_file(20261029-073355).csv`;
      const apiUrls = AIS_API_BASE.endsWith('/api')
        ? [`${AIS_API_BASE}/ais?limit=10000`, `${AIS_API_BASE}/ais`, `${AIS_API_BASE}/vessels?limit=10000`]
        : [`${AIS_API_BASE}/api/ais?limit=10000`, `${AIS_API_BASE}/api/ais`, `${AIS_API_BASE}/api/vessels?limit=10000`, `${AIS_API_BASE}/ais?limit=10000`];
      const candidates = [...apiUrls, csvUrl];
      let lastError = null;
      for (const url of candidates) {
        try {
          const response = await fetch(url, { headers: { Accept: url.toLowerCase().endsWith('.csv') ? 'text/csv,text/plain,*/*' : 'application/json' } });
          if (!response.ok) {
            lastError = new Error(`${response.status} ${response.statusText} (${url})`);
            continue;
          }
          const payload = url.toLowerCase().endsWith('.csv') ? await response.text() : await response.json();
          const records = normalizeAISRows(payload);
          if (!records.length) {
            lastError = new Error(`No AIS records returned by ${url}`);
            continue;
          }
          if (!cancelled) {
            setRows(records);
            setSource(url.toLowerCase().endsWith('.csv') ? 'CSV file' : 'AIS API');
            setLoading(false);
            return;
          }
        } catch (err) {
          lastError = err;
        }
      }
      if (!cancelled) {
        setRows([]);
        setError(lastError?.message || 'No AIS source could be loaded.');
        setLoading(false);
      }
    }
    loadAIS();
    return () => { cancelled = true; };
  }, [refreshKey]);

  const data = useMemo(() => {
    const valid = rows.map((row, index) => ({
      mmsi: String(getAISField(row, ['MMSI', 'mmsi'], `record-${index + 1}`)),
      lat: Number(getAISField(row, ['LAT', 'lat', 'latitude'], NaN)),
      lon: Number(getAISField(row, ['LON', 'lon', 'longitude'], NaN)),
      sog: Number(getAISField(row, ['SOG', 'sog', 'speed'], 0)),
      type: Number(getAISField(row, ['VesselType', 'vesselType', 'vessel_type'], NaN)),
      time: String(getAISField(row, ['BaseDateTime', 'timestamp', 'time'], '')),
    })).filter(r => Number.isFinite(r.lat) && Number.isFinite(r.lon) && r.lat >= -90 && r.lat <= 90 && r.lon >= -180 && r.lon <= 180);
    const lats = valid.map(r => r.lat), lons = valid.map(r => r.lon);
    const minLat = Math.min(...lats), maxLat = Math.max(...lats), minLon = Math.min(...lons), maxLon = Math.max(...lons);
    const spanLat = Math.max(maxLat - minLat, 0.001), spanLon = Math.max(maxLon - minLon, 0.001);
    const mapPoints = valid.slice(0, 1600).map((r, i) => ({
      ...r,
      x: 18 + ((r.lon - minLon) / spanLon) * 564,
      y: 18 + ((maxLat - r.lat) / spanLat) * 224,
      key: `${r.mmsi}-${i}`,
    }));
    const types = new Map();
    valid.forEach(r => {
      const key = Number.isFinite(r.type) ? `Type ${r.type}` : 'Unknown';
      types.set(key, (types.get(key) || 0) + 1);
    });
    const typeData = Array.from(types, ([name, count]) => ({ name, count })).sort((a,b) => b.count-a.count).slice(0, 6);
    const moving = valid.filter(r => Number.isFinite(r.sog) && r.sog > 0);
    const avgSpeed = valid.length ? valid.reduce((sum,r) => sum + (Number.isFinite(r.sog) ? r.sog : 0), 0) / valid.length : 0;
    const uniqueVessels = new Set(valid.map(r => r.mmsi)).size;
    const timestamps = valid.map(r => r.time).filter(Boolean).sort();
    const recent = [...valid].sort((a,b) => b.time.localeCompare(a.time)).slice(0, 8);
    const bins = [
      { name: '0 kn', count: valid.filter(r => r.sog === 0).length },
      { name: '0–5 kn', count: valid.filter(r => r.sog > 0 && r.sog <= 5).length },
      { name: '5–10 kn', count: valid.filter(r => r.sog > 5 && r.sog <= 10).length },
      { name: '10+ kn', count: valid.filter(r => r.sog > 10).length },
    ];
    return { valid, mapPoints, typeData, moving: moving.length, avgSpeed, uniqueVessels, timestamps, recent, bins, minLat, maxLat, minLon, maxLon };
  }, [rows]);

  const panelStyle = { background: 'linear-gradient(145deg,#081d2d,#061725)', border: '1px solid #173a53', borderRadius: 7, padding: 12, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10, boxShadow: '0 8px 20px rgba(0,0,0,.12)' };
  const headingStyle = { color: '#e8f4ff', fontSize: 11, fontWeight: 800, letterSpacing: '.35px', margin: 0, textTransform: 'uppercase' };
  const smallLabel = { color: '#8eabc1', fontSize: 9 };
  const metricStyle = { color: '#f1f7fc', fontSize: 22, fontWeight: 800, lineHeight: 1.1 };
  const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 8, marginBottom: 10 };
  const kpiStyle = { ...panelStyle, minHeight: 76, justifyContent: 'center', gap: 5 };
  const fmt = n => Number(n || 0).toLocaleString('en-IN');
  const dateRange = data.timestamps.length ? `${data.timestamps[0]} → ${data.timestamps[data.timestamps.length - 1]}` : '—';

  return (
    <div className="mc-ais-overview">
      <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,marginBottom:10,flexWrap:'wrap' }}>
        <div><div style={{color:'#64b9ee',fontSize:9,fontWeight:800,letterSpacing:1}}>UCCIS / AIS DATA MONITORING</div><h2 style={{color:'#f1f7fc',fontSize:18,margin:'3px 0'}}>AIS Vessel Overview</h2><div style={{...smallLabel,fontSize:10}}>Vessel positions, movement, vessel types and feed coverage</div></div>
        <div style={{display:'flex',alignItems:'center',gap:10}}><span style={{color:'#9bb6c9',fontSize:9}}>{loading ? 'Loading AIS…' : `${source} · ${fmt(data.valid.length)} valid records`}</span><button type="button" onClick={()=>setRefreshKey(v=>v+1)} disabled={loading} style={{background:'#0b2b42',border:'1px solid #28516d',color:'#d9efff',borderRadius:5,padding:'7px 10px',fontSize:10,cursor:'pointer'}}>{loading?'Loading…':'Refresh AIS'}</button></div>
      </div>
      {error && <div role="alert" style={{color:'#ffb4b4',fontSize:11,padding:10,background:'#321d25',borderRadius:6,marginBottom:10}}>{error} · Confirm AIS_file(20261029-073355).csv is inside frontend/public.</div>}
      <div style={gridStyle}>
        <div style={kpiStyle}><span style={smallLabel}>AIS RECORDS</span><strong style={metricStyle}>{loading?'…':fmt(data.valid.length)}</strong><span style={smallLabel}>Valid coordinate rows</span></div>
        <div style={kpiStyle}><span style={smallLabel}>UNIQUE VESSELS</span><strong style={metricStyle}>{loading?'…':fmt(data.uniqueVessels)}</strong><span style={smallLabel}>Distinct MMSI identifiers</span></div>
        <div style={kpiStyle}><span style={smallLabel}>MOVING VESSELS</span><strong style={{...metricStyle,color:'#36c995'}}>{loading?'…':fmt(data.moving)}</strong><span style={smallLabel}>SOG greater than 0 knots</span></div>
        <div style={kpiStyle}><span style={smallLabel}>AVERAGE SPEED</span><strong style={metricStyle}>{loading?'…':`${data.avgSpeed.toFixed(1)} kn`}</strong><span style={smallLabel}>Across valid records</span></div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'minmax(0,1.25fr) minmax(250px,.9fr) minmax(250px,.9fr)',gap:9,marginBottom:9}}>
        <section style={panelStyle}>
          <h3 style={headingStyle}>VESSEL POSITION MAP</h3>
          {loading ? <div style={{color:'#9bb6c9',fontSize:11,padding:20}}>Loading coordinates…</div> : data.mapPoints.length ? <>
            <svg viewBox="0 0 600 260" role="img" aria-label="AIS vessel positions plotted from latitude and longitude" style={{width:'100%',height:230,background:'#071a29',borderRadius:5,border:'1px solid #16364d'}}>
              {Array.from({length:7},(_,i)=><line key={`v${i}`} x1={18+i*94} y1="10" x2={18+i*94} y2="250" stroke="#17364b" strokeDasharray="3 5"/>)}
              {Array.from({length:5},(_,i)=><line key={`h${i}`} x1="10" y1={18+i*56} x2="590" y2={18+i*56} stroke="#17364b" strokeDasharray="3 5"/>)}
              {data.mapPoints.map(p=><circle key={p.key} cx={p.x} cy={p.y} r="2.1" fill={p.sog>0?'#27c994':'#e3ad35'} opacity=".78"><title>{`MMSI ${p.mmsi} · ${p.lat.toFixed(4)}, ${p.lon.toFixed(4)} · ${p.sog} kn`}</title></circle>)}
            </svg>
            <div style={{display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap',...smallLabel}}><span>Longitude {data.minLon.toFixed(2)} to {data.maxLon.toFixed(2)}</span><span>Latitude {data.minLat.toFixed(2)} to {data.maxLat.toFixed(2)}</span></div>
            <div style={{display:'flex',gap:14,...smallLabel}}><span><i style={{display:'inline-block',width:7,height:7,borderRadius:9,background:'#27c994',marginRight:5}}/>Moving</span><span><i style={{display:'inline-block',width:7,height:7,borderRadius:9,background:'#e3ad35',marginRight:5}}/>Stationary</span></div>
          </> : <div style={{color:'#9bb6c9',fontSize:11}}>No valid AIS coordinates available.</div>}
        </section>
        <section style={panelStyle}>
          <h3 style={headingStyle}>VESSEL TYPE DISTRIBUTION</h3>
          {loading ? <div style={{color:'#9bb6c9',fontSize:11}}>Loading…</div> : data.typeData.map((item,i)=><div key={item.name} style={{display:'grid',gridTemplateColumns:'62px 1fr 38px',gap:7,alignItems:'center',fontSize:9,color:'#c7d9e8'}}><span>{item.name}</span><div style={{height:7,background:'#15344a',borderRadius:5,overflow:'hidden'}}><i style={{display:'block',height:'100%',width:`${Math.max(2,item.count/(data.valid.length||1)*100)}%`,background:['#2795dc','#21a66a','#d59c12','#8c5bd2','#159eae','#e47b27'][i],borderRadius:5}}/></div><b style={{textAlign:'right'}}>{fmt(item.count)}</b></div>)}
          <div style={{marginTop:'auto',color:'#8eabc1',fontSize:9}}>Top 6 vessel-type codes from the AIS feed</div>
        </section>
        <section style={panelStyle}>
          <h3 style={headingStyle}>SPEED PROFILE</h3>
          {loading ? <div style={{color:'#9bb6c9',fontSize:11}}>Loading…</div> : data.bins.map((item,i)=><div key={item.name} style={{display:'grid',gridTemplateColumns:'55px 1fr 42px',gap:7,alignItems:'center',fontSize:9,color:'#c7d9e8'}}><span>{item.name}</span><div style={{height:8,background:'#15344a',borderRadius:5,overflow:'hidden'}}><i style={{display:'block',height:'100%',width:`${item.count/(data.valid.length||1)*100}%`,background:['#6c8ca6','#2795dc','#21a66a','#d59c12'][i],borderRadius:5}}/></div><b style={{textAlign:'right'}}>{fmt(item.count)}</b></div>)}
          <div style={{marginTop:'auto',color:'#8eabc1',fontSize:9}}>Speed over ground (knots)</div>
        </section>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'minmax(0,1.15fr) minmax(0,1fr)',gap:9}}>
        <section style={panelStyle}>
          <h3 style={headingStyle}>LATEST AIS POSITION REPORTS</h3>
          <div style={{overflowX:'auto'}}>
            <table style={{width:'100%',borderCollapse:'collapse',fontSize:9,color:'#cbddea'}}>
              <thead><tr>{['MMSI','LATITUDE','LONGITUDE','SPEED','VESSEL TYPE','TIMESTAMP'].map(h=><th key={h} style={{textAlign:'left',padding:'6px 5px',color:'#8eabc1',borderBottom:'1px solid #23445b',whiteSpace:'nowrap'}}>{h}</th>)}</tr></thead>
              <tbody>{data.recent.map((r,i)=><tr key={`${r.mmsi}-${i}`}>{[r.mmsi,r.lat.toFixed(4),r.lon.toFixed(4),`${r.sog} kn`,Number.isFinite(r.type)?r.type:'—',r.time||'—'].map((v,j)=><td key={j} style={{padding:'7px 5px',borderBottom:'1px solid #142f43',whiteSpace:'nowrap'}}>{v}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </section>
        <section style={panelStyle}>
          <h3 style={headingStyle}>AIS FEED QUALITY & COVERAGE</h3>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
            <div><div style={smallLabel}>COORDINATE COVERAGE</div><strong style={{...metricStyle,fontSize:19}}>{loading?'…':`${data.valid.length ? (data.valid.length/rows.length*100).toFixed(1):0}%`}</strong></div>
            <div><div style={smallLabel}>VESSEL TYPE AVAILABLE</div><strong style={{...metricStyle,fontSize:19}}>{loading?'…':fmt(data.valid.filter(r=>Number.isFinite(r.type)).length)}</strong></div>
          </div>
          <div><div style={smallLabel}>DATASET TIME RANGE</div><div style={{fontSize:10,color:'#d9e8f4',marginTop:4}}>{dateRange}</div></div>
          <div style={{fontSize:9,color:'#e8bd63',lineHeight:1.5,marginTop:'auto'}}>Source data contains global vessel AIS positions (MMSI, BaseDateTime, LAT, LON, SOG, VesselType). The supplied file's records are dated 1 Jan 2022 and coordinates span multiple regions; they are not Maharashtra district, project, grievance or government-performance data.</div>
        </section>
      </div>
    </div>
  );
}



function AISFilterResults({ filters }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function loadAIS() {
      setLoading(true);
      setError('');
      const csvUrl = `${process.env.PUBLIC_URL || ''}/AIS_file(20261029-073355).csv`;
      try {
        const response = await fetch(csvUrl, { headers: { Accept: 'text/csv,text/plain,*/*' } });
        if (!response.ok) throw new Error(`${response.status} ${response.statusText} while loading ${csvUrl}`);
        const csv = await response.text();
        const rows = parseAISCSV(csv);
        if (!rows.length) throw new Error('The AIS CSV loaded but contains no records.');
        if (!cancelled) setRecords(rows);
      } catch (err) {
        if (!cancelled) {
          setRecords([]);
          setError(err?.message || 'Unable to load the AIS CSV file.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadAIS();
    return () => { cancelled = true; };
  }, [refreshKey]);

  const result = useMemo(() => {
    const rows = records.filter((row) => {
      const timestamp = getAISField(row, ['BaseDateTime', 'basedatetime', 'timestamp', 'updatedAt'], null);
      if (timestamp && filters.period !== 'All Time') {
        const date = new Date(timestamp);
        if (!Number.isNaN(date.getTime())) {
          const now = new Date('2026-10-31T23:59:59');
          let cutoff = null;
          if (filters.period === 'Today') cutoff = new Date('2026-10-31T00:00:00');
          else if (filters.period === 'Last 7 Days') cutoff = new Date(now.getTime() - 7 * 86400000);
          else if (filters.period === 'Last 30 Days') cutoff = new Date(now.getTime() - 30 * 86400000);
          else if (filters.period === 'Current Quarter') {
            const month = now.getMonth();
            cutoff = new Date(now.getFullYear(), Math.floor(month / 3) * 3, 1);
          }
          if (cutoff && date < cutoff) return false;
        }
      }
      // Only apply geography/department filters if those columns exist in the AIS feed.
      const zoneValue = getAISField(row, ['zone', 'zoneName', 'zone_name', 'region'], null);
      const cityValue = getAISField(row, ['city', 'district', 'cityName', 'districtName'], null);
      const deptValue = getAISField(row, ['department', 'departmentName', 'department_name'], null);
      if (filters.zone !== 'All Zones' && zoneValue && String(zoneValue).toLowerCase() !== filters.zone.toLowerCase()) return false;
      if (filters.city !== 'All Cities' && cityValue && String(cityValue).toLowerCase() !== filters.city.toLowerCase()) return false;
      if (filters.department !== 'All Departments' && deptValue && String(deptValue).toLowerCase() !== filters.department.toLowerCase()) return false;
      return true;
    });
    const hasZone = records.some((r) => getAISField(r, ['zone', 'zoneName', 'zone_name', 'region'], null));
    const hasCity = records.some((r) => getAISField(r, ['city', 'district', 'cityName', 'districtName'], null));
    const hasDepartment = records.some((r) => getAISField(r, ['department', 'departmentName', 'department_name'], null));
    return { rows, hasZone, hasCity, hasDepartment };
  }, [records, filters]);

  return (
    <section className="mc-panel" style={{ marginBottom: 16 }}>
      <div className="mc-panel-heading">
        <h2>AIS RECORDS — FILTER RESULTS</h2>
        <button type="button" onClick={() => setRefreshKey((v) => v + 1)} disabled={loading}
          style={{ background: 'transparent', color: '#9bc9eb', border: '1px solid #294b65', borderRadius: 6, padding: '6px 10px', cursor: loading ? 'wait' : 'pointer', fontSize: 11 }}>
          {loading ? 'Loading…' : 'Refresh AIS'}
        </button>
      </div>
      <div className="mc-dept-data-note" style={{ marginBottom: 12 }}>
        Applied filters: {filters.zone} · {filters.city} · {filters.department} · {filters.period}
      </div>
      {loading ? <div style={{ padding: 16, color: '#a9bdce' }}>Loading AIS records…</div> :
       error ? <div role="alert" style={{ padding: 16, color: '#ffb0b0' }}><strong>Could not load AIS records.</strong><p>{error}</p><p>Confirm that the CSV file is located in <code>frontend/public/</code> and that its filename matches exactly.</p></div> :
       <>
         <div className="mc-department-summary-grid" style={{ marginBottom: 12 }}>
           <div className="mc-dept-summary-card"><span>MATCHING AIS RECORDS</span><strong>{result.rows.length.toLocaleString('en-IN')}</strong><small>After applying supported filters</small></div>
           <div className="mc-dept-summary-card"><span>WITH COORDINATES</span><strong>{result.rows.filter(r => getAISField(r,['LAT','lat','latitude'],null) !== null && getAISField(r,['LON','lon','longitude'],null) !== null).length.toLocaleString('en-IN')}</strong><small>Latitude and longitude present</small></div>
           <div className="mc-dept-summary-card"><span>MOVING VESSELS</span><strong>{result.rows.filter(r => Number(getAISField(r,['SOG','sog'],0)) > 0).length.toLocaleString('en-IN')}</strong><small>Speed over ground greater than 0</small></div>
         </div>
         {(!result.hasZone && filters.zone !== 'All Zones') || (!result.hasCity && filters.city !== 'All Cities') || (!result.hasDepartment && filters.department !== 'All Departments') ?
           <p style={{ color: '#f4bd59', fontSize: 12, margin: '0 0 12px' }}>
             The uploaded AIS dataset contains vessel position fields (MMSI, BaseDateTime, LAT, LON, SOG, VesselType), not all selected UCCIS zone, city or department fields. Those unavailable filters cannot narrow vessel records; the time filter is applied where timestamps are available.
           </p> : null}
         {result.rows.length === 0 ? <div style={{ padding: 16, color: '#a9bdce' }}>No AIS records match the applied time filter.</div> :
           <div className="mc-dept-table-wrap">
             <table className="mc-dept-table">
               <thead><tr><th>MMSI</th><th>Latitude</th><th>Longitude</th><th>Speed (knots)</th><th>Vessel Type</th><th>Base Date / Time</th></tr></thead>
               <tbody>{result.rows.slice(0, 250).map((row, index) => <tr key={`${getAISField(row,['MMSI','mmsi'],'record')}-${index}`}>
                 <td>{getAISField(row,['MMSI','mmsi'])}</td>
                 <td>{getAISField(row,['LAT','lat','latitude'])}</td>
                 <td>{getAISField(row,['LON','lon','longitude'])}</td>
                 <td>{getAISField(row,['SOG','sog'])}</td>
                 <td>{getAISField(row,['VesselType','vesselType','vessel_type'])}</td>
                 <td>{getAISField(row,['BaseDateTime','basedatetime','timestamp'])}</td>
               </tr>)}</tbody>
             </table>
             {result.rows.length > 250 && <p className="mc-dept-data-note">Showing first 250 of {result.rows.length.toLocaleString('en-IN')} matching records.</p>}
           </div>}
       </>}
      <div className="mc-dept-data-note" style={{ marginTop: 10 }}>
        Source: AIS CSV. These are vessel-position records, not city water, traffic, waste, grievance or municipal service records.
      </div>
    </section>
  );
}


export default function MainCommandDashboard() {
  const navigate = useNavigate();
  const [active, setActive] = useState('overview');
  const [zone, setZone] = useState('All Zones');
  const [city, setCity] = useState('All Cities');
  const [department, setDepartment] = useState('All Departments');
  const [period, setPeriod] = useState('Last 7 Days');
  const [filtersApplied, setFiltersApplied] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState(null);
  const [alerts, setAlerts] = useState(initialAlerts);
  const [notice, setNotice] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationCount, setNotificationCount] = useState(12);
  const [showSettings, setShowSettings] = useState(false);
  const [showSignOut, setShowSignOut] = useState(false);
  const [defaultView, setDefaultView] = useState('overview');
  const currentDate = '28 Oct 2026';
  const filteredAlerts = useMemo(() => alerts.filter((item) => `${item.title} ${item.detail}`.toLowerCase().includes(search.toLowerCase())), [alerts, search]);

  const activate = (key, label) => {
    setActive(key);
    setMobileMenu(false);
    if (key === 'reports') navigate('/ais');
    else if (key === 'projects') setNotice('');
    else if (key === 'field') setNotice('');
    else if (key === 'alerts') setNotice('');
    else if (key === 'departments') setNotice('');
    else if (key === 'grievances') setNotice('');
    else if (key === 'zones') setNotice('Zone Intelligence selected. The register loads zone records from the configured backend API.');
    else setNotice('');
  };
  const quickAction = (label) => setNotice(`${label}: action selected. Connect this control to the corresponding secured backend workflow to execute it.`);
  const applyFilters = () => {
    const nextFilters = { zone, city, department, period };
    setAppliedFilters(nextFilters);
    setFiltersApplied(true);
    setNotice('');
    setActive('overview');
  };

  return <div className="mc-shell">
    <aside className={`mc-sidebar ${mobileMenu ? 'is-open' : ''}`}>
      <div className="mc-brand"><div className="mc-seal"><Landmark size={24}/></div><div><strong>Government of Maharashtra</strong><span>Urban Development Department</span></div><button className="mc-mobile-close" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X size={18}/></button></div>
      <div className="mc-side-label">EXECUTIVE SUMMARY</div>
      {navGroups[0].items.map((item) => { const Icon = item.icon; return <button key={item.key} className={`mc-nav-item ${active === item.key ? 'active' : ''}`} onClick={() => activate(item.key, item.label)}><Icon size={15}/><span>{item.label}</span>{item.count && <b>{item.count}</b>}</button>; })}
      <div className="mc-filter-box"><h3>FILTERS</h3>
        <label>Zone<select value={zone} onChange={(e) => setZone(e.target.value)}><option>All Zones</option><option>Konkan</option><option>Pune</option><option>Nashik</option><option>Amravati</option><option>Nagpur</option><option>Aurangabad</option></select></label>
        <label>City<select value={city} onChange={(e) => setCity(e.target.value)}><option>All Cities</option><option>Mumbai</option><option>Pune</option><option>Nashik</option><option>Nagpur</option><option>Kolhapur</option><option>Thane</option></select></label>
        <label>Department<select value={department} onChange={(e) => setDepartment(e.target.value)}><option>All Departments</option>{departments.map((d) => <option key={d.name}>{d.name}</option>)}</select></label>
        <label>Time Period<select value={period} onChange={(e) => setPeriod(e.target.value)}><option>Last 7 Days</option><option>Today</option><option>Last 30 Days</option><option>Current Quarter</option></select></label>
        <button className="mc-apply" onClick={applyFilters}>Apply Filters</button>{filtersApplied && <small className="mc-filter-note">Filters saved for this view</small>}
      </div>
      <div className="mc-sidebar-foot"><span>Last Data Refresh</span><strong>28 Oct 2026 | 11:25 AM</strong><span>Data Source</span><strong>UCCIS Integrated Urban Systems</strong><small>Demo dashboard values · API connection pending</small></div>
    </aside>

    <main className="mc-main">
      <header className="mc-topbar">
        <button className="mc-menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation"><Menu size={19}/></button>
        <div className="mc-title-block"><h1>UCCIS CITY COMMAND & CONTROL</h1><p>Integrated City Services · Water · Traffic · Waste · Citizen Grievances · Field Operations</p></div>
        <div className="mc-user"><span className="mc-user-name">UCCIS Administrator<small>Role-based portal access<br/>City Operations</small></span><div className="mc-date"><CalendarDays size={19}/><span>{currentDate}<small>11:25 AM</small></span></div>
          <button className="mc-icon-btn notification-btn" onClick={() => setShowNotifications(!showNotifications)} aria-label="Notifications"><Bell size={19}/>{notificationCount > 0 && <b>{notificationCount}</b>}</button><button className="mc-icon-btn" onClick={() => { setShowNotifications(false); setShowSettings(true); }} aria-label="Open settings" title="Settings"><Settings size={19}/></button><button className="mc-icon-btn" onClick={() => { setShowNotifications(false); setShowSignOut(true); }} aria-label="Open sign-out confirmation" title="Sign out"><LogOut size={19}/></button>
        </div>
        {showNotifications && <div className="mc-notification-pop" role="dialog" aria-label="Notifications"><strong>Notifications</strong><p>{notificationCount > 0 ? `${notificationCount} items need attention.` : 'You are all caught up. No new notifications.'}</p><div className="mc-notification-actions" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, width: '100%', marginTop: 12 }}><button type="button" className="mc-review-alerts" onClick={() => { setShowNotifications(false); activate('alerts','Alerts'); }} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, border: 0, background: 'transparent', color: '#64e6c3', padding: '5px 0', cursor: 'pointer', fontSize: 11 }}>Review alerts <ExternalLink size={13}/></button><button type="button" className="mc-clear-notifications" onClick={() => setNotificationCount(0)} disabled={notificationCount === 0} style={{ marginLeft: 'auto', border: '1px solid #31536a', borderRadius: 5, background: 'transparent', color: notificationCount === 0 ? '#60798c' : '#c7d9e8', padding: '5px 9px', cursor: notificationCount === 0 ? 'not-allowed' : 'pointer', fontSize: 11 }}>Clear all</button></div></div>}

        {showSettings && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowSettings(false); }} style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(1, 10, 19, .78)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18 }}>
          <section role="dialog" aria-modal="true" aria-labelledby="mc-settings-title" style={{ width: 'min(520px, 100%)', background: '#0a2031', border: '1px solid #28516d', borderRadius: 14, boxShadow: '0 24px 70px rgba(0,0,0,.45)', color: '#eef7ff', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '18px 20px', borderBottom: '1px solid #1c3b52' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}><span style={{ width: 40, height: 40, borderRadius: 10, display: 'grid', placeItems: 'center', background: '#123d59', color: '#62c9f5' }}><Settings size={21}/></span><div><h2 id="mc-settings-title" style={{ margin: 0, fontSize: 17 }}>Dashboard Settings</h2><small style={{ color: '#91aec4' }}>Manage your workspace preferences</small></div></div>
              <button type="button" onClick={() => setShowSettings(false)} aria-label="Close settings" style={{ border: 0, background: 'transparent', color: '#b9d0e1', cursor: 'pointer', padding: 5 }}><X size={20}/></button>
            </div>
            <div style={{ padding: 20, display: 'grid', gap: 16 }}>
              <div style={{ padding: 13, borderRadius: 9, background: '#071827', border: '1px solid #1b3b52' }}>
                <div style={{ color: '#68c9f4', fontWeight: 800, fontSize: 11, letterSpacing: '.08em', marginBottom: 7 }}>SIGNED-IN PROFILE</div>
                <strong>UCCIS Administrator</strong><div style={{ color: '#9db7ca', fontSize: 12, marginTop: 4 }}>Role: Administrator · Workspace: City Operations</div>
              </div>
              <label style={{ display: 'grid', gap: 7, fontSize: 13, color: '#c7d9e8' }}>Default page for this session
                <select value={defaultView} onChange={(event) => setDefaultView(event.target.value)} style={{ width: '100%', padding: '11px 12px', borderRadius: 7, border: '1px solid #31536a', background: '#071827', color: '#eef7ff' }}>
                  <option value="overview">State Overview</option><option value="departments">Department Performance</option><option value="zones">Zone Intelligence</option><option value="alerts">Alerts &amp; Escalations</option><option value="projects">Projects Monitoring</option><option value="field">Field Execution</option><option value="grievances">Grievances</option><option value="city-operations">City Operations &amp; Portals</option>
                </select>
              </label>
              <div style={{ color: '#8eaabd', fontSize: 11, lineHeight: 1.5 }}>These preferences apply in the current dashboard session. Persistent user preferences require a connected profile/settings API.</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 9, padding: '14px 20px', borderTop: '1px solid #1c3b52' }}>
              <button type="button" onClick={() => setShowSettings(false)} style={{ padding: '9px 14px', borderRadius: 7, border: '1px solid #31536a', background: 'transparent', color: '#c7d9e8', cursor: 'pointer' }}>Cancel</button>
              <button type="button" onClick={() => { setActive(defaultView); setMobileMenu(false); setShowSettings(false); setNotice('Settings applied for this session.'); }} style={{ padding: '9px 14px', borderRadius: 7, border: '1px solid #168a70', background: '#0d8068', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Apply Settings</button>
            </div>
          </section>
        </div>}
        {showSignOut && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowSignOut(false); }} style={{ position: 'fixed', inset: 0, zIndex: 10001, background: 'rgba(1, 10, 19, .78)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18 }}>
          <section role="dialog" aria-modal="true" aria-labelledby="mc-signout-title" style={{ width: 'min(420px, 100%)', background: '#0a2031', border: '1px solid #28516d', borderRadius: 14, boxShadow: '0 24px 70px rgba(0,0,0,.45)', color: '#eef7ff', overflow: 'hidden' }}>
            <div style={{ padding: 20, textAlign: 'center' }}>
              <span style={{ width: 48, height: 48, margin: '0 auto 12px', borderRadius: 14, display: 'grid', placeItems: 'center', background: '#3a2026', color: '#ff9b9b' }}><LogOut size={22}/></span>
              <h2 id="mc-signout-title" style={{ margin: '0 0 8px', fontSize: 18 }}>Sign out of UCCIS?</h2>
              <p style={{ margin: 0, color: '#a9c0d2', fontSize: 13, lineHeight: 1.6 }}>You are currently signed in as UCCIS Administrator. Do you want to continue?</p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 9, padding: '0 20px 20px' }}>
              <button type="button" onClick={() => setShowSignOut(false)} style={{ padding: '9px 14px', borderRadius: 7, border: '1px solid #31536a', background: 'transparent', color: '#c7d9e8', cursor: 'pointer' }}>Stay Signed In</button>
              <button type="button" onClick={() => {
                // Clear the client-side authentication data before leaving the dashboard.
                // Keep unrelated settings and other application data intact.
                try {
                  localStorage.removeItem('token');
                  localStorage.removeItem('user');
                  localStorage.removeItem('authToken');
                  localStorage.removeItem('currentUser');
                } catch (storageError) {
                  console.warn('Could not clear local authentication data:', storageError);
                }
                setShowSignOut(false);
                navigate('/login', { replace: true });
              }} style={{ padding: '9px 14px', borderRadius: 7, border: '1px solid #a94450', background: '#8f303b', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Confirm Sign Out</button>
            </div>
            <div style={{ padding: '0 20px 14px', textAlign: 'center', color: '#809bad', fontSize: 10 }}>You will be redirected to the shared login page.</div>
          </section>
        </div>}
      </header>
      <div className="mc-content">
        {filtersApplied && appliedFilters && <AISFilterResults filters={appliedFilters} />}
        {active === 'city-operations' ? <CityOperationsPortal /> : active === 'zones' ? <ZoneIntelligenceView /> : active === 'departments' ? <DepartmentPerformanceView selectedDepartment={department} onDepartmentChange={setDepartment} /> : active === 'alerts' ? <AlertsEscalationsView alerts={alerts} setAlerts={setAlerts} /> : active === 'projects' ? <ProjectsMonitoringView /> : active === 'field' ? <FieldExecutionView /> : active === 'grievances' ? <GrievancesView /> : <>
        {notice && <div className="mc-notice" role="status"><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15}/></button></div>}
        <AISCommandOverview />
        <div className="mc-disclaimer" style={{marginTop:10}}>AIS dashboard metrics are calculated from the connected AIS feed. This dataset is historical global vessel-position data and must not be interpreted as Maharashtra urban-service or district-risk information.</div>
        </>}
      </div>
    </main>
  </div>;
}
