"use client";
// Export: connect the club sheet once, then send this event to it. Or download an Excel file.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { connectSheet, pushBooks } from "@/app/(club)/event/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { at } from "@/lib/event-steps";
import { day } from "@/lib/format";

type Props = { eventId: string; sheet: string | null; title: string | null; bot: string | null; sentAt: string | null; ready: boolean; readOnly: boolean };

export function ExportPanel({ eventId, sheet, title, bot, sentAt, ready, readOnly }: Props) {
  const router = useRouter();
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState<{ url: string; rows: number } | null>(null);

  async function run(work: () => Promise<{ ok: true; data: unknown } | { ok: false; error: string }>) {
    setBusy(true);
    setError("");
    const done = await work();
    setBusy(false);
    if (!done.ok) return setError(done.error), null;
    router.refresh();
    return done.data;
  }
  const problem = error && <div className="note-red mt-4 note-ic"><Icon name="alert" className="size-4" /><p>{error}</p></div>;

  if (!sheet) {
    return (
      <div className="card p-5">
        <h2 className="h2">Connect your club sheet</h2>
        <ol className="mt-3 list-decimal space-y-2 ps-5 text-sm text-slate-700">
          <li>Open your <a className="font-medium text-accent underline-offset-4 hover:underline" href="https://docs.google.com/spreadsheets/" target="_blank" rel="noreferrer">Google Sheet</a> and click Share.</li>
          <li>
            Add this email as an editor:
            <div className="mt-2 flex items-center justify-between gap-3 rounded-ui border border-slate-300 bg-slate-50 py-1.5 ps-3 pe-1.5">
              <span className="truncate text-sm font-medium text-slate-900">{bot ?? "Not set up on this server"}</span>
              {bot && (
                <Button className="py-1.5" variant="secondary" type="button" onClick={() => { navigator.clipboard.writeText(bot); setCopied(true); }}>
                  <Icon name={copied ? "check" : "copy"} className="size-4" /><span>{copied ? "Copied" : "Copy"}</span>
                </Button>
              )}
            </div>
          </li>
          <li>Paste the sheet link here.</li>
        </ol>
        <label className="label mt-4" htmlFor="sheet-url">Sheet link</label>
        <Input id="sheet-url" placeholder="https://docs.google.com/spreadsheets/..." value={link} onChange={(e) => setLink(e.target.value)} disabled={readOnly} />
        <Button variant="primary" className="mt-4 w-full" type="button" disabled={!link.trim() || busy || readOnly} onClick={() => run(() => connectSheet(link))}>Connect sheet</Button>
        {problem}
      </div>
    );
  }

  const done = sent ?? (sentAt ? { url: sheet, rows: 0 } : null);
  return (
    <div className="card p-5">
      <div className="flex items-center gap-3">
        <span className={`grid size-9 shrink-0 place-content-center rounded-full ${busy ? "bg-sky-50 text-accent" : done ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
          <Icon name={busy ? "spin" : done ? "check-circle" : "table"} className={`size-5 ${busy ? "animate-spin" : ""}`} />
        </span>
        <div className="min-w-0">
          <p className="font-semibold text-ink">{busy ? "Sending to your sheet" : done ? "Sent to your sheet" : "Ready to send"}</p>
          <a className="block truncate text-xs text-accent underline-offset-4 hover:underline" href={sheet} target="_blank" rel="noreferrer">{title ?? "Your club sheet"}</a>
          {done && sentAt && !sent && <p className="text-xs text-slate-600">Last sent {day(sentAt)}</p>}
        </div>
      </div>
      {!done && <p className="mt-3 text-sm text-slate-600">Adds this event to the Events, Transactions, Receipts and Balance Sheet tabs.</p>}
      {problem}
      {!readOnly && !done && (
        <Button variant="primary" className="mt-4 w-full" type="button" disabled={!ready || busy}
          onClick={async () => { const d = await run(() => pushBooks(eventId)); if (d) setSent(d as { url: string; rows: number }); }}>
          {busy && <Icon name="spin" className="size-4 animate-spin" />}{busy ? "Sending" : "Send to your sheet"}
        </Button>
      )}
      {!ready && <p className="mt-2 text-xs text-slate-600">Accept at least one receipt first.</p>}
      {done && (
        <>
          <Button variant="primary" className="mt-4 w-full" asChild><Link href={at("/event/paybacks", eventId)}>Next: reimbursements</Link></Button>
          <div className="mt-3 flex items-center justify-between">
            <Button variant="link" asChild><a href={done.url} target="_blank" rel="noreferrer"><Icon name="link" className="size-4" />Open sheet</a></Button>
            {!readOnly && (
              <Button className="text-slate-600" variant="link" type="button" disabled={busy}
                onClick={async () => { const d = await run(() => pushBooks(eventId)); if (d) setSent(d as { url: string; rows: number }); }}>
                <Icon name="spin" className="size-4" />Send again
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/** Excel download. Without a sent sheet, the way on to paybacks is here too, primary once the file is downloaded. */
export function ExcelCard({ eventId, ready, connected, sent }: { eventId: string; ready: boolean; connected: boolean; sent: boolean }) {
  const [got, setGot] = useState(false);
  return (
    <div className="card p-5">
      <h2 className="h2">Download</h2>
      {ready
        ? <Button variant="secondary" className="mt-3 w-full" asChild><a href={`/files/xlsx/${eventId}`} onClick={() => setGot(true)}><Icon name="download" className="size-4" />Export As Excel</a></Button>
        : <Button variant="secondary" className="mt-3 w-full" disabled><Icon name="download" className="size-4" />Export As Excel</Button>}
      {!sent && (got || !connected) && (
        <Button variant={got ? "primary" : "secondary"} className="mt-3 w-full" asChild><Link href={at("/event/paybacks", eventId)}>Next: reimbursements</Link></Button>
      )}
    </div>
  );
}
