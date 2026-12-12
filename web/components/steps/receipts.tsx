"use client";
// Add receipts: each file is read the moment it is added, a few at a time, and stays in the list with its status.
// Receipts with the same store and date may be one order: combine reads them again as one.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { combineReceipts, patchEvent, readReceipt, removeReceipt, saveReceipt, typeReceipt } from "@/app/(club)/event/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { PayerSelect } from "@/components/steps/payer-select";
import type { EventDoc, Receipt } from "@/lib/api";
import { at, CLUB_CARD, decided, payerOptions } from "@/lib/event-steps";
import { money } from "@/lib/format";
import { groupKey, sameOrders } from "@/lib/same-order";

const AT_ONCE = 4; // reads at the same time
type Pending = { key: string; file: File; payer: string; error?: string; reading?: boolean; doneId?: string };
let counter = 0;

export function ReceiptsStep({ event }: { event: EventDoc }) {
  const router = useRouter();
  const [pending, setPending] = useState<Pending[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [payers, setPayers] = useState(payerOptions(event));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const running = useRef(new Set<string>());

  const read = event.receipts;
  const ids = new Set(read.map((r) => r.receipt_id));
  const waiting = pending;
  const queue = waiting.filter((p) => !p.error && !p.doneId);
  const groups = sameOrders(read, dismissed);
  const inGroup = new Set(groups.flat().map((r) => r.receipt_id));
  const noPayer = read.filter((r) => !decided(r) && !r.payer).length;
  const toCheck = read.filter((r) => !decided(r)).length;
  const setRow = (key: string, change: Partial<Pending>) => setPending((all) => all.map((p) => (p.key === key ? { ...p, ...change } : p)));

  // A read file leaves this list once the saved receipt shows up in its place, so its row never blinks out.
  useEffect(() => {
    setPending((all) => all.filter((p) => !(p.doneId && ids.has(p.doneId))));
  }, [event.receipts]); // eslint-disable-line react-hooks/exhaustive-deps

  // Start reads while fewer than AT_ONCE run. Each read is its own call, under the host's time limit.
  useEffect(() => {
    for (const next of queue) {
      if (running.current.size >= AT_ONCE) return;
      if (running.current.has(next.key)) continue;
      running.current.add(next.key);
      setRow(next.key, { reading: true });
      const form = new FormData();
      form.append("files", next.file);
      form.append("payer", next.payer);
      readReceipt(event.id, form).then((done) => {
        running.current.delete(next.key);
        setRow(next.key, done.ok ? { reading: false, doneId: done.data.receipt_id } : { reading: false, error: done.error });
        router.refresh();
      });
    }
  }, [queue.map((p) => p.key).join()]); // eslint-disable-line react-hooks/exhaustive-deps

  const addPayer = async (name: string) => {
    const next = [...payers.filter((p) => p !== CLUB_CARD), name, CLUB_CARD];
    setPayers(next);
    await patchEvent(event.id, { payers: next.filter((p) => p !== CLUB_CARD) });
  };
  async function act(work: () => Promise<{ ok: boolean; error?: string }>) {
    setBusy(true);
    setError("");
    const done = await work();
    setBusy(false);
    if (!done.ok) setError(done.error ?? "Couldn't save changes. Try again.");
    router.refresh();
  }
  const setPayer = (r: Receipt, payer: string) => act(() => saveReceipt(event.id, { ...r, payer }));
  const payerForAll = async (payer: string) => {
    setPending((all) => all.map((p) => ({ ...p, payer })));
    for (const r of read.filter((x) => !decided(x))) await saveReceipt(event.id, { ...r, payer });
    router.refresh();
  };
  const combine = (list: string[]) => act(async () => { const done = await combineReceipts(event.id, list); setPicked([]); return done; });

  const total = read.length + waiting.length;
  const head = queue.length
    ? [`Reading ${read.length + 1} of ${total}`, "You can assign payers while the rest finish scanning."]
    : !total ? ["No receipts yet", "Upload a receipt to pull in the line items."]
      : groups.length ? [`${groups.length} possible same order${groups.length === 1 ? "" : "s"}`, "Same store and date. Merge any from the same order so you don't double-count the total."]
        : noPayer ? [`${noPayer} receipt${noPayer === 1 ? " needs" : "s need"} a payer`, "Select one in the Payer column."]
          : [`${read.length} receipt${read.length === 1 ? "" : "s"} read`, toCheck ? `${toCheck} need${toCheck === 1 ? "s" : ""} review.` : "All of them are checked."];
  const rowProps = { payers, addPayer, picked, setPicked, busy };

  return (
    <div className="mt-6 max-w-4xl space-y-4">
      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-ui border-2 border-dashed border-slate-300 bg-white p-8 text-center hover:border-accent" htmlFor="files">
        <Icon name="upload" className="size-7 text-slate-400" />
        <span className="text-sm font-medium text-slate-900">{total ? "Add more files" : "Drop receipt files here"}</span>
        <span className="text-xs text-slate-600">Photos, screenshots or PDFs, up to 15 MB each</span>
        <input className="sr-only" id="files" type="file" multiple accept="image/*,.pdf,.heic"
          onChange={(e) => { const files = [...(e.target.files ?? [])]; setPending((all) => [...all, ...files.map((file) => ({ key: `f${++counter}`, file, payer: "" }))]); e.target.value = ""; }} />
      </label>

      {total > 0 && (
        <div className="card">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
            <h2 className="h2">{total} receipt{total === 1 ? "" : "s"}</h2>
            <div className="flex items-center gap-2 text-sm">
              <label className="text-slate-600" htmlFor="payer-all">Same payer for all</label>
              <PayerSelect id="payer-all" value="" payers={payers} onAdd={addPayer} onChange={payerForAll} />
            </div>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="tbl">
              <thead><tr><th className="w-8"><span className="sr-only">Select</span></th><th>Receipt</th><th>Payer</th><th>Total</th><th>Status</th><th><span className="sr-only">Remove</span></th></tr></thead>
              {groups.map((g) => (
                <tbody key={groupKey(g)}>
                  <tr aria-hidden="true"><td className="!p-0 h-2 bg-canvas" colSpan={6} /></tr>
                  <tr className="bg-amber-50/70">
                    <td className="!py-2" colSpan={6}>
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 text-sm font-medium text-amber-900">
                          <Icon name="copy" className="size-4" />Possible same order{" "}
                          <span className="font-normal text-amber-800">{g[0]!.place}, {g.length} receipts</span>
                        </span>
                        <span className="flex items-center gap-3">
                          <Button className="py-1" variant="secondary" type="button" disabled={busy} onClick={() => combine(g.map((r) => r.receipt_id))}>
                            <Icon name="copy" className="size-4" />Combine
                          </Button>
                          <Button className="text-slate-600" variant="link" type="button" onClick={() => setDismissed([...dismissed, groupKey(g)])}>Keep separate</Button>
                        </span>
                      </div>
                    </td>
                  </tr>
                  {g.map((r) => <ReadRow key={r.receipt_id} r={r} eventId={event.id} tint {...rowProps} onPayer={setPayer} onRemove={() => act(() => removeReceipt(event.id, r.receipt_id))} />)}
                </tbody>
              ))}
              <tbody>
                {groups.length > 0 && <tr aria-hidden="true"><td className="!p-0 h-2 bg-canvas" colSpan={6} /></tr>}
                {read.filter((r) => !inGroup.has(r.receipt_id)).map((r) => (
                  <ReadRow key={r.receipt_id} r={r} eventId={event.id} {...rowProps} onPayer={setPayer} onRemove={() => act(() => removeReceipt(event.id, r.receipt_id))} />
                ))}
                {waiting.map((p) => (
                  <tr key={p.key} className="enter-row">
                    <td className="w-8" />
                    <td className="font-medium">
                      <span className="flex items-center gap-2"><Icon name={p.file.type === "application/pdf" ? "file" : "photo"} className="size-4 text-slate-400" />{p.file.name}</span>
                      {p.error && <span className="mt-0.5 block max-w-sm text-xs font-normal whitespace-normal text-red-700">{p.error}</span>}
                    </td>
                    <td><PayerSelect value={p.payer} payers={payers} onAdd={addPayer} onChange={(payer) => setRow(p.key, { payer })} /></td>
                    <td />
                    <td>
                      {p.doneId ? <Badge variant="green"><Icon name="check" className="size-3" />Read</Badge>
                        : p.reading ? <Badge variant="blue"><Icon name="spin" className="size-3 animate-spin" />Reading</Badge>
                        : p.error ? <Badge variant="red"><Icon name="alert" className="size-3" />Could not read</Badge>
                          : <Badge variant="gray"><Icon name="clock" className="size-3" />Waiting</Badge>}
                      {p.error && (
                        <span className="mt-1 flex gap-3 text-xs">
                          <button className="text-accent hover:underline" onClick={() => setRow(p.key, { error: undefined })}>Try again</button>
                          <button className="text-accent hover:underline" onClick={() => typeReceipt(event.id, p.payer)}>Add manually</button>
                        </span>
                      )}
                    </td>
                    <td>{!p.reading && <button className="icon-btn-danger" aria-label="Remove file" onClick={() => setPending((all) => all.filter((x) => x.key !== p.key))}><Icon name="trash" className="size-4" /></button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-sm">
            <span className="text-slate-600">Split across two receipts? Select both to merge them.</span>
            <Button className="py-1.5 disabled:opacity-50" variant="secondary" type="button" disabled={picked.length < 2 || busy} onClick={() => combine(picked)}>
              <Icon name="copy" className="size-4" />Combine selected
            </Button>
          </div>
        </div>
      )}

      {error && <div className="note-red note-ic"><Icon name="alert" className="size-4" /><p>{error}</p></div>}

      <div className="card flex flex-wrap items-center justify-between gap-4 border-slate-300 p-5">
        <div className="min-w-0">
          <p className="font-semibold text-ink">{head[0]}</p>
          <p className="mt-0.5 text-sm text-slate-600">{head[1]}</p>
        </div>
        {queue.length || !toCheck ? (
          <Button variant="primary" type="button" disabled>{queue.length > 0 && <Icon name="spin" className="size-4 animate-spin" />}Check receipts</Button>
        ) : (
          <Button variant="primary" asChild><Link href={at("/event/check", event.id)}>Check {toCheck} receipt{toCheck === 1 ? "" : "s"}</Link></Button>
        )}
      </div>
      <Button variant="link" type="button" onClick={() => typeReceipt(event.id)}>
        <Icon name="pencil" className="size-4" />Add receipt manually
      </Button>
    </div>
  );
}

function statusBadge(r: Receipt) {
  if (r.status === "rejected") return <Badge variant="red"><Icon name="no-symbol" className="size-3" />Excluded</Badge>;
  if (r.status === "posted") return <Badge variant="green"><Icon name="check" className="size-3" />In your sheet</Badge>;
  if (r.status === "approved") return <Badge variant="green"><Icon name="check" className="size-3" />Accepted</Badge>;
  if (!r.payer) return <Badge variant="red"><Icon name="alert" className="size-3" />Needs a payer</Badge>;
  return <Badge variant="amber"><Icon name="hourglass" className="size-3" />Needs review</Badge>;
}

type RowProps = {
  r: Receipt; eventId: string; tint?: boolean; payers: string[]; picked: string[]; busy: boolean; setPicked: (k: string[]) => void;
  addPayer: (name: string) => void; onPayer: (r: Receipt, payer: string) => void; onRemove: () => void;
};

function ReadRow({ r, eventId, tint, payers, picked, busy, setPicked, addPayer, onPayer, onRemove }: RowProps) {
  const on = picked.includes(r.receipt_id);
  const open = !decided(r);
  return (
    <tr className={tint ? "bg-amber-50/30" : undefined}>
      <td className="w-8">
        {open && r.image_hash && (
          <input className="size-4" type="checkbox" aria-label={`Select ${r.place}`} checked={on} disabled={busy}
            onChange={() => setPicked(on ? picked.filter((k) => k !== r.receipt_id) : [...picked, r.receipt_id])} />
        )}
      </td>
      <td className="max-w-xs truncate font-medium">
        <Link className="hover:underline" href={at("/event/check", eventId, `&r=${r.receipt_id}`)}>{r.place || "Added manually"}</Link>
        <span className="mt-0.5 block text-xs font-normal text-slate-600">{r.image_file ?? "No photo"}</span>
      </td>
      <td>
        {open ? <PayerSelect value={r.payer ?? ""} payers={payers} onAdd={addPayer} invalid={!r.payer} onChange={(p) => onPayer(r, p)} />
          : <span>{r.payer ?? "No payer"}</span>}
      </td>
      <td className="num">{money(r.total)}</td>
      <td>{statusBadge(r)}</td>
      <td>
        <button className="icon-btn-danger" aria-label={`Remove ${r.place}`} disabled={busy} onClick={onRemove}><Icon name="trash" className="size-4" /></button>
      </td>
    </tr>
  );
}
