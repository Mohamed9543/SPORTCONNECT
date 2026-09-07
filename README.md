# SportConnect

**Find. Play. Connect.**

SportConnect helps people discover sports clubs, facilities, activities, groups and events near them, book time slots, join pickup games, and connect with other players.

## Features

- Geolocation-first discovery of clubs, facilities, activities and events (MongoDB `2dsphere` geo search)
- Interactive map with per-category markers
- Global search with filters (sport, distance, min rating, max price, indoor, open now, available today) and sorting (distance, rating, price, popularity)
- Real-time-safe facility booking: slots are booked with an atomic `findOneAndUpdate` (no double-booking under concurrent requests), plus a demo payment flow
- Computed `isOpenNow` (clubs/facilities) and `isAvailableNow` (facility detail) based on opening hours and live slot data — never a hardcoded value
- Activities with join/leave and participant capacity limits
- Groups, events, favorites (paginated), and 1–5 star reviews (paginated)
- In-app notifications and simple REST messaging
- A first-pass recommendation engine (favorite sports, skill level, distance, fill rate)
- Admin dashboard: stats, user moderation, club/facility approval, activity moderation
- Role-based access: `USER`, `ORGANIZER`, `MODERATOR`, `ADMIN`
- Auth: access + refresh JWT pair (rotation on refresh, revocation on logout), a dedicated rate limiter on auth endpoints, email verification and forgot/reset password flows (email is logged to the server console when SMTP isn't configured, so the flow is fully testable without real email infra)
- Realistic demo dataset via a seed script

## Architecture

```text
sportconnect/
├── mobile/     React Native + Expo app
├── web/        React + Vite web app
├── server/     Node.js + Express + MongoDB API
└── .env.example
```

## Tech Stack

- **Mobile:** React Native, Expo, Expo Router, TypeScript, Expo Location, React Native Maps
- **Web:** React, TypeScript, React Router, Tailwind CSS, React Leaflet
- **Backend:** Node.js, Express, TypeScript, MongoDB, Mongoose, JWT, bcrypt, express-validator, Helmet, express-rate-limit, Winston

## Installation

```bash
npm install
```

This installs the root, `server` and `web` workspaces.

## Environment Variables

Copy `.env.example` to `.env` at the repo root and fill in the values:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/sportconnect

JWT_SECRET=change_this_super_secret_value
JWT_EXPIRES_IN=30m
JWT_REFRESH_SECRET=change_this_other_super_secret_value
JWT_REFRESH_EXPIRES_IN=30d

CLIENT_URL=http://localhost:5173
API_URL=http://localhost:5000

# Optional: without SMTP, verification/reset emails are logged to the console instead.
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM=SportConnect <no-reply@sportconnect.demo>

VITE_API_URL=http://localhost:5000/api
EXPO_PUBLIC_API_URL=http://localhost:5000/api
```

CORS: in development (`NODE_ENV` unset or `development`), any `http://localhost:<port>` origin is allowed, since Vite may pick a different port if others are busy. In production, only `CLIENT_URL` is allowed.

## MongoDB

A local or Atlas MongoDB instance is required. Update `MONGODB_URI` accordingly. Geo-aware collections (Club, Facility, Activity, Event) use `2dsphere` indexes for `$near` / `$geoWithin` queries.

## Seed the Database

Populates a realistic demo dataset (users, clubs, facilities, slots, activities, events, reservations, favorites, reviews, groups, notifications, conversations):

```bash
npm run seed
```

## Running

```bash
npm run server   # API on :5000
npm run web      # Web app on :5173
npm run mobile   # Expo dev server
npm run dev       # server + web concurrently
```

## Testing

```bash
npm test
```

Backend tests use Jest + Supertest + `mongodb-memory-server` and cover auth, facilities (CRUD + geo search), activities (join/leave/capacity), reservations (create/cancel), reviews (duplicate prevention), admin authorization, refresh-token issuance/revocation, forgot/reset password, email verification, concurrent double-booking prevention, and advanced search (price/rating filters, `isOpenNow`, `isAvailableNow`, `availableToday`). 34 tests, all passing.

## Demo Accounts

| Role      | Email                        | Password           |
|-----------|-------------------------------|---------------------|
| Admin     | admin@sportconnect.demo       | DemoPassword123!    |
| User      | user@sportconnect.demo        | DemoPassword123!    |
| Organizer | organizer@sportconnect.demo   | DemoPassword123!    |

## API Overview

All routes are prefixed with `/api`.

- `auth`: register, login, refresh, me, logout, verify-email/:token, resend-verification, forgot-password, reset-password/:token
- `sports`: list, get
- `clubs`: list (geo/search/filter/sort, `minRating`, `priceRange`, `indoor`, `openNow`), get, create, update, delete
- `facilities`: list (geo/search/filter/sort, `minRating`, `priceMax`, `indoor`, `openNow`, `availableToday`), get (`isOpenNow`/`isAvailableNow`), slots, create, update, delete
- `activities`: list, get, create, update, delete, join, leave
- `reservations`: list, create (atomic slot booking), get, cancel
- `favorites`: list (paginated), add, remove
- `reviews`: list by target (paginated), create
- `groups`: list, get, create, join, leave
- `events`: list, get, create, update, delete
- `notifications`: list, mark read, mark all read
- `messages`: conversations, messages
- `recommendations`: personalized activity matches
- `admin`: dashboard stats, users, clubs/facilities moderation, activities moderation

See `server/src/routes` for the full route definitions.
