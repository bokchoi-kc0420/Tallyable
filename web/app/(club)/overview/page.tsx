import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/icon";
import { pickState, on, type PageProps } from "@/lib/screens";

export default async function Overview({ searchParams }: PageProps) {
  const state = pickState("overview", (await searchParams).state);
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">School year 2026–27</p><h1 className="h1 mt-1">Film Society</h1></div>
        {on(state, "progress", "done") && (
          <Button variant="secondary" asChild>
            <Link href="/event/start"><Icon name="plus" className="size-4" />Start an event</Link>
          </Button>
        )}
      </header>
      <div className="card mt-6 flex flex-wrap items-center justify-between gap-4 border-slate-300 p-5">
        {state === "progress" && (
          <div>
            <p className="eyebrow">Next up</p>
            <p className="mt-1 text-base font-semibold text-ink">Check 3 receipts for Film Night</p>
            <p className="mt-0.5 text-sm text-slate-600">The app read them. Your files and drafts are saved.</p>
          </div>
        )}
        {state === "progress" && (
          <Button variant="primary" asChild>
            <Link href="/event/check">Check receipts</Link>
          </Button>
        )}
        {state === "new" && (
          <div>
            <p className="eyebrow">Next up</p>
            <p className="mt-1 text-base font-semibold text-ink">Close out your first event</p>
            <p className="mt-0.5 text-sm text-slate-600">Start with the event name and who took part. Receipts come next.</p>
          </div>
        )}
        {state === "new" && (
          <Button variant="primary" asChild>
            <Link href="/event/start">Start an event</Link>
          </Button>
        )}
        {state === "done" && (
          <div>
            <p className="eyebrow">No open items</p>
            <p className="mt-1 text-base font-semibold text-ink">Every event is closed and everyone is paid back</p>
            <p className="mt-0.5 text-sm text-slate-600">Start the next event when you have receipts.</p>
          </div>
        )}
      </div>
      <dl className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-ui border border-accent bg-accent p-5 shadow-card">
          <span className="stat-ic !bg-white/15 !text-white"><Icon name="bank" className="size-5" /></span>
          <dt className="text-sm text-white/85">Club balance</dt>
          <dd className="num mt-1 text-2xl font-semibold text-white">
            {on(state, "progress", "new") && (
              <span>$1,240.00</span>
            )}
            {state === "done" && (
              <span>$1,591.50</span>
            )}
          </dd>
          <dd className="mt-1 text-xs text-white/85">Counts finished events only</dd>
        </div>
        <div className="card p-5">
          <span className="stat-ic"><Icon name="users" className="size-5" /></span>
          <dt className="text-sm text-slate-500">Still owed</dt>
          <dd className="num mt-1 text-2xl font-semibold text-ink">
            {state === "progress" && (
              <span>$224.50</span>
            )}
            {on(state, "new", "done") && (
              <span>$0.00</span>
            )}
          </dd>
          <dd className="mt-1 text-xs text-slate-600">
            {state === "progress" && (
              <span>2 people, Film Night. Receipts not checked yet.</span>
            )}
            {on(state, "new", "done") && (
              <span>Nobody is owed money</span>
            )}
          </dd>
        </div>
        <div className="card p-5">
          <span className="stat-ic"><Icon name="calendar" className="size-5" /></span>
          <dt className="text-sm text-slate-500">Events this year</dt>
          <dd className="num mt-1 text-2xl font-semibold text-ink">
            {on(state, "progress", "done") && (
              <span>2</span>
            )}
            {state === "new" && (
              <span>0</span>
            )}
          </dd>
          <dd className="mt-1 text-xs text-slate-600">
            {state === "progress" && (
              <span>1 open, 1 finished</span>
            )}
            {state === "done" && (
              <span>All finished</span>
            )}
            {state === "new" && (
              <span>Start your first one</span>
            )}
          </dd>
        </div>
      </dl>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card self-start lg:col-span-2">
          <div className="flex items-center justify-between px-5 pt-5">
            <h2 className="h2">This school year</h2>
            {on(state, "progress", "done") && (
              <Button variant="link" asChild>
                <Link href="/events">All events</Link>
              </Button>
            )}
          </div>
          {on(state, "progress", "done") && (
            <div className="mt-3 overflow-x-auto">
              <table className="tbl">
                <thead><tr><th>Event</th><th>Date</th><th>Net result</th><th>Status</th></tr></thead>
                <tbody>
                  <tr>
                    <td className="font-medium">Film Night</td>
                    <td>Nov 14, 2026</td>
                    <td className="num">
                      {state === "progress" && (
                        <span className="text-slate-500">Not yet</span>
                      )}
                      {state === "done" && (
                        <span>$351.50</span>
                      )}
                    </td>
                    <td>
                      {state === "progress" && (
                        <Badge variant="amber"><Icon name="clock" className="size-3" />Checking receipts</Badge>
                      )}
                      {state === "done" && (
                        <Badge variant="green"><Icon name="check" className="size-3" />Finished</Badge>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="font-medium">Welcome social</td>
                    <td>Sep 26, 2026</td>
                    <td className="num">$94.00</td>
                    <td><Badge variant="green"><Icon name="check" className="size-3" />Finished</Badge></td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
          {state === "new" && (
            <div className="px-5 pt-6 pb-8 text-center">
              <span className="mx-auto grid size-14 place-content-center rounded-full bg-slate-100 text-slate-500">
                <Icon name="calendar" className="size-7" />
              </span>
              <p className="mt-2 text-sm font-medium text-slate-900">No events yet</p>
              <p className="mt-1 text-sm text-slate-500">Events you close out show up here.</p>
            </div>
          )}
        </div>
        <div className="card p-5">
          <h2 className="h2">Club</h2>
          <dl className="mt-3 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Members</dt>
              <dd className="font-medium text-slate-900">
                {on(state, "progress", "done") && (
                  <span>5</span>
                )}
                {state === "new" && (
                  <span>3</span>
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Books</dt>
              <dd className="font-medium text-slate-900">
                {on(state, "progress", "done") && (
                  <span>Google Sheet</span>
                )}
                {state === "new" && (
                  <span>Not connected</span>
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Opening balance</dt>
              <dd className="num font-medium text-slate-900">$1,240.00</dd>
            </div>
          </dl>
          <ul className="mt-5 space-y-1 border-t border-slate-100 pt-4">
            <li><Link className="nav-link px-0" href="/members"><Icon name="users" className="size-4" />Edit members</Link></li>
            <li>
              <Link className="nav-link px-0" href="/overview"><Icon name="pencil" className="size-4" />Edit club details</Link>
            </li>
            <li>
              <Link className="nav-link px-0" href="/event/export">
                <Icon name="link" className="size-4" />
                Connect a Google Sheet
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
