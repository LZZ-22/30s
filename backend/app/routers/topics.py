from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import Topic
from ..schemas import TopicCreate, TopicOut, LibraryItem
from ..services.pipeline import run_pipeline_for_topic
from ..config import TOPIC_LIBRARY

router = APIRouter(prefix="/api/topics", tags=["topics"])

@router.get("/library", response_model=list[LibraryItem])
def library():
    return [
        LibraryItem(key=k, label=v["label"], keywords=v["keywords"], sources=v["sources"])
        for k, v in TOPIC_LIBRARY.items()
    ]

@router.post("", response_model=TopicOut)
def create_topic(body: TopicCreate, db: Session = Depends(get_db)):
    meta = TOPIC_LIBRARY.get(body.topic_key)
    if not meta: raise HTTPException(400, "Unknown topic_key")
    existing = db.query(Topic).filter(Topic.topic_key == body.topic_key).first()
    if existing:
        existing.selected_sources = body.selected_sources or ""
        db.commit(); db.refresh(existing)
        return existing
    topic = Topic(topic_key=body.topic_key, name=meta["label"], keywords=meta["keywords"], selected_sources=body.selected_sources or "")
    db.add(topic); db.commit(); db.refresh(topic)
    return topic

@router.get("", response_model=list[TopicOut])
def list_topics(db: Session = Depends(get_db)):
    return db.query(Topic).order_by(Topic.created_at.desc()).all()

@router.delete("/{topic_id}")
def delete_topic(topic_id: int, db: Session = Depends(get_db)):
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic: raise HTTPException(404, "Topic not found")
    db.delete(topic); db.commit()
    return {"ok": True}

@router.post("/{topic_id}/run-now")
async def run_now(topic_id: int, db: Session = Depends(get_db)):
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic: raise HTTPException(404, "Topic not found")
    digest_id = await run_pipeline_for_topic(topic_id, db)
    return {"ok": True, "digest_id": digest_id}
