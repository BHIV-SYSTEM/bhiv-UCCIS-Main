
const axios = require("axios");
const fs = require("fs");
const path = require("path");

const configPath = path.join(
  __dirname,
  "integrationConfig.json"
);

const integrationConfig = JSON.parse(
  fs.readFileSync(configPath, "utf8")
);

class ApiGateway {
  getSystem(systemId) {
    const id = String(systemId || "").toLowerCase();
    const system = integrationConfig.systems[id];

    if (!system) {
      const error = new Error("Unknown integration system");
      error.statusCode = 404;
      throw error;
    }

    const enabled =
      process.env[system.enabledEnv] === "true";

    const baseUrl =
      process.env[system.baseUrlEnv] || "";

    return {
      id,
      ...system,
      enabled,
      configured: Boolean(baseUrl),
      baseUrl
    };
  }

  getPublicSystemStatus(systemId) {
    const system = this.getSystem(systemId);

    return {
      id: system.id,
      name: system.name,
      enabled: system.enabled,
      configured: system.configured,
      status:
        !system.enabled
          ? "disabled"
          : system.configured
            ? "configured"
            : "not_configured"
    };
  }

  listSystems() {
    return Object.keys(integrationConfig.systems).map(
      (id) => this.getPublicSystemStatus(id)
    );
  }

  validatePath(apiPath) {
    if (typeof apiPath !== "string" || !apiPath.trim()) {
      const error = new Error("A valid API path is required");
      error.statusCode = 400;
      throw error;
    }

    if (
      apiPath.includes("://") ||
      apiPath.startsWith("//") ||
      apiPath.includes("..") ||
      apiPath.includes("\\") ||
      apiPath.includes("#")
    ) {
      const error = new Error("Invalid API path");
      error.statusCode = 400;
      throw error;
    }

    return apiPath.startsWith("/")
      ? apiPath
      : `/${apiPath}`;
  }

  async request(systemId, apiPath, params = {}) {
    const system = this.getSystem(systemId);

    if (!system.enabled) {
      const error = new Error(
        `${system.name} integration is disabled`
      );
      error.statusCode = 403;
      throw error;
    }

    if (!system.configured) {
      const error = new Error(
        `${system.name} API URL is not configured`
      );
      error.statusCode = 503;
      throw error;
    }

    const safePath = this.validatePath(apiPath);

    const baseUrl = system.baseUrl.replace(/\/+$/, "");
    const url = `${baseUrl}${safePath}`;

    const token = process.env[system.tokenEnv];

    const headers = {
      Accept: "application/json"
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await axios.get(url, {
        params,
        headers,
        timeout: 15000,
        maxRedirects: 0,
        maxContentLength: 5 * 1024 * 1024,
        maxBodyLength: 5 * 1024 * 1024,
        validateStatus: (status) =>
          status >= 200 && status < 300
      });

      return {
        success: true,
        system: system.id,
        statusCode: response.status,
        retrievedAt: new Date().toISOString(),
        data: response.data
      };
    } catch (err) {
      const error = new Error(
        err.response
          ? `External API returned HTTP ${err.response.status}`
          : err.code === "ECONNABORTED"
            ? "External API request timed out"
            : "Unable to connect to external API"
      );

      error.statusCode =
        err.response?.status || 502;

      throw error;
    }
  }

  async checkHealth(systemId) {
    const system = this.getSystem(systemId);

    if (!system.enabled || !system.configured) {
      return this.getPublicSystemStatus(systemId);
    }

    try {
      await this.request(
        systemId,
        system.healthPath || "/health"
      );

      return {
        id: system.id,
        name: system.name,
        status: "online",
        checkedAt: new Date().toISOString()
      };
    } catch (err) {
      return {
        id: system.id,
        name: system.name,
        status: "unreachable",
        message: err.message,
        checkedAt: new Date().toISOString()
      };
    }
  }
}

module.exports = new ApiGateway();
