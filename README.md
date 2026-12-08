# SwiftParcel: Courier Booking & Tracking System

ITUE301 Advanced Web Development Frameworks, Open-Book Practical Exam, **Set A**

Customers book and track parcels, delivery agents move parcels through their statuses, and the hub list is cached with `node-cache`. Booking notifications run in the background through a custom `EventEmitter`.

**Stack:** React 19 (Vite) + React Router · Express 5 · MongoDB + Mongoose · jsonwebtoken · bcrypt · node-cache · Node.js `events`

```
.
├── backend/
│   ├── server.js                  # entry: loads .env, registers listener, connects DB, starts app
│   ├── app.js                     # middleware pipeline + routers
│   ├── config/db.js
│   ├── models/                    # Customer, Hub, Parcel (Mongoose schemas)
│   ├── middleware/                # requestLogger, authGuard, authorize, validateParcel, notFound, errorHandler
│   ├── controllers/               # auth, hub, parcel
│   ├── routes/
│   ├── events/parcelEvents.js     # class ParcelEvents extends EventEmitter (shared instance)
│   ├── listeners/notificationListener.js
│   ├── utils/                     # cache.js (node-cache), charge.js, AppError.js
│   └── scripts/seed.js
└── frontend/
    └── src/
        ├── api/client.js          # fetch wrapper using VITE_API_URL
        ├── context/AuthContext.jsx
        ├── components/            # NavBar, ProtectedRoute, ParcelCard
        └── pages/                 # LoginPage, BookParcelPage, MyParcelsPage, AgentPanel (lazy)
```

---

## 1. MongoDB setup

**Option A, MongoDB Atlas:** create a free cluster, add a database user, allow your IP (Network Access), then copy the connection string:
`mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/swiftparcel`

**Option B, local MongoDB:** install MongoDB Community Server and use `mongodb://127.0.0.1:27017/swiftparcel`.

Collections are created automatically: `customers`, `hubs`, `parcels`.

## 2. Backend

```bash
cd backend
npm install
cp .env.example .env        # then fill MONGO_URI and JWT_SECRET
npm run seed                # 4 hubs (Surat hub is isOperational:false) + demo customer & agent
npm start                   # or: node server.js   -> http://localhost:5000
```

`.env` keys: `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (for CORS).

Demo accounts created by the seed script (password `password123`):

| Email | Role |
|---|---|
| customer@swiftparcel.in | customer |
| agent@swiftparcel.in | agent (role set directly in the DB; `/register` always creates `customer`) |

## 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api/v1
npm run dev                 # http://localhost:5173
npm run build               # production build -> dist/
```

---

## 4. REST API (`/api/v1`)

| Method | Endpoint | Access | Middleware chain |
|---|---|---|---|
| POST | `/auth/register` | Public | none |
| POST | `/auth/login` | Public | none |
| GET | `/auth/me` | Logged in | authGuard |
| GET | `/hubs` | Public | none (node-cache, `X-Cache` header) |
| PATCH | `/hubs/:id` | Agent | authGuard → authorize('agent') |
| POST | `/parcels` | Customer | authGuard → authorize('customer') → validateParcel |
| GET | `/parcels/my` | Customer | authGuard → authorize('customer') |
| GET | `/parcels` | Agent/Admin | authGuard → authorize('agent','admin') |
| GET | `/parcels/track/:trackingId` | Public | none |
| PATCH | `/parcels/:id/cancel` | Owner only (403 otherwise) | authGuard + ownership check |
| PATCH | `/parcels/:id/status` | Agent | authGuard → authorize('agent') |

Pipeline order (`app.js`): `requestLogger` → `cors` → `express.json()` → routers → `notFound` (404) → `errorHandler`.
Every error is returned as `{ "success": false, "message": "..." }` with no stack trace. Mongoose errors are mapped as follows: `ValidationError` → 400 with an `errors[]` list, duplicate key `11000` → 409, `CastError` → 400.

**Business rules:** the charge is always computed on the server as `round((50 + 20 × kg) × (express ? 1.5 : 1))`. The trackingId is `SP + timestamp + 4 random digits`. A parcel can be cancelled only while it is `booked`. Status changes are forward-only along `booked → in-transit → out-for-delivery → delivered`; a backward or skipped move returns 400.

### Richardson Maturity Model: **Level 2**

The API uses resource-oriented URIs (`/hubs`, `/parcels/:id`) together with the correct HTTP verbs (GET/POST/PATCH) and meaningful status codes (200, 201, 400, 401, 403, 404, 409, 500), which is the definition of Level 2.
It does not reach Level 3 because responses carry no hypermedia links (HATEOAS) that tell the client which actions it can take next.

---

## 5. Performance evidence

### 5.1 Bundle size: lazy loading of `AgentPanel` (Task 2)

| Build | Main JS bundle (`index-*.js`) | AgentPanel chunk |
|---|---|---|
| Before lazy loading (static `import AgentPanel`) | 272.23 kB (gzip 86.09 kB) | (inside main bundle) |
| After `React.lazy` + `Suspense` | 271.45 kB (gzip 86.27 kB) | `AgentPanel-*.js` 2.71 kB (gzip 1.08 kB) |

The main bundle shrinks by the size of the panel (~0.8 kB raw). The saving is small because AgentPanel is a small component and most of the bundle is React and React Router, but the same pattern scales to heavy admin tools such as charts or maps. The gzip size grows slightly because of the dynamic-import runtime. After lazy loading, `AgentPanel-*.js` is emitted as a separate chunk. In DevTools → Network (Slow 3G) it is downloaded only when `/agent` is opened (see the report screenshots).

### 5.2 Cache timing: `GET /api/v1/hubs` (Task 5b)

| # | X-Cache: MISS (ms) | X-Cache: HIT (ms) |
|---|---|---|
| 1 | 168.7 | 1.1 |
| 2 | 54.9 | 1.3 |
| 3 | 98.9 | 2.9 |
| **Avg** | **107.5** | **1.8** |

> Measured locally with the backend connected to MongoDB Atlas (curl `time_total`). Re-record these in Postman for the report. To force a MISS, wait 60 s (TTL) or call `PATCH /hubs/:id`, which runs `cache.del('hubs:all')`.

**Interpretation:** A HIT is about 60× faster (~1.8 ms vs ~107.5 ms) because it is answered from process memory and skips the network round-trip to Atlas and the query, which also takes load off the database at peak hours.

### 5.3 Event-driven notification (Task 5c)

`POST /parcels` saves the parcel, sends `201` right away and then emits `parcel-booked`. `listeners/notificationListener.js` simulates a 2-second SMS. Console output:

```
2026-12-08T08:45:54.482Z [POST] [/api/v1/parcels] [201] [157.49 ms]
2026-12-08T08:45:54.567Z [NOTIFY] start  -> SP17967195544147535 for customer@swiftparcel.in (to Rajkot)
2026-12-08T08:45:56.570Z [NOTIFY] done   -> SMS sent for SP17967195544147535
```

The `requestLogger` line for `POST /api/v1/parcels` appears **before** `[NOTIFY] done`, so the client never waits for the notification.

### 5.4 Scaling analysis (Task 5d)

With 3 instances behind a load balancer, each process has its **own** `node-cache`. A `PATCH /hubs/:id` handled by instance A clears only A's cache, so B and C keep serving stale hub data for up to 60 s and users see inconsistent results depending on which instance answers. The in-process `EventEmitter` has the same problem: an event exists only inside the instance that emitted it, so it cannot be shared or load-balanced, and if that instance crashes or restarts before the 2 s job finishes, the notification is lost with no retry.
Each API instance should be **stateless**, so any instance can serve any request and instances can be added or killed freely. Shared state therefore has to move out of the process: **Redis** as a shared cache (one `DEL hubs:all` invalidates the key for every instance), and a durable message broker/queue such as **RabbitMQ, BullMQ (Redis), Kafka or AWS SQS** for `parcel-booked`, consumed by separate worker processes with acknowledgements and retries.
