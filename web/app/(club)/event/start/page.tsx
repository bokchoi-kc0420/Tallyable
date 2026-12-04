import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { StepBar } from "@/components/step-bar";
import { pickState, on, STATUS_TEXT, type PageProps } from "@/lib/screens";

export default async function StartEvent({ searchParams }: PageProps) {
  const state = pickState("start-event", (await searchParams).state);
  const STATUS = STATUS_TEXT["start-event"];
  return (
    <>
      <StepBar step={1} status={STATUS[state] ?? STATUS.all ?? ""} />
      <header className="mt-8"><h1 className="h1">Start an event</h1></header>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <form className="card space-y-5 p-6 lg:col-span-2">
          <div>
            <label className="label" htmlFor="ev-name">Event name</label>
            {state === "filled" && (
              <Input id="ev-name" defaultValue="Film Night" />
            )}
            {on(state, "empty", "nomembers") && (
              <Input id="ev-name-2" placeholder="For example, Film Night" />
            )}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="ev-date">Date</label>
              <Input className="num" id="ev-date" type="date" defaultValue="2026-11-14" />
            </div>
            <div>
              <label className="label" htmlFor="ev-count">Head count</label>
              {state === "filled" && (
                <Input className="num" id="ev-count" defaultValue="40" inputMode="numeric" />
              )}
              {on(state, "empty", "nomembers") && (
                <Input className="num" id="ev-count-2" placeholder="0" inputMode="numeric" />
              )}
              <p className="hint">How many people came. Some funders ask for it.</p>
            </div>
          </div>
          <fieldset>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <legend className="label">
                Who might pay for things?{" "}
                {state === "filled" && (
                  <span className="font-normal text-slate-500">3 of 3 picked</span>
                )}
                {state === "empty" && (
                  <span className="font-normal text-slate-500">0 of 3 picked</span>
                )}
              </legend>
              {on(state, "filled", "empty") && (
                <div className="flex gap-4">
                  <Button variant="link" type="button">Select all</Button>
                  <Button variant="link" type="button">Clear all</Button>
                </div>
              )}
            </div>
            {on(state, "filled", "empty") && (
              <p className="hint">Only these people show in the Payer menu. You can add someone later, next to their receipt.</p>
            )}
            {on(state, "filled", "empty") && (
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                <label className="flex cursor-pointer items-center gap-3 rounded-ui border border-slate-200 px-3 py-2.5 text-sm has-checked:border-accent has-checked:bg-sky-50">
                  <input className="size-4 accent-[#2c5f8f]" type="checkbox" defaultChecked={state === "filled"} readOnly />
                  {" "}Maya Patel
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-ui border border-slate-200 px-3 py-2.5 text-sm has-checked:border-accent has-checked:bg-sky-50">
                  <input className="size-4 accent-[#2c5f8f]" type="checkbox" defaultChecked={state === "filled"} readOnly />
                  {" "}Jamie Chen
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-ui border border-slate-200 px-3 py-2.5 text-sm has-checked:border-accent has-checked:bg-sky-50">
                  <input className="size-4 accent-[#2c5f8f]" type="checkbox" defaultChecked={state === "filled"} readOnly />
                  {" "}Alex Morgan
                </label>
              </div>
            )}
            {state === "nomembers" && (
              <div className="mt-3 rounded-ui border border-dashed border-slate-300 p-5 text-center">
                <p className="text-sm font-medium text-slate-900">Your club has no members yet</p>
                <p className="mt-1 text-sm text-slate-500">Add the people who paid for things, so you can pay them back.</p>
                <div className="mx-auto mt-4 flex max-w-sm gap-2">
                  <Input className="mt-0" placeholder="Name" aria-label="Member name" />
                  <Button variant="secondary" type="button">Add</Button>
                </div>
              </div>
            )}
          </fieldset>
          <div className="flex justify-end border-t border-slate-100 pt-5">
            {state === "filled" && (
              <Button variant="primary" asChild>
                <Link href="/event/receipts">Next: add receipts</Link>
              </Button>
            )}
            {on(state, "empty", "nomembers") && (
              <Button variant="primary" disabled>Next: add receipts</Button>
            )}
          </div>
        </form>
        <aside className="space-y-4 text-sm">
          <div className="note-gray note-ic">
            <Icon name="info" className="size-4" />
            <p className="font-medium text-slate-900">Where this shows up</p>
            <p className="mt-1">The name, date and head count go on the sheet row and on the funder report.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
