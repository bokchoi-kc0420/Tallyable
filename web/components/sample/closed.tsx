// Sample data for this step (no event picked), one state at a time.
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { INVITE_HREF, INVITE_NOTE } from "@/lib/format";
import { on } from "@/lib/screens";

export function SampleClosed({ state }: { state: string }) {
  return (
    <>
      <header>
        <p className="eyebrow">Film Society / Film Night</p>
        <h1 className="h1 mt-1">
          {on(state, "done", "open") && (
            <span>Film Night is closed</span>
          )}
          {state === "locked" && (
            <span>Summer screening (locked)</span>
          )}
        </h1>
      </header>
      {state === "open" && (
        <div className="card mt-6 p-5">
          <h2 className="h2">2 reimbursements still open</h2>
          <ul className="mt-2 divide-y divide-slate-100 text-sm">
            <li className="flex items-center gap-3 py-3">
              <span className="avatar">MP</span>
              <div className="flex-1">
                <p className="font-medium text-slate-900">Maya Patel</p>
                <div className="mt-2 flex h-6 max-w-md overflow-hidden rounded-ui text-xs font-semibold" style={{"background":"#e2e8f0"}}>
                  <div className="flex items-center ps-2 text-ink" style={{"width":"47%","background":"color-mix(in oklch, #e0a526 94%, #e07b39)"}}>
                    <span className="num">$60.00</span>
                  </div>
                  <div className="flex flex-1 items-center justify-end pe-2 text-slate-700">
                    <span className="num">$66.50</span>
                  </div>
                </div>
              </div>
              <Button variant="secondary" asChild>
                <Link href="/event/paybacks?state=part">Record</Link>
              </Button>
            </li>
            <li className="flex items-center gap-3 py-3">
              <span className="avatar">JC</span>
              <div className="flex-1">
                <p className="font-medium text-slate-900">Jamie Chen</p>
                <div className="mt-2 flex h-6 max-w-md overflow-hidden rounded-ui text-xs font-semibold" style={{"background":"#e2e8f0"}}>
                  <div className="flex flex-1 items-center justify-end pe-2 text-slate-700">
                    <span className="num">$98.00</span>
                  </div>
                </div>
              </div>
              <Button variant="secondary" asChild>
                <Link href="/event/paybacks?state=part">Record</Link>
              </Button>
            </li>
          </ul>
          <div className="border-t border-slate-200 ps-11 pt-3 text-sm">
            <p className="flex max-w-md justify-between pe-2">
              <span className="font-medium text-slate-700">Total owed</span>
              <span className="num font-semibold text-ink">$164.50</span>
            </p>
          </div>
        </div>
      )}
      {state === "locked" && (
        <div className="note-gray mt-6 flex items-center gap-2">
          <Icon name="lock" className="size-4" />
          <p>This event is from last school year, 2025–26. It is read-only, so past records stay the same.</p>
        </div>
      )}
      <dl className="mt-6 grid gap-4 sm:grid-cols-4">
        <div className="rounded-ui border border-accent bg-accent p-5 shadow-card">
          <span className="stat-ic !bg-white/15 !text-white"><Icon name="bank" className="size-5" /></span>
          <dt className="text-sm text-white/85">New club balance</dt>
          <dd className="num mt-1 text-2xl font-semibold text-white">
            {on(state, "done", "open") && (
              <span>$1,591.50</span>
            )}
            {state === "locked" && (
              <span>—</span>
            )}
          </dd>
          {state === "done" && (
            <dd className="num mt-1 text-xs text-white/85">Was $1,240.00</dd>
          )}
        </div>
        <div className="card p-5">
          <span className="stat-ic"><Icon name="trend-up" className="size-5" /></span>
          <dt className="text-sm text-slate-500">Income</dt>
          <dd className="num mt-1 text-xl font-semibold text-ink">
            {on(state, "done", "open") && (
              <span>$600.00</span>
            )}
            {state === "locked" && (
              <span>$360.00</span>
            )}
          </dd>
        </div>
        <div className="card p-5">
          <span className="stat-ic"><Icon name="receipt" className="size-5" /></span>
          <dt className="text-sm text-slate-500">Expenses</dt>
          <dd className="num mt-1 text-xl font-semibold text-ink">
            {on(state, "done", "open") && (
              <span>−$248.50</span>
            )}
            {state === "locked" && (
              <span>−$232.00</span>
            )}
          </dd>
        </div>
        <div className="card p-5">
          <span className="stat-ic"><Icon name="scale" className="size-5" /></span>
          <dt className="text-sm text-slate-500">Net income</dt>
          <dd className="num mt-1 text-xl font-semibold text-ink">
            {on(state, "done", "open") && (
              <span>$351.50</span>
            )}
            {state === "locked" && (
              <span>$128.00</span>
            )}
          </dd>
        </div>
      </dl>
      {state === "done" && (
        <div className="card mt-6 p-5">
          <h2 className="h2">That&apos;s Film Night closed out.</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Want this for your club? Tallyable is free and invite-only while Kevin tests it with a few clubs, because
            reading receipts with AI costs money. Ask for an invite and he will help you set it up.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button variant="primary" asChild>
              <a href={INVITE_HREF}>Ask for an invite</a>
            </Button>
            <Button variant="secondary" asChild>
              <Link href="/sample">Start the demo again</Link>
            </Button>
          </div>
          <p className="hint">{INVITE_NOTE}</p>
        </div>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
        {state === "done" ? (
          <Button variant="link" asChild>
            <Link href="/overview?state=done">Leave the demo</Link>
          </Button>
        ) : (
          <Button variant="secondary" asChild>
            {state === "locked" ? (
              <Link href="/events">Leave the demo</Link>
            ) : (
              <Link href="/overview?state=progress">Leave the demo</Link>
            )}
          </Button>
        )}
      </div>
      {on(state, "done", "open") && (
        <div className="mt-8 border-t border-slate-200 pt-5 text-sm">
          <p className="font-medium text-slate-900">Make a change</p>
          <div className="mt-2 flex flex-wrap gap-5">
            <Button variant="link" asChild>
              <Link href="/event/receipts">Add a late receipt</Link>
            </Button>
            <Button variant="link" asChild>
              <Link href="/event/check">Reopen the event</Link>
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
