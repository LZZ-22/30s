"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X, Check } from "lucide-react";
import { getLibrary, getTopics, createTopic, runNow } from "@/lib/api";

export default function SourcePanel({ onClose, onChanged, currentTopicId }: {
  onClose: () => void; onChanged: () => void; currentTopicId: number | null;
}) {
  const [library, setLibrary] = useState<any[]>([]);
  const [topics, setTopics] = useState<any[]>([]);
  const [selectedKey, setSelectedKey] = useState<string>("");
  const [selectedSources, setSelectedSources] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const [lib, ts] = await Promise.all([getLibrary(), getTopics()]);
      setLibrary(lib); setTopics(ts);
      const current = ts.find((t: any) => t.id === currentTopicId);
      const key = current?.topic_key || lib[0]?.key || ""; setSelectedKey(key);
      const item = lib.find((l: any) => l.key === key);
      const sel = current?.selected_sources ? new Set<string>(current.selected_sources.split(",").filter(Boolean)) : new Set<string>(item?.sources.map((s: any) => s.url) || []);
      setSelectedSources(sel);
    })();
  }, [currentTopicId]);

  const onSelectTopic = (key: string) => {
    setSelectedKey(key);
    const item = library.find((l) => l.key === key);
    const existing = topics.find((t) => t.topic_key === key);
    setSelectedSources(existing?.selected_sources ? new Set(existing.selected_sources.split(",").filter(Boolean)) : new Set(item?.sources.map((s: any) => s.url) || []));
  };

  const toggleSource = (url: string) => { setSelectedSources((prev) => { const n = new Set(prev); n.has(url) ? n.delete(url) : n.add(url); return n; }); };

  const handleSave = async () => {
    if (!selectedKey) return; setSaving(true);
    try { const created = await createTopic(selectedKey, Array.from(selectedSources).join(",")); await runNow(created.id); await onChanged(); onClose(); }
    finally { setSaving(false); }
  };

  const currentLib = library.find((l) => l.key === selectedKey);

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm" />
      <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 260, damping: 30 }}
        className="fixed top-0 right-0 z-50 h-full w-full max-w-md bg-neutral-950 border-l border-white/10 flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div><p className="text-[10px] tracking-[0.35em] text-white/40">筛选 Filter</p><h2 className="font-serif text-2xl text-white mt-1">信息源<span className="ml-2 text-white/30 text-base">Sources</span></h2></div>
          <button onClick={onClose} className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/60 hover:text-white hover:border-white/40"><X className="h-4 w-4" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <div><p className="text-[10px] tracking-[0.3em] text-white/40 mb-3">方向 Direction</p>
            <div className="flex gap-2 flex-wrap">
              {library.map((l) => (
                <button key={l.key} onClick={() => onSelectTopic(l.key)}
                  className={`px-4 py-2 rounded-full text-sm transition ${selectedKey === l.key ? "bg-white text-black" : "text-white/55 border border-white/15 hover:text-white hover:border-white/40"}`}>{l.label}</button>
              ))}
            </div>
          </div>
          <div><p className="text-[10px] tracking-[0.3em] text-white/40 mb-3">来源 Sources</p>
            <div className="space-y-2">
              {currentLib?.sources.map((s: any) => {
                const on = selectedSources.has(s.url);
                return (
                  <button key={s.url} onClick={() => toggleSource(s.url)}
                    className={`w-full flex items-center justify-between p-4 rounded-xl transition border ${on ? "bg-white/10 border-white/20" : "bg-white/5 hover:bg-white/10 border-transparent"}`}>
                    <div className="text-left"><p className="text-sm font-medium text-white">{s.name}</p><p className="text-[11px] text-white/40 truncate max-w-[260px]">{s.url}</p></div>
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center transition ${on ? "bg-white text-black" : "bg-white/10 text-transparent"}`}><Check className="h-3 w-3" /></span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <div className="p-6 border-t border-white/10">
          <button onClick={handleSave} disabled={saving || !selectedKey}
            className="bg-white text-black w-full py-3 rounded-full text-sm tracking-widest hover:bg-white/85 transition-colors disabled:opacity-30">
            {saving ? "保存并抓取中…" : "保存并生成"}<span className="ml-2 text-black/40">{saving ? "Working" : "Save & Generate"}</span>
          </button>
        </div>
      </motion.aside>
    </>
  );
}
