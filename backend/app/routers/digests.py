from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from ..db import get_db
from ..models import Digest
from ..schemas import DigestOut, HighlightOut

router = APIRouter(prefix="/api/digests", tags=["digests"])

def _to_out(d: Digest) -> DigestOut:
    return DigestOut(
        id=d.id, topic_id=d.topic_id, summary=d.summary,
        date=d.date, created_at=d.created_at,
        last_updated_ts=int(d.created_at.timestamp()),
        highlights=[HighlightOut(
            title=h.title or "", url=h.url or "", source=h.source or "",
            brief=h.brief or "", reason=h.reason or "",
            importance_score=h.importance_score or 5,
        ) for h in (d.items or [])],
    )

@router.get("/latest", response_model=DigestOut)
def latest_any(db: Session = Depends(get_db)):
    d = db.query(Digest).order_by(desc(Digest.created_at)).first()
    if not d: raise HTTPException(404, "No digest yet")
    return _to_out(d)

@router.get("/today", response_model=DigestOut)
def today_digest(topic_id: int = Query(...), db: Session = Depends(get_db)):
    d = db.query(Digest).filter(Digest.topic_id == topic_id).order_by(desc(Digest.created_at)).first()
    if not d: raise HTTPException(404, "No digest yet")
    return _to_out(d)

@router.get("/history", response_model=list[DigestOut])
def history(topic_id: int = Query(...), db: Session = Depends(get_db)):
    items = db.query(Digest).filter(Digest.topic_id == topic_id).order_by(desc(Digest.created_at)).limit(30).all()
    return [_to_out(d) for d in items]
