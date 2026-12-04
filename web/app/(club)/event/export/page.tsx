import Link from "next/link";
import { SampleBooks } from "@/components/sample/export";
import { EventHead } from "@/components/steps/event-head";
import { CATEGORY_LOOK, ordered } from "@/components/steps/expense-bar";
import { ExportPanel } from "@/components/steps/export";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { api, loadEvent } from "@/lib/api";
import { at } from "@/lib/event-steps";
import { day, money, people } from "@/lib/format";
import { pickState, type PageProps } from "@/lib/screens";

const dash = <td style={{ color: "#94a3b8" }}>—</td>;

export default async function Books({ searchParams }: PageProps) {
  const { id, state } = await searchParams;
  if (!id) return <SampleBooks state={pickState("books", state)} />;
  const loaded = await loadEvent(id);
  const { event, club, numbers } = loaded;
  const bot = await api<{ email: string | null }>("/sheets/bot-email").then((x) => x.email).catch(() => null);
  return (
    <>
      <EventHead step={5} title="Export to your sheet" loaded={loaded} />
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="px-5 pt-5">
            <h2 className="h2">Preview</h2>
            <p className="mt-0.5 text-sm text-slate-600">{event.name}, {day(event.date)}{event.attendees ? `, ${people(event.attendees)}` : ""}</p>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="tbl">
              <thead><tr><th>Line</th><th>Income</th><th>Expenses</th></tr></thead>
              <tbody className="num">
                {Object.entries(event.income).map(([k, v]) => <tr key={k}><td>{k}</td><td>{money(v)}</td>{dash}</tr>)}
                {ordered(numbers.categories).map(([k, v]) => (
                  <tr key={k}>
                    <td><span className="flex items-center gap-2"><Icon name={CATEGORY_LOOK[k]!.icon} className="size-4 text-slate-500" />{k}</span></td>
                    {dash}<td>{money(v)}</td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-semibold"><td>Net result</td><td /><td>{money(numbers.net)}</td></tr>
              </tbody>
            </table>
          </div>
          <p className="px-5 py-3 text-xs text-slate-600">
            {numbers.checked} accepted receipt{numbers.checked === 1 ? "" : "s"}.{" "}
            <Link className="underline" href={at("/event/totals", id)}>Change the income</Link>
          </p>
        </div>
        <div className="space-y-4">
          <ExportPanel eventId={id} sheet={club.sheet?.book ?? null} title={club.sheet?.title ?? null} bot={bot} sentAt={event.sent_at ?? null}
            ready={numbers.checked > 0} readOnly={!loaded.editable || event.finished} />
          <div className="card p-5">
            <h2 className="h2">Excel file</h2>
            {numbers.checked > 0
              ? <Button variant="secondary" className="mt-3 w-full" asChild><a href={`/files/xlsx/${id}`}><Icon name="download" className="size-4" />Download Excel file</a></Button>
              : <Button variant="secondary" className="mt-3 w-full" disabled><Icon name="download" className="size-4" />Download Excel file</Button>}
          </div>
          {!club.sheet?.book && (
            <Button variant="secondary" className="w-full" asChild><Link href={at("/event/paybacks", id)}>Skip to paybacks</Link></Button>
          )}
        </div>
      </div>
    </>
  );
}
