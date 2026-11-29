from datetime import date

from pydantic import BaseModel, Field


class BookingRow(BaseModel):
    booking_reference: str = Field(min_length=1)
    room_type_id: int = Field(gt=0)
    arrival_date: date
    departure_date: date
    booked_at: date | None = None
    status: str = "confirmed"
    total_price: float | None = Field(default=None, ge=0)
