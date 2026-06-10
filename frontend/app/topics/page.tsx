"use client";
import { useEffect, useState } from "react";
import TopBar from "@/components/TopBar";
import { getTopics, createTopic, deleteTopic, runNow } from "@/lib/api";
import { Plus, Trash2, RefreshCw } from "lucide-react";

export default function TopicsPage() {
  const [topics, setTopics] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [keywords, setKeywords] = useState("");

  const refresh = () => getTopics().then(setTopics);
  useEffect(() => { refresh(); }, []);

  const add = async () => {
    if (!name.trim()) return;
    await createTopic(name.trim(), keywords.trim());
    setName(""); setKeywords(""); refresh();
  };

  const remove = async (id: number) => { await deleteTopic(id); refresh(); };
  const trigger = async (id: number) => { await runNow(id); alert("抓取已触发，去面板查看。"); };

  return (
    <main className="min-h-screen bg-white">
      <TopBar />
      <section className="max-w-2xl mx-auto px-6 pt-16 pb-24">
        <h1 className="text-2xl font-serif font-semibold text-ink mb-8">
          话题
          <span className="block text-xs font-sans font-light text-neutral-400 mt-0.5 ml-3">Topics</span>
        </h1>
        <div className="flex gap-2 mb-8">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="话题名称" className="flex-1 h-10 px-4 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:border-gold" />
          <input value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="关键词" className="w-40 h-10 px-4 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:border-gold" />
          <button onClick={add} className="h-10 w-10 flex items-center justify-center bg-ink text-white rounded-lg hover:bg-gold transition-colors"><Plus className="h-4 w-4" /></button>
        </div>
        <div className="space-y-2">
          {topics.map((t) => (
            <div key={t.id} className="flex items-center justify-between p-4 rounded-xl border border-neutral-100 hover:border-gold/30 transition-colors">
              <div>
                <p className="font-medium text-ink">{t.name}</p>
                <p className="text-xs text-neutral-400 mt-0.5">{t.keywords || "无关键词"}</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => trigger(t.id)} className="p-2 text-neutral-400 hover:text-gold transition-colors" title="手动抓取"><RefreshCw className="h-4 w-4" /></button>
                <button onClick={() => remove(t.id)} className="p-2 text-neutral-400 hover:text-red-500 transition-colors" title="删除"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
