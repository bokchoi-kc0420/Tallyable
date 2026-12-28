import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { VideoLink } from "@/components/sample/video-link";
import { me } from "@/lib/api";
import { pickState, type PageProps } from "@/lib/screens";

export const metadata = { title: "Sample event" };

export default async function SampleGuide({ searchParams }: PageProps) {
  const state = pickState("sample-guide", (await searchParams).state);
  const user = await me();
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
          <Link href="/clubs/new">{user ? "Leave the demo and set up my club" : "Ask for an invite or sign in"}</Link>
        </Button>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <p className="eyebrow">Sample event</p>
          <h1 className="h1 mt-1">Film Night</h1>
          <p className="mt-1 text-sm text-slate-600">
            Maya bought snacks. Jamie bought drinks. The club card paid for plates. The club sold tickets.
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
              <dd className="num mt-1 text-lg font-semibold text-slate-500">?</dd>
            </div>
          </dl>
        </div>
        {state === "guide" && (
          <div>
            <div className="rounded-ui border border-slate-300 bg-white p-5 shadow-float">
              <div className="flex items-center justify-between">
                <p className="eyebrow">2-minute demo</p>
                <Link className="relative rounded-ui text-slate-500 before:absolute before:-inset-3 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" href="/sample?state=skipped" aria-label="Close the guide">
                  <Icon name="x" className="size-4" />
                </Link>
              </div>
              <h2 className="h2 mt-2">Are the receipts right?</h2>
              <p className="mt-1 text-sm text-slate-600">
                One receipt is off by $1.00. Tallyable caught it. See if you can spot why.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button variant="primary" asChild>
                  <Link href="/event/check?state=problem">Show me the first receipt</Link>
                </Button>
                <Button variant="link" asChild>
                  <Link href="/sample?state=skipped">Skip the guide</Link>
                </Button>
              </div>
              <VideoLink />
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
