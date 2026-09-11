# SportConnect E2E tests

Playwright end-to-end tests for the SportConnect web app, covering the critical
user journeys: authentication, booking a facility, joining/leaving an
activity, the club-owner dashboard, and the admin console.

These tests exercise a real running backend and frontend - they are not
mocked - so they require:

1. A MongoDB instance the backend is configured against, seeded with the demo
   accounts:
   - `admin@sportconnect.demo` (ADMIN)
   - `organizer@sportconnect.demo` (ORGANIZER)
   - `user@sportconnect.demo` (USER)
   - all with password `DemoPassword123!`

## Running

From the repo root:

```bash
# 1. Seed the database with demo data (accounts, clubs, facilities, activities, etc.)
cd server && npm run seed

# 2. Start the backend API (defaults to port 5001)
cd server && npm run dev

# 3. In another terminal, start the web app (defaults to port 5174)
cd web && npm run dev

# 4. In another terminal, install and run the E2E suite
cd e2e
npm install
npx playwright install chromium
npm test
```

Run headed (visible browser) for debugging:

```bash
npm run test:headed
```

## Configuration

By default tests run against `http://localhost:5174`. Override with:

```bash
E2E_BASE_URL=http://localhost:5174 npm test
```

## Notes

- Some assertions are written defensively (e.g. the booking journey looks for
  the first available time slot across the next several days, and the admin
  clubs journey handles the first row already being verified) since which
  exact data exists depends on what `npm run seed` produced at the time the
  suite runs.
- Type-check the suite without running the browser: `npx tsc --noEmit` (run
  from inside `e2e/`).
