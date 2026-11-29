# Dynaprix

Dynaprix is a hotel revenue-management MVP for importing booking data, building nightly inventory, forecasting demand, and reviewing pricing recommendations.

## Stack

- **Backend:** FastAPI, SQLAlchemy, Alembic, PostgreSQL (SQLite is supported for local development)
- **Frontend:** Next.js, React, TypeScript, Recharts
- **Data science:** pandas, NumPy, scikit-learn, Prophet and LightGBM (optional model dependencies)

## Quick start

1. Copy `.env.example` to `.env` and adjust values if needed.
2. Install backend dependencies: `python -m pip install -r requirements.txt`.
3. Create/update the local database: `python -m alembic -c backend/alembic.ini upgrade head`.
4. Start the API: `python -m uvicorn backend.app.main:app --reload`.
5. In another terminal, run `cd frontend`, copy `.env.example` to `.env.local`, then run `npm install` and `npm run dev`.
6. Open `http://localhost:3000` for the web app and `http://localhost:8000/docs` for the API.

The default database is a local SQLite file at `./dynaprix.db`. For PostgreSQL, set `DATABASE_URL` in `.env` and run `alembic -c backend/alembic.ini upgrade head`.

## Project layout

- `backend/` — API, database models, migrations, jobs, and backend tests
- `ml/` — synthetic data generation, feature engineering, forecasting, and backtesting
- `frontend/` — Next.js user interface
- `data/` — raw inputs and generated/processed data (not committed)
- `docs/` — architecture notes and presentation materials

## Development

- Backend tests: `python -m pytest backend/tests`
- ML tests: `python -m pytest ml/tests`
- Frontend checks: `cd frontend && npm run lint && npm run build`
- Database migrations: `python -m alembic -c backend/alembic.ini revision --autogenerate -m "describe change"` then `python -m alembic -c backend/alembic.ini upgrade head`

Never commit `.env`, credentials, guest personal information, or source booking exports.
