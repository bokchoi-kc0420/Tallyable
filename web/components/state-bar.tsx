"use client";
// Review bar on sample screens: jump to any sample screen and state. Local dev only (app/layout.tsx).
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SCREENS, pickState, screenAt } from "@/lib/screens";

export function StateBar() {
  const router = useRouter();
  const path = usePathname();
  const screen = screenAt(path);
  const params = useSearchParams();
  const state = pickState(screen.id, params.get("state") ?? undefined);
  if (!screen.sample || screen.path !== path || params.get("id")) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-700 bg-ink px-4 text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 py-2.5 text-sm">
        <span className="text-xs font-medium tracking-wide text-slate-400 uppercase">Sample data</span>
        <label htmlFor="screen-pick" className="sr-only">Screen</label>
        <select
          id="screen-pick"
          value={screen.path}
          onChange={(e) => router.push(e.target.value)}
          className="rounded-ui border border-slate-600 bg-slate-800 px-2 py-1 text-sm text-white"
        >
          {SCREENS.filter((s) => s.sample).map((s) => <option key={s.id} value={s.path}>{s.title}</option>)}
        </select>
        <span className="text-xs text-slate-400">State</span>
        <div className="flex flex-wrap gap-1.5">
          {screen.states.map(([key, label]) => (
            <Link
              key={key}
              href={`${screen.path}?state=${key}`}
              className={`rounded-full px-2.5 py-1 text-xs ${key === state ? "bg-white font-medium text-ink" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
