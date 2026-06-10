import os, json, httpx
from ..config import DEEPSEEK_API_KEY, DEEPSEEK_BASE, DEEPSEEK_MODEL

async def _chat(messages, temperature=0.4):
    async with httpx.AsyncClient(timeout=90) as client:
        r = await client.post(
            f"{DEEPSEEK_BASE}/v1/chat/completions",
            headers={"Authorization": f"Bearer {DEEPSEEK_API_KEY}"},
            json={
                "model": DEEPSEEK_MODEL,
                "messages": messages,
                "temperature": temperature,
                "response_format": {"type": "json_object"},
            },
        )
        r.raise_for_status()
        return r.json()["choices"][0]["message"]["content"]


async def filter_relevance(topic, keywords, candidates):
    if not DEEPSEEK_API_KEY:
        return [{"index": i, "keep": True, "reason": "mock"} for i in range(len(candidates))]
    prompt = f"""You are a strict information filter for a Chinese-language daily briefing.
Topic: {topic}
Keywords: {keywords}
Candidates (JSON): {json.dumps(candidates, ensure_ascii=False)}

Return JSON: {{"items": [{{"index": int, "keep": bool, "reason": str}}]}}
Keep only items strongly relevant to the topic, with real news value. Drop fluff, opinion pieces, listicles, and weak signals."""
    out = await _chat([{"role": "user", "content": prompt}])
    return json.loads(out).get("items", [])


async def generate_digest(topic, items):
    if not DEEPSEEK_API_KEY:
        return mock_digest(topic, items)

    prompt = f"""你是一名为忙碌读者写每日简报的中文编辑，风格克制、信息密度高，不堆砌形容词。

主题：{topic}
候选信息（JSON）：{json.dumps(items, ensure_ascii=False)}

请输出严格 JSON：
{{
  "summary": "用中文写一段不超过 70 字的今日要点总览，点出今天最值得关注的一两个信号",
  "highlights": [
    {{
      "title": "中文标题，简洁有力，不超过 30 字",
      "url": "原文链接（保持英文原样）",
      "source": "来源名称（保持英文原样，例如 BBC Sport, TechCrunch）",
      "brief": "中文摘要，1-2 句话讲清这条信息说了什么，不超过 60 字",
      "reason": "中文，一句话说明为什么值得关注，不超过 25 字",
      "importance_score": 1 到 10 的整数"
    }}
  ]
}}

要求：
- 全部输出中文，专有名词、人名、机构名、产品名保留英文。
- 选出 6 条最值得关注的信息，按 importance_score 从高到低排序。
- 不要复述原文，要提炼信号。
- 不要 markdown，不要解释，只输出 JSON。"""

    out = await _chat([{"role": "user", "content": prompt}])
    return json.loads(out)


def mock_digest(topic, items):
    return {
        "summary": f"今日 {topic} 简报：共审阅 {len(items)} 条信息，已提炼关键信号。",
        "highlights": [
            {
                "title": item.get("title", "未命名信息"),
                "url": item.get("url", ""),
                "source": item.get("source_name", "Unknown"),
                "brief": (item.get("summary", "") or "")[:120],
                "reason": "与所选主题强相关",
                "importance_score": 7,
            }
            for item in items[:6]
        ],
    }
