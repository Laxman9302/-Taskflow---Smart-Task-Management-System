# TaskFlow — Smart Task Management System

TaskFlow is a full-stack MERN task management application developed for the **Frigga Cloud Software Developer Intern assessment**. It provides a browser-based interface for creating, viewing, editing, filtering, searching, and deleting tasks stored in MongoDB.

The application uses React and Vite for the frontend, Express for the REST API, Mongoose for MongoDB access, and Axios for browser-to-server communication.

## Author

| | |
|---|---|
| **Name** | Vennapureddy Laxman |
| **College** | Vaagdevi College of Engineering |
| **Branch** | CSE (Artificial Intelligence and Machine Learning) |
| **Year** | B.Tech 4th Year |
| **Assessment** | Frigga Cloud Software Developer Intern |

## Problem Statement

Personal task tracking commonly requires a persistent, accessible record of work, priorities, deadlines, and progress. This project demonstrates a practical CRUD workflow without relying on local-only browser storage.

### Objectives

- Create and persist tasks in MongoDB.
- Retrieve and display stored tasks in a task dashboard.
- Edit task details and status.
- Delete tasks with user confirmation.
- Search by title or description and filter by status.
- Provide clear loading and backend error states.
- Validate API inputs and MongoDB identifiers.
- Demonstrate a complete MERN data flow and automated backend testing.

## Key Features

- Task creation with title, description, priority, status, and deadline.
- Create, view, update, and delete operations.
- Total, Pending, In progress, and Completed counters.
- Case-insensitive title and description search.
- Status filtering.
- Loading feedback and retry action when the API cannot be reached.
- Duplicate-submit protection while a save request is in flight.
- Whitespace-aware title validation and ObjectId validation.
- Deadline and enum validation for priority and status.
- Responsive task layout with equal-width, single-line Edit/Delete controls.

The current verified frontend is implemented in `TaskFlow/frontend/src/main.jsx` rather than as the originally proposed component split. Backend and frontend source remain compact and are organized within the nested `TaskFlow/` application directory.

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 18.3.1 | Component UI and state |
| Build tool | Vite 6 | Development server and production bundle |
| HTTP client | Axios 1.7.9 | Frontend API communication |
| Backend | Express 4.21.2 | REST API and middleware |
| Database | MongoDB | Persistent task storage |
| ODM | Mongoose 9.14.1 | Schema, validation, and CRUD |
| Configuration | dotenv 16.4.7 | Environment variables |
| CORS | cors 2.8.5 | Frontend origin control |
| Tests | Vitest 5.1.2 | Test runner |
| API tests | Supertest 7.3.2 | HTTP request assertions |
| Test database | mongodb-memory-server | Ephemeral isolated MongoDB |

## System Architecture

```mermaid
flowchart LR
    U[Browser User] --> R[React and Vite UI]
    R -->|Axios HTTP requests| E[Express REST API]
    E -->|Mongoose queries| M[(MongoDB taskflow database)]
    M -->|Task documents| E
    E -->|JSON responses| R
    R -->|React state rerender| U
```

### CRUD Data Flow

1. React state captures form and filter values.
2. Axios sends requests to `http://localhost:5000/api` or `VITE_API_URL`.
3. Express validates route parameters and request bodies.
4. Mongoose applies schema constraints and executes MongoDB operations.
5. Express returns JSON or an appropriate HTTP error.
6. React updates local task state and rerenders the dashboard.

## Repository Structure

```text
TaskFlow_MERN/
├── .gitignore
├── README.md
├── CODE0_USAGE.md
├── TEST_REPORT.md
└── TaskFlow/
    ├── README.md
    ├── TEST_REPORT.md
    ├── backend/
    │   ├── .env.example
    │   ├── package.json
    │   ├── package-lock.json
    │   ├── server.js
    │   └── tests/
    │       └── tasks.test.js
    └── frontend/
        ├── index.html
        ├── package.json
        ├── package-lock.json
        └── src/
            ├── main.jsx
            └── style.css
```

## Installation

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm
- MongoDB running locally or a MongoDB Atlas connection

### 1. Install backend dependencies

```powershell
cd TaskFlow\backend
npm install
```

Create `TaskFlow/backend/.env` if you need to override the checked example values.

```env
MONGODB_URI=mongodb://127.0.0.1:27017/taskflow
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

Start the backend:

```powershell
npm run dev
```

### 2. Install frontend dependencies

In a second terminal:

```powershell
cd TaskFlow\frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### 3. Production frontend build

```powershell
cd TaskFlow\frontend
npm run build
```

## Environment Variables

| Variable | Location | Purpose | Default |
|---|---|---|---|
| `MONGODB_URI` | Backend | MongoDB connection URI | `mongodb://127.0.0.1:27017/taskflow` |
| `PORT` | Backend | Express listening port | `5000` |
| `CLIENT_ORIGIN` | Backend | Allowed frontend CORS origin | `http://localhost:5173` |
| `VITE_API_URL` | Frontend `.env` | Optional API base URL | `http://localhost:5000/api` |

Do not commit real credentials or `.env` files.

## REST API

All write endpoints accept JSON. Task fields are title, description, priority, status, and deadline.

| Method | Endpoint | Success | Purpose |
|---|---|---:|---|
| `GET` | `/api/tasks` | 200 | Return tasks ordered by newest `createdAt` |
| `GET` | `/api/tasks/:id` | 200 | Return one task |
| `POST` | `/api/tasks` | 201 | Create a task |
| `PUT` | `/api/tasks/:id` | 200 | Update a task |
| `DELETE` | `/api/tasks/:id` | 204 | Delete a task |

Invalid or malformed data is reported with `400`. A valid but missing ObjectId returns `404`. Malformed ObjectIds return `400`. Unexpected server failures return `500` with a generic message.

## MongoDB Schema

Mongoose collection: `tasks`

| Field | Type | Rules |
|---|---|---|
| `_id` | ObjectId | MongoDB document identifier |
| `title` | String | Required, trimmed, maximum 120 characters |
| `description` | String | Optional, maximum 1000 characters, default `""` |
| `priority` | String | `Low`, `Medium`, or `High`; default `Medium` |
| `status` | String | `Pending`, `In progress`, or `Completed`; default `Pending` |
| `deadline` | Date or null | Valid `YYYY-MM-DD` date or null |
| `createdAt` | Date | Added automatically by timestamps |
| `updatedAt` | Date | Updated automatically by timestamps |

## Automated Testing

The backend test suite uses Vitest, Supertest, Mongoose, and an ephemeral `mongodb-memory-server` instance. It does not connect to the application database.

```powershell
cd TaskFlow\backend
npm test
```

Verified assessment result:

| Metric | Result |
|---|---:|
| Total tests | 36 |
| Passed | 36 |
| Failed | 0 |
| Pass rate | 100% |
| Previously reported assessment duration | 2.25 seconds |
| Latest pre-submission verification | 36 passed, 0 failed in 3.00 seconds |

The suite covers CRUD, all five endpoints, persistence, status codes, malformed JSON, request bodies, titles, ObjectIds, deadlines, priority, status, missing IDs, and update preservation. It is also documented in `TEST_REPORT.md`.

## Known Limitations

- No authentication or per-user task ownership.
- No server-side pagination, sorting API, or backend search.
- No automated frontend unit tests.
- No Docker Compose or deployment configuration.
- The initial task load and write operations share local React state only.
- The native browser delete confirmation remains in use.
- No automated overdue/deadline dashboard in the current verified frontend.

## Future Enhancements

- Authentication and per-user task ownership.
- Server-side search, filtering, pagination, and deadline sorting.
- A custom accessible delete confirmation dialog and toast notifications.
- Dark/light mode and expanded responsive dashboard design.
- Frontend component extraction and API service separation.
- CI execution for backend tests and frontend builds.
- Docker Compose for MongoDB, backend, and frontend services.
- Role-based access and production deployment configuration.

