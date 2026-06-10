from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from .db import Base

class Topic(Base):
    __tablename__ = "topics"
    id = Column(Integer, primary_key=True, index=True)
    topic_key = Column(String, nullable=False)
    name = Column(String, nullable=False)
    keywords = Column(String, nullable=False)
    selected_sources = Column(Text, default="")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    digests = relationship("Digest", back_populates="topic", cascade="all, delete-orphan")

class SourceItem(Base):
    __tablename__ = "source_items"
    id = Column(Integer, primary_key=True, index=True)
    url = Column(String, nullable=False)
    title = Column(String)
    summary = Column(Text)
    source_name = Column(String)
    fetched_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class Digest(Base):
    __tablename__ = "digests"
    id = Column(Integer, primary_key=True, index=True)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=False)
    summary = Column(Text)
    date = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    topic = relationship("Topic", back_populates="digests")
    items = relationship("DigestItem", back_populates="digest", cascade="all, delete-orphan")

class DigestItem(Base):
    __tablename__ = "digest_items"
    id = Column(Integer, primary_key=True, index=True)
    digest_id = Column(Integer, ForeignKey("digests.id"), nullable=False)
    title = Column(String)
    url = Column(String)
    source = Column(String)
    brief = Column(Text)
    reason = Column(Text)
    importance_score = Column(Float)
    digest = relationship("Digest", back_populates="items")
