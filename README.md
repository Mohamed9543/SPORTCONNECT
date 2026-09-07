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
- Admin dashboard: stats, user moderation, club/facility approval, activity moderation, report review
- Role-based access: `USER`, `ORGANIZER`, `MODERATOR`, `ADMIN`
- Auth: access + refresh JWT pair (rotation on refresh, revocation on logout), a dedicated rate limiter on auth endpoints, email verification and forgot/reset password flows (email is logged to the server console when SMTP isn't configured, so the flow is fully testable without real email infra), and a Google Sign-In path that's ready to go the moment `GOOGLE_*_CLIENT_ID` is configured
- Friends (send/accept/decline), a points + badge gamification layer with a leaderboard, and a user-facing report/moderation flow
- Favorite lists (organize favorites into named collections), a unified calendar with per-item `.ics` export ("add to calendar")
- Image uploads (avatar/cover/photo) resized and re-encoded to WebP, served from local disk (documented stand-in for real cloud storage)
- A Club Owner dashboard scoped to the requesting owner's own clubs/facilities/reservations/revenue
- A demo payment record created alongside every reservation (refunded automatically on cancellation) — architected like a real provider integration, so a real one can be dropped in behind the same shape
- Real-time messaging over Socket.IO (typing indicators, read receipts, presence), with REST kept for history
- A native mobile app (React Native + Expo + Expo Router) covering the same core flows as the web app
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

- **Mobile:** React Native, Expo (SDK 57), Expo Router, TypeScript, Expo Location, React Native Maps, AsyncStorage — see `mobile/README.md`
- **Web:** React, TypeScript, React Router, Tailwind CSS, React Leaflet, Socket.IO client, Vitest + React Testing Library
- **Backend:** Node.js, Express, TypeScript, MongoDB, Mongoose, JWT, bcrypt, express-validator, Helmet, express-rate-limit, Winston, Socket.IO, Multer + Sharp (uploads), Nodemailer, google-auth-library, Jest + Supertest + mongodb-memory-server

## Installation

```bash
npm install
```

This installs the root, `server` and `web` workspaces. The mobile app is not an npm workspace (React Native's native module resolution doesn't play well with hoisting) — install it separately:

```bash
cd mobile && npm install
```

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

# Google Sign-In is fully implemented but inactive until these are set —
# create a Google Cloud OAuth client and fill them in (see "What's left" below)
GOOGLE_WEB_CLIENT_ID=
GOOGLE_ANDROID_CLIENT_ID=
GOOGLE_IOS_CLIENT_ID=
PAYMENT_WEBHOOK_SECRET=change_this_if_you_wire_up_a_real_payment_provider

VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=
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

For the mobile app on a physical device, `EXPO_PUBLIC_API_URL` must point at your machine's LAN IP, not `localhost` — see `mobile/README.md`. Without a device/simulator, `cd mobile && npm run web` runs the same app via React Native Web, useful for quick iteration.

## Testing

```bash
npm test
```

Backend tests (Jest + Supertest + `mongodb-memory-server`, 48 tests) cover auth, facilities (CRUD + geo search), activities (join/leave/capacity, including concurrent-join races), reservations (create/cancel, including concurrent double-booking prevention), reviews (duplicate prevention), admin authorization, refresh-token issuance/revocation, forgot/reset password, email verification, advanced search (`isOpenNow`, `isAvailableNow`, `availableToday`, price/rating filters), friends, gamification badges, reports, favorite lists, the club-owner dashboard, payments, and calendar/ICS export.

Web tests (Vitest + React Testing Library, 9 tests) cover the password visibility toggle, protected-route auth/role redirects, the auth token lifecycle, and the report submission flow.

CI (`.github/workflows/ci.yml`) runs lint + typecheck + tests for the server, and lint + typecheck + tests + build for web, on every PR and push to main.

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
- `messages`: conversations, messages (also available live over Socket.IO — see below)
- `recommendations`: personalized activity matches
- `admin`: dashboard stats, users, clubs/facilities moderation, activities moderation, reports
- `friends`: list, incoming requests, send/accept/decline, remove
- `gamification`: my badges, leaderboard
- `reports`: file a report against a user/club/facility/activity/event/message/review
- `favorite-lists`: create/rename/delete named collections of favorites
- `club-owner`: dashboard, my clubs/facilities/reservations (ORGANIZER/ADMIN only, scoped to the requester)
- `payments`: list my payments, get one, provider webhook (unauthenticated, shared-secret protected)
- `calendar`: unified calendar, per-item `.ics` download
- `uploads`: image upload (avatar/cover/photo), served from `/uploads`
- `users`: update my profile, view a public profile

See `server/src/routes` for the full route definitions.

### Real-time (Socket.IO)

Connect with `auth: { token: <access token> }`. Events: `conversation:join`, `conversation:typing`, `message:send` → broadcasts `message:new`, `message:read`, and `presence:update`. Rooms are authorized server-side (a socket can only join a conversation it's actually a participant of).

## What's Left

Everything above is implemented and tested end-to-end. A few things are genuinely blocked on resources only you can provide, or need a physical device/hosting to finish:

- **Google Sign-In**: fully coded (backend verification + linking, web button, mobile-ready) but inert until you create a Google Cloud OAuth client and set `GOOGLE_WEB_CLIENT_ID` / `VITE_GOOGLE_CLIENT_ID` (and the Android/iOS variants for mobile).
- **Real payments**: a `Payment` record is created for every reservation and refunded on cancellation, in the exact shape a real processor would need — but no payment provider (Stripe, Flouci, etc.) is actually connected. Swap the `provider: 'demo'` branch in `reservationController` for a real charge call once you pick one.
- **Cloud image storage**: uploads are resized/re-encoded and served from local disk (`server/uploads/`), not S3/Cloudinary/etc. Fine for a single-server demo; won't survive a redeploy or scale past one instance.
- **Mobile on-device testing**: verified thoroughly via Expo's web target (React Native Web) in a real browser — auth, all 5 tabs, activity join, and a real facility booking all confirmed working. Native-only surfaces (actual GPS, the native map, push notification delivery, camera/gallery picker) need a real device or simulator pass, and eventual EAS builds to publish to the App Store / Play Store.
- **Production hosting**: no server host, static host, or MongoDB Atlas cluster is configured. The CI pipeline has a labeled placeholder job for this.
