# SportConnect — UI/UX audit (2026-09-20)

Audit of the real code before the polish pass.

## Inventory
| Area | Count | Notes |
|---|---|---|
| Web pages | 41 | 6 public, 22 app, 13 admin |
| Web components | 24 | shared cards, dialogs, skeletons, states |
| Web layouts | 2 | `AppLayout` (top nav), `AdminLayout` (sidebar) |
| Mobile screens | 33 | Expo Router: `(auth)`, `(tabs)`, detail screens, `admin/` |
| Mobile components | 6 | Button, cards, EmptyState, PasswordInput |
| Backend test suites | 15 (74 tests) | Jest + supertest |
| Web unit tests | 4 files | Vitest |
| E2E | 8 tests | Playwright (`e2e/`) |

## Already solid (kept as is)
Auth (JWT + refresh, Google flag-gated), RBAC on both client and server, light/dark/system theme via CSS variables, i18n FR/EN/AR/TN with automatic RTL, skeleton loaders, toasts, confirm dialogs, offline banner, pagination on all admin lists, audit log, feature flags enforced server-side, booking codes, verified badges.

## Findings
1. **Emojis used as the icon system** — 38 web files and 16 mobile files. Inconsistent rendering per OS, no colour control, poor accessibility. *(addressed: lucide-react / lucide-react-native)*
2. **Navigation** — top nav exposed only 5 destinations; Bookings, Messages and Notifications were buried in the Profile menu and there was no unread indicator. *(addressed on web)*
3. **Landing page** — hero, stats and CTA only; no explanation of how the product works. *(addressed)*
4. **No data export outside the JSON dump** — admin lists could not be exported. *(addressed: CSV)*
5. **No shared design tokens document** — tokens exist in `web/src/index.css` and `mobile/constants/theme.ts` but were undocumented. *(DESIGN_SYSTEM.md)*
6. **Bundle size** — single 700 kB JS chunk on web (Vite warning). Route-level code splitting not done.
7. **Duplicated static UI strings** in shared components (`ConfirmDialog`, `EmptyState` defaults).
8. **Backend limitations that cap UI ambitions** (no fake data was added to hide them): no unread-message tracking, no XP/level curve, no per-badge progress, no participant/ranking-by-city or by-sport data, no revenue-by-period endpoint for organizers, no typing/online presence events.

## Not done in this pass (would need backend or a dedicated effort)
Multi-step registration wizard, advanced Discover filters (price/rating/availability/level/verified) and mobile filter drawer, sort options, facility booking summary/confirmation screen, reviews rating distribution, messages unread badge/typing/online, leaderboard by city/sport, organizer revenue/bookings charts and recent-bookings feed, admin date-range filter, audit-log filters, global search, command palette, per-module route code-splitting, FlashList on mobile.
