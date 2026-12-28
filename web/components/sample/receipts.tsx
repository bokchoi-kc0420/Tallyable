"use client";
// Sample data for this step (no event picked), one state at a time. Edits live on the page: nothing is uploaded or saved.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/icon";
import { PayerSelect } from "@/components/steps/payer-select";
import { StepBar } from "@/components/step-bar";
import { CLUB_CARD } from "@/lib/event-steps";
import { combineRows, isEdited, isSampleFile, plural, type Row, segments, startRows, summarize, unitOf } from "@/lib/sample-receipts";
import { useFocusNext } from "@/lib/use-focus-next";

let added = 0;

/** Render with `key={state}`, so edits reset when the state changes. */
export function SampleAddReceipts({ state }: { state: string }) {
  const router = useRouter();
  const [rows, setRows] = useState(() => startRows(state));
  const [payers, setPayers] = useState(["Maya Patel", "Jamie Chen", CLUB_CARD]);
  const [bulkPayer, setBulkPayer] = useState("Maya Patel");
  const [said, setSaid] = useState(""); // the last edit, for screen readers
  const focusNext = useFocusNext();

  const same = state === "same";
  const unit = unitOf(rows);
  const summary = summarize(rows, state);
  const picked = rows.filter((r) => r.picked);
  const failed = rows.find((r) => r.status === "failed");
  const reading = rows.find((r) => r.status === "queued");
  const busy = Boolean(reading);
  const noPayer = rows.some((r) => !r.payer);
  // The same-order sample starts without a Remove column. It appears once there is a row the visitor made.
  const canRemove = !same || rows.some((r) => !isSampleFile(r));
  const columns = canRemove ? 5 : 4;
  const sharedPayer = rows.every((r) => r.payer === rows[0]?.payer) ? rows[0]?.payer ?? "" : "";

  // A fake read takes a moment. The Reading sample then moves on, as long as every file has a payer.
  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => {
      if (state === "reading" && !noPayer) return router.replace("/event/check");
      setRows((all) => all.map((r) => (r.status === "queued" ? { ...r, status: "read" as const } : r)));
    }, 2500);
    return () => clearTimeout(t);
  }, [busy, noPayer, state, router]);

  const setWhere = (match: (r: Row) => boolean, change: Partial<Row>, message: string) => {
    setRows((all) => all.map((r) => (match(r) ? { ...r, ...change } : r)));
    setSaid(message);
  };
  const addPayer = (name: string) => setPayers((all) => [...all.filter((p) => p !== CLUB_CARD), name, CLUB_CARD]);
  const addFiles = (files: File[]) => {
    if (!files.length) return;
    // Once reading has started, new files are read right away.
    const status = state === "reading" || state === "failed" ? "queued" : "ready";
    setRows((all) => [...all, ...files.map((f): Row => ({ id: `added-${++added}`, name: f.name, payer: "", status, files: 1 }))]);
    setSaid(`${plural(files.length, "file")} added to the sample. Nothing was uploaded.`);
  };
  const remove = (r: Row) => {
    setRows((all) => all.filter((x) => x.id !== r.id));
    setSaid(`${r.name} removed.`);
    focusNext(rows.length === 1 ? "files" : "list-title");
  };
  const combine = (parts: Row[]) => {
    setRows((all) => combineRows(all, parts.map((r) => r.id)));
    setSaid(`${parts.map((r) => r.name).join(", ")} combined into one receipt.`);
    focusNext("list-title");
  };
  const keepSeparate = (group: string) => {
    setWhere((r) => r.group === group, { group: undefined }, `${group} files kept separate.`);
    focusNext("list-title");
  };
  const fixFailed = (r: Row, status: "queued" | "manual", message: string) => {
    setWhere((x) => x.id === r.id, { status }, message);
    focusNext("next-title");
  };
  // Phones often give several photos the same name.
  const labelOf = (r: Row) => (rows.filter((x) => x.name === r.name).length > 1 ? `${r.name}, file ${rows.indexOf(r) + 1}` : r.name);

  function badge(r: Row, inGroup: boolean) {
    if (inGroup) return <span className="text-xs text-slate-600">In this group</span>;
    if (r === reading) return <Badge variant="blue"><Icon name="spin" className="size-3 animate-spin" />Reading</Badge>;
    if (r.status === "queued") return <Badge variant="gray"><Icon name="clock" className="size-3" />Waiting</Badge>;
    if (r.status === "failed") return <Badge variant="red"><Icon name="alert" className="size-3" />Could not read</Badge>;
    if (!r.payer) return <Badge variant="red"><Icon name="alert" className="size-3" />Needs a payer</Badge>;
    if (r.status === "read") return <Badge variant="green"><Icon name="check" className="size-3" />Read</Badge>;
    if (r.status === "manual") return <Badge variant="gray"><Icon name="pencil" className="size-3" />Type in by hand</Badge>;
    return <Badge variant="gray"><Icon name="clock" className="size-3" />Ready</Badge>;
  }

  function fileRow(r: Row, inGroup: boolean) {
    const label = labelOf(r);
    return (
      <tr key={r.id} className={inGroup ? "bg-amber-50/30" : undefined}>
        <td className="w-8">
          <input className="size-4" type="checkbox" aria-label={`Select ${label}`} checked={Boolean(r.picked)}
            onChange={(e) => setWhere((x) => x.id === r.id, { picked: e.target.checked }, `${picked.length + (e.target.checked ? 1 : -1)} selected.`)} />
        </td>
        <td className="font-medium">
          <span className="flex items-center gap-2">
            <Icon name={r.name.toLowerCase().endsWith(".pdf") ? "file" : "photo"} className="size-4 text-slate-400" />
            {r.name}
          </span>
          {r.detail && <span className="num mt-0.5 block ps-6 text-xs font-normal text-slate-600">{r.detail}</span>}
          {r.files > 1 && <span className="mt-0.5 block ps-6 text-xs font-normal text-slate-600">{r.files} files, one receipt</span>}
        </td>
        <td>
          {same && isSampleFile(r) ? r.payer : (
            <PayerSelect label={`Payer for ${label}`} value={r.payer} payers={payers} invalid={!r.payer} onAdd={addPayer}
              onChange={(payer) => setWhere((x) => x.id === r.id, { payer }, `Payer for ${label} set to ${payer}.`)} />
          )}
        </td>
        <td>{badge(r, inGroup)}</td>
        {canRemove && (
          <td>
            <button type="button" className="icon-btn-danger" aria-label={`Remove ${label}`} onClick={() => remove(r)}>
              <Icon name="trash" className="size-4" />
            </button>
          </td>
        )}
      </tr>
    );
  }

  return (
    <>
      <StepBar step={2} status={summary.status} />
      <header className="mt-8"><h1 className="h1">Add receipts</h1></header>
      <p role="status" className="sr-only">{said && `${said} ${summary.title}.`}</p>
      {state === "noai" && (
        <div className="note-gray mt-6 note-ic">
          <Icon name="info" className="size-4" />
          <p>
            <span className="font-medium text-slate-900">Receipt reading is off for your account.</span>
            {" "}You can still type each receipt by hand. Ask the app owner to add your email to turn reading on.
          </p>
        </div>
      )}
      <div className="mt-6 max-w-4xl space-y-4">
        {(state !== "reading" || !rows.length) && (
          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-ui border-2 border-dashed border-slate-300 bg-white p-8 text-center hover:border-accent focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-2" htmlFor="files"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); addFiles([...e.dataTransfer.files]); }}>
            <Icon name="upload" className="size-7 text-slate-400" />
            <span className="text-sm font-medium text-slate-900">{state === "noai" || !rows.length ? "Add receipt files" : "Add more files"}</span>
            <span className="text-xs text-slate-600">Photos, screenshots or PDFs, up to 15 MB each</span>
            <span className="text-xs text-slate-600">Photos read best with the receipt flat, all of it in frame, and good light.</span>
            <input className="sr-only" id="files" type="file" multiple accept="image/*,.pdf,.heic"
              onChange={(e) => { addFiles([...(e.target.files ?? [])]); e.target.value = ""; }} />
          </label>
        )}

        {rows.length > 0 && (
          <div className="card">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
              <h2 id="list-title" tabIndex={-1} className="h2">{plural(rows.length, unit)}</h2>
              {!same && state !== "reading" && (
                <div className="flex items-center gap-2 text-sm">
                  <label className="text-slate-600" htmlFor="payer-all">Same payer for all</label>
                  <PayerSelect id="payer-all" label="Same payer for all" value={sharedPayer} payers={payers} onAdd={addPayer}
                    onChange={(payer) => setWhere(() => true, { payer }, `Payer for all files set to ${payer}.`)} />
                </div>
              )}
            </div>
            {!same && picked.length > 1 && (
              <div className="mx-5 mt-3 flex flex-wrap items-center justify-between gap-3 rounded-ui border border-accent/30 bg-sky-50 px-4 py-2.5 text-sm">
                <span className="font-medium text-ink">{plural(picked.length, unit)} selected</span>
                <span className="flex flex-wrap items-center gap-2">
                  <PayerSelect label={`Payer for selected ${unit}s`} value={bulkPayer} payers={payers} onAdd={addPayer} onChange={setBulkPayer} />
                  <Button className="py-1.5" variant="secondary" type="button"
                    onClick={() => setWhere((r) => Boolean(r.picked), { payer: bulkPayer }, `Payer for ${plural(picked.length, unit)} set to ${bulkPayer}.`)}>
                    Set payer for {plural(picked.length, unit)}
                  </Button>
                </span>
              </div>
            )}
            <div className="relative mt-3 overflow-x-auto">
              <table className="tbl">
                <thead>
                  <tr>
                    <th className="w-8"><span className="sr-only">Select</span></th>
                    <th>File</th>
                    <th>Payer</th>
                    <th>Status</th>
                    {canRemove && <th><span className="sr-only">Remove</span></th>}
                  </tr>
                </thead>
                {segments(rows).map(({ group, rows: part }, i) => (
                  <tbody key={part[0]!.id}>
                    {i > 0 && <tr aria-hidden="true"><td className="!p-0 h-2 bg-canvas" colSpan={columns} /></tr>}
                    {group && (
                      <tr className="bg-amber-50/70">
                        <td className="!py-2" colSpan={columns}>
                          <div className="flex items-center justify-between gap-3">
                            <span className="flex items-center gap-2 text-sm font-medium text-amber-900">
                              <Icon name="copy" className="size-4" />
                              Possible same order{" "}
                              <span className="font-normal text-amber-800">{group}, {plural(part.length, "file")}</span>
                            </span>
                            <span className="flex items-center gap-3">
                              <Button className="py-1" variant="secondary" type="button" aria-label={`Combine ${group} files`} onClick={() => combine(part)}>
                                <Icon name="copy" className="size-4" />
                                Combine
                              </Button>
                              <Button className="text-slate-600" variant="link" type="button" aria-label={`Keep separate, ${group} files`}
                                onClick={() => keepSeparate(group)}>Keep separate</Button>
                            </span>
                          </div>
                        </td>
                      </tr>
                    )}
                    {part.map((r) => fileRow(r, Boolean(group)))}
                  </tbody>
                ))}
              </table>
            </div>
            {same && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-sm">
                <span className="text-slate-600">Split across two receipts? Select both to merge them.</span>
                <Button className="py-1.5 disabled:opacity-50" variant="secondary" type="button" disabled={picked.length < 2} onClick={() => combine(picked)}>
                  <Icon name="copy" className="size-4" />
                  Combine selected
                </Button>
              </div>
            )}
            {!same && state !== "reading" && state !== "failed" && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-sm">
                <Button className="disabled:cursor-not-allowed disabled:no-underline disabled:opacity-50" variant="link" type="button" disabled={picked.length < 2} onClick={() => combine(picked)}>
                  Combine selected screenshots into one receipt
                </Button>
                <span className="text-xs text-slate-600">
                  For purchases on the club card, select Club card. Files stay saved if you leave.
                </span>
              </div>
            )}
            {state === "reading" && busy && (
              <div className="border-t border-slate-100 px-5 py-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-700">Reading receipt {rows.filter((r) => r.status === "read").length + 1} of {rows.length}</span>
                  <span className="num text-slate-500">About 20 seconds left</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-slate-100"><div className="h-2 w-1/2 rounded-full bg-accent" /></div>
                <p className="mt-2 text-xs text-slate-600">You can leave this page - scanning continues in the background.</p>
              </div>
            )}
          </div>
        )}

        {failed && (
          <div className="note-red note-ic">
            <Icon name="alert" className="size-4" />
            <p className="font-medium">{failed.name} could not be read.</p>
            <p className="mt-1">The photo may be blurry or cut off. Try a new photo, or type it in by hand.</p>
            <div className="mt-3 flex flex-wrap gap-4">
              <Button className="text-red-800" variant="link" type="button" aria-label={`Try again, ${failed.name}`}
                onClick={() => fixFailed(failed, "queued", `Trying ${failed.name} again.`)}>Try again</Button>
              <Button className="text-red-800" variant="link" type="button" aria-label={`Type it in by hand, ${failed.name}`}
                onClick={() => fixFailed(failed, "manual", `${failed.name} will be typed in by hand.`)}>Type it in by hand</Button>
              <Button className="text-red-800" variant="link" type="button" aria-label={`Remove it, ${failed.name}`} onClick={() => remove(failed)}>Remove it</Button>
            </div>
          </div>
        )}

        <div className="card flex flex-wrap items-center justify-between gap-4 border-slate-300 p-5">
          <div className="min-w-0">
            <p id="next-title" tabIndex={-1} className="font-semibold text-ink">{summary.title}</p>
            <p className="mt-0.5 text-sm text-slate-600">{summary.text}</p>
            {isEdited(rows, state) && (
              <p className="mt-1 text-xs text-slate-600">Sample only: nothing is uploaded or saved. The next steps still use the 3 original sample receipts.</p>
            )}
          </div>
          {summary.href
            ? <Button variant="primary" asChild><Link href={summary.href}>{summary.cta}</Link></Button>
            : <Button variant="primary" type="button" disabled>{summary.cta}</Button>}
        </div>
        {state !== "reading" && state !== "noai" && (
          <Button variant="link" asChild>
            <Link href="/event/check"><Icon name="pencil" className="size-4" />Enter a receipt by hand</Link>
          </Button>
        )}
      </div>
    </>
  );
}
