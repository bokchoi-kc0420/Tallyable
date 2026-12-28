import { finishEvent } from "@/app/(club)/event/actions";
import { SampleSettle } from "@/components/sample/paybacks";
import { EventHead } from "@/components/steps/event-head";
import { GrowBar } from "@/components/steps/grow-bar";
import { PaybackForm, UndoPayback } from "@/components/steps/paybacks";
import { StatusButton } from "@/components/steps/status-button";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { loadEvent } from "@/lib/api";
import { CLUB_CARD, payerRows } from "@/lib/event-steps";
import { initials, money } from "@/lib/format";
import { pickState, type PageProps } from "@/lib/screens";

export const metadata = { title: "Reimbursements" };

export default async function Settle({ searchParams }: PageProps) {
  const { id, state } = await searchParams;
  if (!id) return <SampleSettle state={pickState("settle", state)} />;
  const loaded = await loadEvent(id);
  const { event, numbers, summary } = loaded;
  const rows = payerRows(numbers);
  const open = rows.filter((r) => r.left > 0);
  const card = numbers.spent[CLUB_CARD];
  const last = event.paybacks.at(-1);
  const canChange = loaded.editable && !event.finished;
  const finish = {
    action: finishEvent.bind(null, id), busyLabel: "Finishing…",
    lost: "Couldn't confirm the event was finished. Refresh the page to check before you try again.",
  };
  const balanceAfter = summary.balance === null ? null : Number(summary.balance) + (event.finished ? 0 : Number(numbers.net));
  const paidFor = (who: string) => event.paybacks.filter((p) => p.payer === who);

  return (
    <>
      <EventHead step={6} title="Reimbursements" loaded={loaded} />
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {!rows.length && !card && <div className="card p-5 text-sm text-slate-600">No accepted receipts yet.</div>}
          {rows.map((r) => (
            <div key={r.who} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-content-center rounded-full bg-slate-200 text-sm font-medium">{initials(r.who)}</span>
                  <div>
                    <p className="font-medium text-slate-900">{r.who}</p>
                    <p className="num text-xs text-slate-600">Spent {money(r.owed)} on {r.receipts} receipt{r.receipts === 1 ? "" : "s"}</p>
                  </div>
                </div>
                <dl className="grid grid-cols-3 gap-6 text-right text-sm">
                  <div><dt className="text-xs text-slate-600">Owed</dt><dd className="num mt-0.5 text-slate-700">{money(r.owed)}</dd></div>
                  <div><dt className="text-xs text-slate-600">Paid</dt><dd className="num mt-0.5 text-slate-700">{money(r.paid)}</dd></div>
                  <div><dt className="text-xs text-slate-600">Remaining</dt><dd className="num mt-0.5 text-lg font-semibold text-ink">{money(r.left)}</dd></div>
                </dl>
              </div>
              <div className="mt-4 h-2 rounded-full" style={{ background: "#e2e8f0" }}>
                {r.paid > 0 && <GrowBar pct={r.pct} className="h-2 rounded-full" />}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Icon name={r.paid ? "phone" : "clock"} className="size-4 text-slate-400" />
                  {r.paid ? paidFor(r.who).map((p) => `${money(p.amount)} by ${p.method}`).join(", ") : "No payments recorded yet"}
                </span>
                {loaded.editable && last?.payer === r.who && <UndoPayback eventId={id} />}
              </div>
            </div>
          ))}
          {card && (
            <div className="card flex flex-wrap items-center justify-between gap-3 p-5 text-sm">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-content-center rounded-full bg-slate-100 text-slate-500"><Icon name="card" className="size-4" /></span>
                <div>
                  <p className="font-medium text-slate-900">Club card</p>
                  <p className="num text-xs text-slate-600">Spent {money(card.amount)} on {card.receipts} receipt{card.receipts === 1 ? "" : "s"}</p>
                </div>
              </div>
              <p className="text-slate-600">Club card (no reimbursement needed)</p>
            </div>
          )}
        </div>
        <div className="space-y-4">
          {loaded.editable && open.length > 0 && <PaybackForm key={open.map((o) => `${o.who}${o.left}`).join()} eventId={id} open={open} today={new Date().toLocaleDateString("en-CA")} />}
          {canChange && open.length > 0 && (
            <div className="card p-5">
              <h2 className="h2">Haven&apos;t paid everyone yet?</h2>
              <p className="mt-1 text-sm text-slate-600">You can finish the event now. Reimbursements stay open until you record them.</p>
              <StatusButton {...finish} label="Finish & pay later" className="btn-secondary mt-3 w-full disabled:opacity-50" />
            </div>
          )}
          {canChange && !open.length && (
            <div className="card p-5">
              <p className="badge-green"><Icon name="check" className="size-3" />{rows.length ? "Everyone paid back" : "No reimbursements needed"}</p>
              {balanceAfter !== null && (
                <>
                  <p className="mt-3 text-sm text-slate-600">Club balance</p>
                  <p className="num mt-0.5 flex items-center gap-2 text-lg font-semibold text-ink">
                    <span className="text-slate-500 line-through decoration-1">{money(balanceAfter - (event.finished ? 0 : Number(numbers.net)))}</span>
                    <Icon name="arrow-right" className="size-4 text-slate-400" />{money(balanceAfter)}
                  </p>
                </>
              )}
              <StatusButton {...finish} label="Finish event" className="btn-primary mt-4 w-full" />
            </div>
          )}
          <div className="card p-5">
            <h2 className="h2">Exports</h2>
            <ul className="mt-3 space-y-2">
              <li><Button variant="link" asChild><a href={`/files/xlsx/${id}`}><Icon name="download" className="size-4" />Download ledger (.xlsx)</a></Button></li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
