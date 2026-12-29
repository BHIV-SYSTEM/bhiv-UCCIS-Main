import axios from "axios";

const API_BASE = (
  process.env.REACT_APP_API_URL ||
  "http://localhost:5000"
).trim().replace(/\/+$/, "");

const API_ROOT = API_BASE.endsWith("/api")
  ? API_BASE
  : `${API_BASE}/api`;

const projectsApi = axios.create({
  baseURL: `${API_ROOT}/projects`,
  timeout: 15000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// Reuse the token saved by the existing login flow.
projectsApi.interceptors.request.use((config) => {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken");

  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

projectsApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("[Projects API]", {
      status: error?.response?.status,
      url: error?.config?.url || "unknown endpoint",
      message: error?.response?.data?.message || error.message,
    });
    return Promise.reject(error);
  }
);

export const getProjects = async () => {
  const { data } = await projectsApi.get("/");
  return data;
};

export const getProjectMonitoring = async () => {
  const { data } = await projectsApi.get("/monitoring");
  return data;
};

export const getProjectsHealth = async () => {
  const { data } = await projectsApi.get("/health");
  return data;
};

export const getProjectById = async (id) => {
  if (!id) throw new Error("Project ID is required");
  const { data } = await projectsApi.get(`/${encodeURIComponent(id)}`);
  return data;
};

export default projectsApi;
