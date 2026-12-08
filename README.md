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

Measured against live MongoDB Atlas (`PATCH /api/v1/hubs/:id` used to invalidate `hubs:all` between `MISS` samples):

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | `163.14` | `5.98` |
| 2 | `84.63` | `3.06` |
| 3 | `144.10` | `3.09` |
| **Average** | **`130.62 ms`** | **`4.04 ms`** |

Serving `GET /api/v1/hubs` from `node-cache` cuts average response latency from `130.62 ms` to `4.04 ms` (~32× faster) by avoiding repeated MongoDB Atlas round-trips and database queries on frequently read hub data.

Console log evidence for Task 5(c) is saved in [evidence/task5-console.txt](evidence/task5-console.txt).

## Task 5(d): Scaling Analysis

Running SwiftParcel as 3 backend instances behind a load balancer breaks both `node-cache` and the in-process `EventEmitter`. Because each instance maintains its own local memory, an agent invalidating `hubs:all` on Instance A leaves Instances B and C serving stale hub availability, while an in-process `EventEmitter` drops pending SMS jobs if an instance crashes or restarts and cannot coordinate background work across nodes. To preserve stateless service design, replace `node-cache` with a shared external **Redis** cache (so all 3 instances read and invalidate one central key) and replace `EventEmitter` with a durable distributed message queue such as **RabbitMQ** or **BullMQ** (backed by Redis) so background notifications survive restarts and scale across workers. Externalizing cache and event state keeps every Express instance stateless and safely horizontally scalable.
