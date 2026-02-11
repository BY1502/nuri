from __future__ import annotations

from datetime import datetime, date
from typing import Optional

from pydantic import BaseModel


class GalleryImageResponse(BaseModel):
    id: int
    image_path: str
    sort_order: int

    class Config:
        from_attributes = True


class GalleryPostCreate(BaseModel):
    title: str
    content: Optional[str] = None
    date: date


class GalleryPostUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    date: Optional[date] = None


class GalleryPostResponse(BaseModel):
    id: int
    title: str
    content: Optional[str] = None
    date: date
    created_at: datetime
    images: list[GalleryImageResponse] = []

    class Config:
        from_attributes = True


class GalleryPostListItem(BaseModel):
    id: int
    title: str
    date: date
    created_at: datetime
    thumbnail: Optional[str] = None

    class Config:
        from_attributes = True
