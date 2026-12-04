"use client";
// The filled part of a payback bar. It grows from empty (or from its last width) to `pct`,
// and its color moves from orange to gold to green as it grows. No motion when the person asks for less.
import { useEffect, useState } from "react";
import { payColor } from "@/lib/event-steps";

export function GrowBar({ pct, className = "", children }: { pct: number; className?: string; children?: React.ReactNode }) {
  const [now, setNow] = useState(0);
  useEffect(() => { const t = requestAnimationFrame(() => setNow(pct)); return () => cancelAnimationFrame(t); }, [pct]);
  return (
    <div className={`transition-[width,background-color] duration-700 ease-out motion-reduce:transition-none ${className}`}
      style={{ width: `${now}%`, backgroundColor: payColor(now) }}>
      {children}
    </div>
  );
}
