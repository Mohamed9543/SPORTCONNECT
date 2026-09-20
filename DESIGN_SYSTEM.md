# SportConnect design system

Single source of truth for tokens and conventions. Web tokens live in `web/src/index.css` (CSS variables switched by `data-theme`), mobile tokens in `mobile/constants/theme.ts` (`LIGHT_COLORS` / `DARK_COLORS`).

## Colour tokens
| Token | Light | Dark |
|---|---|---|
| primary | `#16a34a` | `#22c55e` |
| primary-dark | `#15803d` | `#4ade80` |
| primary-light | `#86efac` | `#14532d` |
| background | `#f8faf9` | `#0b1220` |
| surface | `#ffffff` | `#131c2e` |
| text | `#0f172a` | `#f1f5f9` |
| text-secondary | `#64748b` | `#94a3b8` |
| border | `#e2e8f0` | `#263145` |
| success / warning / error | `#16a34a` / `#f59e0b` / `#dc2626` | success `#22c55e` |

The dark palette is designed, not inverted (deeper navy surfaces, lighter primary for contrast).

## Iconography
- **UI icons:** one library only — `lucide-react` (web) and `lucide-react-native` (mobile). 16–20 px inline, 22–24 px in tab bars, decorative icons `aria-hidden`, icon-only buttons carry an accessible label. Colour is inherited (`currentColor` / theme colour) so dark mode works.
- **Sport glyphs** (⚽🎾🏀…) intentionally remain emoji: they are illustrative content per sport (lucide has no football/tennis/padel glyph), kept in `web/src/theme/sports.ts` and `mobile/constants/theme.ts`.

## Spacing / radius
Mobile: `spacing` xs→xxl and `radius` sm/md/lg/full in `constants/theme.ts`. Web: Tailwind scale (4/8/12/16/20/24/32/40/48/64/80 px); cards use `rounded-2xl`, inputs/buttons `rounded-xl`, pills `rounded-full`.

## Components (web `src/components`, mobile `components/`)
`card` (surface + border + soft shadow), `btn-primary` / `btn-secondary`, `pill`, `input`, `EmptyState`, `ErrorState`, `Skeleton`, `ConfirmDialog`, `Pagination`, `RatingStars`, `VerifiedBadge`, `ShareButton`, `ReportButton`, `OfflineBanner`, toast (`ToastContext`), `PasswordInput` (strength meter + caps-lock warning), `EditProfileModal`.

## Behaviour conventions
- Loading → skeleton matching the real layout; actions → disabled + progress label, no double submit.
- Destructive actions always confirm (`ConfirmDialog` web, `Alert.alert` mobile) and toast the result.
- Every user-visible string goes through `t()` (web `useLanguage`, mobile `useLanguage`); 4 locales; RTL automatic on web (`dir` on `<html>`), on native after reload (RN `I18nManager` limitation).
- Enum values sent to the API are never translated, only their displayed label.
- Money: `DT` (TND). Dates via `toLocaleDateString` with the active locale.
- No invented data: a stat/graph is shown only if a real endpoint backs it.

## Data export
`web/src/utils/csv.ts` — `toCSV`, `exportToCSV(resource, rows, columns)`, `csvFileName` (`sportconnect-<resource>-YYYY-MM-DD.csv`). UTF-8 with BOM (Excel accents), RFC-4180 quoting, arrays joined with `; `, objects JSON-encoded, null → empty, spreadsheet formula injection neutralised (`=`,`+`,`-`,`@` prefixed with `'`). Unit-tested.
