from datetime import date

from sqlalchemy import Date, ForeignKey, Integer, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from backend.app.db import Base


class Inventory(Base):
    __tablename__ = "nightly_inventory"
    __table_args__ = (UniqueConstraint("room_type_id", "stay_date", name="uq_inventory_room_date"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    property_id: Mapped[int] = mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), index=True)
    room_type_id: Mapped[int] = mapped_column(ForeignKey("room_types.id", ondelete="CASCADE"), index=True)
    stay_date: Mapped[date] = mapped_column(Date, index=True)
    rooms_total: Mapped[int] = mapped_column(Integer, nullable=False)
    rooms_booked: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
