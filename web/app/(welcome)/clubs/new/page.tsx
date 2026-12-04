import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";
import { pickState, on, type PageProps } from "@/lib/screens";

export default async function CreateClub({ searchParams }: PageProps) {
  const state = pickState("create-club", (await searchParams).state);
  return (
    <>
      <div className="mx-auto max-w-5xl">
        <Link className="flex items-center gap-2" href="/">
          <Logo className="size-8 shrink-0" />
          <span className="text-base font-semibold tracking-tight text-ink">Tallyable</span>
        </Link>
        <header className="mt-10"><p className="eyebrow">New club</p><h1 className="h1 mt-1">Set up your club</h1></header>
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <form className="card space-y-5 p-6 lg:col-span-2">
            <div>
              <label className="label" htmlFor="club-name">Club name</label>
              {state === "empty" && (
                <Input id="club-name" placeholder="For example, Film Society" />
              )}
              {on(state, "typing", "wrong") && (
                <Input id="club-name-2" defaultValue="Film Society" />
              )}
            </div>
            <div>
              <label className="label" htmlFor="club-bank">Current bank balance</label>
              {on(state, "empty", "typing") && (
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 start-3 mt-1.5 grid place-content-center text-sm text-slate-500">
                    $
                  </span>
                  {state === "empty" && (
                    <Input className="ps-7 num" id="club-bank" placeholder="0.00" inputMode="decimal" />
                  )}
                  {state === "typing" && (
                    <Input className="ps-7 num" id="club-bank-2" defaultValue="1,240.00" inputMode="decimal" />
                  )}
                </div>
              )}
              {state === "wrong" && (
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 start-3 mt-1.5 grid place-content-center text-sm text-slate-500">
                    $
                  </span>
                  <Input className="input-error ps-7 num" id="club-bank-3" defaultValue="12OO" aria-invalid="true" aria-describedby="bank-err" />
                </div>
              )}
              {on(state, "empty", "typing") && (
                <p className="hint">Use what is in the account today, not the yearly budget.</p>
              )}
              {state === "wrong" && (
                <p className="error" id="bank-err">Type a number, like 1200 or 1,200.00. "12OO" has letters in it.</p>
              )}
            </div>
            <div>
              <label className="label" htmlFor="club-members">
                Members{" "}
                <span className="font-normal text-slate-500">(optional)</span>
              </label>
              {on(state, "typing", "wrong") && (
                <div className="mt-1.5 flex flex-wrap gap-2 rounded-ui border border-slate-300 bg-white p-2">
                  <Badge variant="gray">Maya Patel{" "}<Icon name="x" className="size-3" /></Badge>
                  <Badge variant="gray">Jamie Chen{" "}<Icon name="x" className="size-3" /></Badge>
                  <Badge variant="gray">Alex Morgan{" "}<Icon name="x" className="size-3" /></Badge>
                  <input className="min-w-24 flex-1 border-0 p-1 text-sm focus:outline-none" placeholder="Add a name" />
                </div>
              )}
              {state === "empty" && (
                <Input id="club-members" placeholder="Type a name and press Enter" />
              )}
              <p className="hint">You can add people later. You need them to say who paid.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
              {state === "typing" && (
                <Button variant="primary" asChild>
                  <Link href="/overview?state=new">Create club</Link>
                </Button>
              )}
              {on(state, "empty", "wrong") && (
                <Button variant="primary" type="button" disabled>Create club</Button>
              )}
              <Button variant="link" asChild>
                <Link href="/">Cancel</Link>
              </Button>
            </div>
          </form>
          <aside className="text-sm">
            <p className="eyebrow">Preview</p>
            <div className="card mt-2 p-5 shadow-float">
              <p className="text-xs text-slate-600">School year 2026–27</p>
              <p className="mt-1 text-lg font-semibold text-ink">
                {state === "empty" && (
                  <span>Your club</span>
                )}
                {on(state, "typing", "wrong") && (
                  <span>Film Society</span>
                )}
              </p>
              <div className="mt-4 rounded-ui border border-slate-200 p-3">
                <p className="text-xs text-slate-600">Club balance</p>
                <p className="num text-xl font-semibold text-ink">
                  {state === "empty" && (
                    <span>$0.00</span>
                  )}
                  {state === "typing" && (
                    <span>$1,240.00</span>
                  )}
                  {state === "wrong" && (
                    <span className="text-slate-400">—</span>
                  )}
                </p>
              </div>
              <p className="mt-4 text-xs text-slate-600">Members</p>
              {on(state, "typing", "wrong") && (
                <div className="mt-1 flex gap-1">
                  <span className="avatar">MP</span>
                  <span className="avatar">JC</span>
                  <span className="avatar">AM</span>
                </div>
              )}
              {state === "empty" && (
                <p className="mt-1 text-slate-500">None yet</p>
              )}
              <div className="mt-4 rounded-ui border border-dashed border-slate-300 p-3 text-slate-600">
                Your first event shows up here.
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
