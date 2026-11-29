from datetime import date

from sqlalchemy import Date, ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column

from backend.app.db import Base


class Booking(Base):
    __tablename__ = "bookings"

    id: Mapped[int] = mapped_column(primary_key=True)
    property_id: Mapped[int] = mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), index=True)
    room_type_id: Mapped[int] = mapped_column(ForeignKey("room_types.id", ondelete="CASCADE"), index=True)
    booking_reference: Mapped[str] = mapped_column(String(120), index=True)
    arrival_date: Mapped[date] = mapped_column(Date, index=True)
    departure_date: Mapped[date] = mapped_column(Date)
    booked_at: Mapped[date | None] = mapped_column(Date)
    status: Mapped[str] = mapped_column(String(32), default="confirmed", nullable=False)
    total_price: Mapped[float | None] = mapped_column(Numeric(10, 2))
