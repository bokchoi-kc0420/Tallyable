"use client";
// Sample data for this step. Payments and Undo work on the page, nothing is saved.
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { GrowBar } from "@/components/steps/grow-bar";
import { PaybackForm } from "@/components/steps/paybacks";
import { StepBar } from "@/components/step-bar";
import { initials, money } from "@/lib/format";

type Pay = { who: string; cents: number; method: string };
const PEOPLE = [{ who: "Maya Patel", owed: 12650 }, { who: "Jamie Chen", owed: 9800 }];
const START: Record<string, Pay[]> = {
  owed: [],
  part: [{ who: "Maya Patel", cents: 6000, method: "Venmo" }],
  paid: [{ who: "Maya Patel", cents: 12650, method: "Venmo" }, { who: "Jamie Chen", cents: 9800, method: "Zelle" }],
};

export function SampleSettle({ state }: { state: string }) {
  const [pays, setPays] = useState<Pay[]>(START[state] ?? []);
  const rows = PEOPLE.map((p) => {
    const mine = pays.filter((x) => x.who === p.who);
    const paid = mine.reduce((a, x) => a + x.cents, 0);
    return { ...p, mine, paid, left: p.owed - paid, pct: Math.min((paid / p.owed) * 100, 100) };
  });
  const open = rows.filter((r) => r.left > 0).map((r) => ({ who: r.who, left: r.left / 100 }));
  const last = pays.at(-1);

  return (
    <>
      <StepBar step={6} status="" />
      <header className="mt-8"><h1 className="h1">Reimbursements</h1></header>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {rows.map((r) => (
            <div key={r.who} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-content-center rounded-full bg-slate-200 text-sm font-medium">{initials(r.who)}</span>
                  <div>
                    <p className="font-medium text-slate-900">{r.who}</p>
                    <p className="num text-xs text-slate-600">Spent {money(r.owed / 100)} on 1 receipt</p>
                  </div>
                </div>
                <dl className="grid grid-cols-3 gap-6 text-right text-sm">
                  <div><dt className="text-xs text-slate-600">Owed</dt><dd className="num mt-0.5 text-slate-700">{money(r.owed / 100)}</dd></div>
                  <div><dt className="text-xs text-slate-600">Paid</dt><dd className="num mt-0.5 text-slate-700">{money(r.paid / 100)}</dd></div>
                  <div><dt className="text-xs text-slate-600">Remaining</dt><dd className="num mt-0.5 text-lg font-semibold text-ink">{money(r.left / 100)}</dd></div>
                </dl>
              </div>
              <div className="mt-4 h-2 rounded-full" style={{ background: "#e2e8f0" }}>
                {r.paid > 0 && <GrowBar pct={r.pct} className="h-2 rounded-full" />}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Icon name={r.paid ? "phone" : "clock"} className="size-4 text-slate-400" />
                  {r.paid ? r.mine.map((x) => `${money(x.cents / 100)} by ${x.method}`).join(", ") : "No payments recorded yet"}
                </span>
                {last?.who === r.who && (
                  <Button variant="link" type="button" onClick={() => setPays(pays.slice(0, -1))}><Icon name="undo" className="size-4" />Undo last payment</Button>
                )}
              </div>
            </div>
          ))}
          <div className="card flex flex-wrap items-center justify-between gap-3 p-5 text-sm">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-content-center rounded-full bg-slate-100 text-slate-500">
                <Icon name="card" className="size-4" />
              </span>
              <div>
                <p className="font-medium text-slate-900">Club card</p>
                <p className="num text-xs text-slate-600">Spent $24.00 on 1 receipt</p>
              </div>
            </div>
            <p className="text-slate-600">Club card (no reimbursement needed)</p>
          </div>
        </div>
        <div className="space-y-4">
          {open.length > 0 && (
            <PaybackForm key={open.map((o) => `${o.who}${o.left}`).join()} open={open}
              onSave={(who, cents, method) => setPays([...pays, { who, cents, method }])} />
          )}
          {open.length > 0 ? (
            <div className="card p-5">
              <h2 className="h2">Haven't paid everyone yet?</h2>
              <p className="mt-1 text-sm text-slate-600">
                You can finish the event now. Reimbursements stay open until you record them.
              </p>
              <Button variant="secondary" className="mt-3 w-full" asChild>
                <Link href="/event/closed?state=open">Finish &amp; pay later</Link>
              </Button>
            </div>
          ) : (
            <div className="card p-5">
              <p className="badge-green"><Icon name="check" className="size-3" />Everyone paid back</p>
              <p className="mt-2 text-sm text-slate-600">Finish the event. The new club balance will be $1,591.50.</p>
              <Button variant="primary" className="mt-4 w-full" asChild>
                <Link href="/event/closed?state=done">Finish event</Link>
              </Button>
            </div>
          )}
          <div className="card p-5">
            <h2 className="h2">Exports</h2>
            <ul className="mt-3 space-y-2">
              {["Funder report (PDF)", "All receipt photos (one PDF)"].map((name) => (
                <li key={name}>
                  <Button variant="link" type="button" className="cursor-not-allowed opacity-50 hover:no-underline" disabled aria-describedby="sample-exports-note">
                    <Icon name="download" className="size-4" />{name}
                  </Button>
                </li>
              ))}
            </ul>
            <p id="sample-exports-note" className="mt-2 text-xs text-slate-600">Sample only, so there are no files to download.</p>
            <details className="group mt-4 border-t border-slate-100 pt-3 text-sm [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between text-slate-600">
                Funder limits{" "}
                <Icon name="chevron-down" className="size-4 transition group-open:-rotate-180" />
              </summary>
              <p className="mt-2 text-slate-600">
                If a grant pays for this event, it may not cover tax and tip. The report lists those $20.00 on their own line.
              </p>
            </details>
          </div>
        </div>
      </div>
    </>
  );
}
