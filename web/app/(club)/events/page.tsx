import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/icon";
import { pickState, on, tabClass, type PageProps } from "@/lib/screens";

export default async function PastEvents({ searchParams }: PageProps) {
  const state = pickState("past-events", (await searchParams).state);
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Film Society</p><h1 className="h1 mt-1">Events</h1></div>
        <Button variant="primary" asChild>
          <Link href="/event/start">Start an event</Link>
        </Button>
      </header>
      {on(state, "all", "open", "finished") && (
        <div className="mt-6 border-b border-slate-200">
          <nav className="-mb-px flex gap-6 text-sm" aria-label="Filter">
            <Link className={tabClass("all", state)} href="/events?state=all">All (3)</Link>
            <Link className={tabClass("open", state)} href="/events?state=open">Open (1)</Link>
            <Link className={tabClass("finished", state)} href="/events?state=finished">Finished (2)</Link>
          </nav>
        </div>
      )}
      {on(state, "all", "open", "finished") && (
        <div className="card mt-6 overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr>
                <th>Event</th>
                <th>Date</th>
                <th>Income</th>
                <th>Net result</th>
                <th>Amount owed</th>
                <th>Status</th>
                <th><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody className="num">
              {on(state, "all", "open") && (
                <tr>
                  <td className="font-medium">Film Night</td>
                  <td>Nov 14, 2026</td>
                  <td>$600.00</td>
                  <td>$351.50</td>
                  <td className="font-medium text-ink">$164.50</td>
                  <td><Badge variant="amber"><Icon name="clock" className="size-3" />Paybacks open</Badge></td>
                  <td>
                    <Button variant="link" asChild>
                      <Link href="/event/paybacks?state=part">Open</Link>
                    </Button>
                  </td>
                </tr>
              )}
              {on(state, "all", "finished") && (
                <tr>
                  <td className="font-medium">Welcome social</td>
                  <td>Sep 26, 2026</td>
                  <td>$240.00</td>
                  <td>$94.00</td>
                  <td style={{"color":"#94a3b8"}}>—</td>
                  <td><Badge variant="green"><Icon name="check" className="size-3" />Finished</Badge></td>
                  <td>
                    <Button variant="link" asChild>
                      <Link href="/event/closed?state=done">View</Link>
                    </Button>
                  </td>
                </tr>
              )}
              {on(state, "all", "finished") && (
                <tr>
                  <td className="font-medium">Summer screening</td>
                  <td>Jun 12, 2026</td>
                  <td>$360.00</td>
                  <td>$128.00</td>
                  <td style={{"color":"#94a3b8"}}>—</td>
                  <td><Badge variant="gray"><Icon name="lock" className="size-3" />Locked, 2025–26</Badge></td>
                  <td>
                    <Button variant="link" asChild>
                      <Link href="/event/closed?state=locked">View</Link>
                    </Button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      {state === "none" && (
        <div className="card mt-6 p-10 text-center">
          <span className="mx-auto grid size-14 place-content-center rounded-full bg-slate-100 text-slate-500">
            <Icon name="calendar" className="size-7" />
          </span>
          <h2 className="h2 mt-2">No events yet</h2>
          <p className="mt-1 text-sm text-slate-600">Each event you start shows up here, open or finished.</p>
        </div>
      )}
    </>
  );
}
