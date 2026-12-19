
import axios from "axios";

// ======================================================
// BASE API CONFIGURATION
// ======================================================

const API_BASE_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_ROOT = API_BASE_URL.endsWith("/api")
  ? API_BASE_URL
  : `${API_BASE_URL}/api`;

console.log("======================================");
console.log("UCCIS API BASE URL:", API_BASE_URL);
console.log("UCCIS API ROOT:", API_ROOT);
console.log("======================================");

// ======================================================
// AXIOS INSTANCE
// ======================================================

const API = axios.create({
  baseURL: API_ROOT,
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
  },
});

// ======================================================
// REQUEST INTERCEPTOR
// ======================================================

API.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      localStorage.getItem("authToken");

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    console.log(
      "[API REQUEST]",
      config.method?.toUpperCase(),
      `${config.baseURL}${config.url}`,
      "Bearer token attached:",
      Boolean(token)
    );

    return config;
  },
  (error) => Promise.reject(error)
);

// ======================================================
// RESPONSE INTERCEPTOR
// ======================================================

API.interceptors.response.use(
  (response) => {
    console.log(
      "[API RESPONSE]",
      response.status,
      response.config.url
    );

    return response;
  },
  (error) => {
    console.error(
      "[API ERROR]",
      error.response?.status,
      error.response?.data || error.message
    );

    return Promise.reject(error);
  }
);

// ======================================================
// AUTHENTICATION
// ======================================================

export const loginUser = (credentials) =>
  API.post("/v2/auth/login", credentials);

export const getCurrentUser = () =>
  API.get("/v2/auth/me");

// ======================================================
// AIS INTELLIGENCE APIs
// Backend mount: app.use("/api/ais", aisRoutes)
// ======================================================

export const getAISData = (params = {}) =>
  API.get("/ais", {
    params: {
      limit: 200,
      ...params,
    },
  });

export const getAISStats = () =>
  API.get("/ais/stats");

export const getAISRecord = (params = {}) =>
  API.get("/ais", {
    params,
  });

// Compatibility exports for existing components
export const getVessels = (params = {}) =>
  API.get("/ais", {
    params: {
      limit: 200,
      ...params,
    },
  });

// ======================================================
// ZONES
// Existing backend endpoint outside /api
// ======================================================

export const getZones = async () => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/zones`,
      { timeout: 15000 }
    );

    const data = response.data;

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.zones)) return data.zones;
    if (Array.isArray(data?.data)) return data.data;

    console.error("[ZONES] Unexpected response:", data);
    return [];
  } catch (error) {
    console.error("[ZONES API ERROR]", error);
    throw error;
  }
};

// ======================================================
// ACTION TRIGGER
// ======================================================

export const sendDecisionRequest = async (request) => {
  const zoneId = Number(
    String(
      request?.zone_id ??
      request?.zoneId ??
      request?.id ??
      ""
    ).replace(/[^\d]/g, "")
  );

  if (!Number.isFinite(zoneId) || zoneId <= 0) {
    throw new Error("Invalid zone ID.");
  }

  return axios.post(
    `${API_BASE_URL}/action/trigger`,
    {
      zoneId,
      action: "deploy_waste_collection",
    },
    {
      timeout: 15000,
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
};

export const triggerExecution = (payload) =>
  axios.post(
    `${API_BASE_URL}/action/trigger`,
    payload,
    { timeout: 15000 }
  );

// ======================================================
// TASK 30 APIs
// ======================================================

export const getSignals = () => API.get("/signals");
export const getTelemetry = () => API.get("/telemetry");
export const getIncidents = () => API.get("/incidents");
export const getEscalations = () => API.get("/escalations");
export const getDecisions = () => API.get("/decisions");
export const getRuntime = () => API.get("/runtime");

// ======================================================
// TASK 32 APIs
// ======================================================

export const getDashboard = () =>
  API.get("/v2/task32/dashboard/summary");

export const getReplay = (traceId) =>
  API.get(`/v2/task32/replay/${encodeURIComponent(traceId)}`);

export const executeSignal = (payload) =>
  API.post("/v2/task32/runtime/execute-signal", payload);

// ======================================================
// TASK 34 APIs
// ======================================================

export const getEvidence = () => API.get("/evidence");
export const getObservability = () => API.get("/observability");

// ======================================================
// DEFAULT EXPORT
// ======================================================

export default API;
