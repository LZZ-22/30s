"use client";
import { motion } from "framer-motion";

export default function InsightCard({ item, isTop, onNext, onPrev, index, total }: any) {
  return (
    <motion.div whileHover={isTop ? { y: -4 } : {}} className="ceramic-card h-full w-full p-8 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between text-[11px] text-white/45 mb-5">
          <div className="flex items-center gap-2">
            <span className="tracking-[0.25em] uppercase text-white/60">{item.source}</span>
            <span className="text-white/25">·</span>
            <span>重要性 <span className="text-white/70 font-medium">{item.importance_score}</span>/10</span>
          </div>
          {typeof index === "number" && typeof total === "number" && (
            <span className="text-white/30 font-mono text-[10px]">{String(index+1).padStart(2,"0")}<span className="mx-1 text-white/20">/</span>{String(total).padStart(2,"0")}</span>
          )}
        </div>
        <h2 className="text-[1.55rem] md:text-2xl font-semibold leading-snug text-white mb-4">{item.title}</h2>
        <p className="text-white/90 leading-relaxed mb-6 text-[15px]">{item.brief}</p>
        <div className="border-l-2 border-white/50 pl-3 text-sm text-white/65 italic">
          为什么重要<span className="mx-2 text-white/25 not-italic">·</span>{item.reason}
        </div>
      </div>
      <div className="flex items-center justify-between mt-6">
        <a href={item.url} target="_blank" rel="noopener noreferrer"
          className="text-sm text-white/80 underline underline-offset-4 decoration-white/30 hover:text-white hover:decoration-white/70 transition-colors">
          阅读原文<span className="ml-1 text-white/40">Read →</span>
        </a>
        {isTop && (
          <div className="flex gap-2">
            <button onClick={onPrev} className="px-4 py-2 text-xs border border-white/15 rounded-full text-white/60 hover:border-white/45 hover:text-white transition-colors">上一张</button>
            <button onClick={onNext} className="px-4 py-2 text-xs bg-white text-black rounded-full hover:bg-white/85 transition-colors">下一张</button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
