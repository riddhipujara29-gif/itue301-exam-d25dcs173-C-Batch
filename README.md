# MediSlot Clinic Appointment Booking System

ITUE301: Advanced Web Development Frameworks — Set B

## Project Structure

- `/frontend` — React (Vite) single-page application
- `/backend` — Express.js + MongoDB (Mongoose) REST API

## Environment Setup

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

### Backend (`backend/.env`)
Configure MongoDB and JWT settings in `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_jwt_secret
```

## Running the Project

### 1. Start MongoDB
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or set `MONGO_URI` to your Atlas connection string).

### 2. Seed Database & Start Backend
```bash
cd backend
npm install
node seed.js
npm start
```

### 3. Start Frontend
```bash
cd frontend
npm install
npm run dev
```

## Task 2: Lazy Loading Bundle-Size Comparison

`DoctorPanel` is lazy-loaded in `frontend/src/App.jsx` using `React.lazy` and `Suspense` (`fallback={<h2>Loading doctor tools...</h2>}`).

| Build Configuration | Main JS Bundle Size | Lazy Chunk (`DoctorPanel`) |
| --- | --- | --- |
| Before lazy loading (static import) | `267.42 kB` (gzip: `84.71 kB`) — `dist/assets/index-BOuV5jo0.js` | None (bundled in main JS) |
| After lazy loading (`React.lazy` + `Suspense`) | `269.00 kB` (gzip: `85.36 kB`) — `dist/assets/index-Dmb9CRXc.js` | `0.39 kB` (gzip: `0.24 kB`) — `dist/assets/DoctorPanel-19iMQFd5.js` |

> `DoctorPanel` is emitted as a separate chunk (`DoctorPanel-19iMQFd5.js`) and downloaded only when `/doctor` is opened by an authenticated `doctor` user. (The ~1.58 kB difference in the main chunk is Vite's dynamic-import preload helper.)

## Task 3: Richardson Maturity Model

**Level Reached:** **Level 2 (HTTP Verbs & Status Codes over Resource URIs)**

The MediSlot API models distinct domain resources (`/api/v1/auth`, `/api/v1/doctors`, `/api/v1/appointments`) and uses standard HTTP methods (`GET`, `POST`, `PATCH`) paired with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not include hypermedia navigation links (HATEOAS) in JSON payloads, so it reaches Level 2 rather than Level 3.

## Task 5: Caching Response-Time Evidence & Scaling Analysis

### `GET /api/v1/doctors` Cache Timing Table (`node-cache`, 60s TTL)

| Run | Cache MISS (`X-Cache: MISS`) | Cache HIT (`X-Cache: HIT`) |
| --- | --- | --- |
| 1 | `5.19 ms` | `3.71 ms` |
| 2 | `6.44 ms` | `4.62 ms` |
| 3 | `7.56 ms` | `3.60 ms` |
| **Average** | **`6.40 ms`** | **`3.98 ms`** |

Cache hits are ~38% faster than cache misses because `node-cache` serves the doctor list directly from process RAM instead of executing a MongoDB query and deserializing documents over the database socket.

### Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With 3 instances behind a load balancer, in-process `node-cache` causes stale/inconsistent reads because `PATCH /doctors/:id` only invalidates one instance's memory; replace it with a shared **Redis** cache. An in-process `EventEmitter` loses background reminder jobs if an instance crashes or restarts and cannot distribute work across instances; replace it with a durable message broker/queue (**BullMQ/Redis** or **RabbitMQ**). Two concurrent bookings for the same slot on different instances can both pass `Appointment.findOne` simultaneously (TOCTOU race condition) and double-book the doctor; prevent this at the database layer with a **partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` (`partialFilterExpression: { status: { $ne: "cancelled" } }`) or a MongoDB transaction. Together, moving cache, queues, and concurrency locks out of Node.js memory into shared external stores makes every API instance truly **stateless** and horizontally scalable.


