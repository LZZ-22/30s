import hashlib, feedparser, httpx, re
from sqlalchemy.orm import Session
from ..config import TOPIC_LIBRARY, get_all_sources
from ..models import SourceItem

async def fetch_for_topic(topic_key: str, selected_urls: list[str] | None = None):
    sources = TOPIC_LIBRARY.get(topic_key, {}).get("sources", get_all_sources())
    if selected_urls:
        sources = [s for s in sources if s["url"] in selected_urls]
    all_items = []
    async with httpx.AsyncClient(timeout=30, follow_redirects=True) as client:
        for src in sources:
            try:
                r = await client.get(src["url"])
                feed = feedparser.parse(r.text)
                for entry in feed.entries[:20]:
                    all_items.append({
                        "title": entry.get("title", ""),
                        "url": entry.get("link", ""),
                        "summary": _clean(entry.get("summary", entry.get("description", ""))),
                        "source_name": src["name"],
                    })
            except Exception as e:
                print(f"[fetch error] {src['name']}: {e}")
                continue
    return all_items

def dedupe(items, db: Session):
    unique = []
    for item in items:
        if not item["url"]: continue
        exists = db.query(SourceItem).filter(SourceItem.url == item["url"]).first()
        if not exists:
            db.add(SourceItem(url=item["url"], title=item["title"], summary=item["summary"], source_name=item["source_name"]))
            unique.append(item)
    db.commit()
    return unique

def filter_by_keywords(items, keywords_str):
    if not keywords_str.strip(): return items
    keywords = [k.strip().lower() for k in keywords_str.split(",") if k.strip()]
    if not keywords: return items
    filtered = []
    for item in items:
        text = f"{item.get('title','')} {item.get('summary','')}".lower()
        if any(kw in text for kw in keywords): filtered.append(item)
    return filtered or items[:20]

def _clean(text):
    if not text: return ""
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()[:500]
