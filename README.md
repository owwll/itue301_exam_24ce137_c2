# SwiftParcel — Courier Booking & Tracking System

**Course:** ITUE301: Advanced Web Development Frameworks (Set A)  
**Repository:** `itue301-exam-24ce137-c2`

## Project Structure

```text
itue301_exam_24ce137_c2/
├── frontend/          # React + Vite + Tailwind CSS client
├── backend/           # Express.js + Mongoose REST API
├── evidence/          # Screenshots and verification evidence
├── TASKS.md           # Task-wise implementation checklist
├── README.md
└── .gitignore
```

## MongoDB Atlas Setup

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) (no local MongoDB or Docker required).
2. Create a database user with read/write access and allow your IP address in **Network Access**.
3. Copy your Atlas connection string and set `MONGO_URI` in `backend/.env` (use `backend/.env.example` as a template).

## Running the Backend (Port 5000)

```bash
cd backend
cp .env.example .env
# Edit .env with your MONGO_URI and JWT_SECRET
npm install
npm start
# Or directly:
node server.js
```

## Running the Frontend (Port 5173)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

---

## Task 2: Lazy Loading Bundle Size Evidence

| Build Variant | Main JS Bundle (Raw) | Main JS Bundle (Gzip) | AgentPanel Chunk |
| --- | --- | --- | --- |
| Before `React.lazy` | `264.50 kB` | `81.12 kB` | N/A (bundled in main chunk) |
| After `React.lazy` | `261.37 kB` | `80.87 kB` | `4.94 kB` (`gzip: 2.09 kB`) |

- **Main bundle reduction:** `3.13 kB` raw (`1.18%`) / `0.25 kB` gzip (`0.31%`).
- **Why this helps:** Customers only download the main bundle when signing in or booking/tracking parcels. The `AgentPanel` chunk (`4.94 kB` raw) is split out and downloaded on demand only when an authenticated `agent` navigates to `/agent`.

Build outputs are saved in [evidence/build-before.txt](evidence/build-before.txt) and [evidence/build-after.txt](evidence/build-after.txt).

## Task 3: Richardson Maturity Model Analysis

**Level Reached: Level 2 (HTTP Verbs & Status Codes)**  
The SwiftParcel API exposes distinct resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses standard HTTP verbs (`GET`, `POST`, `PATCH`) with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not include HATEOAS hypermedia links in responses, so it stops at Level 2 rather than Level 3.

## Task 5(b): In-Memory Cache Response Time Evidence (`GET /api/v1/hubs`)

> To be populated after Task 5 Postman measurements.

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | _Pending_ | _Pending_ |
| 2 | _Pending_ | _Pending_ |
| 3 | _Pending_ | _Pending_ |
| **Average** | _Pending_ | _Pending_ |

## Task 5(d): Scaling Analysis

> To be populated after Task 5 implementation.
