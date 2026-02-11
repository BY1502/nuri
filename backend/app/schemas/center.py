from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class CenterPhotoResponse(BaseModel):
    id: int
    image_path: str
    caption: Optional[str] = None
    sort_order: int = 0

    class Config:
        from_attributes = True


class CenterInfoResponse(BaseModel):
    id: int
    greeting: Optional[str] = None
    philosophy: Optional[str] = None
    history: Optional[str] = None
    updated_at: Optional[datetime] = None
    photos: list[CenterPhotoResponse] = []

    class Config:
        from_attributes = True


class CenterInfoUpdate(BaseModel):
    greeting: Optional[str] = None
    philosophy: Optional[str] = None
    history: Optional[str] = None
