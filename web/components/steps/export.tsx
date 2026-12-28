"use client";
// Export: connect the club sheet once, then send this event to it. Or download the files.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { connectSheet, pushBooks } from "@/app/(club)/event/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { DownloadCard } from "@/components/steps/download";
import { at } from "@/lib/event-steps";
import { day } from "@/lib/format";
import { trySave } from "@/lib/try-save";

type Props = { eventId: string; sheet: string | null; title: string | null; bot: string | null; sentAt: string | null; ready: boolean; readOnly: boolean };

const newTab = <span className="sr-only"> (opens in new tab)</span>;

export function ExportPanel({ eventId, sheet, title, bot, sentAt, ready, readOnly }: Props) {
  const router = useRouter();
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<{ url: string; rows: number } | null>(null);

  async function run(work: () => Promise<{ ok: true; data: unknown } | { ok: false; error: string }>, lost: string) {
    setBusy(true);
    setError("");
    const done = await trySave(work, lost);
    setBusy(false);
    if (!done.ok) return setError(done.error), null;
    router.refresh();
    return done.data;
  }
  // Sending again replaces this event's rows, but a send that overlaps one still running can add them twice.
  async function send() {
    const d = await run(() => pushBooks(eventId),
      "Couldn't confirm the send. It may have finished or still be running. Check your sheet and refresh this page before you send again, so rows aren't added twice.");
    if (d) setSent(d as { url: string; rows: number });
  }
  const problem = error && <div role="alert" className="note-red mt-4 note-ic"><Icon name="alert" className="size-4" /><p>{error}</p></div>;

  if (!sheet) {
    return (
      <div className="card p-5">
        <h2 className="h2">Connect your club sheet</h2>
        <ol className="mt-3 list-decimal space-y-2 ps-5 text-sm text-slate-700">
          <li>Open your <a className="font-medium text-accent underline-offset-4 hover:underline" href="https://docs.google.com/spreadsheets/" target="_blank" rel="noreferrer">Google Sheet{newTab}</a> and click Share.</li>
          <li>
            Add this email as an editor:
            <CopyEmail email={bot} />
          </li>
          <li>Paste the sheet link here.</li>
        </ol>
        <label className="label mt-4" htmlFor="sheet-url">Sheet link</label>
        <Input id="sheet-url" type="url" inputMode="url" autoComplete="off" spellCheck={false} placeholder="https://docs.google.com/spreadsheets/..." value={link} onChange={(e) => setLink(e.target.value)} disabled={readOnly} />
        <Button variant="primary" className="mt-4 w-full" type="button" disabled={!link.trim() || busy || readOnly} onClick={() => run(() => connectSheet(link), "Couldn't connect the sheet. Check your internet connection and try again.")}>
          {busy && <Icon name="spin" className="size-4 animate-spin" />}{busy ? "Connecting" : "Connect sheet"}
        </Button>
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
          <a className="block truncate text-xs text-accent underline-offset-4 hover:underline" href={sheet} target="_blank" rel="noreferrer">{title ?? "Your club sheet"}{newTab}</a>
          {done && sentAt && !sent && <p className="text-xs text-slate-600">Last sent {day(sentAt)}</p>}
        </div>
      </div>
      {problem}
      {!readOnly && !done && (
        <Button variant="primary" className="mt-4 w-full" type="button" disabled={!ready || busy}
          onClick={send}>
          {busy && <Icon name="spin" className="size-4 animate-spin" />}{busy ? "Sending" : "Send to your sheet"}
        </Button>
      )}
      {!ready && <p className="mt-2 text-xs text-slate-600">Accept at least one receipt first.</p>}
      {done && (
        <>
          <Button variant="primary" className="mt-4 w-full" asChild><Link href={at("/event/paybacks", eventId)}>Next: reimbursements</Link></Button>
          <div className="mt-3 flex items-center justify-between">
            <Button variant="link" asChild><a href={done.url} target="_blank" rel="noreferrer"><Icon name="link" className="size-4" />Open sheet{newTab}</a></Button>
            {!readOnly && (
              <Button className="text-slate-600" variant="link" type="button" disabled={busy}
                onClick={send}>
                <Icon name="spin" className="size-4" />Update sheet
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/** The address to share the sheet with, for real and sample exports. `email` null: this server has none. */
export function CopyEmail({ email }: { email: string | null }) {
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (copy !== "copied") return;
    const timer = setTimeout(() => setCopy("idle"), 2000);
    return () => clearTimeout(timer);
  }, [copy]);

  async function copyEmail(address: string) {
    setCopy("idle");
    try {
      await navigator.clipboard.writeText(address);
      setCopy("copied");
    } catch {
      setCopy("failed");
    }
  }

  return (
    <>
      <div className="mt-2 flex items-center justify-between gap-3 rounded-ui border border-slate-300 bg-slate-50 py-1.5 ps-3 pe-1.5">
        <span className="truncate text-sm font-medium text-slate-900">{email ?? "Not set up on this server"}</span>
        {email && (
          <Button className="py-1.5" variant="secondary" type="button" onClick={() => copyEmail(email)}>
            <Icon name={copy === "copied" ? "check" : "copy"} className="size-4" /><span>{copy === "copied" ? "Copied" : "Copy"}</span>
          </Button>
        )}
      </div>
      <div role="status">
        {copy === "copied" && <span className="sr-only">Email copied</span>}
        {copy === "failed" && <p className="error">Could not copy. Select the email above and copy it yourself.</p>}
      </div>
    </>
  );
}

/** The downloads. Without a sent sheet, the way on to paybacks is here too, primary once a file is downloaded. */
export function ExcelCard({ eventId, ready, connected, sent }: { eventId: string; ready: boolean; connected: boolean; sent: boolean }) {
  const [got, setGot] = useState(false);
  return (
    <DownloadCard eventId={eventId} ready={ready} onGet={() => setGot(true)}>
      {!sent && (got || !connected) && (
        <Button variant={got ? "primary" : "secondary"} className="mt-3 w-full" asChild><Link href={at("/event/paybacks", eventId)}>Next: reimbursements</Link></Button>
      )}
    </DownloadCard>
  );
}
