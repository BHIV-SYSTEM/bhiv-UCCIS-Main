# UCCIS-Main

## Entry Points

### Frontend

- **Bootstrap:** [frontend/src/index.js](frontend/src/index.js)
  - Default route: `/`
  - AIS route: `/ais`
  - Uses `BrowserRouter`.
- **Dashboard:** [frontend/src/pages/Dashboard.jsx](frontend/src/pages/Dashboard.jsx)
  - Dashboard entry point rendered on `/`.
- **Routes:** [frontend/src/routes/AppRoutes.jsx](frontend/src/routes/AppRoutes.jsx)

### Backend

- **Server:** [backend/server.js](backend/server.js)
  - Express and HTTP server
  - Socket.IO and WebSocket server
  - Default port: `5000`

### Health Endpoints

- `GET /api/health`
- `GET /health`
- `GET /api/health/db`
- `GET /api/system/info`

### Local Development

See [docs/LOCAL_BACKEND.md](docs/LOCAL_BACKEND.md) for backend environment setup, database-independent local login, and health checks.

```powershell
cd frontend
npm start
```

```powershell
cd backend
npm start

```

To run the frontend and WebSocket server together:

```powershell
cd frontend
npm run dev
```

### Docker Compose

- Configuration: [docker-compose.yml](docker-compose.yml)
- Frontend host port: `3010`
- Backend host port: `5005`

```powershell
docker compose up --build
```
