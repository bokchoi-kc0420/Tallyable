import Link from "next/link";
import { reopenEvent } from "@/app/(club)/event/actions";
import { SampleClosed } from "@/components/sample/closed";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { GrowBar } from "@/components/steps/grow-bar";
import { RollingBalance } from "@/components/steps/rolling-balance";
import { StatusButton } from "@/components/steps/status-button";
import { loadEvent } from "@/lib/api";
import { at, payerRows } from "@/lib/event-steps";
import { initials, money } from "@/lib/format";
import { pickState, type PageProps } from "@/lib/screens";
import { shortYear } from "@/lib/year";

export const metadata = { title: "Event closed" };

export default async function Closed({ searchParams }: PageProps) {
  const { id, state, just } = await searchParams;
  if (!id) return <SampleClosed state={pickState("closed", state)} />;
  const { event, club, numbers, summary, locked, editable } = await loadEvent(id);
  const open = payerRows(numbers).filter((r) => r.left > 0);
  const owed = open.reduce((s, r) => s + r.left, 0);
  // The balance card shows once, right after Finish. Later visits show only this event's numbers.
  const balance = just && event.finished && !locked && summary.balance !== null ? Number(summary.balance) : null;
  const stats = [["trend-up", "Income", numbers.income], ["receipt", "Expenses", String(-Number(numbers.expenses))], ["scale", "Net income", numbers.net]] as const;

  return (
    <>
      <header>
        <p className="eyebrow">{club.name} / {event.name}</p>
        <h1 className="h1 mt-1">{locked ? `${event.name} (locked)` : event.finished ? `${event.name} is closed` : `${event.name} is not finished yet`}</h1>
      </header>
      {open.length > 0 && (
        <div className="card mt-6 p-5">
          <h2 className="h2">{open.length} reimbursement{open.length === 1 ? "" : "s"} still open</h2>
          <ul className="mt-2 divide-y divide-slate-100 text-sm">
            {open.map((r) => (
              <li key={r.who} className="flex items-center gap-3 py-3">
                <span className="avatar">{initials(r.who)}</span>
                <div className="flex-1">
                  <p className="font-medium text-slate-900">{r.who}</p>
                  <div className="mt-2 flex h-6 max-w-md overflow-hidden rounded-ui text-xs font-semibold" style={{ background: "#e2e8f0" }}>
                    {r.paid > 0 && (
                      <GrowBar pct={r.pct} className="flex items-center ps-2 text-ink"><span className="num">{money(r.paid)}</span></GrowBar>
                    )}
                    <div className="flex flex-1 items-center justify-end pe-2 text-slate-700"><span className="num">{money(r.left)}</span></div>
                  </div>
                </div>
                {editable && <Button variant="secondary" asChild><Link href={at("/event/paybacks", id)}>Record</Link></Button>}
              </li>
            ))}
          </ul>
          <div className="border-t border-slate-200 ps-11 pt-3 text-sm">
            <p className="flex max-w-md justify-between pe-2"><span className="font-medium text-slate-700">Total owed</span><span className="num font-semibold text-ink">{money(owed)}</span></p>
          </div>
        </div>
      )}
      {locked && (
        <div className="note-gray mt-6 flex items-center gap-2">
          <Icon name="lock" className="size-4" />
          <p>This event is from an earlier school year, not {shortYear(summary.school_year)}. It is read-only, so past records stay the same.</p>
        </div>
      )}
      <dl className={`mt-6 grid gap-4 ${balance === null ? "sm:grid-cols-3" : "sm:grid-cols-4"}`}>
        {balance !== null && <RollingBalance from={balance - Number(numbers.net)} to={balance} eventName={event.name} />}
        {stats.map(([icon, label, value]) => (
          <div key={label} className="card p-5">
            <span className="stat-ic"><Icon name={icon} className="size-5" /></span>
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className="num mt-1 text-xl font-semibold text-ink">{money(value)}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
        <Button variant="secondary" asChild>
          {locked ? <Link href="/events">Back to past events</Link> : <Link href="/overview">Back to club overview</Link>}
        </Button>
        {event.finished && !locked && !open.length && <Button variant="primary" asChild><Link href="/event/start">Start the next event</Link></Button>}
        {!event.finished && editable && <Button variant="primary" asChild><Link href={at("/event/paybacks", id)}>Go to reimbursements</Link></Button>}
      </div>
      {event.finished && editable && (
        <div className="mt-8 border-t border-slate-200 pt-5 text-sm">
          <div className="grid gap-4 sm:grid-cols-2">
            {([["receipts", "plus", "Add a late receipt"], ["check", "undo", "Reopen the event"]] as const).map(([to, icon, label]) => (
              <div key={to}>
                <StatusButton action={reopenEvent.bind(null, id, to)} label={label} busyLabel="Reopening…"
                  lost="Couldn't confirm the event was reopened. Refresh the page to check before you try again."
                  className="card flex w-full items-center gap-3 p-5 text-left font-medium text-ink transition hover:border-accent hover:shadow-md disabled:opacity-50"
                  before={<span className="grid size-10 shrink-0 place-content-center rounded-full bg-sky-50 text-accent"><Icon name={icon} className="size-5" /></span>}
                  after={<Icon name="chev-right" className="ms-auto size-4 text-slate-400" />} />
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
