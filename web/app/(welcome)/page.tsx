import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";
import { redirect } from "next/navigation";
import { signInWithGoogle } from "@/app/actions";
import { api, me, type Club } from "@/lib/api";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function FirstVisit({ searchParams }: Props) {
  const user = await me();
  if (user && (await api<Club[]>("/clubs")).length) redirect("/overview");
  const refused = Boolean((await searchParams).error);
  return (
    <>
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center gap-2">
          <Logo className="size-9 shrink-0" />
          <span className="text-lg font-semibold tracking-tight text-ink">Tallyable</span>
        </div>
        <div className="mt-12 grid gap-10 md:grid-cols-2 md:items-center">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-ink">
              Close out a club event in minutes.
            </h1>
            <p className="mt-4 text-base text-slate-600">
              For club treasurers. Works with the Google Sheet your club already uses.
            </p>
            <ol className="mt-6 space-y-2 text-sm text-slate-700">
              <li className="flex gap-3">
                <span className="num font-medium text-slate-400">1</span>
                Upload receipts and assign who paid
              </li>
              <li className="flex gap-3">
                <span className="num font-medium text-slate-400">2</span>
                Check each one against its photo
              </li>
              <li className="flex gap-3">
                <span className="num font-medium text-slate-400">3</span>
                Export it to your club sheet and record reimbursements
              </li>
            </ol>
          </div>
          <div className="card overflow-hidden" aria-label="Example: a receipt and what the app read from it">
            <div className="grid grid-cols-[150px_auto_1fr] items-start gap-3 p-5">
              <div className="self-start rotate-[-2deg] rounded-sm border border-slate-200 bg-white p-3 font-mono text-[10px] leading-4 text-slate-600 shadow-card">
                <p className="text-center font-semibold text-slate-800">CORNER MARKET</p>
                <p className="text-center">Dec 2, 6:14 PM</p>
                <div className="my-2 border-t border-dashed border-slate-300" />
                <p className="flex justify-between"><span>Chips x3</span><span>8.97</span></p>
                <p className="flex justify-between"><span>Soda 12pk</span><span>7.49</span></p>
                <p className="flex justify-between"><span>Cups</span><span>3.99</span></p>
                <p className="flex justify-between"><span>Tax</span><span>1.05</span></p>
                <div className="my-2 border-t border-dashed border-slate-300" />
                <p className="flex justify-between font-semibold text-slate-800"><span>TOTAL</span><span>21.50</span></p>
              </div>
              <Icon name="arrow-right" className="mt-16 size-5 text-slate-400" />
              <div>
                <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Scanned from receipt</p>
                <dl className="mt-2 divide-y divide-slate-100 text-sm">
                  <div className="flex justify-between py-1.5">
                    <dt className="text-slate-700">Food</dt>
                    <dd className="num">$8.97</dd>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <dt className="text-slate-700">Drink</dt>
                    <dd className="num">$7.49</dd>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <dt className="text-slate-700">Other</dt>
                    <dd className="num">$3.99</dd>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <dt className="text-slate-700">Tax and tip</dt>
                    <dd className="num">$1.05</dd>
                  </div>
                  <div className="flex justify-between py-1.5 font-semibold text-ink">
                    <dt>Total</dt>
                    <dd className="num">$21.50</dd>
                  </div>
                </dl>
                <Badge className="mt-3" variant="green"><Icon name="check-circle" className="size-3" />Matches the photo</Badge>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          <div className="card flex flex-col p-6">
            <h2 className="h2">Use it for your club</h2>
            {!user && (
              <form action={signInWithGoogle} className="flex flex-1 flex-col">
                <p className="mt-1 mb-5 text-sm text-slate-600">Sign in to save your club and its events.</p>
                {refused && (
                  <p className="note-amber mt-4">
                    Tallyable is invite-only for now. Email kevchoi@ucdavis.edu to get on the list, or try the sample club.
                  </p>
                )}
                <Button variant="primary" className="mt-auto min-h-[42px] self-start" type="submit">Sign in with Google</Button>
              </form>
            )}
            {user && (
              <div className="flex flex-1 flex-col">
                <p className="mt-1 mb-5 text-sm text-slate-600">Signed in as {user.email}. You have no club yet.</p>
                <Button variant="primary" className="mt-auto min-h-[42px] self-start" asChild>
                  <Link href="/clubs/new">Set up a club</Link>
                </Button>
              </div>
            )}
          </div>
          <div className="card flex flex-col p-6">
            <h2 className="h2">Not ready to set up a club?</h2>
            <p className="mt-1 mb-5 text-sm text-slate-600">Try it with a fake club and a sample event. No sign-in needed.</p>
            <Button variant="secondary" className="mt-auto min-h-[42px] self-start" asChild>
              <Link href="/sample">Try the sample club</Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
