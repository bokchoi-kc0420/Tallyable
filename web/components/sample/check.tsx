"use client";
// Sample data for this step (no event picked), one state at a time. The three receipts are checked in order:
// market.pdf (Soft drinks amount is live), drinks.jpg, plates.png.
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { ReceiptViewer } from "@/components/receipt-viewer";
import { StepBar } from "@/components/step-bar";
import { on, STATUS_TEXT } from "@/lib/screens";

const SAMPLE_TOTAL_CENTS = 12650; // 60.00 + 45.00 + 21.50, as printed on the receipt
const OTHER_ITEMS_CENTS = 10500;

type Sample = { state: string; file: string; icon: string; store: string; date: string; payer: string; total: string; lines: [string, string, string][]; next: string };
const QUEUE: Sample[] = [
  { state: "problem", file: "market.pdf", icon: "file", store: "Corner Market", date: "11/14/2026 4:42 PM", payer: "Maya Patel", total: "126.50", next: "drinks",
    lines: [["Popcorn", "Food", "60.00"], ["Snack mix", "Food", "45.00"], ["Soft drinks", "Drink", "21.50"]] },
  { state: "drinks", file: "drinks.jpg", icon: "photo", store: "Bev Mart", date: "11/14/2026 5:05 PM", payer: "Jamie Chen", total: "98.00", next: "clean",
    lines: [["Soda 24 pack", "Drink", "40.00"], ["Juice", "Drink", "20.00"], ["Bottled water", "Drink", "18.00"], ["Tax", "Tax and tip", "8.00"], ["Tip", "Tax and tip", "12.00"]] },
  { state: "clean", file: "plates.png", icon: "photo", store: "Party Supply Co", date: "11/13/2026 6:10 PM", payer: "Club card", total: "24.00", next: "all",
    lines: [["Paper plates", "Other", "14.00"], ["Napkins", "Other", "10.00"]] },
];
const CATEGORIES = ["Food", "Drink", "Other", "Tax and tip"];
const sel = "rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm";

/** A dollar amount: muted $ in front, digits aligned right. */
function Money({ error, ...props }: React.ComponentProps<"input"> & { error?: boolean }) {
  return (
    <span className="relative block w-28">
      <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-sm text-slate-400">$</span>
      <Input className={`num mt-0 w-full py-1.5 ps-6 text-right ${error ? "input-error" : ""}`} inputMode="decimal" {...props} />
    </span>
  );
}

export function SampleCheckReceipts({ asked }: { asked: string }) {
  const router = useRouter();
  const [amount, setAmount] = useState(asked === "fixed" ? "21.50" : "20.50");
  const typed = Math.round(Number(amount.replace(/[$,\s]/g, "")) * 100);
  const itemsCents = OTHER_ITEMS_CENTS + (Number.isFinite(typed) ? typed : 0);
  const state = on(asked, "problem", "fixed") ? (itemsCents === SAMPLE_TOTAL_CENTS ? "fixed" : "problem") : asked;
  const diff = SAMPLE_TOTAL_CENTS - itemsCents;
  const STATUS = STATUS_TEXT["check-receipts"];
  const at = QUEUE.findIndex((q) => q.state === (state === "fixed" ? "problem" : state));
  const rec = QUEUE[at];
  const itemsTotal = rec ? (at === 0 ? `${(itemsCents / 100).toFixed(2)}` : rec.total) : "";
  const queueName = (q: Sample, n: number) => `${n + 1} of 3: ${q.file}${n < at ? " (accepted)" : n === at && state === "problem" ? " (needs a fix)" : ""}`;
  return (
    <>
      <StepBar step={3} status={STATUS[state] ?? STATUS.all ?? ""} />
      <header className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="h1">Check receipts</h1></div>
        {rec && (
          <div className="flex items-center gap-2">
            {at > 0 ? (
              <Button variant="secondary" className="px-2.5" asChild>
                <Link href={`/event/check?state=${QUEUE[at - 1]!.state}`} aria-label="Previous receipt"><Icon name="chev-left" className="size-4" /></Link>
              </Button>
            ) : <Button variant="secondary" className="px-2.5" disabled aria-label="Previous receipt"><Icon name="chev-left" className="size-4" /></Button>}
            <select className="rounded-ui border border-slate-300 bg-white px-3 py-2 text-sm" aria-label="Jump to receipt" value={rec.state}
              onChange={(e) => router.push(`/event/check?state=${e.target.value}`)}>
              {QUEUE.map((q, n) => <option key={q.state} value={q.state}>{queueName(q, n)}</option>)}
            </select>
            <Button variant="secondary" className="px-2.5" asChild>
              <Link href={`/event/check?state=${rec.next}`} aria-label="Next receipt"><Icon name="chev-right" className="size-4" /></Link>
            </Button>
          </div>
        )}
      </header>
      {on(state, "problem", "fixed") && (
        <div className="note-gray mt-6 flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-start gap-2.5">
            <Icon name="info" className="mt-0.5 size-4 shrink-0" />
            <p>
              <span className="font-medium text-slate-900">2 receipts are ready to approve.</span>
              {" "}drinks.jpg and plates.png match their original uploads.
            </p>
          </span>
          <Button className="py-1.5" variant="secondary" type="button">Accept both</Button>
        </div>
      )}
      {rec && (
        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          <div className="card flex flex-col p-4 lg:col-span-2">
            <p className="flex items-center gap-1.5 text-xs text-slate-600"><Icon name={rec.icon} className="size-4" />{rec.file}</p>
            <ReceiptViewer>
              <div className="mx-auto w-60 bg-white p-5 font-mono text-xs leading-6 text-slate-700 shadow-card">
                <p className="text-center font-semibold">{rec.store.toUpperCase()}</p>
                <p className="text-center text-slate-500">{rec.date}</p>
                <div className="mt-3 border-t border-dashed border-slate-300 pt-2">
                  {rec.lines.map(([name, , price], n) => (
                    <p key={name} className={`flex justify-between ${at === 0 && n === 2 && state === "problem" ? "bg-red-100" : at === 0 && n === 2 ? "bg-emerald-50" : ""}`}>
                      <span>{name.toUpperCase()}</span><span>{price}</span>
                    </p>
                  ))}
                </div>
                <p className="mt-2 flex justify-between border-t border-dashed border-slate-300 pt-2 font-semibold"><span>TOTAL</span><span>{rec.total}</span></p>
              </div>
            </ReceiptViewer>
          </div>
          <div className="card lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
              <div>
                <p className="eyebrow">Receipt {at + 1} of 3</p>
                <h2 className="h2 mt-0.5">{rec.store}</h2>
                <p className="mt-0.5 flex items-center gap-3 text-sm text-slate-600">
                  Payer: {rec.payer}
                  <Button variant="link">Change</Button>
                </p>
              </div>
              {state === "problem" && <Badge variant="red"><Icon name="warn" className="size-3" />$1.00 short</Badge>}
              {state !== "problem" && <Badge variant="green"><Icon name="check" className="size-3" />Matches</Badge>}
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="tbl">
                <thead>
                  <tr><th>Item</th><th>Category</th><th className="text-right">Amount</th><th><span className="sr-only">Remove</span></th></tr>
                </thead>
                <tbody>
                  {rec.lines.map(([name, category, price], n) => (
                    <tr key={name}>
                      <td><Input className="mt-0 py-1.5" defaultValue={name} aria-label="Item" /></td>
                      <td>
                        <select className={sel} aria-label="Category" defaultValue={category}>
                          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                        </select>
                      </td>
                      <td className="text-right">
                        {at === 0 && n === 2
                          ? <Money value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Amount" error={state === "problem"} aria-invalid={state === "problem"} />
                          : <Money defaultValue={price} aria-label="Amount" />}
                      </td>
                      <td>
                        <button className="icon-btn-danger" aria-label="Remove line"><Icon name="trash" className="size-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3"><Button variant="link"><Icon name="plus" className="size-4" />Add item</Button></div>
            <div className="border-t border-slate-100 px-5 py-4">
              <dl className="ms-auto max-w-64 space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Items total</dt>
                  <dd className={`num font-medium ${state === "problem" ? "text-red-700" : ""}`}>${itemsTotal}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Receipt total</dt>
                  <dd className="num font-medium">${rec.total}</dd>
                </div>
              </dl>
              {state === "problem" && (
                <p className="note-red mt-3 flex items-start gap-2.5">
                  <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
                  <span>Total is off by ${(Math.abs(diff) / 100).toFixed(2)}. The receipt lists Soft drinks at $21.50.</span>
                </p>
              )}
              {state === "problem" && <p className="mt-3 text-xs text-slate-600">Update the highlighted field to 21.50 to resolve this.</p>}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
              <button className="btn-quiet" type="button">Exclude receipt</button>
              <div className="flex flex-wrap items-center justify-end gap-3">
                {state === "problem" && <span className="text-sm text-slate-600">Resolve the ${(Math.abs(diff) / 100).toFixed(2)} difference to continue</span>}
                {state !== "problem" && at === 0 && <span className="num text-sm text-slate-600">Adds $126.50 to what Maya is owed</span>}
                {at === 1 && <span className="num text-sm text-slate-600">Adds $98.00 to what Jamie is owed</span>}
                {at === 2 && <span className="text-sm text-slate-600">Club card (no reimbursement needed)</span>}
                {state === "problem" ? <Button variant="primary" disabled>Accept and go to next</Button> : (
                  <Button variant="primary" asChild>
                    <Link href={`/event/check?state=${rec.next}`}>{at === 2 ? "Accept receipt" : "Accept and go to next"}</Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {state === "dup" && (
        <div className="card mt-6 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="h2">These two receipts may be the same</h2>
              <p className="mt-0.5 text-sm text-slate-600">
                Same store, same day, same total. Jamie may have added the photo twice.
              </p>
            </div>
            <Badge variant="amber"><Icon name="warn" className="size-3" />Possible duplicate</Badge>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-ui border border-slate-200 p-4 text-sm">
              <p className="flex items-center gap-2 font-medium text-slate-900">
                <Icon name="photo" className="size-4 text-slate-400" />
                drinks.jpg
              </p>
              <dl className="mt-2 space-y-1 text-slate-600">
                <div className="flex justify-between"><dt>Store</dt><dd>Bev Mart</dd></div>
                <div className="flex justify-between"><dt>Date</dt><dd>Nov 14, 5:05 PM</dd></div>
                <div className="flex justify-between"><dt>Payer</dt><dd>Jamie Chen</dd></div>
                <div className="flex justify-between font-medium text-slate-900">
                  <dt>Total</dt>
                  <dd className="num">$98.00</dd>
                </div>
              </dl>
            </div>
            <div className="rounded-ui border border-slate-200 p-4 text-sm">
              <p className="flex items-center gap-2 font-medium text-slate-900">
                <Icon name="photo" className="size-4 text-slate-400" />
                IMG_2231.jpg
              </p>
              <dl className="mt-2 space-y-1 text-slate-600">
                <div className="flex justify-between"><dt>Store</dt><dd>Bev Mart</dd></div>
                <div className="flex justify-between"><dt>Date</dt><dd>Nov 14, 5:05 PM</dd></div>
                <div className="flex justify-between"><dt>Payer</dt><dd>Jamie Chen</dd></div>
                <div className="flex justify-between font-medium text-slate-900">
                  <dt>Total</dt>
                  <dd className="num">$98.00</dd>
                </div>
              </dl>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-sm text-slate-600">Keeping both adds $98.00 more to what Jamie is owed.</p>
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" asChild>
                <Link href="/event/check?state=problem">Keep both</Link>
              </Button>
              <Button variant="primary" asChild>
                <Link href="/event/check?state=problem">Exclude IMG_2231.jpg</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
      {state === "all" && (
        <div className="card mt-6 p-8 text-center">
          <span className="mx-auto grid size-14 place-content-center rounded-full bg-emerald-50 text-emerald-600">
            <Icon name="check" className="size-7" />
          </span>
          <h2 className="h2 mt-2">All 3 receipts are checked</h2>
          <p className="mt-1 text-sm text-slate-600">
            $248.50 spent. Maya and Jamie are owed $224.50. The other $24.00 was on the club card.
          </p>
          <Button variant="primary" className="mt-5" asChild>
            <Link href="/event/totals">Next: review totals</Link>
          </Button>
        </div>
      )}
      {state === "none" && (
        <div className="card mt-6 p-8 text-center">
          <span className="mx-auto grid size-14 place-content-center rounded-full bg-slate-100 text-slate-500">
            <Icon name="doc" className="size-7" />
          </span>
          <h2 className="h2 mt-2">Nothing to check yet</h2>
          <p className="mt-1 text-sm text-slate-600">Upload receipts first - they'll appear here once scanned.</p>
          <Button variant="primary" className="mt-5" asChild>
            <Link href="/event/receipts">Add receipts</Link>
          </Button>
        </div>
      )}
    </>
  );
}
