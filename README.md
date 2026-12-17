# EventHive API

A modular backend platform for managing community events, ticket reservations with seat-count inventory, and role-based event organization.

## Links

| | |
|---|---|
| **Live Deployment** | https://your-app.onrender.com |
| **GitHub Repository** | https://github.com/your-username/eventhive-api |
| **Interview Video** | https://drive.google.com/... (or https://youtu.be/...) |

> The free Render instance sleeps after inactivity. The first request may take 30-60 seconds to wake it up.

## Tech Stack

| Technology | Usage |
|---|---|
| Node.js (LTS) | Runtime |
| TypeScript | Strict mode enabled |
| Express 5.x | Web framework, feature-based layered architecture |
| PostgreSQL | Relational database (hosted on Neon) |
| `pg` (Pool) | Native driver, raw parameterized SQL, no ORM |
| `bcrypt` | Password hashing (10 salt rounds) |
| `jsonwebtoken` | JWT generation and verification |
| `zod` | Request body validation |

## Architecture

The project follows a feature-based, layered architecture:

```
route -> controller -> service
```

- **Route**: defines the URL, attaches middleware (auth, role check, validation)
- **Controller**: reads the request, calls the service, sends the response
- **Service**: business rules and raw SQL queries
- **Middleware**: `authenticate`, `authorize`, `validateBody`, centralized error handler

```
src/
├── app.ts
├── server.ts
├── config/
│   ├── db.ts            # pg Pool + table creation (initDb)
│   └── env.ts           # environment variables
├── middleware/
│   ├── auth.middleware.ts
│   ├── validate.middleware.ts
│   └── error.middleware.ts
├── types/
│   └── express.d.ts     # req.user type
├── utils/
│   ├── AppError.ts
│   ├── sendResponse.ts
│   └── parseId.ts
└── modules/
    ├── auth/
    ├── event/
    └── booking/
```

## Setup Instructions

### Prerequisites

- Node.js 22.x or 24.x
- A PostgreSQL database (for example a free [Neon](https://neon.tech) project)

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/your-username/eventhive-api.git
cd eventhive-api

# 2. Install dependencies
npm install

# 3. Create the environment file and fill in your values
cp .env.example .env

# 4. Start the development server (tables are created automatically on startup)
npm run dev
```

### Production build

```bash
npm run build
npm start
```

### Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start in watch mode with `tsx` |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled server from `dist/` |

## Environment Variables

Create a `.env` file in the project root (see `.env.example`):

```dotenv
PORT=3000
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=verify-full
JWT_SECRET=your_long_random_secret_here
JWT_EXPIRES_IN=7d
```

| Variable | Description |
|---|---|
| `PORT` | Port the server listens on |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used to sign JWTs |
| `JWT_EXPIRES_IN` | Token lifetime (for example `7d`) |

## Database Schema

Tables are created automatically on startup with `CHECK`, `UNIQUE`, `NOT NULL`, and foreign key constraints.

**users**: `id`, `name`, `email` (unique), `password` (hashed), `role` (`attendee` | `organizer`, default `attendee`), `created_at`, `updated_at`

**events**: `id`, `title`, `description`, `category`, `date`, `location`, `total_seats` (> 0), `available_seats` (0 to `total_seats`), `price` (>= 0, `NUMERIC(10,2)`), `organizer_id` (FK to users), `created_at`, `updated_at`

**bookings**: `id`, `event_id` (FK to events, `ON DELETE CASCADE`), `attendee_id` (FK to users), `tickets_booked` (> 0), `total_price`, `status` (`confirmed` | `cancelled`, default `confirmed`), `created_at`, `updated_at`

## Authentication

Protected endpoints expect a JWT in the `Authorization` header. Both formats are accepted:

```
Authorization: Bearer <JWT_TOKEN>
Authorization: <JWT_TOKEN>
```

JWT payload: `{ "id": <user id>, "role": "<role>" }`

| Situation | Status |
|---|---|
| Missing, malformed, expired, or invalid token | `401` |
| Valid token but wrong role or not the owner | `403` |

For endpoints with a resource `:id`, existence is checked first (`404`), then ownership or permission (`403`).

## Response Format

**Success**

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

**Error**

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

Stack traces and raw SQL errors are never exposed.

## API Endpoints

Base path: `/api/v1`

| # | Method | Endpoint | Access |
|---|---|---|---|
| 1 | POST | `/auth/signup` | Public |
| 2 | POST | `/auth/login` | Public |
| 3 | POST | `/events` | Organizer |
| 4 | GET | `/events` | Public |
| 5 | GET | `/events/:id` | Public |
| 6 | PATCH | `/events/:id` | Organizer (owner) |
| 7 | DELETE | `/events/:id` | Organizer (owner) |
| 8 | POST | `/bookings` | Any authenticated user |
| 9 | GET | `/bookings` | Any authenticated user |
| 10 | PATCH | `/bookings/:id/cancel` | Any authenticated user (owner) |

---

### 1. User Registration

`POST /api/v1/auth/signup` (Public)

`role` is optional and defaults to `attendee`. Only `attendee` and `organizer` are accepted.

**Request body**

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

**Success: 201 Created**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

**Errors**: `400` validation failure, `409` email already registered

---

### 2. User Login

`POST /api/v1/auth/login` (Public)

**Request body**

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

**Success: 200 OK**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

**Errors**: `400` validation failure, `401` invalid email or password (same message for both cases)

---

### 3. Create Event

`POST /api/v1/events` (Organizer only)

`organizer_id` is taken from the JWT, never from the request body. `available_seats` is initialized to `total_seats`.

**Request body**

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-25T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

**Success: 201 Created**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-25T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Errors**: `400` validation failure, `401` missing or invalid token, `403` caller is not an organizer

---

### 4. Get All Events

`GET /api/v1/events` or `GET /api/v1/events?search=TypeScript` (Public)

- `search` (optional): case-insensitive partial match (`ILIKE`) on `title` or `description`
- Results are ordered by `created_at` descending (newest first)
- An empty result returns `200` with `"data": []`

**Success: 200 OK**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-25T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

---

### 5. Get Single Event

`GET /api/v1/events/:id` (Public)

**Success: 200 OK** (includes the organizer)

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-25T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Errors**: `400` invalid id, `404` event not found

---

### 6. Update Event

`PATCH /api/v1/events/:id` (Organizer who created the event)

Updatable fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one required). Only the fields present in the body are changed.

**Seat adjustment rule**: when `total_seats` is updated, `available_seats = new_total_seats - confirmed tickets sold`. If the result would be negative, the request is rejected with `400`. If `total_seats` is not in the request, `available_seats` stays unchanged. Changing `price` affects only future bookings.

**Request body**

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

**Success: 200 OK**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-25T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

**Errors**: `400` validation failure, empty body, or `total_seats` below tickets sold, `401`, `403` not the owner, `404` event not found

---

### 7. Delete Event

`DELETE /api/v1/events/:id` (Organizer who created the event)

An event with any `confirmed` booking cannot be deleted. Otherwise it is deleted, together with its remaining `cancelled` bookings (cascade delete).

**Success: 200 OK**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Errors**: `400` event has confirmed bookings, `401`, `403` not the owner, `404` event not found

---

### 8. Book Event Tickets

`POST /api/v1/bookings` (Any authenticated user)

**Business rules**

1. Event not found returns `404`
2. An organizer booking their own event returns `403`
3. Event date already passed returns `400`
4. `available_seats < tickets_booked` returns `400`
5. `total_price = event.price * tickets_booked`
6. `available_seats` is decremented and the booking is inserted with status `confirmed`, inside a single database transaction

**Request body**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Success: 201 Created**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

**Errors**: `400` validation failure, insufficient seats, or event already passed, `401`, `403` organizer booking own event, `404` event not found

---

### 9. Get User Bookings

`GET /api/v1/bookings` (Any authenticated user)

Returns only the bookings of the authenticated user, newest first. An empty list returns `200` with `"data": []`.

**Success: 200 OK**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-25T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

**Errors**: `401` missing or invalid token

---

### 10. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel` (Owner of the booking)

**Business rules (checked in this order)**

1. Booking not found returns `404`
2. `attendee_id` is not the caller returns `403`
3. Already cancelled returns `409`
4. Event date already passed returns `400`
5. Status becomes `cancelled` and `tickets_booked` is added back to the event's `available_seats`, inside a single transaction

**Success: 200 OK**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

**Errors**: `400` invalid id or event already passed, `401`, `403` booking belongs to another user, `404` booking not found, `409` already cancelled

---

## HTTP Status Codes

| Code | Meaning |
|---|---|
| `200` | Successful GET, PATCH, DELETE |
| `201` | Successful POST that creates a resource |
| `400` | Validation failure, invalid input, insufficient seats, event already passed, `total_seats` below tickets sold, deletion blocked by confirmed bookings |
| `401` | Missing, expired, or invalid JWT |
| `403` | Insufficient role, organizer booking own event, or accessing another user's resource |
| `404` | Resource does not exist |
| `409` | Duplicate email or conflicting state (already cancelled) |
| `500` | Unexpected server or database failure |

## Design Notes

- **SQL injection prevention**: every query uses parameterized placeholders (`$1`, `$2`, ...). User input is never concatenated into SQL. The dynamic `SET` clause in the update query only uses column names from a fixed whitelist.
- **Transactions and row locking**: booking and cancelling run inside `BEGIN ... COMMIT` with `SELECT ... FOR UPDATE`, so seat counts stay correct even when two users book the last seat at the same time.
- **Centralized error handling**: services throw a custom `AppError(message, statusCode)`; a single 4-parameter Express error middleware converts every error into the standard response format. Express 5 forwards rejected promises from async handlers automatically.
- **Database-level integrity**: `CHECK`, `UNIQUE`, `NOT NULL`, and foreign key constraints enforce the rules even if application checks are bypassed.
- **Security**: passwords are hashed with bcrypt and never returned; the same message is returned for a wrong email and a wrong password; `organizer_id` always comes from the verified token.

## Interview Video

Video link: https://drive.google.com/... (or https://youtu.be/...)

Topics covered:

1. (Your first chosen question)
2. (Your second chosen question)