# ResolveIT – Complaint Management System

A full-stack MERN application that gives students, employees and customers a simple, transparent way to **submit complaints, track their resolution status, and read the admin's response** – while giving admins one place to review and resolve everything.

---

## Problem Statement

In most organisations complaints are raised over email, chat or paper. They get lost, nobody knows who is handling them, and the person who complained never finds out what happened. ResolveIT replaces that with a single system where:

- every complaint gets a **unique ticket ID** and a visible **status**,
- the user can **follow progress** (Open → In Progress → Resolved → Closed) and read the **admin's resolution note**,
- admins get a **dashboard with KPIs and filters** to triage and resolve complaints efficiently.

## Key Features

**Authentication & roles**
- Signup / login with JWT; passwords hashed with bcrypt
- Two roles: `user` and `admin`, enforced on **both** the frontend (protected routes) and backend (middleware)
- Public signup can only create normal users – admins come from the seed script

**User dashboard**
- Submit a complaint (title, category, priority, description)
- See **only your own** complaints; filter by status; search by title or ticket ID
- View details and the admin's resolution note, with a visual status tracker
- Edit or delete a complaint **only while its status is "Open"** (enforced by the API, not just hidden in the UI)

**Admin dashboard**
- KPI cards: Total, Open, In Progress, Resolved
- All complaints from all users, with search + status / category / priority filters
- Update status and write a resolution note (a note is required for Resolved / Closed)

**Quality**
- Inline form validation on the frontend; request validation on the backend (express-validator)
- Consistent JSON errors with correct status codes (400, 401, 403, 404, 500) via a global error handler
- Toast notifications, loading and empty states, responsive layout (table on desktop, cards on mobile)

## Technologies Used

| Layer | Tech |
|---|---|
| Frontend | React 19 (Vite), Tailwind CSS 4, React Router DOM 7, Axios, Lucide React |
| Backend | Node.js, Express 5 |
| Database | MongoDB + Mongoose 9 |
| Auth & security | JWT (`jsonwebtoken`), `bcryptjs`, CORS, `dotenv`, `express-validator` |

## Architecture Overview

```
ResolveIT/
├── backend/
│   ├── seed.js                     # demo admin + user + 8 sample complaints
│   ├── .env.example
│   └── src/
│       ├── server.js               # app setup, routes, error middleware, DB connect
│       ├── config/db.js            # Mongoose connection (MONGO_URI)
│       ├── models/                 # User, Complaint, Counter (ticket ID sequence)
│       ├── controllers/            # authController, complaintController (business logic)
│       ├── routes/                 # authRoutes, complaintRoutes
│       ├── middleware/             # auth (protect/authorize), validators, errorHandler
│       └── utils/                  # ApiError, generateToken, constants
└── frontend/
    └── src/
        ├── main.jsx, App.jsx       # providers + route table
        ├── api/axios.js            # Axios instance: attaches JWT, handles expired tokens
        ├── context/                # AuthContext (session), ToastContext (notifications)
        ├── components/             # Navbar, ProtectedRoute, FilterBar, ComplaintTable, modals, badges...
        ├── pages/                  # Login, Signup, UserDashboard, AdminDashboard, ComplaintDetail, NotFound
        └── utils/                  # constants, helpers, useDebounce
```

**Request flow:** React page → Axios (adds `Authorization: Bearer <jwt>`) → Express route → `protect` (verify JWT, load user) → `authorize` (role check) → validator rules → controller → Mongoose → JSON response. Any thrown error (`ApiError`, Mongoose, JWT) is converted to `{ success: false, message, errors? }` by the global error handler.

**Key design decisions**
- **Authorization lives in the API.** Users are scoped to their own complaints in the query itself, and edit/delete re-check ownership *and* `status === "Open"` on the server.
- **`password` is `select: false`** on the User model and removed in `toJSON`, so it can never leak in a response.
- **Login errors are generic** ("Invalid email or password") so attackers can't discover which emails exist.
- **Ticket IDs** (`RIT-00001`, …) come from an atomic `$inc` counter, so concurrent submissions never collide.
- **Search input is regex-escaped** before being used in a MongoDB query.

---

## Installation & Local Setup

### Prerequisites
- Node.js 18 or newer and npm
- MongoDB running locally **or** a free MongoDB Atlas connection string

### 1. Clone and open the project
```bash
cd ResolveIT
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env        # Windows (cmd): copy .env.example .env
```
Open `backend/.env` and set your values:

| Variable | Description | Example |
|---|---|---|
| `PORT` | API port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/resolveit` |
| `JWT_SECRET` | Long random string used to sign tokens | `a-long-random-secret` |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated | `http://localhost:5173` |

Load the demo data (⚠️ this **clears** the users, complaints and counters collections first):
```bash
npm run seed
```
Start the API:
```bash
npm run dev      # auto-restart with nodemon
# or: npm start
```
You should see `MongoDB connected` and `Server listening on http://localhost:5000`. Quick check: open `http://localhost:5000/api/health`.

### 3. Frontend
In a **second terminal**:
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173**. In development, Vite proxies `/api` to `http://localhost:5000`, so no frontend `.env` is needed. (For a deployed frontend, set `VITE_API_URL` – see `frontend/.env.example`.)

Production build: `npm run build` (output in `frontend/dist`).

## Demo Login Credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@resolveit.com` | `Admin@123` |
| User | `user@resolveit.com` | `User@123` |

The login page also has "Fill user login" / "Fill admin login" buttons. You can create more users via **Sign up**.

## API Endpoints

Base URL: `http://localhost:5000/api` · Send `Authorization: Bearer <token>` on protected routes.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Health check |
| POST | `/auth/signup` | Public | Register a new user (role is always `user`) |
| POST | `/auth/login` | Public | Log in, returns JWT + user |
| GET | `/auth/me` | Logged in | Current user (used to restore session) |
| GET | `/complaints` | Logged in | List complaints. Users get their own, admins get all. Query: `search`, `status`, `category`, `priority` |
| GET | `/complaints/stats` | Logged in | Counts by status (own for users, global for admins) |
| POST | `/complaints` | User | Create a complaint |
| GET | `/complaints/:id` | Owner or Admin | Complaint details incl. resolution note |
| PUT | `/complaints/:id` | Owner | Edit – only while status is `Open` |
| DELETE | `/complaints/:id` | Owner | Delete – only while status is `Open` |
| PATCH | `/complaints/:id/status` | Admin | Update `status` and `resolutionNote` |

**Error format** (all errors):
```json
{ "success": false, "message": "Validation failed", "errors": [{ "field": "title", "message": "Title must be 5-100 characters" }] }
```

| Code | Meaning |
|---|---|
| 400 | Validation failed / invalid ID / duplicate email |
| 401 | Missing, invalid or expired token; wrong login credentials |
| 403 | Not allowed (wrong role, someone else's complaint, or complaint is no longer `Open`) |
| 404 | Complaint or route not found |
| 500 | Unexpected server error |

---

## Screenshots / Live Demo Link

> _Add these before submitting._

| Screen | Screenshot |
|---|---|
| Login | `docs/screenshots/login.png` |
| User dashboard | `docs/screenshots/user-dashboard.png` |
| Submit complaint form | `docs/screenshots/new-complaint.png` |
| Complaint detail + status tracker | `docs/screenshots/complaint-detail.png` |
| Admin dashboard | `docs/screenshots/admin-dashboard.png` |
| Update status modal | `docs/screenshots/update-status.png` |

**Live demo:** _<add deployed URL here>_

## Testing & Known Limitations

### Testing
There is no automated test suite in the repo. Checks that were run during development:

- Frontend: `npm run build` completes without errors.
- Backend: every file passes a Node syntax check.
- API (run against the Express app without a database): signup/login validation returns 400 with field-level errors; malformed JSON returns 400; missing, garbage and expired tokens return 401; unknown routes return 404 JSON.
- Models: email is lower-cased, passwords are compared correctly and never serialised, Complaint rejects an invalid title / description / category / priority and applies the `Open` / `Medium` defaults.

**Manual test checklist (with MongoDB running):**
1. Log in as the demo user → only the user's complaints are visible.
2. Submit a complaint with invalid data → inline errors; with valid data → toast with the new ticket ID.
3. Edit and delete an `Open` complaint → works. Open an `In Progress` one → no edit/delete buttons; calling the API directly returns 403.
4. Log in as admin → KPI cards match the list; search and all three filters work.
5. Set a complaint to `Resolved` without a note → rejected; with a note → saved.
6. Log back in as the user → the resolution note and updated status are visible.
7. Try `/admin` as a user and `/dashboard` as an admin → redirected to your own dashboard.

### Known Limitations
- No pagination – lists load all matching complaints (fine for demo-scale data).
- Status changes are free-form (an admin can move between any two statuses); there is no history/audit log of changes.
- JWT is stored in `localStorage` (simple, but exposed to XSS); an httpOnly cookie would be stronger.
- No rate limiting, password reset, email verification or email notifications.
- Admin accounts can only be created via the seed script.
- No file attachments or user ↔ admin comment threads (a single admin resolution note per complaint).
- No automated unit / integration tests.

## Code0 Usage Experience

> _Draft based on the work done while building this project. Edit it so it reflects what **you** personally checked and understood before submitting._

1. **Project scaffolding and architecture.** Code0 generated the backend / frontend folder layout, the Mongoose models (User, Complaint, ticket-ID counter) and the Express route → middleware → controller structure. *Independently verified:* read each layer to confirm the flow (route → `protect` → `authorize` → validator → controller) and that the folder structure matches the assignment requirements. *Outcome:* a clean, explainable architecture.

2. **Authentication and role-based access.** Code0 wrote JWT signup/login, bcrypt hashing, the `protect` / `authorize` middleware and the frontend `AuthContext` + `ProtectedRoute`. *Independently verified:* signup cannot create an admin, `password` is excluded from every response, and missing / invalid / expired tokens return 401 (checked with requests against the running Express app). *Outcome:* auth enforced on both client and server.

3. **Validation and error handling.** Code0 added express-validator rules, a global error handler and matching frontend form validation. *Independently verified:* invalid payloads return 400 with `errors[]`, malformed JSON returns 400, unknown routes return 404 JSON, and the model rejects bad enum values. *Outcome:* consistent JSON errors surfaced as inline messages and toasts.

4. **Business rules for complaints.** Code0 implemented per-user scoping, the "edit/delete only while Open" rule on the server, the admin status update with a required resolution note, and the stats endpoint. *Independently verified:* _<describe your own manual test, e.g. calling PUT on an In Progress complaint and getting 403>_. *Outcome:* rules cannot be bypassed from the UI.

5. **Frontend UI, build and documentation.** Code0 produced the responsive Tailwind UI (dashboards, modals, filters, status tracker) and this README. *Independently verified:* `npm run build` succeeds; _<add your own browser walk-through of both roles>_. *Outcome:* a working, demo-ready MERN app with seed data.

---

## License
Created for a technical internship assessment.
