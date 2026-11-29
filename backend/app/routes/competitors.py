from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.db import get_db
from backend.app.models.competitor import Competitor
from backend.app.schemas.competitor import CompetitorRead

router = APIRouter(prefix="/competitors", tags=["competitors"])


@router.get("", response_model=list[CompetitorRead])
def list_competitor_rates(
    property_id: int, stay_date: date | None = None, db: Session = Depends(get_db)
) -> list[Competitor]:
    query = select(Competitor).where(Competitor.property_id == property_id)
    if stay_date is not None:
        query = query.where(Competitor.stay_date == stay_date)
    return list(db.scalars(query.order_by(Competitor.stay_date, Competitor.competitor_name)))
