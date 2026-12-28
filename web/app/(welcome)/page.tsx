import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";
import { redirect } from "next/navigation";
import { signInWithGoogle } from "@/app/actions";
import { api, me, type Club } from "@/lib/api";
import { INVITE_HREF, INVITE_NOTE } from "@/lib/format";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function FirstVisit({ searchParams }: Props) {
  const user = await me();
  if (user && (await api<Club[]>("/clubs")).length) redirect("/overview");
  const { error } = await searchParams; // from Auth.js: "AccessDenied" means not on the invite list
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
                <span className="num font-medium text-slate-600">1</span>
                Upload receipts and assign who paid
              </li>
              <li className="flex gap-3">
                <span className="num font-medium text-slate-600">2</span>
                Check each one against its photo
              </li>
              <li className="flex gap-3">
                <span className="num font-medium text-slate-600">3</span>
                Export it to your club sheet and record reimbursements
              </li>
            </ol>
          </div>
          <div className="card overflow-hidden" aria-label="Example: a receipt and what the app read from it">
            <div className="grid items-start gap-3 p-5 lg:grid-cols-[170px_auto_1fr]">
              <img src="/receipt-corner-market.png" width={360} height={412} alt="A Corner Market receipt" className="w-[120px] self-center justify-self-center drop-shadow-md lg:w-[170px]" />
              <Icon name="arrow-right" className="size-5 rotate-90 self-center justify-self-center text-slate-400 lg:rotate-0" />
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
        <div className="mt-12 grid gap-4 lg:grid-cols-2">
          <div className="card flex flex-col p-6">
            <h2 className="h2">{user ? "Use it for your club" : "Already invited?"}</h2>
            {!user && (
              <form action={signInWithGoogle} className="flex flex-1 flex-col">
                <p className="mt-1 mb-5 text-sm text-slate-600">
                  Sign in with Google to save your club and its events. Tallyable is invite-only while Kevin tests it with
                  a few clubs, because reading receipts with AI costs money.
                </p>
                {error && (
                  <p className="note-amber mb-5">
                    {error === "AccessDenied"
                      ? "That account is not on the invite list yet. Ask for an invite, or try the sample club. The demo needs no account."
                      : "Sign-in did not finish. Try again, or try the sample club. The demo needs no account."}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3">
                  <Button variant="primary" className="min-h-[42px]" type="submit">Sign in with Google</Button>
                  <Button variant="link" asChild><a href={INVITE_HREF}>New here? Ask for an invite</a></Button>
                </div>
                <p className="hint">{INVITE_NOTE}</p>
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
