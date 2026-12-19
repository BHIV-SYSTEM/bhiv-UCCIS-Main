
import axios from "axios";

// ======================================================
// BASE API URL
// ======================================================

// Supports:
// REACT_APP_API_URL=https://nagarvikas.blackholeinfiverse.com
// REACT_APP_API_URL=https://nagarvikas.blackholeinfiverse.com/api

const API_BASE_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

// Prevent duplicate /api/api
const API_ROOT = API_BASE_URL.endsWith("/api")
  ? API_BASE_URL
  : `${API_BASE_URL}/api`;

console.log("======================================");
console.log("UCCIS API BASE URL:", API_BASE_URL);
console.log("UCCIS API ROOT:", API_ROOT);
console.log("======================================");

// ======================================================
// TOKEN MANAGEMENT
// ======================================================

const getAuthToken = () => {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("authToken") ||
    null
  );
};

// ======================================================
// API INSTANCE
// Used for /api/* routes
// ======================================================

const API = axios.create({
  baseURL: API_ROOT,
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// ======================================================
// REQUEST INTERCEPTOR
// Attach JWT Bearer token to protected requests
// ======================================================

API.interceptors.request.use(
  (config) => {
    const token = getAuthToken();

    config.headers = config.headers || {};

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    console.log(
      `[API REQUEST] ${config.method?.toUpperCase()} ${
        config.baseURL
      }${config.url}`
    );

    console.log(
      "[API AUTH] Bearer token attached:",
      Boolean(token)
    );

    return config;
  },
  (error) => {
    console.error("[API REQUEST ERROR]", error);
    return Promise.reject(error);
  }
);

// ======================================================
// RESPONSE INTERCEPTOR
// ======================================================

API.interceptors.response.use(
  (response) => {
    console.log(
      `[API RESPONSE] ${response.status} ${response.config.url}`,
      response.data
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
// PUBLIC AXIOS INSTANCE
// Used for endpoints outside /api
// ======================================================

const PUBLIC_API = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token here too when an endpoint requires authentication.
PUBLIC_API.interceptors.request.use(
  (config) => {
    const token = getAuthToken();

    config.headers = config.headers || {};

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ======================================================
// TASK 4 - GET ZONES
//
// Backend endpoint:
// /zones
//
// Outside the /api prefix.
// ======================================================

export const getZones = async () => {
  try {
    const response = await PUBLIC_API.get("/zones");

    console.log("[ZONES RAW RESPONSE]", response.data);

    const data = response.data;

    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data?.zones)) {
      return data.zones;
    }

    if (Array.isArray(data?.data)) {
      return data.data;
    }

    console.error(
      "[ZONES] Unexpected response format:",
      data
    );

    return [];
  } catch (error) {
    console.error(
      "[ZONES API ERROR]",
      error.response?.status,
      error.response?.data || error.message
    );

    throw error;
  }
};

// ======================================================
// TASK 4 - SEND DECISION REQUEST
//
// Backend endpoint:
// /action/trigger
//
// Outside the /api prefix.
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

  const body = {
    zoneId,
    action: "deploy_waste_collection",
  };

  console.log("[ACTION TRIGGER REQUEST]", body);

  const response = await PUBLIC_API.post(
    "/action/trigger",
    body
  );

  console.log(
    "[ACTION TRIGGER RESPONSE]",
    response.status,
    response.data
  );

  return response;
};

// ======================================================
// TRIGGER EXECUTION
// Keep existing export for UCCIS components.
// ======================================================

export const triggerExecution = async (payload) => {
  console.log("[TRIGGER EXECUTION]", payload);

  return PUBLIC_API.post(
    "/action/trigger",
    payload
  );
};

// ======================================================
// TASK 30 APIs
// ======================================================

export const getSignals = () =>
  API.get("/signals");

export const getTelemetry = () =>
  API.get("/telemetry");

export const getIncidents = () =>
  API.get("/incidents");

export const getEscalations = () =>
  API.get("/escalations");

export const getDecisions = () =>
  API.get("/decisions");

export const getRuntime = () =>
  API.get("/runtime");

// ======================================================
// AUTHENTICATION APIs
// ======================================================

export const login = (credentials) =>
  API.post("/v2/auth/login", credentials);

export const getCurrentUser = () =>
  API.get("/v2/auth/me");

// ======================================================
// TASK 32 APIs
// ======================================================

export const getDashboard = () =>
  API.get("/v2/task32/dashboard/summary");

export const getReplay = (traceId) =>
  API.get(
    `/v2/task32/replay/${encodeURIComponent(traceId)}`
  );

export const executeSignal = (payload) =>
  API.post(
    "/v2/task32/runtime/execute-signal",
    payload
  );

// ======================================================
// TASK 34 APIs
// ======================================================

export const getEvidence = () =>
  API.get("/evidence");

export const getObservability = () =>
  API.get("/observability");

// ======================================================
// DEFAULT EXPORT
// ======================================================

export default API;
