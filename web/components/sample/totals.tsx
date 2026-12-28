"use client";
// Sample data for this step (no event picked), one state at a time. Income edits live on the page, nothing is saved.
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { COMMON_SOURCES, SourceInput } from "@/components/steps/source-input";
import { StepBar } from "@/components/step-bar";
import { cents } from "@/lib/event-steps";
import { money } from "@/lib/format";
import { STATUS_TEXT } from "@/lib/screens";
import { useFocusNext } from "@/lib/use-focus-next";

type Row = { id: number; source: string; amount: string };
const TICKETS = { id: 0, source: "Ticket sales", amount: "480.00" };
const START: Record<string, Row[]> = {
  totals: [TICKETS, { id: 1, source: "Concessions", amount: "120.00" }],
  wrong: [TICKETS, { id: 1, source: "Concessions", amount: "-120" }],
  noincome: [{ id: 0, source: "", amount: "" }],
};
const EXPENSES = 24850;
const SAMPLE_INCOME = 60000; // what the later sample steps show

const key = (r: Row) => r.source.trim().toLowerCase();
const wrong = (r: Row) => r.amount.trim() !== "" && (cents(r.amount) ?? -1) < 0;

export function SampleMoney({ state }: { state: string }) {
  const STATUS = STATUS_TEXT["money"];
  const [rows, setRows] = useState(START[state]!);
  const [said, setSaid] = useState(""); // the last edit, for screen readers
  const focusNext = useFocusNext();
  const typed = rows.filter((r) => r.source.trim() || r.amount.trim());
  const nameless = (r: Row) => typed.includes(r) && !key(r);
  const repeated = (r: Row) => key(r) !== "" && typed.some((x) => x !== r && key(x) === key(r));
  const wrongAmount = typed.some(wrong), unnamed = typed.some(nameless), twice = typed.some(repeated);
  const bad = wrongAmount || unnamed || twice;
  const total = typed.reduce((sum, r) => sum + Math.max(cents(r.amount) ?? 0, 0), 0);
  const net = total - EXPENSES;
  const set = (id: number, change: Partial<Row>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...change } : r)));
  const addRow = () => {
    const id = Math.max(-1, ...rows.map((r) => r.id)) + 1;
    setRows([...rows, { id, source: "", amount: "" }]);
    focusNext(`source-${id}`);
  };
  const removeRow = (row: Row, name: string) => {
    setRows(rows.filter((r) => r !== row));
    setSaid(`${name} removed.`);
    focusNext("add-source");
  };

  return (
    <>
      <StepBar step={4} status={STATUS[state] ?? STATUS.all ?? ""} />
      <p role="status" className="sr-only">{said}</p>
      <header className="mt-8"><h1 className="h1">Event totals</h1></header>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="px-5 pt-5">
            <h2 className="h2">Income</h2>
            <p className="mt-0.5 text-sm text-slate-600">Ticket sales, concessions, or sponsorships.</p>
          </div>
          <div className="mt-3 space-y-3 px-5">
            {rows.map((r, n) => {
              const name = r.source.trim() || `row ${n + 1}`;
              return (
                <div key={r.id} className="flex items-start gap-3">
                  <SourceInput id={`source-${r.id}`} label={`Source, row ${n + 1}`} value={r.source} onChange={(source) => set(r.id, { source })}
                    errorIds={nameless(r) ? "sample-name-err" : repeated(r) ? "sample-twice-err" : undefined}
                    options={COMMON_SOURCES.filter((o) => !rows.some((x) => x !== r && key(x) === o.toLowerCase()))} />
                  <div>
                    <div className="relative">
                      <span className="pointer-events-none absolute inset-y-0 start-3 grid place-content-center text-sm text-slate-500">$</span>
                      <Input className={`num mt-0 w-32 ps-7 text-right ${wrong(r) ? "input-error" : ""}`} placeholder="0.00" inputMode="decimal" aria-label={`Amount for ${name}`} value={r.amount}
                        aria-invalid={wrong(r) || undefined} aria-describedby={wrong(r) ? `sample-amount-err-${r.id}` : undefined} onChange={(e) => set(r.id, { amount: e.target.value })} />
                    </div>
                    {wrong(r) && <p id={`sample-amount-err-${r.id}`} className="error max-w-32">Enter 0 or a positive amount.</p>}
                  </div>
                  {(rows.length > 1 || typed.includes(r)) && (
                    <button type="button" className="icon-btn-danger mt-1" aria-label={`Remove ${name}`} onClick={() => removeRow(r, name)}><Icon name="trash" className="size-4" /></button>
                  )}
                </div>
              );
            })}
            {unnamed && <p id="sample-name-err" className="error">Name each source of income.</p>}
            {twice && <p id="sample-twice-err" className="error">Each source can only be listed once.</p>}
          </div>
          <div className="px-5 py-4">
            <Button id="add-source" variant="link" type="button" onClick={addRow}><Icon name="plus" className="size-4" />Add another source</Button>
          </div>
          <div className="border-t border-slate-100 px-5 py-4">
            <h3 className="text-sm font-medium text-slate-900">Expenses from 3 checked receipts</h3>
            <div className="mt-3 flex overflow-hidden rounded-ui text-xs font-semibold" style={{"height":"28px","gap":"2px"}} role="img" aria-label="Food 42%, Drink 40%, Other 10%, Tax and tip 8%">
              <div className="num grid place-content-center" style={{"width":"42.3%","background":"#2c5f8f","color":"#fff"}}>
                42%
              </div>
              <div className="num grid place-content-center" style={{"width":"40.0%","background":"#4f7ca6","color":"#fff"}}>
                40%
              </div>
              <div className="num grid place-content-center" style={{"width":"9.7%","background":"#94a3b8","color":"#1b2430"}}>
                10%
              </div>
              <div className="num grid place-content-center" style={{"width":"8.0%","background":"#cbd5e1","color":"#1b2430"}}>
                8%
              </div>
            </div>
            <ul className="mt-2 divide-y divide-slate-100 text-sm">
              <li className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2">
                  <span style={{"width":"10px","height":"10px","borderRadius":"2px","display":"inline-block","background":"#2c5f8f"}} />
                  <Icon name="pizza" className="size-4 text-slate-500" />
                  Food
                </span>
                <span className="num">$105.00</span>
              </li>
              <li className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2">
                  <span style={{"width":"10px","height":"10px","borderRadius":"2px","display":"inline-block","background":"#4f7ca6"}} />
                  <Icon name="cup" className="size-4 text-slate-500" />
                  Drink
                </span>
                <span className="num">$99.50</span>
              </li>
              <li className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2">
                  <span style={{"width":"10px","height":"10px","borderRadius":"2px","display":"inline-block","background":"#94a3b8"}} />
                  <Icon name="tag" className="size-4 text-slate-500" />
                  Other
                </span>
                <span className="num">$24.00</span>
              </li>
              <li className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2">
                  <span style={{"width":"10px","height":"10px","borderRadius":"2px","display":"inline-block","background":"#cbd5e1"}} />
                  <Icon name="receipt" className="size-4 text-slate-500" />
                  Tax and tip
                </span>
                <span className="num">$20.00</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="card self-start p-5">
          <h2 className="h2">Film Night totals</h2>
          <dl className="mt-4 divide-y divide-slate-100 text-sm">
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-600">Income</dt>
              <dd className={`num font-medium ${bad || !total ? "text-slate-500" : ""}`}>{money(total / 100)}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-600">Expenses</dt>
              <dd className="num font-medium">{money(-EXPENSES / 100)}</dd>
            </div>
            <div className="flex justify-between py-2.5 text-base">
              <dt className="font-semibold text-ink">Net income</dt>
              <dd className={`num font-semibold ${bad ? "text-slate-500" : net < 0 ? "text-red-700" : "text-ink"}`}>
                {wrongAmount ? "Fix the amount" : bad ? "Fix the source names" : money(net / 100)}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-600">Share of income kept</dt>
              <dd className={`num font-medium ${bad || !total ? "text-slate-500" : ""}`}>
                {bad || !total ? "—" : `${((net / total) * 100).toFixed(1).replace("-", "−")}%`}
              </dd>
            </div>
          </dl>
          {!total && !bad && <p className="mt-2 text-xs text-slate-600">Leave income blank if there was none.</p>}
          {rows !== START[state] && !bad && total !== SAMPLE_INCOME && (
            <p className="mt-2 text-xs text-slate-600">Sample only: the next steps still show {money(SAMPLE_INCOME / 100)} of income.</p>
          )}
          {bad ? <Button className="mt-5 w-full" variant="primary" disabled>Preview export</Button> : (
            <Button variant="primary" className="mt-5 w-full" asChild>
              <Link href="/event/export">Preview export</Link>
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
