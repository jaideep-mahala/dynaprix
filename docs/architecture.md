# Dynaprix architecture

## Overview

The Next.js frontend communicates with a versioned FastAPI backend. The backend validates uploaded booking CSVs, stores property and operating data through SQLAlchemy, and exposes forecast, competitor, performance, and recommendation resources. Scheduled jobs prepare recurring forecasts and retraining data. The `ml/` package keeps feature generation, forecasting, and evaluation separate from HTTP and persistence concerns.

```text
Next.js UI -> FastAPI routes -> services -> SQLAlchemy -> PostgreSQL
                                  |
                                  +-> ml feature and forecast modules
```

## Data flow

1. A user creates a property and its room types.
2. Booking exports are uploaded and validated against required columns.
3. Booking records feed nightly inventory and demand features.
4. Forecasts and pricing recommendations are persisted with reason codes.
5. Users review and record decisions; performance endpoints support evaluation.

## Operational notes

- Set `DATABASE_URL` and `CORS_ORIGINS` per environment; never put credentials in source control.
- Local development defaults to SQLite. Use Alembic migrations for PostgreSQL and shared environments.
- Raw booking exports may contain personal data. Keep them out of source control and apply an appropriate retention policy.
- Forecasting dependencies are optional until a model implementation is selected.
