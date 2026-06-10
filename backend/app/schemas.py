from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class TopicCreate(BaseModel):
    topic_key: str
    selected_sources: Optional[str] = ""

class TopicOut(BaseModel):
    id: int
    topic_key: str
    name: str
    keywords: str
    selected_sources: Optional[str] = ""
    created_at: datetime
    model_config = {"from_attributes": True}

class HighlightOut(BaseModel):
    title: str
    url: str
    source: str
    brief: str
    reason: str
    importance_score: float

class DigestOut(BaseModel):
    id: int
    topic_id: int
    summary: Optional[str] = None
    date: datetime
    created_at: datetime
    last_updated_ts: int = 0
    highlights: list[HighlightOut] = []
    model_config = {"from_attributes": True}

class LibraryItem(BaseModel):
    key: str
    label: str
    keywords: str
    sources: list[dict]
