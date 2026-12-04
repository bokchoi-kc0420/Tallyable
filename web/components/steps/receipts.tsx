"use client";
// Add receipts: pick files, say who paid, read them one at a time. Files of one order are combined first.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { patchEvent, readReceipt, removeReceipt, typeReceipt } from "@/app/(club)/event/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { PayerSelect } from "@/components/steps/payer-select";
import type { EventDoc } from "@/lib/api";
import { at, CLUB_CARD, decided, payerOptions } from "@/lib/event-steps";
import { money } from "@/lib/format";
import { groupKey, sameOrders, type Staged } from "@/lib/same-order";

type Row = Staged & { error?: string; reading?: boolean };
const label = (r: Row) => r.files.map((f) => f.name).join(" + ");
let counter = 0;

export function ReceiptsStep({ event }: { event: EventDoc }) {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [payers, setPayers] = useState(payerOptions(event));
  const [busy, setBusy] = useState(false);
  const groups = sameOrders(rows, dismissed);
  const inGroup = new Set(groups.flat().map((r) => r.key));
  const missing = rows.filter((r) => !r.payer);
  const failed = rows.filter((r) => r.error);
  const read = event.receipts;

  const setRow = (key: string, change: Partial<Row>) => setRows((all) => all.map((r) => (r.key === key ? { ...r, ...change } : r)));
  const addFiles = (list: FileList | null) => {
    const fresh = [...(list ?? [])].map((f) => ({ key: `f${++counter}`, files: [f], payer: "" }));
    setRows((all) => [...all, ...fresh]);
  };
  const combine = (keys: string[]) => {
    const parts = rows.filter((r) => keys.includes(r.key));
    if (parts.length < 2) return;
    const merged = { key: `f${++counter}`, files: parts.flatMap((r) => r.files), payer: parts.find((r) => r.payer)?.payer ?? "" };
    setRows((all) => [...all.filter((r) => !keys.includes(r.key)), merged]);
    setPicked([]);
  };
  const addPayer = async (name: string) => {
    const next = [...payers.filter((p) => p !== CLUB_CARD), name, CLUB_CARD];
    setPayers(next);
    await patchEvent(event.id, { payers: next.filter((p) => p !== CLUB_CARD) });
  };

  async function readAll() {
    setBusy(true);
    for (const r of rows.filter((x) => x.payer)) {
      setRow(r.key, { reading: true, error: undefined });
      const form = new FormData();
      r.files.forEach((f) => form.append("files", f));
      form.append("payer", r.payer);
      const done = await readReceipt(event.id, form);
      if (done.ok) setRows((all) => all.filter((x) => x.key !== r.key));
      else setRow(r.key, { reading: false, error: done.error });
      router.refresh();
    }
    setBusy(false);
  }

  const toCheck = read.filter((r) => !decided(r)).length;
  const reading = rows.findIndex((r) => r.reading);
  const head = rows.length
    ? reading >= 0 ? ["Reading your receipts", `Reading ${label(rows[reading]!)}. Keep this page open.`]
      : missing.length ? [`${missing.length} file${missing.length === 1 ? " needs" : "s need"} a payer`, "Select one in the Payer column."]
        : groups.length ? [`${rows.length} files, ${groups.length} possible same order${groups.length === 1 ? "" : "s"}`, "Combine each group that is one order, so its total is counted once."]
          : [`All ${rows.length} file${rows.length === 1 ? " has" : "s have"} a payer`, "Press Read receipts to start."]
    : read.length ? [`${read.length} receipt${read.length === 1 ? "" : "s"} read`, toCheck ? `${toCheck} to check.` : "All of them are checked."]
      : ["No receipts yet", "Add a file to start. Select a payer for each one."];

  return (
    <div className="mt-6 max-w-4xl space-y-4">
      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-ui border-2 border-dashed border-slate-300 bg-white p-8 text-center hover:border-accent" htmlFor="files">
        <Icon name="upload" className="size-7 text-slate-400" />
        <span className="text-sm font-medium text-slate-900">{rows.length || read.length ? "Add more files" : "Drop receipt files here"}</span>
        <span className="text-xs text-slate-600">Photos, screenshots or PDFs, up to 15 MB each</span>
        <input className="sr-only" id="files" type="file" multiple accept="image/*,.pdf,.heic" disabled={busy}
          onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
      </label>

      {rows.length > 0 && (
        <div className="card">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
            <h2 className="h2">{rows.length} file{rows.length === 1 ? "" : "s"} to read</h2>
            <div className="flex items-center gap-2 text-sm">
              <label className="text-slate-600" htmlFor="payer-all">Same payer for all</label>
              <PayerSelect id="payer-all" value="" payers={payers} onAdd={addPayer}
                onChange={(p) => setRows((all) => all.map((r) => ({ ...r, payer: p })))} />
            </div>
          </div>
          {picked.length >= 2 && (
            <div className="mx-5 mt-3 flex flex-wrap items-center justify-between gap-3 rounded-ui border border-accent/30 bg-sky-50 px-4 py-2.5 text-sm">
              <span className="font-medium text-ink">{picked.length} files selected</span>
              <span className="flex items-center gap-2">
                <label className="text-slate-600" htmlFor="payer-bulk">Payer</label>
                <PayerSelect id="payer-bulk" value="" payers={payers} onAdd={addPayer}
                  onChange={(p) => setRows((all) => all.map((r) => (picked.includes(r.key) ? { ...r, payer: p } : r)))} />
              </span>
            </div>
          )}
          <div className="mt-3 overflow-x-auto">
            <table className="tbl">
              <thead><tr><th className="w-8"><span className="sr-only">Select</span></th><th>File</th><th>Payer</th><th>Status</th><th><span className="sr-only">Remove</span></th></tr></thead>
              {groups.map((g) => (
                <tbody key={groupKey(g)}>
                  <tr aria-hidden="true"><td className="!p-0 h-2 bg-canvas" colSpan={5} /></tr>
                  <tr className="bg-amber-50/70">
                    <td className="!py-2" colSpan={5}>
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 text-sm font-medium text-amber-900">
                          <Icon name="copy" className="size-4" />Possible same order{" "}
                          <span className="font-normal text-amber-800">{g.length} files</span>
                        </span>
                        <span className="flex items-center gap-3">
                          <Button className="py-1" variant="secondary" type="button" onClick={() => combine(g.map((r) => r.key))}>
                            <Icon name="copy" className="size-4" />Combine
                          </Button>
                          <Button className="text-slate-600" variant="link" type="button" onClick={() => setDismissed([...dismissed, groupKey(g)])}>Keep separate</Button>
                        </span>
                      </div>
                    </td>
                  </tr>
                  {g.map((r) => <FileRow key={r.key} row={r} tint {...{ payers, picked, setPicked, setRow, addPayer, busy }} remove={() => setRows(rows.filter((x) => x.key !== r.key))} />)}
                </tbody>
              ))}
              <tbody>
                {groups.length > 0 && <tr aria-hidden="true"><td className="!p-0 h-2 bg-canvas" colSpan={5} /></tr>}
                {rows.filter((r) => !inGroup.has(r.key)).map((r) => (
                  <FileRow key={r.key} row={r} {...{ payers, picked, setPicked, setRow, addPayer, busy }} remove={() => setRows(rows.filter((x) => x.key !== r.key))} />
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-sm">
            <span className="text-slate-600">Two files are one order, but the app did not catch it? Tick both, then combine.</span>
            <Button className="py-1.5 disabled:opacity-50" variant="secondary" type="button" disabled={picked.length < 2 || busy} onClick={() => combine(picked)}>
              <Icon name="copy" className="size-4" />Combine selected
            </Button>
          </div>
        </div>
      )}

      {failed.map((r) => (
        <div key={r.key} className="note-red note-ic">
          <Icon name="alert" className="size-4" />
          <p className="font-medium">{label(r)} could not be read.</p>
          <p className="mt-1">{r.error}</p>
          <div className="mt-3 flex flex-wrap gap-4">
            <Button className="text-red-800" variant="link" type="button" onClick={() => typeReceipt(event.id, r.payer)}>Type it in by hand</Button>
            <Button className="text-red-800" variant="link" type="button" onClick={() => setRows(rows.filter((x) => x.key !== r.key))}>Remove it</Button>
          </div>
        </div>
      ))}

      {read.length > 0 && (
        <div className="card">
          <div className="px-5 pt-5"><h2 className="h2">Read</h2></div>
          <div className="mt-3 overflow-x-auto">
            <table className="tbl">
              <thead><tr><th>Receipt</th><th>Payer</th><th>Total</th><th>Status</th><th><span className="sr-only">Remove</span></th></tr></thead>
              <tbody>
                {read.map((r) => (
                  <tr key={r.receipt_id}>
                    <td className="font-medium">
                      <Link className="hover:underline" href={at("/event/check", event.id, `&r=${r.receipt_id}`)}>{r.place || "Typed by hand"}</Link>
                      <span className="mt-0.5 block text-xs font-normal text-slate-600">{r.image_file ?? "No photo"}</span>
                    </td>
                    <td>{r.payer ?? "No payer"}</td>
                    <td className="num">{money(r.total)}</td>
                    <td>{statusBadge(r.status)}</td>
                    <td>
                      <button className="icon-btn-danger" aria-label={`Remove ${r.place}`} disabled={busy}
                        onClick={async () => { await removeReceipt(event.id, r.receipt_id); router.refresh(); }}>
                        <Icon name="trash" className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card flex flex-wrap items-center justify-between gap-4 border-slate-300 p-5">
        <div className="min-w-0">
          <p className="font-semibold text-ink">{head[0]}</p>
          <p className="mt-0.5 text-sm text-slate-600">{head[1]}</p>
        </div>
        {rows.length > 0 || !read.length ? (
          <Button variant="primary" type="button" disabled={!rows.length || missing.length > 0 || busy} onClick={readAll}>
            {busy && <Icon name="spin" className="size-4 animate-spin" />}Read receipts
          </Button>
        ) : (
          <Button variant="primary" asChild>
            <Link href={at("/event/check", event.id)}>{toCheck ? `Check ${toCheck} receipt${toCheck === 1 ? "" : "s"}` : "Review the checks"}</Link>
          </Button>
        )}
      </div>
      <Button variant="link" type="button" onClick={() => typeReceipt(event.id)}>
        <Icon name="pencil" className="size-4" />Enter a receipt manually
      </Button>
    </div>
  );
}

function statusBadge(status: string) {
  if (status === "drafted") return <Badge variant="blue"><Icon name="clock" className="size-3" />Needs review</Badge>;
  if (status === "rejected") return <Badge variant="gray">Left out</Badge>;
  if (status === "posted") return <Badge variant="green"><Icon name="check" className="size-3" />In your sheet</Badge>;
  return <Badge variant="green"><Icon name="check" className="size-3" />Checked</Badge>;
}

type RowProps = {
  row: Row; tint?: boolean; payers: string[]; picked: string[]; busy: boolean; setPicked: (k: string[]) => void;
  setRow: (key: string, change: Partial<Row>) => void; addPayer: (name: string) => void; remove: () => void;
};

function FileRow({ row, tint, payers, picked, busy, setPicked, setRow, addPayer, remove }: RowProps) {
  const on = picked.includes(row.key);
  return (
    <tr className={tint ? "bg-amber-50/30" : undefined}>
      <td className="w-8">
        <input className="size-4" type="checkbox" aria-label={`Select ${label(row)}`} checked={on} disabled={busy}
          onChange={() => setPicked(on ? picked.filter((k) => k !== row.key) : [...picked, row.key])} />
      </td>
      <td className="font-medium">
        <span className="flex items-center gap-2">
          <Icon name={row.files[0]!.type === "application/pdf" ? "file" : "photo"} className="size-4 text-slate-400" />{label(row)}
        </span>
      </td>
      <td><PayerSelect value={row.payer} payers={payers} onAdd={addPayer} invalid={!row.payer} onChange={(p) => setRow(row.key, { payer: p })} /></td>
      <td>
        {row.reading ? <Badge variant="blue"><Icon name="spin" className="size-3 animate-spin" />Reading</Badge>
          : row.error ? <Badge variant="red"><Icon name="alert" className="size-3" />Could not read</Badge>
            : row.payer ? <Badge variant="gray"><Icon name="clock" className="size-3" />Ready</Badge>
              : <Badge variant="red"><Icon name="alert" className="size-3" />Needs a payer</Badge>}
      </td>
      <td><button className="icon-btn-danger" aria-label="Remove file" disabled={busy} onClick={remove}><Icon name="trash" className="size-4" /></button></td>
    </tr>
  );
}
