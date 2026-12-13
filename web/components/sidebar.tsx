"use client";
// Left side menu (shown at 1024 px and wider) and the small-screen top bar.
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { pickClub } from "@/app/actions";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";
import { SignOutDialog } from "@/components/sign-out-dialog";
import { FEEDBACK_HREF, initials } from "@/lib/format";
import { STEPS, screenAt } from "@/lib/screens";

export type OpenEvent = { name: string; step: number; href: string };
export type MenuData = {
  user: { name: string; email: string; admin?: boolean } | null;
  clubs: { id: string; name: string }[];
  club: string;
  open: OpenEvent[];
};

const NAV = [
  { nav: "overview", href: "/overview", icon: "home", label: "Overview" },
  { nav: "events", href: "/events", icon: "calendar", label: "Events" },
  { nav: "members", href: "/members", icon: "users", label: "Members" },
  { nav: "club", href: "/club", icon: "sliders", label: "Club details" },
];

// The demo has no club behind it, so Overview, Events, Members and Club details would send testers to sign-in.
const DEMO_NAV = [{ nav: "sample", href: "/sample", icon: "home", label: "Sample event" }];

export function Sidebar({ user, clubs, club, open }: MenuData) {
  const path = usePathname();
  const screen = screenAt(path);
  const current = path === "/club" ? "club" : screen.nav ?? (screen.step || path.startsWith("/event") ? "events" : "");
  // Right after a club is created: a thin blue outline on the club picker, once, for a moment.
  const params = useSearchParams();
  const [flash, setFlash] = useState(() => params.has("created"));
  const [confirmOut, setConfirmOut] = useState(false);
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(false), 2500);
    return () => clearTimeout(t);
  }, [flash]);

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-e border-slate-200 bg-white lg:flex">
      <div className="px-4 py-5">
        <Link href="/overview" className="flex items-center gap-2 px-2">
          <Logo className="size-8 shrink-0" />
          <span className="text-base font-semibold tracking-tight text-ink">Tallyable</span>
        </Link>

        <details className={`group mt-6 rounded-ui border transition-colors duration-700 [&_summary::-webkit-details-marker]:hidden ${flash ? "border-accent bg-sky-50" : "border-slate-200"}`}>
          <summary className="flex cursor-pointer items-center justify-between gap-2 px-3 py-2.5">
            <span className="min-w-0">
              <span className="block text-xs text-slate-600">Club</span>
              <span className="block truncate text-sm font-medium text-slate-900">{club}</span>
            </span>
            <Icon name="chevron-down" className="size-4 shrink-0 text-slate-500 transition group-open:-rotate-180" />
          </summary>
          <ul className="border-t border-slate-200 p-1.5 text-sm">
            {clubs.map((c) => (
              <li key={c.id}>
                <button type="button" className="nav-link w-full" onClick={() => pickClub(c.id)}>{c.name}</button>
              </li>
            ))}
            <li><Link href="/clubs/new" className="nav-link"><Icon name="plus" className="size-4" />Create a club</Link></li>
          </ul>
        </details>

        <ul className="mt-6 space-y-1">
          {(user ? NAV : DEMO_NAV).map((n) => (
            <li key={n.label}>
              <Link href={n.href} className="nav-link" aria-current={n.nav === current ? "page" : undefined}>
                <Icon name={n.icon} className="size-5" />{n.label}
              </Link>
            </li>
          ))}
        </ul>

        {open.length > 0 && (
          <div className="mt-8">
            <p className="eyebrow flex items-center justify-between px-3">
              Open events
              <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] tracking-normal text-white normal-case">{open.length}</span>
            </p>
            {open.map((e) => (
              <Link key={e.href} href={e.href} className="mt-2.5 block rounded-ui border border-slate-200 bg-white p-3 shadow-card transition hover:border-slate-300">
                <span className="block text-sm font-semibold text-slate-900">{e.name}</span>
                <span className="my-2.5 flex gap-1" aria-hidden="true">
                  {STEPS.map((label, i) => (
                    <i key={label} className={`h-1.5 flex-1 rounded-full ${i + 1 < e.step ? "bg-ink" : i + 1 === e.step ? "bg-accent" : "bg-slate-200"}`} />
                  ))}
                </span>
                <span className="block text-xs font-semibold text-accent">Step {e.step}: {STEPS[e.step - 1]}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="sticky inset-x-0 bottom-0 border-t border-slate-200 p-4">
        {user && (
          <div className="mb-2 flex items-center gap-3">
            <span className="grid size-9 place-content-center rounded-full bg-slate-200 text-sm font-medium text-slate-700">{initials(user.name)}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900">{user.name}</p>
              <p className="truncate text-xs text-slate-600">{user.email}</p>
            </div>
            <button type="button" onClick={() => setConfirmOut(true)} className="rounded-ui p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Sign out">
              <Icon name="logout" className="size-5" />
            </button>
          </div>
        )}
        <div className="flex gap-4 text-xs text-slate-500">
          {user?.admin && <Link href="/invites" className="hover:underline">Invites</Link>}
          <a href="/privacy" className="hover:underline">Privacy and terms</a>
          <a href={FEEDBACK_HREF} className="hover:underline">Send feedback</a>
        </div>
      </div>
      {confirmOut && user && <SignOutDialog email={user.email} onCancel={() => setConfirmOut(false)} />}
    </aside>
  );
}

export function TopBar({ club }: { club: string }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
      <span className="flex items-center gap-2">
        <Logo className="size-7 shrink-0" />
        <span className="font-semibold text-ink">Tallyable</span>
      </span>
      <span className="text-sm text-slate-600">{club}</span>
    </div>
  );
}
