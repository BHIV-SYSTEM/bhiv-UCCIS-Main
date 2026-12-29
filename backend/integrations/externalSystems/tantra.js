
const apiGateway = require("../apiGateway");

class TantraIntegration {
  async getHealth() {
    return apiGateway.checkHealth("tantra");
  }

  async fetchData(apiPath, params = {}) {
    return apiGateway.request(
      "tantra",
      apiPath,
      params
    );
  }
}

module.exports = new TantraIntegration();
