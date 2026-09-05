# SportConnect

**Find. Play. Connect.**

SportConnect helps people discover sports clubs, facilities, activities, groups and events near them, book time slots, join pickup games, and connect with other players.

## Features

- Geolocation-first discovery of clubs, facilities, activities and events (MongoDB `2dsphere` geo search)
- Interactive map with per-category markers
- Global search with filters (sport, distance, price, rating, open now, indoor/outdoor)
- Facility booking with time slots and a demo payment flow
- Activities with join/leave and participant capacity limits
- Groups, events, favorites, and 1–5 star reviews
- In-app notifications and simple REST messaging
- A first-pass recommendation engine (favorite sports, skill level, distance, fill rate)
- Admin dashboard: stats, user moderation, club/facility approval, activity moderation
- Role-based access: `USER`, `ORGANIZER`, `MODERATOR`, `ADMIN`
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
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
VITE_API_URL=http://localhost:5000/api
EXPO_PUBLIC_API_URL=http://localhost:5000/api
```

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

Backend tests use Jest + Supertest + `mongodb-memory-server` and cover auth, facilities (CRUD + geo search), activities (join/leave/capacity), reservations (create/cancel), reviews (duplicate prevention) and admin authorization.

## Demo Accounts

| Role      | Email                        | Password           |
|-----------|-------------------------------|---------------------|
| Admin     | admin@sportconnect.demo       | DemoPassword123!    |
| User      | user@sportconnect.demo        | DemoPassword123!    |
| Organizer | organizer@sportconnect.demo   | DemoPassword123!    |

## API Overview

All routes are prefixed with `/api`.

- `auth`: register, login, me, logout
- `sports`: list, get
- `clubs`: list (geo/search/filter), get, create, update, delete
- `facilities`: list (geo/search/filter), get, slots, create, update, delete
- `activities`: list, get, create, update, delete, join, leave
- `reservations`: list, create, get, cancel
- `favorites`: list, add, remove
- `reviews`: list by target, create
- `groups`: list, get, create, join, leave
- `events`: list, get, create, update, delete
- `notifications`: list, mark read, mark all read
- `messages`: conversations, messages
- `recommendations`: personalized activity matches
- `admin`: dashboard stats, users, clubs/facilities moderation, activities moderation

See `server/src/routes` for the full route definitions.
