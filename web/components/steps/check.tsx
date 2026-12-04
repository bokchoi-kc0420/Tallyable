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
import { PayerSelect } from "@/components/steps/payer-select";
import type { Flag, LineItem, Receipt } from "@/lib/api";
import { at, cents, CLUB_CARD, fromCents } from "@/lib/event-steps";
import { money } from "@/lib/format";

type Props = { eventId: string; receipt: Receipt; flags: Flag[]; payers: string[]; photo: string | null; next: string | null };
const CATEGORIES: LineItem["category"][] = ["Food", "Drink", "Other"];
const sel = "rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm";

export function CheckReceipt({ eventId, receipt, flags, payers: start, photo, next }: Props) {
  const router = useRouter();
  const [r, setR] = useState(() => normal(receipt));
  const [payers, setPayers] = useState(start);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (change: Partial<Receipt>) => setR({ ...r, ...change });
  const setItem = (n: number, change: Partial<LineItem>) => set({ items: r.items.map((it, i) => (i === n ? { ...it, ...change } : it)) });

  const bad = [...r.items.flatMap((i) => [i.price]), r.tax, r.tip, r.total].some((x) => cents(x) === null) || r.items.some((i) => !i.item.trim() || !(i.unit > 0));
  const itemsTotal = r.items.reduce((sum, i) => sum + (cents(i.price) ?? 0) * i.unit, 0);
  const added = itemsTotal + (cents(r.tax) ?? 0) + (cents(r.tip) ?? 0);
  const off = (cents(r.total) ?? 0) - added;
  const blocking = flags.filter((f) => f.severity === "block" && f.code !== "math_error" && f.code !== "missing_payer");
  const needsNote = blocking.length > 0 && !r.review_note?.trim();
  const ready = !bad && !off && !!r.payer && !!r.place.trim() && !needsNote;
  const leftOut = r.items.filter((i) => i.returned).reduce((s, i) => s + (cents(i.price) ?? 0) * i.unit, 0);
  const counted = (cents(r.total) ?? 0) - leftOut;

  async function run(work: () => Promise<{ ok: boolean; error?: string }>, then: string) {
    setBusy(true);
    setError("");
    const done = await work();
    setBusy(false);
    if (!done.ok) return setError(done.error ?? "That did not save.");
    router.push(then);
    router.refresh();
  }
  const go = next ?? at("/event/check", eventId);

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-5">
      <div className="card p-4 lg:col-span-2">
        <p className="flex items-center gap-1.5 text-xs text-slate-600"><Icon name="photo" className="size-4" />{r.image_file ?? "Typed by hand, no photo"}</p>
        <div className="mt-3 rounded-ui bg-slate-100 p-3">
          {photo ? <img src={photo} alt={`Receipt from ${r.place}`} className="mx-auto max-h-[70vh] w-auto" />
            : <p className="p-6 text-center text-sm text-slate-600">No photo for this receipt.</p>}
        </div>
      </div>
      <div className="card lg:col-span-3">
        <div className="grid gap-3 px-5 pt-5 sm:grid-cols-3">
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
              : <Badge variant="red" className="ms-auto"><Icon name="warn" className="size-3" />{bad ? "Fix the red boxes" : `${money(Math.abs(off) / 100)} ${off > 0 ? "short" : "over"}`}</Badge>}
          </div>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="tbl">
            <thead><tr><th>Item</th><th>Category</th><th>Qty</th><th>Price</th><th>Leave out</th><th><span className="sr-only">Remove</span></th></tr></thead>
            <tbody>
              {r.items.map((it, n) => (
                <tr key={n} className={it.returned ? "text-slate-400" : undefined}>
                  <td><Input className="mt-0 min-w-40 py-1.5" value={it.item} aria-label="Item" aria-invalid={!it.item.trim() || undefined} onChange={(e) => setItem(n, { item: e.target.value })} /></td>
                  <td>
                    <select className={sel} aria-label="Category" value={it.category} onChange={(e) => setItem(n, { category: e.target.value as LineItem["category"] })}>
                      {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </td>
                  <td><Input className="num mt-0 w-16 py-1.5" inputMode="numeric" value={String(it.unit)} aria-label="Quantity" aria-invalid={!(it.unit > 0) || undefined}
                    onChange={(e) => setItem(n, { unit: Number(e.target.value.replace(/\D/g, "")) })} /></td>
                  <td><Input className={`num mt-0 w-24 py-1.5 ${cents(it.price) === null ? "input-error" : ""}`} inputMode="decimal" value={it.price} aria-label="Price"
                    onChange={(e) => setItem(n, { price: e.target.value })} /></td>
                  <td><input type="checkbox" className="size-4" aria-label="Leave this line out" checked={it.returned} onChange={(e) => setItem(n, { returned: e.target.checked })} /></td>
                  <td>
                    <button className="icon-btn-danger" aria-label="Remove line" disabled={r.items.length === 1}
                      onClick={() => set({ items: r.items.filter((_, i) => i !== n) })}><Icon name="trash" className="size-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3">
          <Button variant="link" type="button" onClick={() => set({ items: [...r.items, { category: "Other", item: "", unit: 1, price: "0.00", returned: false }] })}>
            <Icon name="plus" className="size-4" />Add a line
          </Button>
        </div>
        <div className="border-t border-slate-100 px-5 py-4">
          <dl className="ms-auto max-w-72 space-y-1.5 text-sm">
            <div className="flex items-center justify-between"><dt className="text-slate-500">Items total</dt><dd className="num font-medium">{money(itemsTotal / 100)}</dd></div>
            {(["tax", "tip", "total"] as const).map((k) => (
              <div key={k} className="flex items-center justify-between">
                <dt className="text-slate-500"><label htmlFor={k}>{{ tax: "Tax", tip: "Tip", total: "Receipt shows" }[k]}</label></dt>
                <dd><Input id={k} className={`num mt-0 w-28 py-1 text-right ${cents(r[k]) === null ? "input-error" : ""}`} inputMode="decimal" value={r[k]} onChange={(e) => set({ [k]: e.target.value })} /></dd>
              </div>
            ))}
          </dl>
          {off !== 0 && !bad && (
            <p className="note-red mt-3 flex items-start gap-2.5">
              <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
              <span>{money(Math.abs(off) / 100)} {off > 0 ? "missing" : "too much"}. Items, tax and tip add up to {money(added / 100)}, the receipt shows {money(r.total)}.</span>
            </p>
          )}
          {flags.filter((f) => !["math_error", "missing_payer"].includes(f.code)).map((f) => (
            <p key={f.code + f.message} className={`${f.severity === "block" ? "note-amber" : "note-gray"} mt-3 flex items-start gap-2.5`}>
              <Icon name="warn" className="mt-0.5 size-4 shrink-0" /><span>{f.message}</span>
            </p>
          ))}
          {blocking.length > 0 && (
            <div className="mt-3">
              <label className="label" htmlFor="note">Why is this receipt fine?</label>
              <Input id="note" value={r.review_note ?? ""} placeholder="For example, two orders on the same day" onChange={(e) => set({ review_note: e.target.value })} />
            </div>
          )}
        </div>
        {error && <p className="note-red mx-5 mb-3 flex items-start gap-2.5"><Icon name="alert" className="mt-0.5 size-4 shrink-0" /><span>{error}</span></p>}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
          <Button className="text-slate-600" variant="link" type="button" disabled={busy}
            onClick={() => run(() => saveReceipt(eventId, { ...r, status: "rejected" }), go)}>Leave this receipt out</Button>
          <div className="flex flex-wrap items-center justify-end gap-3">
            <span className="num text-sm text-slate-600">
              {!r.payer ? "Select a payer first" : off || bad ? "Fix the amounts first" : needsNote ? "Write why it is fine first"
                : r.payer === CLUB_CARD ? "Club card, so nobody is owed for this" : `Adds ${money(counted / 100)} to what ${r.payer.split(" ")[0]} is owed`}
            </span>
            <Button variant="primary" type="button" disabled={!ready || busy}
              onClick={() => run(() => acceptReceipt(eventId, normal(r)), go)}>
              {busy && <Icon name="spin" className="size-4 animate-spin" />}{next ? "Accept and go to next" : "Accept receipt"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Amounts as the API keeps them: "12.5" -> "12.50". */
const normal = (r: Receipt): Receipt => ({
  ...r, tax: fromCents(cents(r.tax)!), tip: fromCents(cents(r.tip)!), total: fromCents(cents(r.total)!),
  items: r.items.map((i) => ({ ...i, item: i.item.trim(), price: fromCents(cents(i.price)!) })),
});

export function ReceiptNav({ eventId, receipts, current }: { eventId: string; receipts: Receipt[]; current: number }) {
  const router = useRouter();
  const link = (n: number) => at("/event/check", eventId, `&r=${receipts[(n + receipts.length) % receipts.length]!.receipt_id}`);
  const tag = (r: Receipt) => ({ drafted: "", approved: " (accepted)", posted: " (in your sheet)", rejected: " (left out)" })[r.status];
  return (
    <div className="flex items-center gap-2">
      <Button variant="secondary" className="px-2.5" asChild><Link href={link(current - 1)} aria-label="Previous receipt"><Icon name="chev-left" className="size-4" /></Link></Button>
      <select className="rounded-ui border border-slate-300 bg-white px-3 py-2 text-sm" aria-label="Jump to receipt" value={current}
        onChange={(e) => router.push(link(Number(e.target.value)))}>
        {receipts.map((r, n) => <option key={r.receipt_id} value={n}>{n + 1} of {receipts.length}: {r.place || "Typed by hand"}{tag(r)}</option>)}
      </select>
      <Button variant="secondary" className="px-2.5" asChild><Link href={link(current + 1)} aria-label="Next receipt"><Icon name="chev-right" className="size-4" /></Link></Button>
    </div>
  );
}
