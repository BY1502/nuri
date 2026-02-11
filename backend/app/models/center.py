from datetime import datetime

from sqlalchemy import Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class CenterInfo(Base):
    __tablename__ = "center_info"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    greeting: Mapped[str | None] = mapped_column(Text, nullable=True)
    philosophy: Mapped[str | None] = mapped_column(Text, nullable=True)
    history: Mapped[str | None] = mapped_column(Text, nullable=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    photos: Mapped[list["CenterPhoto"]] = relationship(back_populates="center", cascade="all, delete-orphan")


class CenterPhoto(Base):
    __tablename__ = "center_photos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    center_id: Mapped[int] = mapped_column(Integer, ForeignKey("center_info.id"))
    image_path: Mapped[str] = mapped_column(String(500))
    caption: Mapped[str | None] = mapped_column(String(200), nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)

    center: Mapped["CenterInfo"] = relationship(back_populates="photos")
