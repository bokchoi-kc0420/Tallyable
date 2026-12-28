import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/icon";
import { DeleteEvent } from "@/components/delete-event";
import { canEdit, clubOrSetup, me } from "@/lib/api";
import { eventHref, nextFor } from "@/lib/events";
import { day, money } from "@/lib/format";
import { schoolYear, shortYear } from "@/lib/year";

type Props = { searchParams: Promise<{ tab?: string }> };

const tabClass = (on: boolean) =>
  "relative border-b-2 px-1 pb-3 font-medium before:absolute before:inset-x-0 before:-top-2 before:bottom-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent " + (on ? "border-accent text-accent" : "border-transparent text-slate-600 hover:text-slate-800");

export const metadata = { title: "Events" };

export default async function Events({ searchParams }: Props) {
  const { club, summary } = await clubOrSetup();
  const asked = (await searchParams).tab;
  const tab = asked === "open" || asked === "finished" ? asked : "all";
  const editor = canEdit(club, (await me())!.email);
  const all = summary.events;
  const open = all.filter((e) => !e.finished);
  const done = all.filter((e) => e.finished);
  const rows = tab === "open" ? open : tab === "finished" ? done : all;

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="wrap-anywhere"><p className="eyebrow">{club.name}</p><h1 className="h1 mt-1">Events</h1></div>
        <Button asChild><Link href="/event/start">Start an event</Link></Button>
      </header>
      {all.length === 0 ? (
        <div className="card mt-6 p-10 text-center">
          <span className="mx-auto grid size-14 place-content-center rounded-full bg-slate-100 text-slate-500"><Icon name="calendar" className="size-7" /></span>
          <h2 className="h2 mt-2">No events yet</h2>
          <p className="mt-1 text-sm text-slate-600">Each event you start shows up here, open or finished.</p>
        </div>
      ) : (
        <>
          <div className="mt-6 border-b border-slate-200">
            <nav className="-mb-px flex gap-6 text-sm" aria-label="Filter">
              <Link className={tabClass(tab === "all")} aria-current={tab === "all" ? "page" : undefined} href="/events">All ({all.length})</Link>
              <Link className={tabClass(tab === "open")} aria-current={tab === "open" ? "page" : undefined} href="/events?tab=open">Open ({open.length})</Link>
              <Link className={tabClass(tab === "finished")} aria-current={tab === "finished" ? "page" : undefined} href="/events?tab=finished">Finished ({done.length})</Link>
            </nav>
          </div>
          {rows.length === 0 ? (
            <p className="card mt-6 p-10 text-center text-sm text-slate-600">{tab === "open" ? "No open events." : "No finished events yet."}</p>
          ) : (
            <div className="card relative mt-6 overflow-x-auto">
              <table className="tbl">
                <thead>
                  <tr><th>Event</th><th>Date</th><th>Income</th><th>Net income</th><th>Amount owed</th><th>Status</th><th><span className="sr-only">Open</span></th><th><span className="sr-only">Delete</span></th></tr>
                </thead>
                <tbody className="num">
                  {rows.map((e) => (
                    <tr key={e.id}>
                      <td><span className="block w-max max-w-72 font-medium wrap-anywhere whitespace-normal">{e.name}</span></td>
                      <td>{day(e.date)}</td>
                      <td>{money(e.income)}</td>
                      <td>{money(e.net)}</td>
                      <td>{Number(e.owed) > 0 ? <span className="font-medium text-ink">{money(e.owed)}</span> : <span className="text-slate-500">—</span>}</td>
                      <td>
                        {e.locked ? <Badge><Icon name="lock" className="size-3" />Locked, {shortYear(schoolYear(new Date(`${e.date}T12:00:00`)))}</Badge>
                          : e.finished ? <Badge variant="green"><Icon name="check" className="size-3" />Finished</Badge>
                          : <Badge variant="amber"><Icon name="clock" className="size-3" />{nextFor(e).button}</Badge>}
                      </td>
                      <td>
                        <Button variant="link" asChild>
                          <Link href={eventHref(e)} aria-label={`${e.finished ? "View" : "Open"} ${e.name}`}>{e.finished ? "View" : "Open"}</Link>
                        </Button>
                      </td>
                      <td>{editor && !e.locked && <DeleteEvent icon id={e.id} name={e.name} receipts={e.receipts} sent={e.sent} />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  );
}
