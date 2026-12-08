# SwiftParcel Courier Booking & Tracking System

## MongoDB Setup
1. Create a MongoDB Atlas cluster or run a local MongoDB instance.
2. Create a database user and obtain your connection string.
3. Copy `backend/.env.example` to `backend/.env` and fill in `MONGO_URI`, `PORT`, and a long random `JWT_SECRET`.
4. Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL=http://localhost:5001/api/v1`.

## Run Steps

### Backend
```bash
cd backend
npm install
npm run seed
npm start
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Richardson Maturity Model
This API is at **Level 2 (HTTP Verbs & Status Codes)**.
It models domain resources (`/auth`, `/hubs`, `/parcels`) and uses semantic HTTP methods (`GET`, `POST`, `PATCH`) with proper status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), but it does not return hypermedia links (`HATEOAS`) in responses to reach Level 3.

## Bundle Size Evidence (`AgentPanel` Normal vs `React.lazy`)

| Build | Main Bundle Size | Lazy Chunk Size |
| --- | --- | --- |
| Before (`AgentPanel` normal import) | 173.84 kB (gzip: 56.32 kB) | N/A |
| After (`React.lazy` + `Suspense`) | 174.82 kB (gzip: 56.82 kB) | 0.27 kB (gzip: 0.21 kB) |

## Cache Performance (`GET /api/v1/hubs`)

| Run | `X-Cache: MISS` Time (ms) | `X-Cache: HIT` Time (ms) |
| --- | --- | --- |
| 1 | 176.68 | 4.43 |
| 2 | 160.02 | 3.41 |
| 3 | 287.74 | 5.43 |
| **Average** | 208.15 | 4.42 |

**Interpretation:** In-memory `node-cache` hits averaged 4.42 ms compared to 208.15 ms on cache misses because serving hubs from RAM eliminates the MongoDB Atlas network round-trip.

## Scaling Analysis (3 Backend Instances)
When scaling to 3 Node.js instances behind a load balancer, in-memory `node-cache` becomes inconsistent because each instance maintains its own separate cache and invalidating `hubs:all` on one instance leaves stale data on the others, so it should be replaced with a shared external store like **Redis**.
Similarly, `EventEmitter` events only exist inside a single process memory space and are lost if an instance crashes before the 2-second notification finishes, so asynchronous jobs should be offloaded to a durable message queue such as **BullMQ** or **RabbitMQ**.
Externalizing both cache state and event queues keeps the Express instances completely **stateless**, allowing any instance to handle any request safely.
