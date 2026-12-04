import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { StepBar } from "@/components/step-bar";
import { pickState, on, STATUS_TEXT, type PageProps } from "@/lib/screens";

export default async function Settle({ searchParams }: PageProps) {
  const state = pickState("settle", (await searchParams).state);
  const STATUS = STATUS_TEXT["settle"];
  return (
    <>
      <StepBar step={6} status={STATUS[state] ?? STATUS.all ?? ""} />
      <header className="mt-8"><h1 className="h1">Paybacks</h1></header>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-content-center rounded-full bg-slate-200 text-sm font-medium">MP</span>
                <div>
                  <p className="font-medium text-slate-900">Maya Patel</p>
                  <p className="num text-xs text-slate-600">Spent $126.50 on 1 receipt</p>
                </div>
              </div>
              <dl className="grid grid-cols-3 gap-6 text-right text-sm">
                <div><dt className="text-xs text-slate-600">Owed</dt><dd className="num mt-0.5 text-slate-700">$126.50</dd></div>
                <div>
                  <dt className="text-xs text-slate-600">Paid</dt>
                  <dd className="num mt-0.5 text-slate-700">
                    {state === "owed" && (
                      <span>$0.00</span>
                    )}
                    {state === "part" && (
                      <span>$60.00</span>
                    )}
                    {state === "paid" && (
                      <span>$126.50</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-600">Remaining</dt>
                  <dd className="num mt-0.5 text-lg font-semibold text-ink">
                    {state === "owed" && (
                      <span>$126.50</span>
                    )}
                    {state === "part" && (
                      <span>$66.50</span>
                    )}
                    {state === "paid" && (
                      <span>$0.00</span>
                    )}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="mt-4 h-2 rounded-full" style={{"background":"#e2e8f0"}}>
              {state === "part" && (
                <div className="h-2 rounded-full" style={{"width":"47%","background":"color-mix(in oklch, #e0a526 94%, #e07b39)"}} />
              )}
              {state === "paid" && (
                <div className="h-2 rounded-full" style={{"width":"100%","background":"color-mix(in oklch, #059669 100%, #e0a526)"}} />
              )}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-slate-600">
                {state === "owed" && (
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="clock" className="size-4 text-slate-400" />
                    Nothing paid back yet
                  </span>
                )}
                {on(state, "part", "num") && (
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="phone" className="size-4 text-slate-400" />
                    Paid $60.00 by Venmo on Nov 20
                  </span>
                )}
                {state === "paid" && (
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="phone" className="size-4 text-slate-400" />
                    Paid $126.50 by Venmo
                  </span>
                )}
              </span>
              {on(state, "part", "paid") && (
                <Button variant="link"><Icon name="undo" className="size-4" />Undo last payment</Button>
              )}
            </div>
          </div>
          <div className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-content-center rounded-full bg-slate-200 text-sm font-medium">JC</span>
                <div>
                  <p className="font-medium text-slate-900">Jamie Chen</p>
                  <p className="num text-xs text-slate-600">Spent $98.00 on 1 receipt</p>
                </div>
              </div>
              <dl className="grid grid-cols-3 gap-6 text-right text-sm">
                <div><dt className="text-xs text-slate-600">Owed</dt><dd className="num mt-0.5 text-slate-700">$98.00</dd></div>
                <div>
                  <dt className="text-xs text-slate-600">Paid</dt>
                  <dd className="num mt-0.5 text-slate-700">
                    {on(state, "owed", "part") && (
                      <span>$0.00</span>
                    )}
                    {state === "paid" && (
                      <span>$98.00</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-600">Remaining</dt>
                  <dd className="num mt-0.5 text-lg font-semibold text-ink">
                    {on(state, "owed", "part") && (
                      <span>$98.00</span>
                    )}
                    {state === "paid" && (
                      <span>$0.00</span>
                    )}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="mt-4 h-2 rounded-full" style={{"background":"#e2e8f0"}}>
              {state === "paid" && (
                <div className="h-2 rounded-full" style={{"width":"100%","background":"color-mix(in oklch, #059669 100%, #e0a526)"}} />
              )}
            </div>
            <p className="mt-3 text-sm text-slate-600">
              {on(state, "owed", "part") && (
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="clock" className="size-4 text-slate-400" />
                  Nothing paid back yet
                </span>
              )}
              {state === "paid" && (
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="phone" className="size-4 text-slate-400" />
                  Paid $98.00 by Zelle
                </span>
              )}
            </p>
          </div>
          <div className="card flex flex-wrap items-center justify-between gap-3 p-5 text-sm">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-content-center rounded-full bg-slate-100 text-slate-500">
                <Icon name="card" className="size-4" />
              </span>
              <div>
                <p className="font-medium text-slate-900">Club card</p>
                <p className="num text-xs text-slate-600">Spent $24.00 on 1 receipt</p>
              </div>
            </div>
            <p className="text-slate-600">Club money, so nobody is owed</p>
          </div>
        </div>
        <div className="space-y-4">
          {on(state, "owed", "part") && (
            <form className="card space-y-4 p-5">
              <h2 className="h2">Record a payment</h2>
              <div>
                <label className="label" htmlFor="pay-who">Paid to</label>
                <select className="input" id="pay-who">
                  <option>Jamie Chen ($98.00 remaining)</option>
                  {state === "owed" && (
                    <option>Maya Patel ($126.50 remaining)</option>
                  )}
                  {state === "part" && (
                    <option>Maya Patel ($66.50 remaining)</option>
                  )}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label" htmlFor="pay-amt">Amount sent</label>
                  <Input className="num" id="pay-amt" defaultValue="98.00" />
                </div>
                <div>
                  <label className="label" htmlFor="pay-how">Paid with</label>
                  <select className="input" id="pay-how">
                    <option>Zelle</option>
                    <option>Venmo</option>
                    <option>Cash</option>
                    <option>Check</option>
                  </select>
                </div>
              </div>
              {state === "part" && (
                <Button variant="primary" className="w-full" asChild>
                  <Link href="/event/paybacks?state=paid">Record payment</Link>
                </Button>
              )}
              {state === "owed" && (
                <Button variant="primary" className="w-full" asChild>
                  <Link href="/event/paybacks?state=part">Record payment</Link>
                </Button>
              )}
              <p className="text-xs text-slate-600">This only keeps a record. Tallyable never sends money.</p>
            </form>
          )}
          {on(state, "owed", "part") && (
            <div className="card p-5">
              <h2 className="h2">Haven't paid everyone yet?</h2>
              <p className="mt-1 text-sm text-slate-600">
                You can finish the event now. Paybacks stay open until you record them.
              </p>
              <Button variant="secondary" className="mt-3 w-full" asChild>
                <Link href="/event/closed?state=open">Finish now, pay back later</Link>
              </Button>
            </div>
          )}
          {state === "paid" && (
            <div className="card p-5">
              <p className="badge-green"><Icon name="check" className="size-3" />Everyone is paid back</p>
              <p className="mt-2 text-sm text-slate-600">Finish the event. The club balance after paybacks becomes $1,591.50.</p>
              <Button variant="primary" className="mt-4 w-full" asChild>
                <Link href="/event/closed?state=done">Finish event</Link>
              </Button>
            </div>
          )}
          <div className="card p-5">
            <h2 className="h2">Paperwork</h2>
            <ul className="mt-3 space-y-2">
              <li><Button variant="link"><Icon name="download" className="size-4" />Funder report (PDF)</Button></li>
              <li><Button variant="link"><Icon name="download" className="size-4" />All receipt photos (one PDF)</Button></li>
            </ul>
            <details className="group mt-4 border-t border-slate-100 pt-3 text-sm [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between text-slate-600">
                Funder limits{" "}
                <Icon name="chevron-down" className="size-4 transition group-open:-rotate-180" />
              </summary>
              <p className="mt-2 text-slate-600">
                If a grant pays for this event, it may not cover tax and tip. The report lists those $20.00 on their own line.
              </p>
            </details>
          </div>
        </div>
      </div>
    </>
  );
}
