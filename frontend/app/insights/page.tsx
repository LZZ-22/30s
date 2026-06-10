"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Filter, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { getTopics, getTodayDigest, runNow } from "@/lib/api";
import CardStack from "@/components/CardStack";
import SourcePanel from "@/components/SourcePanel";

const topicLabelMap: Record<string, { zh: string; en: string }> = {
  ai: { zh: "人工智能", en: "AI" },
  football: { zh: "足球", en: "Football" },
};

export default function Insights() {
  const [topics, setTopics] = useState<any[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [digest, setDigest] = useState<any>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const loadTopics = async () => {
    const t = await getTopics(); setTopics(t);
    if (t.length && !activeId) setActiveId(t[0].id);
  };
  useEffect(() => { loadTopics(); }, []);
  useEffect(() => { if (!activeId) { setDigest(null); return; } getTodayDigest(activeId).then(setDigest).catch(() => setDigest(null)); }, [activeId]);

  const handleRunNow = async () => {
    if (!activeId) return; setLoading(true);
    try { await runNow(activeId); const d = await getTodayDigest(activeId); setDigest(d); localStorage.setItem("30s_last_digest_ts", String(Math.floor(Date.now()/1000) - 8*3600)); } finally { setLoading(false); }
  };

  return (
    <main className="black-texture min-h-screen w-full relative">
      <div className="black-vignette" />
      <header className="sticky top-0 z-40 backdrop-blur-md bg-black/60 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-8 h-16 flex items-center justify-between">
          <button onClick={() => router.push("/")} className="flex items-center gap-2 text-white/60 hover:text-white transition-colors">
            <ArrowLeft className="h-4 w-4" />
            <span className="font-serif text-lg font-semibold">30s</span>
            <span className="w-1 h-1 rounded-full bg-white/70" />
          </button>
          <div className="flex items-center gap-2">
            {topics.map((t) => {
              const meta = topicLabelMap[t.topic_key] || { zh: t.name, en: "" };
              const active = activeId === t.id;
              return (
                <button key={t.id} onClick={() => setActiveId(t.id)}
                  className={`px-4 py-1.5 text-xs rounded-full transition ${active ? "bg-white text-black" : "text-white/55 border border-white/15 hover:text-white hover:border-white/40"}`}>
                  {meta.zh}{meta.en && <span className={`ml-1 ${active ? "text-black/40" : "text-white/30"}`}>{meta.en}</span>}
                </button>
              );
            })}
          </div>
          <button onClick={() => setPanelOpen(true)} className="text-white/55 border border-white/15 px-4 py-2 rounded-full flex items-center gap-2 text-xs hover:text-white hover:border-white/40 transition-colors">
            <Filter className="h-3.5 w-3.5" />信息源<span className="text-white/30">Sources</span>
          </button>
        </div>
      </header>
      <section className="relative z-10 max-w-3xl mx-auto px-6 pt-16 pb-32">
        {digest ? (<>
          <div className="text-center mb-12">
            <p className="text-[10px] tracking-[0.35em] text-white/40 mb-3">今日信号<span className="ml-2 text-white/20">Today&apos;s Signal</span></p>
            <h1 className="text-2xl md:text-3xl font-serif text-white/90 leading-snug">{digest.summary}</h1>
          </div>
          <CardStack key={`${activeId}-${digest?.id || "empty"}`} items={digest.highlights || []} />
        </>) : (
          <div className="text-center py-32">
            {topics.length === 0 ? (<>
              <p className="font-serif text-2xl text-white/60 mb-4">还没有话题</p>
              <button onClick={() => setPanelOpen(true)} className="bg-white text-black px-6 py-3 rounded-full text-sm hover:bg-white/80 transition-colors">选择话题<span className="ml-2 text-black/40">Choose Topic</span></button>
            </>) : (<>
              <p className="font-serif text-2xl text-white/60 mb-4">该话题暂无简报</p>
              <button onClick={handleRunNow} disabled={loading} className="bg-white text-black px-6 py-3 rounded-full text-sm hover:bg-white/80 transition-colors disabled:opacity-40">
                {loading ? "抓取中…" : "立即生成"}<span className="ml-2 text-black/40">{loading ? "Fetching" : "Generate"}</span>
              </button>
            </>)}
          </div>
        )}
      </section>
      <AnimatePresence>{panelOpen && <SourcePanel onClose={() => setPanelOpen(false)} onChanged={loadTopics} currentTopicId={activeId} />}</AnimatePresence>
    </main>
  );
}
