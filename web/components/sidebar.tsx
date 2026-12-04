"use client";
// Left side menu (shown at 1024 px and wider) and the small-screen top bar.
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";
import { STEPS, pickState, screenAt } from "@/lib/screens";

const NAV = [
  { nav: "overview", href: "/overview", icon: "home", label: "Overview" },
  { nav: "events", href: "/events", icon: "calendar", label: "Events" },
  { nav: "members", href: "/members", icon: "users", label: "Members" },
  { nav: "club", href: "/overview", icon: "sliders", label: "Club details" },
];

function useScreen() {
  const screen = screenAt(usePathname());
  const state = pickState(screen.id, useSearchParams().get("state") ?? undefined);
  const club = screen.id === "sample-guide" ? "Sample club" : "Film Society";
  return { screen, state, club };
}

export function Sidebar() {
  const { screen, state, club } = useScreen();
  const step = screen.step ?? 0;
  const paybacksOpen = (screen.id === "closed" && state === "open") || screen.id === "past-events";
  const showOpen = step || paybacksOpen || (screen.id === "overview" && state === "progress");
  const current = screen.nav ?? (step ? "events" : "");
  const openHref = paybacksOpen ? "/event/paybacks" : step ? screen.path : "/event/check";

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-e border-slate-200 bg-white pb-12 lg:flex">
      <div className="px-4 py-5">
        <Link href="/overview" className="flex items-center gap-2 px-2">
          <Logo className="size-8 shrink-0" />
          <span className="text-base font-semibold tracking-tight text-ink">Tallyable</span>
        </Link>

        <details className="group mt-6 rounded-ui border border-slate-200 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer items-center justify-between gap-2 px-3 py-2.5">
            <span className="min-w-0">
              <span className="block text-xs text-slate-600">Club</span>
              <span className="block truncate text-sm font-medium text-slate-900">{club}</span>
            </span>
            <Icon name="chevron-down" className="size-4 shrink-0 text-slate-500 transition group-open:-rotate-180" />
          </summary>
          <ul className="border-t border-slate-200 p-1.5 text-sm">
            <li><Link href="/overview" className="nav-link">Film Society</Link></li>
            <li><Link href="/overview" className="nav-link">Chess Club</Link></li>
            <li><Link href="/clubs/new" className="nav-link"><Icon name="plus" className="size-4" />Create a club</Link></li>
          </ul>
        </details>

        <ul className="mt-6 space-y-1">
          {NAV.map((n) => (
            <li key={n.label}>
              <Link href={n.href} className="nav-link" aria-current={n.nav === current ? "page" : undefined}>
                <Icon name={n.icon} className="size-5" />{n.label}
              </Link>
            </li>
          ))}
        </ul>

        {showOpen ? (
          <div className="mt-8">
            <p className="eyebrow px-3">Open events</p>
            <Link href={openHref} className={`mt-2 block rounded-ui px-3 py-2 hover:bg-slate-50 ${step ? "bg-slate-100" : ""}`}>
              <span className="block text-sm font-medium text-slate-900">Film Night</span>
              <span className="block text-xs text-slate-600">
                {paybacksOpen ? "Paybacks open" : `Step ${step || 3} of 6: ${STEPS[(step || 3) - 1]}`}
              </span>
            </Link>
          </div>
        ) : null}
      </div>

      <div className="sticky inset-x-0 bottom-0 border-t border-slate-200 p-4">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-content-center rounded-full bg-slate-200 text-sm font-medium text-slate-700">AM</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900">Alex Morgan</p>
            <p className="truncate text-xs text-slate-600">alex@example.edu</p>
          </div>
          <Link href="/" className="rounded-ui p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Sign out">
            <Icon name="logout" className="size-5" />
          </Link>
        </div>
      </div>
    </aside>
  );
}

export function TopBar() {
  const { club } = useScreen();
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
