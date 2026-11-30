# Dynaprix — Frontend

A polished, frontend-only demo of **Dynaprix**, a subscription dashboard for
small hotels, homestays and rentals in India. It recommends a price for every
room, every night, explains **why** with reason codes, and tracks whether the
recommendation earned more money.

All data is realistic **mock data in local files** — there is no backend, no ML
and no database.

## Tech stack

- Next.js (App Router) + TypeScript
- Tailwind CSS v4
- Recharts (charts)
- lucide-react (icons)
- Inter via `next/font`
- `clsx` for class names

## Run locally

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000 — it redirects to `/calendar`.

Production check:

```bash
npm run build
npm run start
```

Linting and type checking:

```bash
npm run lint
node node_modules/typescript/bin/tsc --noEmit
```

## The six screens

| # | Screen | Route | What it shows |
|---|--------|-------|---------------|
| 1 | Onboarding | `/onboarding` | 5-step wizard with a mock CSV validation report |
| 2 | Pricing Calendar | `/calendar` | Main screen — nightly suggested prices, demand, reason codes, accept/edit/reject |
| 3 | Competitor Rates | `/competitors` | Your rate vs 4 competitors, rate table, add/update modals |
| 4 | Demand Forecast | `/forecast` | Expected occupancy with an uncertainty band, event markers, peaks |
| 5 | Performance | `/performance` | Revenue / occupancy / ADR / RevPAR vs last year + pilot proof |
| 6 | Settings | `/settings` | Pricing rules, notifications and billing |

`/` redirects to `/calendar`.

## Key product decisions

- **Suggestion mode** — Dynaprix never pushes prices to Booking.com, Airbnb or
  MakeMyTrip. The owner accepts, edits or rejects each suggestion and applies it
  themselves. Shown as a badge in the top bar with a tooltip.
- **Reason codes** — every suggestion explains itself (event, forecast
  occupancy, competitor gap, last-minute discount, etc.).
- **No scraping** — competitor rates are entered by the owner weekly.
- **Honest uncertainty** — the forecast shows a low/high band, and performance
  notes that a small pilot is indicative, not statistically conclusive.

## Project structure

```
app/                 routes (layout, redirect, 6 screens)
components/
  layout/            AppShell, Sidebar, Topbar
  ui/                Card, Badge, Button, StatCard, Modal, Tabs, Toggle,
                     Tooltip, Input, Skeleton, EmptyState, Toast
  calendar/          PricingCalendar, DayCell, DayDetailModal
  charts/            ForecastChart, CompetitorChart, RevPARChart
  competitors/       CompetitorsView
  forecast/          ForecastView
  performance/       PerformanceView
  settings/          SettingsView
  onboarding/        OnboardingWizard
lib/
  types.ts           shared TypeScript types
  format.ts          ₹ formatter (Indian grouping) + date helpers
  cn.ts              clsx helper
  calendar-store.tsx in-session calendar decisions (React context)
  use-fake-loading.ts short skeleton delay for chart areas
  mock/              property, calendar, competitors, forecast, performance
public/
  booking-template.csv  downloadable onboarding template
```

## Notes

- Calendar decisions and settings are kept in React state only. They reset on
  refresh — that is intentional for the demo.
- The calendar is horizontally scrollable on phones so the month grid stays
  readable, and the sidebar collapses into a slide-in menu.
- Dark mode (optional step) was intentionally left out to keep the demo
  consistent and polished.
