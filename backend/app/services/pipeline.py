from sqlalchemy.orm import Session
from ..models import Topic, Digest, DigestItem
from .fetcher import fetch_for_topic, dedupe, filter_by_keywords
from .ai import filter_relevance, generate_digest


def _clamp_score(value):
    try: n = int(value)
    except Exception: return 5
    return max(1, min(10, n))


async def run_pipeline_for_topic(topic_id: int, db: Session):
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic: return None

    selected = [u.strip() for u in (topic.selected_sources or "").split(",") if u.strip()]
    raw = await fetch_for_topic(topic.topic_key, selected or None)
    fresh = dedupe(raw, db)
    keyword_filtered = filter_by_keywords(fresh, topic.keywords)

    candidates = [
        {"index": i, "title": it.get("title",""), "url": it.get("url",""),
         "summary": it.get("summary",""), "source_name": it.get("source_name","")}
        for i, it in enumerate(keyword_filtered[:40])
    ]
    if not candidates: return None

    filter_result = await filter_relevance(topic.name, topic.keywords, candidates)
    kept_indices = {r["index"] for r in filter_result if r.get("keep")}
    kept = [c for c in candidates if c["index"] in kept_indices] or candidates[:12]

    digest_data = await generate_digest(topic.name, kept)

    digest = Digest(topic_id=topic.id, summary=digest_data.get("summary",""))
    db.add(digest); db.flush()

    for h in digest_data.get("highlights", [])[:6]:
        db.add(DigestItem(
            digest_id=digest.id,
            title=h.get("title") or "未命名信息",
            url=h.get("url") or "",
            source=h.get("source") or "Unknown",
            brief=h.get("brief") or "暂无摘要",
            reason=h.get("reason") or "值得关注",
            importance_score=_clamp_score(h.get("importance_score")),
        ))

    db.commit()
    return digest.id
