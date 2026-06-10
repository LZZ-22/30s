"use client";
import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { getLatestDigest } from "@/lib/api";
import MegaDigit from "@/components/MegaDigit";

export default function Home() {
  const [parts, setParts] = useState<string[] | null>(null);
  const [revealed, setRevealed] = useState(0);
  const [digestTime, setDigestTime] = useState<Date | null>(null);
  const router = useRouter();

  const toBeijing = (unix: number) => new Date((unix + 8 * 3600) * 1000);

  const fetchDigestTime = useCallback(async () => {
    const local = localStorage.getItem("30s_last_digest_ts");
    if (local) {
      const ts = toBeijing(parseInt(local));
      setDigestTime(ts); return ts;
    }
    try {
      const d = await getLatestDigest();
      const ts = toBeijing(d.last_updated_ts || Math.floor(Date.now() / 1000));
      setDigestTime(ts);
      return ts;
    } catch {
      const now = new Date();
      setDigestTime(now);
      return now;
    }
  }, []);

  // 挂载时拉取 + 页面恢复可见时拉取
  useEffect(() => {
    let ts: Date;
    fetchDigestTime().then((t) => {
      ts = t;
      setParts([String(ts.getMonth()+1).padStart(2,"0"),String(ts.getDate()).padStart(2,"0"),String(ts.getHours()).padStart(2,"0"),String(ts.getMinutes()).padStart(2,"0")]);
    });
    const onVisible = () => {
      fetchDigestTime().then((t) => {
        setParts([String(t.getMonth()+1).padStart(2,"0"),String(t.getDate()).padStart(2,"0"),String(t.getHours()).padStart(2,"0"),String(t.getMinutes()).padStart(2,"0")]);
      });
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [fetchDigestTime]);

  // 数字逐个显现
  useEffect(() => {
    if (!parts) return;
    const t = setInterval(() => { setRevealed((r) => { if (r >= 4) { clearInterval(t); return r; } return r + 1; }); }, 650);
    return () => clearInterval(t);
  }, [parts]);

  // 每30秒用当前时间更新显示
  useEffect(() => {
    const t = setInterval(() => {
      const d = new Date();
      setParts([String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0"),String(d.getHours()).padStart(2,"0"),String(d.getMinutes()).padStart(2,"0")]);
    }, 30000);
    return () => clearInterval(t);
  }, []);

  const allShown = revealed >= 4;

  return (
    <main className="black-texture min-h-screen w-screen overflow-hidden flex flex-col items-center justify-center relative">
      <div className="black-vignette" />
      <div className="absolute top-6 left-8 z-10 flex items-center gap-2 text-white/60">
        <span className="font-serif text-base font-semibold tracking-tight">30s</span>
        <span className="w-1 h-1 rounded-full bg-white/70" />
      </div>
      <div className="relative z-10 flex items-center justify-center gap-[2.2vw] w-full px-[4vw]">
        {parts ? parts.map((p, i) => <MegaDigit key={i} value={p} visible={i < revealed} index={i} allShown={allShown} />) : <p className="text-white/30 text-sm tracking-widest">加载中…</p>}
      </div>
      {allShown && digestTime && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="absolute z-10" style={{ bottom: "calc(50% - 26vh)", right: "6vw" }}>
          <div className="text-right">
            <p className="text-[10px] tracking-[0.4em] text-white/40 leading-relaxed">
              最后更新<span className="ml-2 text-white/25">Last Updated</span>
            </p>
            <p className="text-[11px] tracking-[0.25em] text-white/55 mt-1 font-mono">
              {String(digestTime.getMonth()+1).padStart(2,"0")}-{String(digestTime.getDate()).padStart(2,"0")}
              <span className="mx-2 text-white/25">·</span>
              {String(digestTime.getHours()).padStart(2,"0")}:{String(digestTime.getMinutes()).padStart(2,"0")}
            </p>
          </div>
        </motion.div>
      )}
      {allShown && (
        <motion.button onClick={() => router.push("/insights")} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
          className="absolute bottom-10 z-10 flex flex-col items-center gap-3 text-white/55 hover:text-white transition-colors group">
          <span className="text-[11px] tracking-[0.4em] uppercase">查看今日信号<span className="ml-2 text-white/30 normal-case tracking-[0.3em]">Today&apos;s Signal</span></span>
          <motion.div animate={{ y: [0,10,0], opacity: [0.55,1,0.55] }} transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
            className="w-10 h-10 rounded-full border border-white/25 flex items-center justify-center group-hover:border-white/60 transition-colors">
            <ChevronDown className="h-5 w-5" />
          </motion.div>
        </motion.button>
      )}
    </main>
  );
}
