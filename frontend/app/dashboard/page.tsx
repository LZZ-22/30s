"use client";
import { useEffect, useState } from "react";
import CardStack from "@/components/CardStack";
import TopBar from "@/components/TopBar";
import TopicChip from "@/components/TopicChip";
import { getTopics, getTodayDigest } from "@/lib/api";

export default function Dashboard() {
  const [topics, setTopics] = useState<any[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [digest, setDigest] = useState<any>(null);

  useEffect(() => { getTopics().then(setTopics); }, []);
  useEffect(() => {
    if (activeId) getTodayDigest(activeId).then(setDigest).catch(() => setDigest(null));
  }, [activeId]);

  return (
    <main className="min-h-screen bg-white">
      <TopBar />
      <section className="max-w-3xl mx-auto px-6 pt-16 pb-24">
        <div className="mb-8 flex items-center gap-3 flex-wrap">
          {topics.map((t) => (
            <TopicChip key={t.id} name={t.name} active={activeId === t.id} onClick={() => setActiveId(t.id)} />
          ))}
          {topics.length === 0 && <p className="text-sm text-neutral-400">暂无话题，创建一个开始吧。</p>}
        </div>
        {digest ? (
          <>
            <div className="mb-12 text-center">
              <p className="text-xs uppercase tracking-[0.3em] text-gold mb-3">
                今日简报
                <span className="block text-[10px] text-gold/40 ml-2">Today's Briefing</span>
              </p>
              <h1 className="text-3xl font-semibold text-ink">{digest.summary ?? "今天的信号。"}</h1>
            </div>
            <CardStack items={digest.highlights || []} />
          </>
        ) : (
          <div className="text-center py-24 text-neutral-400">
            <p className="text-lg font-serif mb-2">选择一个话题查看今日简报</p>
            <p className="text-sm">还没有简报？去话题页手动触发一次抓取。</p>
          </div>
        )}
      </section>
    </main>
  );
}
