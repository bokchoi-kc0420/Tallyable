import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { pickState, type PageProps } from "@/lib/screens";

export default async function SampleGuide({ searchParams }: PageProps) {
  const state = pickState("sample-guide", (await searchParams).state);
  return (
    <>
      <div className="note-amber flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-start gap-2.5">
          <Icon name="warn" className="mt-0.5 size-4 shrink-0" />
          <p>
            <span className="font-medium">You are in the sample club.</span>
            {" "}Nothing here is real, and nothing you do changes a real club.
          </p>
        </span>
        <Button variant="link" className="text-amber-900" asChild>
          <Link href="/clubs/new">Leave the sample and set up my club</Link>
        </Button>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <p className="eyebrow">Sample event</p>
          <h1 className="h1 mt-1">Film Night</h1>
          <p className="mt-1 text-sm text-slate-600">
            Maya bought snacks. Jamie paid for drinks and plates. The club sold tickets.
          </p>
          <div className="card mt-6 grid aspect-[16/7] max-w-full place-content-center border-dashed bg-slate-50 text-center text-sm text-slate-400">
            <Icon name="play" className="mx-auto size-8" />
            <span className="mt-2">Short story video (30 seconds)</span>
          </div>
          <dl className="mt-6 grid grid-cols-3 divide-x divide-slate-200 card">
            <div className="p-4">
              <dt className="text-xs text-slate-600">Income</dt>
              <dd className="num mt-1 text-lg font-semibold text-ink">$600.00</dd>
            </div>
            <div className="p-4">
              <dt className="text-xs text-slate-600">Receipts</dt>
              <dd className="num mt-1 text-lg font-semibold text-ink">3</dd>
            </div>
            <div className="p-4">
              <dt className="text-xs text-slate-600">Net income</dt>
              <dd className="num mt-1 text-lg font-semibold text-slate-400">?</dd>
            </div>
          </dl>
        </div>
        {state === "guide" && (
          <div>
            <div className="rounded-ui border border-slate-300 bg-white p-5 shadow-float">
              <div className="flex items-center justify-between">
                <p className="eyebrow">Step 1 of 4</p>
                <Link className="text-slate-400 hover:text-slate-700" href="/sample?state=skipped" aria-label="Close the guide">
                  <Icon name="x" className="size-4" />
                </Link>
              </div>
              <h2 className="h2 mt-2">Open the first receipt</h2>
              <p className="mt-1 text-sm text-slate-600">
                Maya paid for the snacks. You will check what the app read from her receipt.
              </p>
              <div className="mt-4 h-1.5 rounded-full bg-slate-100"><div className="h-1.5 w-1/4 rounded-full bg-accent" /></div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button variant="primary" asChild>
                  <Link href="/event/check?state=problem">Show me the receipt</Link>
                </Button>
                <Button variant="link" asChild>
                  <Link href="/sample?state=skipped">Skip the guide</Link>
                </Button>
              </div>
            </div>
          </div>
        )}
        {state === "skipped" && (
          <div className="space-y-3">
            <div className="card p-5">
              <h2 className="h2">Explore the sample on your own</h2>
              <p className="mt-1 text-sm text-slate-600">The sample event is half done. Start where it left off.</p>
              <Button variant="primary" className="mt-4" asChild>
                <Link href="/event/check">Check the receipts</Link>
              </Button>
            </div>
            <Button variant="link" asChild>
              <Link href="/sample?state=guide">Start the guide again</Link>
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
