from datetime import datetime

from sqlalchemy import Integer, String, Text, DateTime, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column
import enum

from app.database import Base


class ProgramCategory(str, enum.Enum):
    TEXTBOOK = "교재교구"
    SPECIAL = "특별활동"
    DAILY = "일상놀이"
    FIELDTRIP = "견학"


class Program(Base):
    __tablename__ = "programs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    category: Mapped[ProgramCategory] = mapped_column(SAEnum(ProgramCategory, native_enum=False))
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    image_path: Mapped[str | None] = mapped_column(String(500), nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
