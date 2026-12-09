
const Signal = require("./signal.model");

// Use the existing Task 36 signal generator.
// This is the source of traceId and signalId.
const RuntimeEngineTask36 = require("../../runtime/RuntimeEngineTask36");

class SignalService {
  async createSignal(data = {}) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("Signal data must be an object");
    }

    // Generate IDs through the existing runtime signal layer.
    const runtime = RuntimeEngineTask36.createRuntimeSignal(data);

    if (!runtime || !runtime.traceId || !runtime.signalId) {
      throw new Error("Runtime signal generation failed");
    }

    // Persist the generated signal in MongoDB.
    const signal = await Signal.create({
      traceId: runtime.traceId,
      signalId: runtime.signalId,
      source: data.source || "Nagarpranali",
      severity: data.severity || "Medium",
      status: runtime.state,
      payload: data
    });

    return signal;
  }

  async getSignals() {
    return Signal.find().sort({ createdAt: -1 });
  }

  async getSignal(traceId) {
    return Signal.findOne({ traceId });
  }
}

module.exports = new SignalService();
