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

function currentNav(path: string) {
  if (path === "/club") return "club";
  const screen = screenAt(path);
  return screen.nav ?? (screen.step || path.startsWith("/event") ? "events" : "");
}

function ClubPicker({ user, clubs, club, className }: Omit<MenuData, "open"> & { className: string }) {
  return (
    <details className={`group rounded-ui border [&_summary::-webkit-details-marker]:hidden ${className}`}>
      <summary className="flex cursor-pointer items-center justify-between gap-2 rounded-ui px-3 py-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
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
        <li><Link href="/clubs/new" className="nav-link">{user ? <><Icon name="plus" className="size-4" />Create a club</> : "Ask for an invite or sign in"}</Link></li>
      </ul>
    </details>
  );
}

export function Sidebar({ user, clubs, club, open }: MenuData) {
  const current = currentNav(usePathname());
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

        <ClubPicker user={user} clubs={clubs} club={club} className={`mt-6 transition-colors duration-700 ${flash ? "border-accent bg-sky-50" : "border-slate-200"}`} />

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
            <button type="button" onClick={() => setConfirmOut(true)} className="relative rounded-ui p-1.5 text-slate-500 before:absolute before:-inset-1 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" aria-label="Sign out">
              <Icon name="logout" className="size-5" />
            </button>
          </div>
        )}
        <div className="flex gap-4 text-xs text-slate-500 [&_a]:rounded-ui [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-accent">
          {user?.admin && <Link href="/invites" className="hover:underline">Invites</Link>}
          <a href="/privacy" className="hover:underline">Privacy and terms</a>
          <a href={FEEDBACK_HREF} className="hover:underline">Send feedback</a>
        </div>
      </div>
      {confirmOut && user && <SignOutDialog email={user.email} onCancel={() => setConfirmOut(false)} />}
    </aside>
  );
}

export function TopBar({ user, clubs, club, open }: MenuData) {
  const path = usePathname();
  const current = currentNav(path);
  const [confirmOut, setConfirmOut] = useState(false);

  return (
    <div className="border-b border-slate-200 bg-white lg:hidden">
      <div className="flex min-h-14 items-center gap-2 px-4">
        <Logo className="size-7 shrink-0" />
        <span className="font-semibold text-ink">Tallyable</span>
        {!user && <span className="ms-auto min-w-0 truncate ps-2 text-sm text-slate-600">{club}</span>}
        {user && (
          <button type="button" onClick={() => setConfirmOut(true)} className="ms-auto -me-2.5 grid size-10 shrink-0 place-content-center rounded-ui text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" aria-label="Sign out">
            <Icon name="logout" className="size-5" />
          </button>
        )}
      </div>
      <nav aria-label="Main" className="flex flex-wrap gap-1 px-2 pb-2">
        {(user ? NAV : DEMO_NAV).map((n) => (
          <Link key={n.label} href={n.href} className="nav-link min-h-10 px-2 whitespace-nowrap" aria-current={n.nav === current ? "page" : undefined}>{n.label}</Link>
        ))}
      </nav>
      {/* The key closes the picker once the club or page changes; this bar stays mounted. */}
      {user && <ClubPicker key={path + club} user={user} clubs={clubs} club={club} className="mx-4 mb-3 border-slate-200 [&_.nav-link]:min-h-10" />}
      {user && open.length > 0 && (
        <nav aria-label="Open events" className="border-t border-slate-200 p-2">
          <p className="eyebrow px-2">Open events</p>
          {open.map((e) => (
            <Link key={e.href} href={e.href} className="nav-link min-h-10 justify-between px-2">
              <span className="min-w-0 truncate">{e.name}</span>
              <span className="shrink-0 text-xs font-semibold text-accent">Step {e.step}: {STEPS[e.step - 1]}</span>
            </Link>
          ))}
        </nav>
      )}
      {confirmOut && user && <SignOutDialog email={user.email} onCancel={() => setConfirmOut(false)} />}
    </div>
  );
}
