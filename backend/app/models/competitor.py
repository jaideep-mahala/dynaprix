from datetime import date

from sqlalchemy import Date, ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column

from backend.app.db import Base


class Competitor(Base):
    __tablename__ = "competitor_rates"

    id: Mapped[int] = mapped_column(primary_key=True)
    property_id: Mapped[int] = mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), index=True)
    competitor_name: Mapped[str] = mapped_column(String(200), nullable=False)
    stay_date: Mapped[date] = mapped_column(Date, index=True)
    room_type: Mapped[str | None] = mapped_column(String(120))
    price: Mapped[float] = mapped_column(Numeric(10, 2), nullable=False)
    source: Mapped[str | None] = mapped_column(String(120))
