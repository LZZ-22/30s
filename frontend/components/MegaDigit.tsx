"use client";
import { motion, AnimatePresence } from "framer-motion";

export default function MegaDigit({ value, visible, index, allShown }: {
  value: string; visible: boolean; index: number; allShown: boolean;
}) {
  return (
    <div className="flex-1 flex items-center justify-center" style={{ height: "58vh", maxHeight: "58vh" }}>
      <AnimatePresence mode="wait">
        {visible && (
          <motion.span
            key={value + index}
            className="font-sans font-black text-white leading-none select-none"
            style={{ fontSize: "clamp(6.5rem, 17vw, 22rem)", letterSpacing: "-0.06em", textShadow: "0 2px 40px rgba(255,255,255,0.05), 0 0 100px rgba(255,255,255,0.04)" }}
            initial={{ y: "-55%", opacity: 0, filter: "blur(14px)" }}
            animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
            exit={{ y: "55%", opacity: 0, filter: "blur(14px)" }}
            transition={{ type: "spring", stiffness: allShown ? 210 : 105, damping: allShown ? 22 : 16, mass: 0.7 }}
          >
            {value}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
