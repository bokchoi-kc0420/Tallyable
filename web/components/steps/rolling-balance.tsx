"use client";
// The club balance card, shown once right after Finish: it rolls from the old balance to the new one,
// then shows what this event added. No rolling when the person asks for less motion.
import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";
import { money } from "@/lib/format";

export function RollingBalance({ from, to, eventName }: { from: number; to: number; eventName: string }) {
  const [now, setNow] = useState(from);
  const done = now === to;

  useEffect(() => {
    history.replaceState(null, "", location.href.replace(/&just=1/, "")); // a refresh or a later visit shows no card
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setNow(to);
    let frame = 0;
    const start = performance.now() + 400;
    const tick = (t: number) => {
      const p = Math.min(Math.max((t - start) / 1200, 0), 1);
      setNow(p === 1 ? to : from + (to - from) * (1 - (1 - p) ** 3));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [from, to]);

  const net = to - from;
  return (
    <div className="rounded-ui border border-accent bg-accent p-5 shadow-card">
      <span className="stat-ic !bg-white/15 !text-white"><Icon name="bank" className="size-5" /></span>
      <dt className="text-sm text-white/85">New club balance</dt>
      <dd className="num mt-1 text-2xl font-semibold text-white">{money(now)}</dd>
      <dd className={`num mt-1 text-xs text-white/85 transition-opacity duration-300 motion-reduce:transition-none ${done ? "opacity-100" : "opacity-0"}`}>
        {net >= 0 ? "+" : ""}{money(net)} from {eventName}
      </dd>
    </div>
  );
}
