from datetime import datetime
from uuid import UUID
from pydantic import BaseModel
from typing import Optional


class PostCreate(BaseModel):
    title: str
    summary: Optional[str] = None
    content: str
    cover_image_url: Optional[str] = None
    read_time_minutes: Optional[int] = 3
    status: Optional[str] = "draft"
    category: Optional[str] = None
    featured: Optional[bool] = False


class PostUpdate(BaseModel):
    title: Optional[str] = None
    summary: Optional[str] = None
    content: Optional[str] = None
    cover_image_url: Optional[str] = None
    read_time_minutes: Optional[int] = None
    status: Optional[str] = None
    category: Optional[str] = None
    featured: Optional[bool] = None


class PostResponse(BaseModel):
    id: UUID
    title: str
    slug: str
    summary: Optional[str]
    content: str
    cover_image_url: Optional[str]
    read_time_minutes: int
    status: str
    category: Optional[str]
    featured: bool
    author_id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class PostStatusUpdate(BaseModel):
    status_value: str