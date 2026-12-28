"use client";
// Event totals: type the income, see the net result change as you type.
import Link from "next/link";
import { useState } from "react";
import { saveIncomeAndGo } from "@/app/(club)/event/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { COMMON_SOURCES, SourceInput } from "@/components/steps/source-input";
import { at, cents, fromCents } from "@/lib/event-steps";
import { money } from "@/lib/format";
import { trySave } from "@/lib/try-save";
import { useFocusNext } from "@/lib/use-focus-next";

type Props = { eventId: string; name: string; income: Record<string, string>; expenses: string; children: React.ReactNode; readOnly: boolean; used: string[] };
type Row = { source: string; amount: string };

export function TotalsStep({ eventId, name, income, expenses, children, readOnly, used }: Props) {
  const start = Object.entries(income).map(([source, amount]) => ({ source, amount }));
  const [rows, setRows] = useState(start.length ? start : [{ source: "", amount: "" }]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState(""); // the last edit, for screen readers
  const focusNext = useFocusNext();
  const typed = rows.filter((r) => r.source.trim() || r.amount.trim());
  const wrong = (r: { amount: string }) => r.amount.trim() !== "" && ((cents(r.amount) ?? -1) < 0);
  const nameless = (r: Row) => typed.includes(r) && !r.source.trim();
  const repeated = (r: Row) => typed.includes(r) && typed.some((x) => x !== r && x.source.trim().toLowerCase() === r.source.trim().toLowerCase());
  const unnamed = typed.some(nameless);
  const twice = typed.some(repeated);
  const bad = typed.some(wrong) || unnamed || twice;
  const total = typed.reduce((s, r) => s + Math.max(cents(r.amount) ?? 0, 0), 0);
  const net = total - (cents(expenses) ?? 0);
  const set = (n: number, change: Partial<Row>) => setRows(rows.map((r, i) => (i === n ? { ...r, ...change } : r)));
  const addRow = () => {
    setRows([...rows, { source: "", amount: "" }]);
    focusNext(`source-${rows.length}`);
  };
  const removeRow = (n: number, label: string) => {
    setRows(rows.filter((_, i) => i !== n));
    setSaid(`${label} removed.`);
    focusNext("add-source");
  };

  async function next() {
    setBusy(true);
    setError("");
    const body = Object.fromEntries(typed.map((r) => [r.source.trim(), fromCents(cents(r.amount) ?? 0)]));
    const done = await trySave(() => saveIncomeAndGo(eventId, body));
    setBusy(false);
    if (done && !done.ok) setError(done.error);
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <div className="card">
        <p role="status" className="sr-only">{said}</p>
        <div className="px-5 pt-5">
          <h2 className="h2">Income</h2>
          <p className="mt-0.5 text-sm text-slate-600">Ticket sales, concessions, or sponsorships.</p>
        </div>
        <div className="mt-3 space-y-3 px-5">
          {rows.map((r, n) => (
            <div key={n} className="flex items-start gap-3">
              <SourceInput id={`source-${n}`} label={`Source, row ${n + 1}`} value={r.source} disabled={readOnly} onChange={(v) => set(n, { source: v })}
                errorIds={[nameless(r) && "source-name-err", repeated(r) && "source-twice-err"].filter(Boolean).join(" ") || undefined}
                options={[...new Set([...used, ...COMMON_SOURCES])].filter((o) => !rows.some((x, i) => i !== n && x.source.trim().toLowerCase() === o.toLowerCase()))} />
              <div>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 start-3 grid place-content-center text-sm text-slate-500">$</span>
                  <Input className={`num mt-0 w-32 ps-7 text-right ${wrong(r) ? "input-error" : ""}`} placeholder="0.00" aria-label={`Amount for ${r.source.trim() || `row ${n + 1}`}`} inputMode="decimal"
                    value={r.amount} disabled={readOnly} aria-invalid={wrong(r) || undefined} aria-describedby={wrong(r) ? `amount-err-${n}` : undefined} onChange={(e) => set(n, { amount: e.target.value })} />
                </div>
                {wrong(r) && <p id={`amount-err-${n}`} className="error max-w-32">Enter 0 or a positive amount.</p>}
              </div>
              {!readOnly && <button className="icon-btn-danger mt-1" aria-label={`Remove ${r.source.trim() || `row ${n + 1}`}`} onClick={() => removeRow(n, r.source.trim() || `row ${n + 1}`)}><Icon name="trash" className="size-4" /></button>}
            </div>
          ))}
          {unnamed && <p id="source-name-err" className="error">Name each source of income.</p>}
          {twice && <p id="source-twice-err" className="error">Each source can only be listed once.</p>}
        </div>
        {!readOnly && (
          <div className="px-5 py-4">
            <Button id="add-source" variant="link" type="button" onClick={addRow}><Icon name="plus" className="size-4" />Add another source</Button>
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
            <dt className="font-semibold text-ink">Net income</dt>
            <dd className={`num font-semibold ${bad ? "text-slate-500" : net < 0 ? "text-red-700" : "text-ink"}`}>{bad ? "Fix the amount" : money(net / 100)}</dd>
          </div>
        </dl>
        {!total && <p className="mt-2 text-xs text-slate-600">Leave income blank if there was none.</p>}
        {error && <p role="alert" className="note-red mt-3">{error}</p>}
        {readOnly && <Button variant="primary" className="mt-5 w-full" asChild><Link href={at("/event/export", eventId)}>Preview export</Link></Button>}
        {!readOnly && (
          <Button variant="primary" className="mt-5 w-full" type="button" disabled={bad || busy} onClick={next}>
            {busy && <Icon name="spin" className="size-4 animate-spin" />}Preview export
          </Button>
        )}
      </div>
    </div>
  );
}
