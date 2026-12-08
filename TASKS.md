# SwiftParcel — Set A Task Checklist

Source of truth: **ITUE301 Open-Book Practical Examination — Set A: SwiftParcel Courier Booking & Tracking System**

## Phase 0: Project Initialization & Scaffolding
- [x] Create required folder structure (`frontend/`, `backend/`, `evidence/`)
- [x] Configure `.gitignore` (exclude `node_modules`, `dist`, real `.env*`, allow `.env.example`)
- [x] Create `backend/.env.example` and `frontend/.env.example`
- [x] Initialize `backend/package.json` and `backend/server.js` (`npm start` & `node server.js`, port 5000)
- [x] Initialize `frontend/package.json` with Vite, React, React Router DOM, Tailwind CSS, Lucide React, and UI utilities (port 5173)
- [x] Create `TASKS.md` and initial `README.md`

---

## Task 1: React Component Architecture, Routing and State (4 Marks)
- [x] Implement `AuthContext` (`customer`, `token`, `role`, `login()`, `logout()`)
- [x] Implement `ProtectedRoute` (redirect to `/` if no token; role check for `/agent` -> `/my-parcels`)
- [x] Implement `NavBar` using React Router `Link` (no full-page reload)
- [x] Implement `ParcelCard` (presentational: props `trackingId`, `destinationCity`, `weightKg`, `serviceType`, `status`, `charge`, `onCancel`; status colour-map pill badge; `EXPRESS` tag when `serviceType === 'express'`; `Cancel` button only when `status === 'booked'`)
- [x] Implement `LoginPage` (`/`)
- [x] Implement `BookParcelPage` (`/book`, protected) with controlled inputs (`originHubId`, `destinationCity`, `weightKg`, `serviceType`) and render-derived live `Estimated charge: ₹___` (`50 + 20 * weightKg`, `× 1.5` for express, rounded to nearest rupee)
- [x] Implement `MyParcelsPage` (`/my-parcels`, protected)
- [x] Implement `AgentPanel` (`/agent`, currently normal import for baseline bundle measurement; `React.lazy` in next phase)

## Task 2: API Consumption, Lazy Loading and Measured Performance (4 Marks)
- [x] Configure API client in `frontend/src/services/` using `VITE_API_URL`
- [x] `MyParcelsPage`: fetch `GET /api/v1/parcels/my` inside `useEffect()` with `Authorization: Bearer <token>`, maintain `parcels`, `loading`, `error` states (`finally` resets `loading`)
- [x] Handle loading indicator, `"Unable to load your parcels. Please try again."` error state, and `401` -> `logout()` + redirect to `/`
- [x] Client-side status filter dropdown (`All | booked | in-transit | out-for-delivery | delivered | cancelled`) derived at render time
- [x] Wire `onCancel` to `PATCH /api/v1/parcels/:id/cancel` and update parcel in state from response
- [x] Wire `BookParcelPage` form to `POST /api/v1/parcels` and display server-returned `trackingId`
- [x] Lazy-load `AgentPanel` with `React.lazy` + `Suspense` and meaningful fallback; redirect non-`agent` users to `/my-parcels`
- [x] Record after `React.lazy` `npm run build` main JS bundle size in `README.md` (`264.50 kB` -> `261.37 kB`, separate `AgentPanel` chunk `4.94 kB`) and save `evidence/build-before.txt` & `evidence/build-after.txt`

## Task 3: Express REST API, Middleware Pipeline and JWT Authentication (4 Marks)
- [x] `middleware/requestLogger.js`: global `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` using `res.on('finish')`
- [x] `middleware/authGuard.js`: verify Bearer JWT, attach `req.user = { id, role }`, return `401` on missing/invalid/expired token
- [x] `middleware/authorize.js`: `authorize(...roles)` returns `403` if `req.user.role` is not allowed
- [x] `middleware/validateParcel.js`: validate `destinationCity` (non-empty), `weightKg` (number), `serviceType` (allowed) -> `400` before DB call
- [x] `404` handler for unknown routes and global error handler returning `{ success: false, message }` with no stack trace
- [x] `POST /api/v1/auth/register` (Public, bcrypt hash, role always `customer`, never return password hash)
- [x] `POST /api/v1/auth/login` (Public, verify password, issue JWT `{ id, role }` with `1h` expiry)
- [x] `GET /api/v1/hubs` (Public) & `PATCH /api/v1/hubs/:id` (Agent)
- [x] `POST /api/v1/parcels` (Customer), `GET /api/v1/parcels/my` (Customer), `PATCH /api/v1/parcels/:id/cancel` (Owner only, `403` otherwise), `PATCH /api/v1/parcels/:id/status` (Agent)
- [x] Document Richardson Maturity Model level and 2-line justification in `README.md`

## Task 4: MongoDB + Mongoose Schema Design, Validation and Business Rules (4 Marks)
- [x] Connect to MongoDB Atlas with Mongoose using `MONGO_URI` from `.env`
- [x] `models/Customer.js` (`timestamps: true`): `name`, `email` (unique, lowercase), `password` (`select: false`), `phone`, `role` (`customer | agent | admin`, default `'customer'`)
- [x] `models/Hub.js` (`timestamps: true`): `name`, `city`, `pincode` (6-digit regex), `isOperational` (Boolean, default `true`)
- [x] `models/Parcel.js` (`timestamps: true`): `trackingId` (unique), `customerId`, `originHubId`, `destinationCity`, `weightKg` (min 0.1, max 30), `serviceType`, `charge` (min 0), `status` (default `'booked'`), plus compound index `{ customerId: 1, createdAt: -1 }`
- [x] Seed script (`backend/scripts/`) for at least 3 hubs (one with `isOperational: false`)
- [x] `POST /api/v1/parcels`: validate operational origin hub (`400` otherwise), compute `charge` on server, generate unique `trackingId` (`SP...`), return `201`
- [x] `PATCH /api/v1/parcels/:id/cancel`: only allowed when `status === 'booked'` (`400` otherwise)
- [x] `PATCH /api/v1/parcels/:id/status`: forward-only transitions `booked -> in-transit -> out-for-delivery -> delivered` (`400` otherwise)
- [x] `GET /api/v1/parcels/my`: filter by `req.user.id`, sort newest first, `.populate('originHubId', 'name city')`
- [x] Map Mongoose `ValidationError` -> `400`, duplicate key `11000` -> `409`, `CastError` -> `400`

## Task 5: Caching, Event-Driven Asynchronous Processing and Scaling Analysis (4 Marks)
- [x] `node-cache` (60s TTL, key `'hubs:all'`) on `GET /api/v1/hubs` with `X-Cache: MISS` / `HIT` header
- [x] Cache invalidation (`cache.del('hubs:all')`) in `PATCH /api/v1/hubs/:id`
- [x] Record 3 MISS and 3 HIT response times in `README.md` with averages and interpretation
- [x] `events/parcelEvents.js`: custom `EventEmitter` subclass exporting a single shared instance
- [x] Emit `parcel-booked` (`trackingId`, `destinationCity`, customer `email`) in `POST /api/v1/parcels` without awaiting listener
- [x] `listeners/notificationListener.js`: handle `parcel-booked` with 2-second simulated SMS delay, `[NOTIFY] start` / `[NOTIFY] done` with timestamps, and error catching; register once in `server.js`
- [x] Complete 3-5 line Scaling Analysis in `README.md` (`node-cache`, `EventEmitter`, stateless design)

## Submission & Evidence
- [x] Capture all 7 required screenshots in `evidence/` (`my-parcels.png`, `postman-book-201.jpg`, `postman-error-409.jpg`, `devtools-lazy-agent.jpg`, `postman-cache-miss.jpg`, `postman-cache-hit.jpg`, `console-notify.png`, `atlas-parcel.jpg`) and build/console logs
- [x] Generate plain student-style `24CE137_SetA_Report.pdf` with all genuine screenshots embedded
- [x] Verify public GitHub repository (`owwll/itue301_exam_24ce137_c2`) and final commit SHA
