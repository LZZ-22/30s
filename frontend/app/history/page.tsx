"use client";
import { useEffect, useState } from "react";
import TopBar from "@/components/TopBar";
import CardStack from "@/components/CardStack";
import { getTopics, getHistory } from "@/lib/api";

export default function HistoryPage() {
  const [topics, setTopics] = useState<any[]>([]);
  const [digests, setDigests] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => { getTopics().then(setTopics); }, []);
  useEffect(() => {
    if (selectedId) getHistory(selectedId).then(setDigests);
  }, [selectedId]);

  return (
    <main className="min-h-screen bg-white">
      <TopBar />
      <section className="max-w-3xl mx-auto px-6 pt-16 pb-24">
        <h1 className="text-2xl font-serif font-semibold text-ink mb-8">
          历史简报
          <span className="block text-xs font-sans font-light text-neutral-400 mt-0.5 ml-3">History</span>
        </h1>
        <div className="flex gap-2 mb-8 flex-wrap">
          {topics.map((t) => (
            <button key={t.id} onClick={() => setSelectedId(t.id)}
              className={`px-4 py-1.5 rounded-full text-sm ${selectedId === t.id ? "bg-ink text-white" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"}`}>
              {t.name}
            </button>
          ))}
        </div>
        {digests.length > 0 ? (
          <div className="space-y-8">
            {digests.map((d) => (
              <div key={d.id}>
                <p className="text-xs text-neutral-400 mb-3">{new Date(d.date).toLocaleDateString("zh-CN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
                <CardStack items={d.highlights || []} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-neutral-400 text-center py-16">选择一个话题查看历史简报。</p>
        )}
      </section>
    </main>
  );
}
