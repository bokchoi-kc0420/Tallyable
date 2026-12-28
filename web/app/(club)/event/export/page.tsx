import Link from "next/link";
import { SampleBooks } from "@/components/sample/export";
import { EventHead } from "@/components/steps/event-head";
import { CATEGORY_LOOK, ordered } from "@/components/steps/expense-bar";
import { ExcelCard, ExportPanel } from "@/components/steps/export";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { api, loadEvent } from "@/lib/api";
import { at } from "@/lib/event-steps";
import { day, money, people } from "@/lib/format";
import { pickState, type PageProps } from "@/lib/screens";

const dash = <td className="!text-slate-500">—</td>;

export const metadata = { title: "Export" };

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
          <div className="relative mt-3 overflow-x-auto">
            <table className="tbl">
              <thead><tr><th>Category</th><th>Income</th><th>Expenses</th></tr></thead>
              <tbody className="num">
                {Object.entries(event.income).map(([k, v]) => <tr key={k}><td>{k}</td><td>{money(v)}</td>{dash}</tr>)}
                {ordered(numbers.categories).map(([k, v]) => (
                  <tr key={k}>
                    <td><span className="flex items-center gap-2"><Icon name={CATEGORY_LOOK[k]!.icon} className="size-4 text-slate-500" />{k}</span></td>
                    {dash}<td>{money(v)}</td>
                  </tr>
                ))}
                <tr className="font-semibold"><td>Total</td><td>{money(numbers.income)}</td><td>{money(-Number(numbers.expenses))}</td></tr>
                <tr className="bg-slate-100 font-semibold"><td>Net income</td><td colSpan={2}>{money(numbers.net)}</td></tr>
              </tbody>
            </table>
          </div>
          <p className="px-5 py-3 text-xs text-slate-600">
            {numbers.checked} accepted receipt{numbers.checked === 1 ? "" : "s"}.{" "}
            <Link className="underline" href={at("/event/totals", id)}>Edit income</Link>
          </p>
        </div>
        <div className="flex flex-col gap-4">
          <ExportPanel eventId={id} sheet={club.sheet?.book ?? null} title={club.sheet?.title ?? null} bot={bot} sentAt={event.sent_at ?? null}
            ready={numbers.checked > 0} readOnly={!loaded.editable || event.finished} />
          <ExcelCard eventId={id} ready={numbers.checked > 0} connected={!!club.sheet?.book} sent={!!event.sent_at} />
        </div>
      </div>
    </>
  );
}
