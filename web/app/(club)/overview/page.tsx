import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/icon";
import { ClubCreated } from "@/components/club-created";
import { DeleteClub } from "@/components/delete-club";
import { canEdit, clubOrSetup, me } from "@/lib/api";
import { eventHref, nextFor, openEvents, thisYear } from "@/lib/events";
import { shortYear } from "@/lib/year";
import { day, money, people } from "@/lib/format";

export const metadata = { title: "Overview" };

export default async function Overview({ searchParams }: { searchParams: Promise<{ created?: string }> }) {
  const { created } = await searchParams;
  const { club, summary } = await clubOrSetup();
  const editor = canEdit(club, (await me())!.email);
  const events = thisYear(summary.events);
  const open = openEvents(summary.events)[0];
  const next = open && nextFor(open);
  const owedTotal = Object.values(summary.owed).reduce((a, b) => a + Number(b), 0);
  const owedPeople = Object.keys(summary.owed).length;
  const finished = events.filter((e) => e.finished).length;

  return (
    <>
      {created && <ClubCreated name={club.name} />}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="wrap-anywhere">
          <p className="eyebrow">School year {shortYear(summary.school_year)}</p>
          <h1 className="h1 mt-1">{club.name}</h1>
        </div>
        {events.length > 0 && (
          <Button variant="secondary" asChild>
            <Link href="/event/start"><Icon name="plus" className="size-4" />Start an event</Link>
          </Button>
        )}
      </header>

      <div className="card mt-6 flex flex-wrap items-center justify-between gap-4 border-slate-300 p-5">
        {next ? (
          <>
            <div className="wrap-anywhere">
              <p className="eyebrow">Next up</p>
              <p className="mt-1 text-base font-semibold text-ink">{next.title}</p>
              <p className="mt-0.5 text-sm text-slate-600">{next.text}</p>
            </div>
            <Button variant="primary" asChild><Link href={next.href}>{next.button}</Link></Button>
          </>
        ) : events.length === 0 ? (
          <>
            <div>
              <p className="eyebrow">Next up</p>
              <p className="mt-1 text-base font-semibold text-ink">Log your first event</p>
              <p className="mt-0.5 text-sm text-slate-600">Add the event name and participants, then attach receipts.</p>
            </div>
            <Button variant="primary" asChild><Link href="/event/start">Start an event</Link></Button>
          </>
        ) : (
          <div>
            <p className="eyebrow">No open items</p>
            <p className="mt-1 text-base font-semibold text-ink">All events are closed and everyone is reimbursed.</p>
            <p className="mt-0.5 text-sm text-slate-600">Start a new event whenever you have receipts to log.</p>
          </div>
        )}
      </div>

      <dl className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-ui border border-accent bg-accent p-5 shadow-card">
          <span className="stat-ic !bg-white/15 !text-white"><Icon name="bank" className="size-5" /></span>
          <dt className="text-sm text-white/85">Club balance</dt>
          <dd className="num mt-1 text-2xl font-semibold text-white">{summary.balance === null ? "—" : money(summary.balance)}</dd>
          {summary.balance === null && <dd className="mt-1 text-xs text-white/85">Add the opening balance in club details</dd>}
        </div>
        <div className="card p-5">
          <span className="stat-ic"><Icon name="users" className="size-5" /></span>
          <dt className="text-sm text-slate-500">Still owed</dt>
          <dd className="num mt-1 text-2xl font-semibold text-ink">{money(owedTotal)}</dd>
          {owedPeople > 0 && <dd className="mt-1 text-xs text-slate-600">To {people(owedPeople)}</dd>}
        </div>
        <div className="card p-5">
          <span className="stat-ic"><Icon name="calendar" className="size-5" /></span>
          <dt className="text-sm text-slate-500">Events this year</dt>
          <dd className="num mt-1 text-2xl font-semibold text-ink">{events.length}</dd>
          {finished < events.length && <dd className="mt-1 text-xs text-slate-600">{events.length - finished} open, {finished} finished</dd>}
        </div>
      </dl>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card flex min-w-0 flex-col lg:col-span-2">
          <div className="flex items-center justify-between px-5 pt-5">
            <h2 className="h2">This school year</h2>
            {events.length > 0 && <Button variant="link" asChild><Link href="/events">All events</Link></Button>}
          </div>
          {events.length ? (
            <div className="relative mt-3 overflow-x-auto">
              <table className="tbl">
                <thead><tr><th>Event</th><th>Date</th><th>Net income</th><th>Status</th></tr></thead>
                <tbody>
                  {events.map((e) => (
                    <tr key={e.id}>
                      <td>
                        <Link href={eventHref(e)} aria-label={`${e.finished ? "View" : "Open"} ${e.name}`} className="relative block w-max max-w-72 rounded-ui font-medium wrap-anywhere whitespace-normal text-accent before:absolute before:inset-x-0 before:-inset-y-2.5 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">{e.name}</Link>
                      </td>
                      <td>{day(e.date)}</td>
                      <td className="num">{e.finished ? money(e.net) : <span className="text-slate-500">Not yet</span>}</td>
                      <td>
                        {e.finished
                          ? <Badge variant="green"><Icon name="check" className="size-3" />Finished</Badge>
                          : <Badge variant="amber"><Icon name="clock" className="size-3" />{nextFor(e).button}</Badge>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-1 flex-col justify-center px-5 pt-6 pb-8 text-center">
              <span className="mx-auto grid size-14 place-content-center rounded-full bg-slate-100 text-slate-500"><Icon name="calendar" className="size-7" /></span>
              <p className="mt-2 text-sm font-medium text-slate-900">No events yet</p>
              <p className="mt-1 text-sm text-slate-500">Events you close out show up here.</p>
            </div>
          )}
        </div>

        <div className="card p-5">
          <h2 className="h2">Club</h2>
          <dl className="mt-3 space-y-3 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-slate-500">Members</dt><dd className="font-medium text-slate-900">{club.members.length}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-slate-500">Spreadsheet</dt><dd className="font-medium text-slate-900">{club.sheet.book ? "Google Sheet" : "Not connected"}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-slate-500">Opening balance</dt><dd className="num font-medium text-slate-900">{club.start_balance === null ? "—" : money(club.start_balance)}</dd></div>
          </dl>
          <ul className="mt-5 space-y-1 border-t border-slate-100 pt-4">
            <li><Link href="/members" className="nav-link px-0"><Icon name="users" className="size-4" />Edit members</Link></li>
            <li><Link href="/club" className="nav-link px-0"><Icon name="pencil" className="size-4" />Edit club details</Link></li>
            {!club.sheet.book && open && <li><Link href={`/event/export?id=${open.id}`} className="nav-link px-0"><Icon name="link" className="size-4" />Connect a Google Sheet</Link></li>}
            {editor && <li><DeleteClub id={club.id} name={club.name} events={summary.events.length} /></li>}
          </ul>
        </div>
      </div>
    </>
  );
}
