"use client";
// Check one receipt: the photo beside what the app read. Fix any line, then accept it or leave it out.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { acceptReceipt, patchEvent, saveReceipt } from "@/app/(club)/event/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { ReceiptViewer } from "@/components/receipt-viewer";
import { PayerSelect } from "@/components/steps/payer-select";
import type { Flag, LineItem, Receipt } from "@/lib/api";
import { at, cents, CLUB_CARD, fromCents } from "@/lib/event-steps";
import { money } from "@/lib/format";

type Props = { n: number; count: number; eventId: string; receipt: Receipt; flags: Flag[]; payers: string[]; photo: string | null; next: string | null };
const CATEGORIES: LineItem["category"][] = ["Food", "Drink", "Other"];
const sel = "rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm";

export function CheckReceipt({ n: position, count, eventId, receipt, flags, payers: start, photo, next }: Props) {
  const router = useRouter();
  const [r, setR] = useState(() => normal(receipt));
  const [payers, setPayers] = useState(start);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [firstLines] = useState(receipt.items.length); // lines added after this fade in
  const set = (change: Partial<Receipt>) => setR({ ...r, ...change });
  const setItem = (n: number, change: Partial<LineItem>) => set({ items: r.items.map((it, i) => (i === n ? { ...it, ...change } : it)) });
  const remove = (gone: number[]) => set({ items: r.items.filter((_, i) => !gone.includes(i)) });
  const owner = owners(r.items);
  const wholeOrder = r.items.flatMap((i, n) => (owner[n] === n && isDiscount(i) ? [n] : []));

  const bad = [...r.items.flatMap((i) => [i.price]), r.tax, r.tip, r.total].some((x) => cents(x) === null) || r.items.some((i) => !i.item.trim() || !(i.unit > 0));
  const lineCents = (i: LineItem) => (cents(i.price) ?? 0) * i.unit;
  const allLines = r.items.reduce((sum, i) => sum + lineCents(i), 0);
  const added = allLines + (cents(r.tax) ?? 0) + (cents(r.tip) ?? 0);
  const off = (cents(r.total) ?? 0) - added;
  const blocking = flags.filter((f) => f.severity === "block" && f.code !== "math_error" && f.code !== "missing_payer");
  const needsNote = blocking.length > 0 && !r.review_note?.trim();
  const ready = !bad && !off && !!r.payer && !!r.place.trim() && !needsNote;
  const spot = hover === null ? null : wholeLine(r.items, hover);

  async function run(work: () => Promise<{ ok: boolean; error?: string }>, then: string) {
    setBusy(true);
    setError("");
    const done = await work();
    setBusy(false);
    if (!done.ok) return setError(done.error ?? "Couldn't save changes. Try again.");
    router.push(then);
    router.refresh();
  }
  const go = next ?? at("/event/check", eventId);

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-5">
      <div className="card flex flex-col p-4 lg:col-span-2">
        <p className="flex items-center gap-1.5 text-xs text-slate-600"><Icon name="photo" className="size-4" />{r.image_file ?? "Added manually, no photo"}</p>
        <ReceiptViewer>
          {photo ? (
            <div className="relative mx-auto w-fit">
              <img src={photo} alt={`Receipt from ${r.place}`} className="block max-h-[70vh] w-auto" />
              {spot && (
                <span className="pointer-events-none absolute rounded-sm bg-yellow-400/45 mix-blend-multiply transition-all duration-150"
                  style={{ top: `calc(${spot[0]! * 100}% - 1.5px)`, height: `calc(${(spot[1]! - spot[0]!) * 100}% + 3px)`, left: `calc(${spot[2]! * 100}% - 1.5px)`, width: `calc(${(spot[3]! - spot[2]!) * 100}% + 3px)` }} />
              )}
            </div>
          ) : <p className="p-6 text-center text-sm text-slate-600">No photo for this receipt.</p>}
        </ReceiptViewer>
      </div>
      <div className="card lg:col-span-3">
        <div className="grid gap-3 px-5 pt-5 sm:grid-cols-3">
          <p className="eyebrow sm:col-span-3">Receipt {position + 1} of {count}</p>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="place">Store</label>
            <Input id="place" value={r.place} onChange={(e) => set({ place: e.target.value })} aria-invalid={!r.place.trim() || undefined} />
          </div>
          <div>
            <label className="label" htmlFor="rdate">Date</label>
            <Input id="rdate" type="date" className="num" value={r.date} onChange={(e) => set({ date: e.target.value })} />
          </div>
          <div className="flex items-center gap-2 text-sm sm:col-span-3">
            <span className="text-slate-600">Payer</span>
            <PayerSelect value={r.payer ?? ""} payers={payers} invalid={!r.payer} onChange={(p) => set({ payer: p })}
              onAdd={(n) => { const all = [...payers.filter((p) => p !== CLUB_CARD), n]; setPayers([...all, CLUB_CARD]); patchEvent(eventId, { payers: all }); }} />
            {off === 0 && !bad ? <Badge variant="green" className="ms-auto"><Icon name="check" className="size-3" />Matches</Badge>
              : <Badge variant="red" className="ms-auto"><Icon name="warn" className="size-3" />{bad ? "Complete the highlighted fields" : `${money(Math.abs(off) / 100)} ${off > 0 ? "short" : "over"}`}</Badge>}
          </div>
        </div>
        <div className="mt-4">
          <table className="tbl w-full table-fixed [&_td]:px-2 [&_th]:px-2 [&_td:first-child]:ps-5 [&_th:first-child]:ps-5">
            <colgroup><col /><col className="w-24" /><col className="w-14" /><col className="w-24" /><col className="w-20" /><col className="w-12" /></colgroup>
            <thead><tr><th>Item</th><th>Category</th><th>Qty</th><th>Price paid</th><th>Exclude</th><th><span className="sr-only">Remove</span></th></tr></thead>
            <tbody>
              {r.items.map((it, n) => {
                if (owner[n] !== n || isDiscount(it)) return null; // discounts show in the Discount column or under the totals
                const offs = r.items.flatMap((d, k) => (k !== n && owner[k] === n ? [k] : []));
                const offCents = offs.reduce((sum, k) => sum + (cents(r.items[k]!.price) ?? 0), 0);
                return (
                <tr key={n} className={`${n >= firstLines ? "enter-row" : ""} ${it.returned ? "bg-slate-100 [&_.input]:border-slate-200 [&_.input]:bg-slate-100 [&_.input]:text-slate-400 [&_.input]:line-through [&_.input_input]:line-through [&_select]:border-slate-200 [&_select]:bg-slate-100 [&_select]:text-slate-400" : [n, ...offs].some((k) => lineBad(r.items[k]!)) ? "bg-red-50" : hover === n && it.spot ? "bg-sky-50" : ""}`}
                  onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(n)}>
                  <td>
                    <div className={`input mt-0 flex items-center gap-2 py-0 pe-1.5 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25 ${it.item.trim() ? "" : "input-error"}`}>
                      <input className="min-w-0 flex-1 bg-transparent py-1.5 outline-none" title={it.item} value={it.item} aria-label="Item" aria-invalid={!it.item.trim() || undefined} onChange={(e) => setItem(n, { item: e.target.value })} />
                      {offs.map((k) => <DiscountTag key={k} line={r.items[k]!} onChange={(price) => (price === null ? remove([k]) : setItem(k, { price }))} />)}
                    </div>
                  </td>
                  <td>
                    <select className={`${sel} w-full`} aria-label="Category" value={it.category} onChange={(e) => setItem(n, { category: e.target.value as LineItem["category"] })}>
                      {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </td>
                  <td><Input className={`num mt-0 w-full py-1.5 ${it.unit > 0 ? "" : "input-error"}`} inputMode="numeric" value={it.unit ? String(it.unit) : ""} aria-label="Quantity" aria-invalid={!(it.unit > 0) || undefined}
                    onChange={(e) => setItem(n, { unit: Number(e.target.value.replace(/\D/g, "")) })} /></td>
                  <td><PaidInput price={it.price} unit={it.unit} offCents={offCents} onChange={(price) => setItem(n, { price })} /></td>
                  <td><input type="checkbox" className="size-4" aria-label="Exclude this line" checked={it.returned} onChange={(e) => setItem(n, { returned: e.target.checked })} /></td>
                  <td>
                    <button className="icon-btn-danger" aria-label="Remove line" disabled={r.items.length === 1}
                      onClick={() => remove([n, ...offs])}><Icon name="trash" className="size-4" /></button>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3">
          <Button variant="link" type="button" onClick={() => set({ items: [...r.items, { category: "Other", item: "", unit: 0, price: "", returned: false }] })}>
            <Icon name="plus" className="size-4" />Add item
          </Button>
        </div>
        <div className="border-t border-slate-100 px-5 py-4">
          <dl className="ms-auto max-w-72 space-y-1.5 text-sm">
            <div className="flex items-center justify-between"><dt className="text-slate-500">Items total</dt><dd className="num font-medium">{money((allLines - wholeOrder.reduce((sum, k) => sum + lineCents(r.items[k]!), 0)) / 100)}</dd></div>
            {wholeOrder.map((k) => (
              <div key={k} className="flex items-center justify-between gap-2 text-emerald-700">
                <dt className="flex min-w-0 items-center gap-1.5"><Icon name="tag" className="size-3.5 shrink-0" /><span className="truncate">{r.items[k]!.item} on all items</span>
                  <button type="button" className="text-slate-400 hover:text-red-700" aria-label={`Remove ${r.items[k]!.item}`} onClick={() => remove([k])}><Icon name="x" className="size-3" /></button></dt>
                <dd><Input className={`num mt-0 w-28 border-emerald-200 py-1 text-right text-emerald-800 ${cents(r.items[k]!.price) === null ? "input-error" : ""}`} inputMode="decimal" aria-label={`${r.items[k]!.item} amount`}
                  value={r.items[k]!.price} onChange={(e) => setItem(k, { price: e.target.value })} /></dd>
              </div>
            ))}
            {(["tax", "tip", "total"] as const).map((k) => (
              <div key={k} className="flex items-center justify-between">
                <dt className="text-slate-500"><label htmlFor={k}>{{ tax: "Tax", tip: "Tip", total: "Receipt total" }[k]}</label></dt>
                <dd><Input id={k} className={`num mt-0 w-28 py-1 text-right ${cents(r[k]) === null ? "input-error" : ""}`} inputMode="decimal" value={r[k]} onChange={(e) => set({ [k]: e.target.value })} /></dd>
              </div>
            ))}
          </dl>
          {off !== 0 && !bad && (
            <p className="note-red mt-3 flex items-start gap-2.5">
              <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
              <span>{money(Math.abs(off) / 100)} {off > 0 ? "missing" : "over total"}. Items, tax and tip add up to {money(added / 100)}, the receipt shows {money(r.total)}.</span>
            </p>
          )}
          {flags.filter((f) => !["math_error", "missing_payer"].includes(f.code)).map((f) => (
            <p key={f.code + f.message} className={`${f.severity === "block" ? "note-amber" : "note-gray"} mt-3 flex items-start gap-2.5`}>
              <Icon name="warn" className="mt-0.5 size-4 shrink-0" /><span>{f.message}</span>
            </p>
          ))}
          {blocking.length > 0 && (
            <div className="mt-3">
              <label className="label" htmlFor="note">Why is this receipt okay to approve?</label>
              <Input id="note" value={r.review_note ?? ""} placeholder="For example, two orders on the same day" onChange={(e) => set({ review_note: e.target.value })} />
            </div>
          )}
        </div>
        {error && <p className="note-red mx-5 mb-3 flex items-start gap-2.5"><Icon name="alert" className="mt-0.5 size-4 shrink-0" /><span>{error}</span></p>}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
          <button className="btn-quiet" type="button" disabled={busy}
            onClick={() => run(() => saveReceipt(eventId, { ...r, status: "rejected" }), go)}>Exclude receipt</button>
          <div className="flex flex-wrap items-center justify-end gap-3">
            {!ready && <span className="text-sm text-slate-600">
              {!r.payer ? "Select a payer first" : bad ? "Complete the highlighted fields first" : off ? "Fix the amounts first" : needsNote ? "Add a note explaining this receipt first" : "Type the store name first"}
            </span>}
            <Button variant="primary" type="button" disabled={!ready || busy}
              onClick={() => run(() => acceptReceipt(eventId, normal(r)), go)}>
              {busy && <Icon name="spin" className="size-4 animate-spin" />}Accept
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The hovered line's box, stretched to the receipt's full printed width so the price is in it too. */
function wholeLine(items: LineItem[], n: number) {
  const box = items[n]?.spot;
  if (!box) return null;
  const all = items.flatMap((i) => (i.spot ? [i.spot] : []));
  return [box[0]!, box[1]!, Math.min(...all.map((b) => b[2]!)), Math.max(...all.map((b) => b[3]!))];
}

const FEE = /\b(CRV|DEPOSIT|DEP|BAG|FEE)\b/i;
const isDiscount = (i: LineItem) => (cents(i.price) ?? 0) < 0;

/** The line each line belongs to: itself, or for a discount printed under an item, that item
 * (skipping a deposit or fee line in between). Same rule as the API's Receipt.owners. */
function owners(items: LineItem[]) {
  let last = -1, item = -1;
  return items.map((i, n) => {
    if (i.for_item_above && isDiscount(i) && last >= 0) return item >= 0 ? item : last;
    last = n;
    if (!FEE.test(`${i.item} ${i.printed ?? ""}`)) item = n;
    return n;
  });
}

/** A discount under an item, as a green tag inside the item box. Click to change the amount; empty removes it. */
function DiscountTag({ line, onChange }: { line: LineItem; onChange: (price: string | null) => void }) {
  const [editing, setEditing] = useState(false);
  const amount = line.price.replace(/^-/, "");
  if (!editing) return (
    <button type="button" className="badge-green shrink-0 hover:bg-emerald-100" title={`${line.item}. Click to change.`} aria-label={`${line.item} amount`} onClick={() => setEditing(true)}>
      <Icon name="tag" className="size-3" />−${amount}
    </button>
  );
  return (
    <span className="badge-green shrink-0">−$
      <input autoFocus className="num w-14 bg-transparent outline-none" inputMode="decimal" aria-label={`${line.item} amount`} value={amount}
        onChange={(e) => onChange(e.target.value.trim() ? `-${e.target.value.replace(/^[-−]/, "")}` : null)}
        onBlur={() => setEditing(false)} onKeyDown={(e) => e.key === "Enter" && setEditing(false)} />
    </span>
  );
}

/** The price paid for one unit: the item's price minus its discounts. Typing here keeps the discount and changes the price. */
function PaidInput({ price, unit, offCents, onChange }: { price: string; unit: number; offCents: number; onChange: (price: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const per = Math.max(unit, 1);
  const shown = offCents && cents(price) !== null ? fromCents(((cents(price) ?? 0) * per + offCents) / per) : price;
  const typed = draft ?? shown;
  return (
    <Input className={`num mt-0 w-full py-1.5 ${cents(typed) === null ? "input-error" : ""}`} inputMode="decimal" value={typed} aria-label="Price paid"
      onChange={(e) => {
        setDraft(e.target.value);
        const c = cents(e.target.value);
        if (c !== null) onChange(offCents ? fromCents((c * per - offCents) / per) : e.target.value);
      }}
      onBlur={() => setDraft(null)} />
  );
}

const lineBad = (i: LineItem) => !i.item.trim() || !(i.unit > 0) || cents(i.price) === null;

/** Amounts as the API keeps them: "12.5" -> "12.50". */
const normal = (r: Receipt): Receipt => ({
  ...r, tax: fromCents(cents(r.tax)!), tip: fromCents(cents(r.tip)!), total: fromCents(cents(r.total)!),
  items: r.items.map((i) => ({ ...i, item: i.item.trim(), price: fromCents(cents(i.price)!) })),
});

export const RECEIPT_LOOK: Record<Receipt["status"], { icon: string; label: string; cls: string }> = {
  drafted: { icon: "hourglass", label: "Needs review", cls: "bg-amber-50 text-amber-700" },
  approved: { icon: "check-circle", label: "Accepted", cls: "bg-emerald-50 text-emerald-700" },
  posted: { icon: "check-circle", label: "In your sheet", cls: "bg-emerald-50 text-emerald-700" },
  rejected: { icon: "no-symbol", label: "Excluded", cls: "bg-red-50 text-red-700" },
};

function StatusDot({ status }: { status: Receipt["status"] }) {
  const look = RECEIPT_LOOK[status];
  return <span className={`grid size-6 shrink-0 place-content-center rounded-full ${look.cls}`} title={look.label}><Icon name={look.icon} className="size-4" /><span className="sr-only">{look.label}</span></span>;
}

/** Previous, next, and a menu of every receipt with its status as a colored icon. */
export function ReceiptNav({ eventId, receipts, current }: { eventId: string; receipts: Receipt[]; current: number | null }) {
  const [open, setOpen] = useState(false);
  const link = (n: number) => at("/event/check", eventId, `&r=${receipts[(n + receipts.length) % receipts.length]!.receipt_id}`);
  const name = (r: Receipt, n: number) => `${n + 1} of ${receipts.length}: ${r.place || "Added manually"}`;
  const here = current === null ? null : receipts[current]!;
  return (
    <div className="relative flex items-center gap-2" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      {current !== null && <Button variant="secondary" className="px-2.5" asChild><Link href={link(current - 1)} aria-label="Previous receipt"><Icon name="chev-left" className="size-4" /></Link></Button>}
      <button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}
        className="flex min-w-72 items-center gap-2.5 rounded-ui border border-slate-300 bg-white py-1.5 ps-2 pe-3 text-left text-sm hover:border-slate-400">
        {here ? <><StatusDot status={here.status} /><span className="flex-1 truncate">{name(here, current!)}</span></> : <span className="flex-1 ps-1">All receipts</span>}
        <Icon name="chevron-down" className={`size-4 text-slate-500 transition ${open ? "-rotate-180" : ""}`} />
      </button>
      {current !== null && <Button variant="secondary" className="px-2.5" asChild><Link href={link(current + 1)} aria-label="Next receipt"><Icon name="chev-right" className="size-4" /></Link></Button>}
      {open && (
        <>
          <button type="button" aria-label="Close" className="fixed inset-0 z-10 cursor-default" onClick={() => setOpen(false)} />
          <ul role="listbox" className="enter-menu absolute end-0 top-full z-20 mt-1 max-h-80 w-full min-w-80 overflow-auto rounded-ui border border-slate-200 bg-white py-1 shadow-card">
            {receipts.map((r, n) => (
              <li key={r.receipt_id} role="option" aria-selected={n === current}>
                <Link href={link(n)} onClick={() => setOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 text-sm hover:bg-slate-50 ${n === current ? "bg-slate-50 font-medium" : ""}`}>
                  <StatusDot status={r.status} /><span className="flex-1 truncate">{name(r, n)}</span>
                  <span className="text-xs text-slate-500">{RECEIPT_LOOK[r.status].label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
