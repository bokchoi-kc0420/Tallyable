"use client";
// Event totals: type the income, see the net result change as you type.
import Link from "next/link";
import { useState } from "react";
import { saveIncomeAndGo } from "@/app/(club)/event/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { at, cents, fromCents } from "@/lib/event-steps";
import { money } from "@/lib/format";

type Props = { eventId: string; name: string; income: Record<string, string>; expenses: string; children: React.ReactNode; readOnly: boolean };

export function TotalsStep({ eventId, name, income, expenses, children, readOnly }: Props) {
  const start = Object.entries(income).map(([source, amount]) => ({ source, amount }));
  const [rows, setRows] = useState(start.length ? start : [{ source: "", amount: "" }]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const typed = rows.filter((r) => r.source.trim() || r.amount.trim());
  const wrong = (r: { amount: string }) => r.amount.trim() !== "" && ((cents(r.amount) ?? -1) < 0);
  const unnamed = typed.some((r) => !r.source.trim());
  const twice = new Set(typed.map((r) => r.source.trim().toLowerCase())).size !== typed.length;
  const bad = typed.some(wrong) || unnamed || twice;
  const total = typed.reduce((s, r) => s + Math.max(cents(r.amount) ?? 0, 0), 0);
  const net = total - (cents(expenses) ?? 0);
  const set = (n: number, change: Partial<{ source: string; amount: string }>) => setRows(rows.map((r, i) => (i === n ? { ...r, ...change } : r)));

  async function next() {
    setBusy(true);
    const body = Object.fromEntries(typed.map((r) => [r.source.trim(), fromCents(cents(r.amount) ?? 0)]));
    const done = await saveIncomeAndGo(eventId, body);
    setBusy(false);
    if (done && !done.ok) setError(done.error);
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <div className="card">
        <div className="px-5 pt-5">
          <h2 className="h2">Income</h2>
          <p className="mt-0.5 text-sm text-slate-600">Ticket sales, food sales, sponsor money.</p>
        </div>
        <div className="mt-3 space-y-3 px-5">
          {rows.map((r, n) => (
            <div key={n} className="flex items-start gap-3">
              <Input className="mt-0 flex-1" placeholder="For example, Ticket sales" aria-label="Source" value={r.source} disabled={readOnly}
                onChange={(e) => set(n, { source: e.target.value })} />
              <div>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 start-3 grid place-content-center text-sm text-slate-500">$</span>
                  <Input className={`num mt-0 w-32 ps-7 text-right ${wrong(r) ? "input-error" : ""}`} placeholder="0.00" aria-label="Amount" inputMode="decimal"
                    value={r.amount} disabled={readOnly} aria-invalid={wrong(r) || undefined} onChange={(e) => set(n, { amount: e.target.value })} />
                </div>
                {wrong(r) && <p className="error max-w-32">Use 0 or more.</p>}
              </div>
              {!readOnly && <button className="icon-btn-danger mt-1" aria-label="Remove" onClick={() => setRows(rows.filter((_, i) => i !== n))}><Icon name="trash" className="size-4" /></button>}
            </div>
          ))}
          {unnamed && <p className="error">Name each source of income.</p>}
          {twice && <p className="error">Each source can only be listed once.</p>}
        </div>
        {!readOnly && (
          <div className="px-5 py-4">
            <Button variant="link" type="button" onClick={() => setRows([...rows, { source: "", amount: "" }])}><Icon name="plus" className="size-4" />Add another source</Button>
          </div>
        )}
        {children}
      </div>
      <div className="card self-start p-5">
        <h2 className="h2">{name} totals</h2>
        <dl className="mt-4 divide-y divide-slate-100 text-sm">
          <div className="flex justify-between py-2.5"><dt className="text-slate-600">Income</dt><dd className="num font-medium">{money(total / 100)}</dd></div>
          <div className="flex justify-between py-2.5"><dt className="text-slate-600">Expenses</dt><dd className="num font-medium">{money(-Number(expenses))}</dd></div>
          <div className="flex justify-between py-2.5 text-base">
            <dt className="font-semibold text-ink">Net result</dt>
            <dd className={`num font-semibold ${bad ? "text-slate-500" : net < 0 ? "text-red-700" : "text-ink"}`}>{bad ? "Fix the amount" : money(net / 100)}</dd>
          </div>
          <div className="flex justify-between py-2.5">
            <dt className="text-slate-600">Share of income kept</dt>
            <dd className="num font-medium">{total && !bad ? `${((net / total) * 100).toFixed(1)}%` : <span className="text-slate-400">—</span>}</dd>
          </div>
        </dl>
        {!total && <p className="mt-2 text-xs text-slate-600">If the event had no income, leave this blank. The event then shows as a cost to the club.</p>}
        {error && <p className="note-red mt-3">{error}</p>}
        {readOnly && <Button variant="primary" className="mt-5 w-full" asChild><Link href={at("/event/export", eventId)}>Next: preview export</Link></Button>}
        {!readOnly && (
          <Button variant="primary" className="mt-5 w-full" type="button" disabled={bad || busy} onClick={next}>
            {busy && <Icon name="spin" className="size-4 animate-spin" />}Next: preview export
          </Button>
        )}
      </div>
    </div>
  );
}
