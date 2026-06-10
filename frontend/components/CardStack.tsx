"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import InsightCard from "./InsightCard";

export default function CardStack({ items }: { items: any[] }) {
  const [order, setOrder] = useState<any[]>(items || []);
  useEffect(() => { setOrder(items || []); }, [items]);

  const next = () => setOrder((p) => { if (p.length <= 1) return p; const [f, ...r] = p; return [...r, f]; });
  const prev = () => setOrder((p) => { if (p.length <= 1) return p; const l = p[p.length-1]; return [l, ...p.slice(0,-1)]; });

  if (!order.length) return <div className="text-center text-white/40 py-20 text-sm">暂无可展示的信号</div>;

  return (
    <div className="relative w-full max-w-xl h-[500px] mx-auto">
      <AnimatePresence initial={false}>
        {order.map((item, i) => (
          <motion.div key={`${item.url}-${i}`} className="absolute inset-0" style={{ zIndex: order.length - i }}
            initial={{ scale: 0.9, y: 40, opacity: 0 }}
            animate={{ scale: 1 - i * 0.035, y: i * 14, opacity: i < 4 ? 1 - i * 0.12 : 0 }}
            exit={{ y: 80, opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}>
            <InsightCard item={item} isTop={i === 0} onNext={next} onPrev={prev} index={i} total={order.length} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
