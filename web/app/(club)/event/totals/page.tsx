import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { StepBar } from "@/components/step-bar";
import { pickState, on, STATUS_TEXT, type PageProps } from "@/lib/screens";

export default async function Money({ searchParams }: PageProps) {
  const state = pickState("money", (await searchParams).state);
  const STATUS = STATUS_TEXT["money"];
  return (
    <>
      <StepBar step={4} status={STATUS[state] ?? STATUS.all ?? ""} />
      <header className="mt-8"><h1 className="h1">Event totals</h1></header>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="px-5 pt-5">
            <h2 className="h2">Income</h2>
            <p className="mt-0.5 text-sm text-slate-600">Ticket sales, food sales, sponsor money.</p>
          </div>
          <div className="mt-3 space-y-3 px-5">
            {on(state, "totals", "wrong") && (
              <div className="flex items-start gap-3">
                <Input className="mt-0 flex-1" defaultValue="Ticket sales" aria-label="Source" />
                <div>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 start-3 grid place-content-center text-sm text-slate-500">
                      $
                    </span>
                    <Input className="num mt-0 w-32 ps-7 text-right" defaultValue="480.00" aria-label="Amount" />
                  </div>
                </div>
                <button className="icon-btn-danger mt-1" aria-label="Remove"><Icon name="trash" className="size-4" /></button>
              </div>
            )}
            {on(state, "totals", "wrong") && (
              <div className="flex items-start gap-3">
                <Input className="mt-0 flex-1" defaultValue="Concessions" aria-label="Source" />
                <div>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 start-3 grid place-content-center text-sm text-slate-500">
                      $
                    </span>
                    {state === "totals" && (
                      <Input className="num mt-0 w-32 ps-7 text-right" defaultValue="120.00" aria-label="Amount" />
                    )}
                    {state === "wrong" && (
                      <Input className="input-error num mt-0 w-32 ps-7 text-right" defaultValue="-120" aria-label="Amount" aria-invalid="true" />
                    )}
                  </div>
                  {state === "wrong" && (
                    <p className="error max-w-32">Use 0 or more.</p>
                  )}
                </div>
                <button className="icon-btn-danger mt-1" aria-label="Remove"><Icon name="trash" className="size-4" /></button>
              </div>
            )}
            {state === "noincome" && (
              <div className="flex items-start gap-3">
                <Input className="mt-0 flex-1" placeholder="For example, Ticket sales" aria-label="Source" />
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 start-3 grid place-content-center text-sm text-slate-500">
                    $
                  </span>
                  <Input className="num mt-0 w-32 ps-7 text-right" placeholder="0.00" aria-label="Amount" />
                </div>
              </div>
            )}
          </div>
          <div className="px-5 py-4">
            <Button variant="link"><Icon name="plus" className="size-4" />Add another source</Button>
          </div>
          <div className="border-t border-slate-100 px-5 py-4">
            <h3 className="text-sm font-medium text-slate-900">Expenses from 3 checked receipts</h3>
            <div className="mt-3 flex overflow-hidden rounded-ui text-xs font-semibold" style={{"height":"28px","gap":"2px"}} role="img" aria-label="Food 42%, Drink 40%, Other 10%, Tax and tip 8%">
              <div className="num grid place-content-center" style={{"width":"42.3%","background":"#2c5f8f","color":"#fff"}}>
                42%
              </div>
              <div className="num grid place-content-center" style={{"width":"40.0%","background":"#4f7ca6","color":"#fff"}}>
                40%
              </div>
              <div className="num grid place-content-center" style={{"width":"9.7%","background":"#94a3b8","color":"#1b2430"}}>
                10%
              </div>
              <div className="num grid place-content-center" style={{"width":"8.0%","background":"#cbd5e1","color":"#1b2430"}}>
                8%
              </div>
            </div>
            <ul className="mt-2 divide-y divide-slate-100 text-sm">
              <li className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2">
                  <span style={{"width":"10px","height":"10px","borderRadius":"2px","display":"inline-block","background":"#2c5f8f"}} />
                  <Icon name="pizza" className="size-4 text-slate-500" />
                  Food
                </span>
                <span className="num">$105.00</span>
              </li>
              <li className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2">
                  <span style={{"width":"10px","height":"10px","borderRadius":"2px","display":"inline-block","background":"#4f7ca6"}} />
                  <Icon name="cup" className="size-4 text-slate-500" />
                  Drink
                </span>
                <span className="num">$99.50</span>
              </li>
              <li className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2">
                  <span style={{"width":"10px","height":"10px","borderRadius":"2px","display":"inline-block","background":"#94a3b8"}} />
                  <Icon name="tag" className="size-4 text-slate-500" />
                  Other
                </span>
                <span className="num">$24.00</span>
              </li>
              <li className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2">
                  <span style={{"width":"10px","height":"10px","borderRadius":"2px","display":"inline-block","background":"#cbd5e1"}} />
                  <Icon name="receipt" className="size-4 text-slate-500" />
                  Tax and tip
                </span>
                <span className="num">$20.00</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="card self-start p-5">
          <h2 className="h2">Film Night totals</h2>
          <dl className="mt-4 divide-y divide-slate-100 text-sm">
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-600">Income</dt>
              <dd className="num font-medium">
                {state === "totals" && (
                  <span>$600.00</span>
                )}
                {on(state, "wrong", "noincome") && (
                  <span className="text-slate-400">$480.00</span>
                )}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-600">Expenses</dt>
              <dd className="num font-medium">−$248.50</dd>
            </div>
            <div className="flex justify-between py-2.5 text-base">
              <dt className="font-semibold text-ink">Net result</dt>
              <dd className="num font-semibold">
                {state === "totals" && (
                  <span className="text-ink">$351.50</span>
                )}
                {state === "wrong" && (
                  <span className="text-slate-500">Fix the amount</span>
                )}
                {state === "noincome" && (
                  <span className="text-red-700">−$248.50</span>
                )}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-600">Share of income kept</dt>
              <dd className="num font-medium">
                {state === "totals" && (
                  <span>58.6%</span>
                )}
                {on(state, "wrong", "noincome") && (
                  <span className="text-slate-400">—</span>
                )}
              </dd>
            </div>
          </dl>
          {state === "noincome" && (
            <p className="mt-2 text-xs text-slate-600">
              If the event had no income, leave this blank. The event then shows as a cost to the club.
            </p>
          )}
          {on(state, "totals", "noincome") && (
            <Button variant="primary" className="mt-5 w-full" asChild>
              <Link href="/event/export">Next: preview export</Link>
            </Button>
          )}
          {state === "wrong" && (
            <Button className="mt-5 w-full" variant="primary" disabled>Next: preview export</Button>
          )}
        </div>
      </div>
    </>
  );
}
