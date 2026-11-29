from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from backend.app.db import get_db
from backend.app.models.booking import Booking

router = APIRouter(prefix="/performance", tags=["performance"])


@router.get("/bookings")
def booking_performance(
    property_id: int, start_date: date | None = None, end_date: date | None = None, db: Session = Depends(get_db)
) -> dict[str, int]:
    query = select(func.count(Booking.id)).where(Booking.property_id == property_id)
    if start_date is not None:
        query = query.where(Booking.arrival_date >= start_date)
    if end_date is not None:
        query = query.where(Booking.arrival_date <= end_date)
    return {"booking_count": db.scalar(query) or 0}
