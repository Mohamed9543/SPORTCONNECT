# SportConnect — UI polish pass (2026-09-20)

See `UI_UX_AUDIT.md` for the audit and `DESIGN_SYSTEM.md` for the conventions.

## Delivered
**Icons.** Emojis used as UI icons replaced by one library per platform — `lucide-react` (web, ~35 files) and `lucide-react-native` (mobile, 21 files + `IconText` helper). Sport glyphs stay emoji on purpose (illustrative content; lucide has no football/tennis/padel). Leaflet markers now use inline SVG lucide icons. Decorative icons are `aria-hidden`; icon-only buttons carry labels.

**Navigation (web).** Eight destinations (Home, Discover, Map, Activities, Bookings, Messages, Notifications, Profile) with icon, tooltip, `aria-current` and a real unread badge for notifications (refreshed on mount / route change / focus, no polling). Icons-only under 1536 px, labels above; fixed bottom bar under 768 px with no horizontal overflow (checked at 375 px). Club-owner link for ORGANIZER.

**Landing.** New "How it works" (Discover → Book → Play) and "Everything you need" (5 features) sections, translated in 4 languages.

**CSV export.** Reusable `web/src/utils/csv.ts` (UTF-8 BOM, RFC-4180 quoting, arrays/objects/null/dates, formula-injection guard, `sportconnect-<resource>-YYYY-MM-DD.csv`). Admin: Users, Clubs, Facilities, Activities, Events, Bookings, Reports (currently loaded/filtered rows, no secrets). User: Settings → "Export as CSV" downloads profile, bookings, activities, favorites, reviews — own data only (existing `/users/me/export`).

**Bugs fixed on the way.**
- Landing CTA block rendered white-on-white (`.card` background overrode the green utility).
- Public review lists crashed when the reviewer had been deleted (`r.user` null) — a latent bug from making `Review.user` nullable.
- `tsc --noEmit` at the root of `web/` checks nothing (solution-style tsconfig): previous "clean typecheck" claims for web were vacuous. The real check is `npx tsc -p tsconfig.app.json --noEmit`; it found and I fixed 9 genuine errors. **Use that command from now on.**
- Admin E2E locator updated for the icon-based "Verified" pill.

## Verification
| Check | Result |
|---|---|
| Web typecheck (`tsconfig.app.json`) | PASS |
| Mobile typecheck | PASS |
| Web unit tests | PASS (13) |
| Web production build | PASS |
| Backend tests | PASS (74, unchanged) |
| Live: nav 375 / 1440 / 1920, map markers, landing light+dark, admin CSV download, no page errors | PASS |
| E2E | 7/8 on a clean run before the last locator fix; re-run pending the login rate-limit window (20 logins / 15 min / IP) — see result in the session report |
| Simulator / device test of the mobile icon swap | NOT DONE (typecheck only) |

## Not done (needs backend or a dedicated pass)
Multi-step register + onboarding redesign, Discover advanced filters/drawer/sort, facility booking summary + success screen, reviews rating distribution, messages unread/typing/online, leaderboard by city/sport, organizer revenue/bookings charts and feeds, admin date-range filter, audit-log filters, global search, `nav.*` keys for bookings/messages/club-owner labels (currently reuse `bookings.title`, `profile.menuMessages`, `admin.users.roleClubOwners`), offline "connection restored" message, route-level code splitting, FlashList, mobile bottom sheets, an `Icon`/`Card` component layer (icons are imported directly from lucide; cards still use the shared CSS `card` class).
