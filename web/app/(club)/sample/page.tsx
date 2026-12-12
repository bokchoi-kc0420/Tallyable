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
            <span className="font-medium">Demo mode:</span>
            {" "}all data is fake, and nothing gets saved.
          </p>
        </span>
        <Button variant="link" className="text-amber-900" asChild>
          <Link href="/clubs/new">Leave the demo and set up my club</Link>
        </Button>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <p className="eyebrow">Sample event</p>
          <h1 className="h1 mt-1">Film Night</h1>
          <p className="mt-1 text-sm text-slate-600">
            Maya bought snacks. Jamie paid for drinks and plates. The club sold tickets.
          </p>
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
          <video
            className="card mt-6 aspect-video w-full"
            src="/demo/tallyable-demo.mp4"
            poster="/demo/tallyable-demo-poster.jpg"
            controls
            preload="metadata"
            playsInline
          />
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
                Maya paid for snacks. Review what Tallyable pulled from her receipt.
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
              <p className="mt-1 text-sm text-slate-600">This sample event is already in progress - pick up where it left off.</p>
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
