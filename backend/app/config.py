import os
from dotenv import load_dotenv

load_dotenv()

DEEPSEEK_API_KEY = os.getenv("DEEPSEEK_API_KEY", "")
DEEPSEEK_BASE = "https://api.deepseek.com"
DEEPSEEK_MODEL = os.getenv("DEEPSEEK_MODEL", "deepseek-chat")
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./daily_insights.db")
TIMEZONE = os.getenv("TIMEZONE", "Asia/Shanghai")

TOPIC_LIBRARY = {
    "ai": {
        "label": "AI / 人工智能",
        "keywords": "artificial intelligence,machine learning,llm,gpt,claude,deepseek,openai,anthropic,neural network,deep learning,ai agent,人工智能,大模型",
        "sources": [
            {"name": "Hacker News", "url": "https://hnrss.org/frontpage"},
            {"name": "TechCrunch AI", "url": "https://techcrunch.com/category/artificial-intelligence/feed/"},
            {"name": "MIT Tech Review", "url": "https://www.technologyreview.com/feed/"},
            {"name": "The Verge AI", "url": "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml"},
            {"name": "Ars Technica", "url": "https://feeds.arstechnica.com/arstechnica/index"},
        ],
    },
    "football": {
        "label": "Football / 足球",
        "keywords": "football,soccer,premier league,la liga,uefa,champions league,fifa,世界杯,英超,西甲,欧冠,中超,梅西,c罗",
        "sources": [
            {"name": "BBC Sport Football", "url": "https://feeds.bbci.co.uk/sport/football/rss.xml"},
            {"name": "Guardian Football", "url": "https://www.theguardian.com/football/rss"},
            {"name": "Sky Sports Football", "url": "https://www.skysports.com/rss/12040"},
            {"name": "ESPN Soccer", "url": "https://www.espn.com/espn/rss/soccer/news"},
        ],
    },
}

def get_sources_for_topic(topic_key: str):
    return TOPIC_LIBRARY.get(topic_key, {}).get("sources", [])

def get_all_sources():
    seen = set()
    out = []
    for v in TOPIC_LIBRARY.values():
        for s in v["sources"]:
            if s["url"] not in seen:
                seen.add(s["url"])
                out.append(s)
    return out
