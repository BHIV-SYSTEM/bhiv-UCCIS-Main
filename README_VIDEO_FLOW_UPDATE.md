# UCCIS Command Center – Video Flow Update

This package is based on the uploaded UCCIS project and updates the application flow to match the supplied video.

## Frontend routes
- `/login` – UCCIS sign-in and Citizen Complaint Services cards
- `/nagarpranali` – Garbage collection complaint form
- `/nagarpranali/water` – Water complaint form
- `/nagarpranali/flooding` – Flooding complaint form
- `/nagarpranali/operations` – Staff complaint register (requires an authorized staff token)
- `/dashboard` – Existing UCCIS Command Center
- `/ais` – Existing AIS Intelligence Dashboard

## Backend changes
- Added `/api/auth` compatibility mount for the existing login route.
- Added public `POST /api/nagarpranali/water` and `POST /api/nagarpranali/flooding`.
- Expanded the existing MongoDB `CivicComplaint` category enum and reference prefixes for water and flooding.
- Water and flooding submissions are saved through the existing complaint controller and existing Signal/Bucket evidence integration.
- Staff list/update endpoints remain protected by the existing authentication middleware.

## Run locally
1. Extract the ZIP.
2. Keep your existing `.env` files and MongoDB/Bucket credentials; do not overwrite them with sample credentials.
3. In `backend`, run `npm install` if dependencies are not installed, then `npm start`.
4. In `frontend`, run `npm install` if dependencies are not installed, then `npm start`.
5. Open `http://localhost:3000/login`.

Frontend API default: `http://localhost:5000`. If your `REACT_APP_API_URL` already ends in `/api`, the water and flooding forms normalize it before building their endpoint.

## Notes
- Existing project files and task modules are retained. `.git`, `node_modules`, generated build output, and cache folders are excluded from this delivery ZIP to keep it manageable.
- No real login credentials or database secrets are included. Use the credentials already configured in your local database.
- Validate the complaint flows against your own running MongoDB and Bucket service before production deployment.
