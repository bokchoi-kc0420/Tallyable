"use client";
// Sample data for this step (no event picked), one state at a time. The three receipts are checked in order:
// market.pdf (Soft drinks starts $1.00 short), drinks.jpg, plates.png. Edits live on the page, nothing is saved.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { ReceiptPhoto, ReceiptViewer } from "@/components/receipt-viewer";
import { StepBar } from "@/components/step-bar";
import { cents, CLUB_CARD } from "@/lib/event-steps";
import { money } from "@/lib/format";
import { STATUS_TEXT } from "@/lib/screens";
import { useFocusNext } from "@/lib/use-focus-next";

type Sample = { state: string; file: string; icon: string; store: string; date: string; payer: string; total: string; photo: string; lines: [string, string, string][]; next: string };
const QUEUE: Sample[] = [
  { state: "problem", file: "market.pdf", icon: "file", store: "Corner Market", date: "11/14/2026 4:42 PM", payer: "Maya Patel", total: "126.50", photo: "/sample/receipt-market.webp", next: "drinks",
    lines: [["Popcorn", "Food", "60.00"], ["Snack mix", "Food", "45.00"], ["Soft drinks", "Drink", "21.50"]] },
  { state: "drinks", file: "drinks.jpg", icon: "photo", store: "Bev Mart", date: "11/14/2026 5:05 PM", payer: "Jamie Chen", total: "98.00", photo: "/sample/receipt-drinks.webp", next: "clean",
    lines: [["Soda 24 pack", "Drink", "40.00"], ["Juice", "Drink", "20.00"], ["Bottled water", "Drink", "18.00"], ["Tax", "Tax and tip", "8.00"], ["Tip", "Tax and tip", "12.00"]] },
  { state: "clean", file: "plates.png", icon: "photo", store: "Party Supply Co", date: "11/13/2026 6:10 PM", payer: CLUB_CARD, total: "24.00", photo: "/sample/receipt-plates.webp", next: "all",
    lines: [["Paper plates", "Other", "14.00"], ["Napkins", "Other", "10.00"]] },
];
/** `id` is the line's place on the printed receipt; added lines get ids past the printed ones. */
type Line = { id: number; item: string; category: string; amount: string };
const CATEGORIES = ["Food", "Drink", "Other", "Tax and tip"];
const sel = "rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm";

/** Who is owed once all three are checked, for the payers picked on the way. */
function spentText(payers: string[]) {
  const sum = (club: boolean) => QUEUE.reduce((all, q, i) => all + ((payers[i] === CLUB_CARD) === club ? cents(q.total)! : 0), 0);
  const owed = sum(false), card = sum(true);
  const names = [...new Set(payers.filter((p) => p !== CLUB_CARD))].map((p) => p.split(" ")[0]);
  const spent = `${money((owed + card) / 100)} spent.`;
  if (!owed) return `${spent} It was all on the club card, so nobody is owed.`;
  const people = `${spent} ${names.join(" and ")} ${names.length === 1 ? "is" : "are"} owed ${money(owed / 100)}.`;
  return card ? `${people} The other ${money(card / 100)} was on the club card.` : people;
}

/** A dollar amount: muted $ in front, digits aligned right. */
function Money({ error, ...props }: React.ComponentProps<"input"> & { error?: boolean }) {
  return (
    <span className="relative block w-28">
      <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-sm text-slate-500">$</span>
      <Input className={`num mt-0 w-full py-1.5 ps-6 text-right ${error ? "input-error" : ""}`} inputMode="decimal" {...props} />
    </span>
  );
}

export function SampleCheckReceipts({ asked }: { asked: string }) {
  const router = useRouter();
  // Fetch all three small photos up front, so the next receipt shows right away.
  useEffect(() => QUEUE.forEach((q) => { new Image().src = q.photo; }), []);
  const [allLines, setAllLines] = useState<Line[][]>(() => QUEUE.map((q) => q.lines.map(([item, category, price], id) => ({
    id, item, category, amount: item === "Soft drinks" && asked !== "fixed" ? "20.50" : price,
  }))));
  const [excluded, setExcluded] = useState<string[]>([]);
  const [payers, setPayers] = useState(() => QUEUE.map((q) => q.payer));
  const [hint, setHint] = useState(false);
  const [said, setSaid] = useState(""); // the last edit, for screen readers
  const focusNext = useFocusNext();
  const STATUS = STATUS_TEXT["check-receipts"]!;
  const at = QUEUE.findIndex((q) => q.state === (asked === "fixed" ? "problem" : asked));
  const rec = QUEUE[at];
  const lines = allLines[at] ?? [];
  const payer = payers[at] ?? "";
  const itemsCents = lines.reduce((sum, l) => sum + (cents(l.amount) ?? 0), 0);
  const off = rec ? cents(rec.total)! - itemsCents : 0;
  const gap = money(Math.abs(off) / 100);
  const ready = !off && lines.every((l) => l.item.trim() && cents(l.amount) !== null);
  // The printed line this one came from, or the one it was typed back in as.
  const printed = (l: Line) => rec?.lines[l.id] ?? rec?.lines.find(([item]) => item.toLowerCase() === l.item.trim().toLowerCase());
  const amountWrong = (l: Line) => cents(l.amount) === null || (off !== 0 && cents(l.amount) !== cents(printed(l)?.[2] ?? ""));
  // Printed lines that are missing here or have another amount.
  const misread = rec?.lines.filter((p) => !lines.some((l) => printed(l) === p && cents(l.amount) === cents(p[2]))) ?? [];
  if (hint && !off) setHint(false); // the next problem starts without the answer

  const setLines = (next: Line[]) => setAllLines(allLines.map((x, i) => (i === at ? next : x)));
  const setLine = (id: number, change: Partial<Line>) => setLines(lines.map((l) => (l.id === id ? { ...l, ...change } : l)));
  const addLine = () => {
    const id = Math.max(rec!.lines.length - 1, ...lines.map((l) => l.id)) + 1;
    setLines([...lines, { id, item: "", category: "Other", amount: "" }]);
    focusNext(`item-${id}`);
  };
  const removeLine = (id: number, name: string) => {
    setLines(lines.filter((l) => l.id !== id));
    setSaid(`${name} removed.`);
    focusNext("add-item");
  };
  // The next receipt opens a moment later, and its title takes the focus then.
  const leave = (how: string) => {
    setSaid(`${rec!.file} ${how}.`);
    focusNext(`check-${rec!.next}`);
  };
  function exclude() {
    setExcluded([...excluded.filter((x) => x !== rec!.state), rec!.state]);
    leave("excluded");
    router.push(`/event/check?state=${rec!.next}`);
  }
  function queueName(q: Sample, n: number) {
    const name = `${n + 1} of 3: ${q.file}`;
    if (excluded.includes(q.state)) return `${name} (excluded)`;
    if (n === at && !ready) return `${name} (needs a fix)`;
    return n < at ? `${name} (accepted)` : name;
  }

  return (
    <>
      <StepBar step={3} status={asked === "all" && excluded.length ? "3 of 3 checked" : STATUS[asked] ?? ""} />
      <p role="status" className="sr-only">{said}</p>
      <header className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="h1">Check receipts</h1></div>
        {rec && (
          <div className="flex min-w-0 items-center gap-2">
            {at > 0 ? (
              <Button variant="secondary" className="px-2.5" asChild>
                <Link href={`/event/check?state=${QUEUE[at - 1]!.state}`} aria-label="Previous receipt"><Icon name="chev-left" className="size-4" /></Link>
              </Button>
            ) : <Button variant="secondary" className="px-2.5" disabled aria-label="Previous receipt"><Icon name="chev-left" className="size-4" /></Button>}
            <select className="min-w-0 rounded-ui border border-slate-300 bg-white px-3 py-2 text-sm" aria-label="Jump to receipt" value={rec.state}
              onChange={(e) => router.push(`/event/check?state=${e.target.value}`)}>
              {QUEUE.map((q, n) => <option key={q.state} value={q.state}>{queueName(q, n)}</option>)}
            </select>
            <Button variant="secondary" className="px-2.5" asChild>
              <Link href={`/event/check?state=${rec.next}`} aria-label="Next receipt"><Icon name="chev-right" className="size-4" /></Link>
            </Button>
          </div>
        )}
      </header>
      {rec && (
        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          <div className="card flex min-w-0 flex-col p-4 lg:col-span-2">
            <p className="flex items-center gap-1.5 text-xs text-slate-600"><Icon name={rec.icon} className="size-4" />{rec.file}</p>
            <ReceiptViewer>
              <ReceiptPhoto key={rec.photo} src={rec.photo} alt={`${rec.store} receipt`} className="w-64" imgClass="w-full drop-shadow-md">
                {at === 0 && (
                  <span className={`absolute inset-x-[5%] top-[44.6%] h-[3.6%] rounded-sm ${off && misread.includes(rec.lines[2]!) ? "bg-red-500/20 ring-2 ring-red-500/60" : "bg-emerald-500/15 ring-2 ring-emerald-500/50"}`} />
                )}
              </ReceiptPhoto>
            </ReceiptViewer>
          </div>
          <div className="card min-w-0 lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
              <div className="min-w-0">
                <h2 id={`check-${rec.state}`} tabIndex={-1} className="h2">{rec.store}</h2>
                <label className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                  Payer
                  <select className={`${sel} min-w-0`} value={payer} onChange={(e) => setPayers(payers.map((p, i) => (i === at ? e.target.value : p)))}>
                    {["Maya Patel", "Jamie Chen", "Club card (no reimbursement needed)"].map((n) => <option key={n} value={n.split(" (")[0]}>{n}</option>)}
                  </select>
                </label>
              </div>
              {ready ? <Badge variant="green"><Icon name="check" className="size-3" />Matches</Badge>
                : <Badge variant="red"><Icon name="warn" className="size-3" />{off ? `${gap} ${off > 0 ? "short" : "over"}` : "Complete the highlighted fields"}</Badge>}
            </div>
            <div className="relative mt-3 overflow-x-auto">
              <table className="tbl">
                <thead>
                  <tr><th>Item</th><th>Category</th><th className="text-right">Amount</th><th><span className="sr-only">Remove</span></th></tr>
                </thead>
                <tbody>
                  {lines.map((l, n) => {
                    const name = l.item.trim() || `line ${n + 1}`;
                    const wrong = amountWrong(l);
                    return (
                      <tr key={l.id}>
                        <td><Input id={`item-${l.id}`} className={`mt-0 min-w-40 py-1.5 ${l.item.trim() ? "" : "input-error"}`} value={l.item} aria-label={`Item, line ${n + 1}`} aria-invalid={!l.item.trim() || undefined}
                          onChange={(e) => setLine(l.id, { item: e.target.value })} /></td>
                        <td>
                          <select className={sel} aria-label={`Category for ${name}`} value={l.category} onChange={(e) => setLine(l.id, { category: e.target.value })}>
                            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                          </select>
                        </td>
                        <td className="text-right">
                          <Money value={l.amount} onChange={(e) => setLine(l.id, { amount: e.target.value })} aria-label={`Amount for ${name}`}
                            error={wrong} aria-invalid={wrong || undefined} aria-describedby={wrong && off ? "sample-total-err" : undefined} />
                        </td>
                        <td>
                          <button type="button" className="icon-btn-danger" aria-label={`Remove ${name}`} disabled={lines.length === 1}
                            onClick={() => removeLine(l.id, name)}><Icon name="trash" className="size-4" /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3"><Button id="add-item" variant="link" type="button" onClick={addLine}><Icon name="plus" className="size-4" />Add item</Button></div>
            <div className="border-t border-slate-100 px-5 py-4">
              <dl className="ms-auto max-w-64 space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Items total</dt>
                  <dd className={`num font-medium ${off ? "text-red-700" : ""}`}>{money(itemsCents / 100)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Receipt total</dt>
                  <dd className="num font-medium">${rec.total}</dd>
                </div>
              </dl>
              {off !== 0 && (
                <div className="note-red mt-3 flex items-start gap-2.5">
                  <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
                  <div>
                    <p id="sample-total-err">Total is off by {gap}. Compare each line with the photo.</p>
                    <Button variant="link" className="min-h-10" aria-expanded={hint} onClick={() => setHint(!hint)}>{hint ? "Hide hint" : "Show hint"}</Button>
                    {hint && <p>{misread[0] ? `The receipt lists ${misread[0][0]} at $${misread[0][2]}.` : "Remove the lines that are not on the receipt."}</p>}
                  </div>
                </div>
              )}
              {at === 0 && ready && (
                <p role="status" className="note-green mt-3 flex items-start gap-2.5">
                  <Icon name="check" className="mt-0.5 size-4 shrink-0" />
                  <span>Fixed. This receipt now adds up. Next, accept it and check the other two.</span>
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
              <button className="btn-quiet" type="button" onClick={exclude}>Exclude receipt</button>
              <div className="flex flex-wrap items-center justify-end gap-3">
                <span className="num text-sm text-slate-600">
                  {off ? `Resolve the ${gap} difference to continue`
                    : !ready ? "Complete the highlighted fields first"
                    : payer === CLUB_CARD ? "Club card (no reimbursement needed)"
                    : `Adds $${rec.total} to what ${payer.split(" ")[0]} is owed`}
                </span>
                {ready ? (
                  <Button variant="primary" asChild>
                    <Link href={`/event/check?state=${rec.next}`} onClick={() => { setExcluded(excluded.filter((x) => x !== rec.state)); leave("accepted"); }}>{at === 2 ? "Accept receipt" : "Accept and go to next"}</Link>
                  </Button>
                ) : <Button variant="primary" disabled>{at === 2 ? "Accept receipt" : "Accept and go to next"}</Button>}
              </div>
            </div>
          </div>
        </div>
      )}
      {asked === "dup" && (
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
      {asked === "all" && (
        <div className="card mt-6 p-8 text-center">
          <span className="mx-auto grid size-14 place-content-center rounded-full bg-emerald-50 text-emerald-600">
            <Icon name="check" className="size-7" />
          </span>
          <h2 id="check-all" tabIndex={-1} className="h2 mt-2">All 3 receipts are checked</h2>
          <p className="mt-1 text-sm text-slate-600">
            {excluded.length > 0
              ? `You excluded ${QUEUE.filter((q) => excluded.includes(q.state)).map((q) => q.file).join(", ")}. The next sample steps still use all 3 receipts, $248.50 in total.`
              : spentText(payers)}
            {payers.some((p, i) => p !== QUEUE[i]!.payer) && " The next sample steps still show the original payers."}
          </p>
          <Button variant="primary" className="mt-5" asChild>
            <Link href="/event/totals">Next: review totals</Link>
          </Button>
        </div>
      )}
      {asked === "none" && (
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
