from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.db import get_db
from backend.app.models.recommendation import Recommendation
from backend.app.schemas.recommendation import RecommendationRead

router = APIRouter(prefix="/recommendations", tags=["recommendations"])


@router.get("", response_model=list[RecommendationRead])
def list_recommendations(
    property_id: int, stay_date: date | None = None, db: Session = Depends(get_db)
) -> list[Recommendation]:
    query = select(Recommendation).where(Recommendation.property_id == property_id)
    if stay_date is not None:
        query = query.where(Recommendation.stay_date == stay_date)
    return list(db.scalars(query.order_by(Recommendation.stay_date)))
