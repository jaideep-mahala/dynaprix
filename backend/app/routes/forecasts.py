from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.db import get_db
from backend.app.models.forecast import Forecast
from backend.app.schemas.forecast import ForecastRead

router = APIRouter(prefix="/forecasts", tags=["forecasts"])


@router.get("", response_model=list[ForecastRead])
def list_forecasts(
    property_id: int, start_date: date | None = None, end_date: date | None = None, db: Session = Depends(get_db)
) -> list[Forecast]:
    query = select(Forecast).where(Forecast.property_id == property_id)
    if start_date is not None:
        query = query.where(Forecast.stay_date >= start_date)
    if end_date is not None:
        query = query.where(Forecast.stay_date <= end_date)
    return list(db.scalars(query.order_by(Forecast.stay_date)))
