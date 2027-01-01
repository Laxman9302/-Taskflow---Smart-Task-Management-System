# TaskFlow — MERN task manager
Requires Node.js 20.19+ or 22.12+ and a running MongoDB instance (local or Atlas).

## Run locally
1. Open the backend folder in a terminal. Run `npm install`. Copy `.env.example` to `.env` and set MONGODB_URI if necessary. Run `npm run dev`.
2. Open the frontend folder in a second terminal. Run `npm install` and `npm run dev`. Open http://localhost:5173.
3. Create a task, edit its status, search/filter, reload to verify persistence, and delete it.

API: GET/POST /api/tasks; GET/PUT/DELETE /api/tasks/:id. The backend uses a Mongoose schema and validates writes. The frontend uses Axios and React state. The app is a single-user local demo, without authentication; do not expose publicly without access controls. To change API URL set VITE_API_URL in frontend/.env. Production build: npm run build in frontend.

The compact implementation keeps backend routes and schema in server.js and frontend components in main.jsx. Dependencies and live MongoDB integration must be tested locally.

## Backend API tests
Run `npm install` in `TaskFlow/backend`, then run `npm test`. The Vitest/Supertest suite starts a temporary in-memory MongoDB instance and never connects to or clears the application database.
