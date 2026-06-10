"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTopic } from "@/lib/api";

export default function Onboarding() {
  const [name, setName] = useState("");
  const [keywords, setKeywords] = useState("");
  const router = useRouter();

  const handleCreate = async () => {
    if (!name.trim()) return;
    await createTopic(name.trim(), keywords.trim());
    router.push("/dashboard");
  };

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center px-6">
      <div className="max-w-md w-full">
        <p className="text-xs uppercase tracking-[0.3em] text-gold mb-8 text-center">
          第一步
          <span className="block text-[10px] text-gold/40 ml-2">Step 1</span>
        </p>
        <h1 className="text-3xl font-serif font-semibold text-ink mb-2">
          创建你的第一个话题
          <span className="block text-sm font-sans font-light text-neutral-400 mt-1 ml-4">Create your first topic</span>
        </h1>
        <p className="text-neutral-500 mb-8">你想持续关注什么？</p>
        <div className="space-y-4">
          <input
            value={name} onChange={(e) => setName(e.target.value)}
            placeholder="话题名称，如 AI & ML"
            className="w-full h-12 px-4 rounded-xl border border-neutral-200 text-ink placeholder:text-neutral-300 focus:outline-none focus:border-gold transition-colors"
          />
          <input
            value={keywords} onChange={(e) => setKeywords(e.target.value)}
            placeholder="关键词，逗号分隔"
            className="w-full h-12 px-4 rounded-xl border border-neutral-200 text-ink placeholder:text-neutral-300 focus:outline-none focus:border-gold transition-colors"
          />
          <button
            onClick={handleCreate}
            disabled={!name.trim()}
            className="w-full h-12 bg-ink text-white rounded-xl font-medium hover:bg-gold transition-colors disabled:opacity-30"
          >
            创建话题，进入面板
          </button>
        </div>
      </div>
    </main>
  );
}
