# ============================================================
# UCCIS Platform – Backend Production Dockerfile
# Multi-stage build for Node.js Express backend with SQLite3 & MongoDB
# ============================================================

# ------------------------------------------------------------
# Stage 1: Build & Dependencies
# ------------------------------------------------------------
FROM node:24-bookworm-slim AS builder

WORKDIR /app

# Install native build tools only if sqlite3 needs a source fallback
RUN apt-get update && \
    apt-get install -y --no-install-recommends python3 make g++ && \
    rm -rf /var/lib/apt/lists/*

# Copy package dependency manifests
COPY package*.json ./

# Install production dependencies deterministically from lockfile
RUN npm ci --omit=dev

# Copy backend source code
COPY . .

# ------------------------------------------------------------
# Stage 2: Production Runtime
# ------------------------------------------------------------
FROM node:24-bookworm-slim

WORKDIR /app

# Install dumb-init for signal handling and curl for container healthcheck
RUN apt-get update && \
    apt-get install -y --no-install-recommends dumb-init curl ca-certificates && \
    rm -rf /var/lib/apt/lists/*

# Create non-root user for security compliance
RUN groupadd -g 1001 nodejs && \
    useradd -m -u 1001 -g nodejs -s /bin/sh nodejs

# Copy application and production node_modules from builder stage
COPY --from=builder --chown=nodejs:nodejs /app /app

# Ensure runtime directories exist with appropriate ownership
RUN mkdir -p /app/logs /app/runtime_logs /app/database/sqlite /app/data && \
    chown -R nodejs:nodejs /app/logs /app/runtime_logs /app/database/sqlite /app/data

# Switch to unprivileged user
USER nodejs

# Backend listens internally on port 5000
EXPOSE 5000

# Container-level healthcheck against the UCCIS health endpoint
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD curl -fsS http://127.0.0.1:5000/api/health || exit 1

# Process supervisor
ENTRYPOINT ["dumb-init", "--"]

# Launch UCCIS backend server
CMD ["node", "server.js"]
