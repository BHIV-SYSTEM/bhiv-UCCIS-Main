# UCCIS – Production Deployment & Infrastructure Guide

## 1. System Overview & Architecture

**UCCIS** (Unified Command & Control Intelligence System) is containerized as a multi-service architecture comprising:
- **Backend Service (`uccis-backend`)**: Node.js & Express API with MongoDB Atlas and an integrated SQLite compatibility data layer.
  - Container Port: `5000`
  - Production VM Mapped Port: `5005` (`http://<VM_IP>:5005`)
  - Health Endpoint: `http://localhost:5005/api/health`
- **Frontend Service (`uccis-frontend`)**: React.js production build served using `serve`
  - Container Port: `3000`
  - Production VM Mapped Port: `3010` (`http://<VM_IP>:3010`)
  - Health Endpoint: `http://localhost:3010/`

```
┌─────────────────────────────────────────────────────────────┐
│                    Production Remote VM                     │
│                                                             │
│   Host Port: 3010                       Host Port: 5005     │
│          │                                     │            │
│          ▼                                     ▼            │
│   ┌──────────────┐     uccis_network    ┌──────────────┐    │
│   │uccis-frontend│ ───────────────────> │uccis-backend │    │
│   │ (Port 3000)  │                      │ (Port 5000)  │    │
│   └──────────────┘                      └──────┬───────┘    │
│                                                │            │
│                                                ▼            │
│                                         ┌─────────────┐     │
│                                         │MongoDB Atlas│     │
│                                         └─────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Port Allocations

| Service | Container Port | VM Host Port | Health Check | Description |
|---|---|---|---|---|
| `uccis-backend` | `5000` | **`5005`** | `GET /api/health` | Express REST & WebSocket API |
| `uccis-frontend` | `3000` | **`3010`** | `GET /` | React Production Application |

*(Note: Host ports 5000–5004 and 3000–3009 are reserved for other services on the VM; 5005 and 3010 are allocated for UCCIS).*

---

## 3. Environment Configurations

> **Security Note:** Never commit real database passwords, MongoDB URIs, or JWT secrets to Git. Store production values in GitHub Secrets (`UCCIS_BACKEND_ENV_FILE`, `MONGO_URI`, etc.).

### Backend (`backend/.env`)
```env
PORT=5000
NODE_ENV=production
MONGO_URI=mongodb+srv://<db_user>:<db_password>@<cluster-host>/UCCISFinal?appName=Cluster0
DB_HOST=<mysql-host-not-localhost-in-docker>
DB_PORT=3306
DB_USER=<mysql_user>
DB_PASSWORD=<mysql_password>
DB_NAME=uccis
MYSQL_HOST=<mysql-host-not-localhost-in-docker>
MYSQL_USER=<mysql_user>
MYSQL_PASSWORD=<mysql_password>
MYSQL_DATABASE=uccis
TASK32_DB_NAME=uccis
TASK33_DB_NAME=uccis
TASK34_DB_NAME=uccis
JWT_SECRET=<replace_with_long_random_secret>
FRONTEND_URL=http://localhost:3010,http://<VM_IP>:3010
```

### Frontend (`frontend/.env` / Build Arg `REACT_APP_API_URL`)
React bakes `REACT_APP_API_URL` into the static bundle at **build time** (runtime `frontend/.env` is not read by `serve`):
```env
REACT_APP_API_URL=http://<VM_IP>:5005
```

---

## 4. GitHub Actions CI/CD Pipeline

The automated deployment pipeline is located at [`.github/workflows/cicd.yml`](.github/workflows/cicd.yml) and executes on every push to the `main` branch:

1. **`validate`**:
   - Generates `docker-compose.production.yml` with the short Git commit SHA.
   - Verifies the compose schema and service definitions using `docker compose config`.
   - Uploads validated compose templates as build artifacts.

2. **`build`**:
   - Builds multi-stage Docker images for backend (`bhiv/uccis-backend`) and frontend (`bhiv/uccis-frontend`).
   - Tags each image with both `:latest` and the 7-character Git commit SHA.
   - Pushes images to Docker Hub.

3. **`deploy`**:
   - Downloads compose artifacts and dynamically generates `backend/.env` from GitHub Secrets (`UCCIS_BACKEND_ENV_FILE` / `BACKEND_ENV_FILE`, optionally injecting `MONGO_URI` / `MONGODB_URI`).
   - Bundles deployment files into a tarball and transfers it via SSH (`sshpass` / SCP) to `~/UCCIS` on the target VM.
   - Verifies tarball integrity before cleaning old files, pulls newly built container images, ensures persistent volumes (`uccis_sqlite_data`, `uccis_logs`, `uccis_runtime_logs`, `uccis_data`) are owned by `1001:1001` (`nodejs`), and launches the stack with `docker compose -f docker-compose.production.yml up -d --remove-orphans`.
   - Runs an 18-iteration healthcheck verification loop checking container health (`uccis_backend`, `uccis_frontend`) and HTTP connectivity on ports **`5005`** and **`3010`**.
   - Records successful deployments in `docs/RELEASE_HISTORY.md` and backs up the registry to `/var/tmp/UCCIS/RELEASE_HISTORY.md`.
   - Prunes outdated images older than 168 hours to conserve VM disk space.

4. **`rollback`**:
   - Triggers automatically if the `deploy` job fails.
   - Inspects `docs/RELEASE_HISTORY.md` for the last known healthy commit SHA.
   - Re-deploys and re-validates the previous stable release, ensuring zero-downtime recovery.

---

## 5. Required GitHub Secrets

Configure the following secrets in GitHub (**Settings → Secrets and variables → Actions**):

| Secret Name | Description |
|---|---|
| `DOCKER_USERNAME` | Docker Hub username |
| `DOCKER_PASSWORD` | Docker Hub personal access token or password |
| `VM_IP` | Public IP address of the target VM |
| `VM_PORT` | SSH port (e.g., `22`) |
| `VM_USERNAME` | SSH username on the target VM |
| `VM_PASSWORD` | SSH password for the VM user |
| `UCCIS_BACKEND_ENV_FILE` (or `BACKEND_ENV_FILE`) | Entire content of `backend/.env` |
| `UCCIS_FRONTEND_ENV_FILE` (or `FRONTEND_ENV_FILE`) | Entire content of `frontend/.env` |
| `REACT_APP_API_URL` | Backend URL passed to the frontend build |
| `MONGO_URI` (or `MONGODB_URI`) | Atlas MongoDB connection string |

---

## 6. Local Development Execution

To run the full stack locally with Docker Compose:

```bash
# 1. Ensure .env files are in place
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 2. Start all services in the background
docker compose up -d --build

# 3. Check running status
docker compose ps

# 4. View logs
docker compose logs -f

# 5. Stop stack
docker compose down
```

Access points:
- Frontend: `http://localhost:3010`
- Backend: `http://localhost:5005`
- Backend Healthcheck: `http://localhost:5005/api/health`
