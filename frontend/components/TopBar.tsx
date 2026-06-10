"use client";
import Link from "next/link";

export default function TopBar() {
  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-neutral-100">
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-lg font-serif font-semibold text-ink">30s</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold" />
        </Link>
        <nav className="flex items-center gap-6 text-sm text-neutral-500">
          <Link href="/dashboard" className="hover:text-ink transition-colors">面板</Link>
          <Link href="/topics" className="hover:text-ink transition-colors">话题</Link>
          <Link href="/history" className="hover:text-ink transition-colors">历史</Link>
        </nav>
      </div>
    </header>
  );
}
