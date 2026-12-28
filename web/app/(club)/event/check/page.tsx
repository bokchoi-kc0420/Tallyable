import Link from "next/link";
import { SampleCheckReceipts } from "@/components/sample/check";
import { CheckReceipt, ReceiptNav } from "@/components/steps/check";
import { EventHead } from "@/components/steps/event-head";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { api, loadEvent, type Checks } from "@/lib/api";
import { at, decided, payerOptions } from "@/lib/event-steps";
import { pickState, type PageProps } from "@/lib/screens";

export const metadata = { title: "Check receipts" };

export default async function CheckReceipts({ searchParams }: PageProps) {
  const { id, state, r: asked } = await searchParams;
  if (!id) return <SampleCheckReceipts asked={pickState("check-receipts", state)} />;
  const [loaded, checks] = await Promise.all([loadEvent(id), api<Checks>(`/events/${id}/checks`)]);
  const { event, club } = loaded;
  const receipts = event.receipts;
  const n = asked ? receipts.findIndex((r) => r.receipt_id === asked) : receipts.findIndex((r) => !decided(r));
  const receipt = receipts[n];
  const nextOpen = receipts.slice(n + 1).concat(receipts.slice(0, Math.max(n, 0))).find((r) => !decided(r));

  return (
    <>
      <EventHead step={3} title="Check receipts" loaded={loaded} />
      {receipts.length > 0 && <div className="mt-4 flex justify-end"><ReceiptNav eventId={id} receipts={receipts} current={receipt ? n : null} /></div>}
      {receipt && (
        <CheckReceipt key={receipt.receipt_id} eventId={id} receipt={receipt} flags={checks[receipt.receipt_id]?.flags ?? []}
          payers={payerOptions(event)} next={nextOpen ? at("/event/check", id, `&r=${nextOpen.receipt_id}`) : null}
          photo={receipt.image_hash ? `/files/photo/${club.id}/${receipt.image_hash}` : null} />
      )}
      {!receipt && receipts.length > 0 && (
        <div className="card mt-6 p-8 text-center">
          <span className="mx-auto grid size-14 place-content-center rounded-full bg-emerald-50 text-emerald-600"><Icon name="check" className="size-7" /></span>
          <h2 className="h2 mt-2">All {receipts.length} receipt{receipts.length === 1 ? "" : "s"} checked</h2>
          <Button variant="primary" className="mt-5" asChild><Link href={at("/event/totals", id)}>Next: review totals</Link></Button>
        </div>
      )}
      {!receipts.length && (
        <div className="card mt-6 p-8 text-center">
          <span className="mx-auto grid size-14 place-content-center rounded-full bg-slate-100 text-slate-500"><Icon name="doc" className="size-7" /></span>
          <h2 className="h2 mt-2">Nothing to check yet</h2>
          <p className="mt-1 text-sm text-slate-600">Upload receipts first - they'll appear here once scanned.</p>
          <Button variant="primary" className="mt-5" asChild><Link href={at("/event/receipts", id)}>Add receipts</Link></Button>
        </div>
      )}
    </>
  );
}
