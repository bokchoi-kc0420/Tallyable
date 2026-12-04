import Link from "next/link";
import { acceptClean } from "@/app/(club)/event/actions";
import { SampleCheckReceipts } from "@/components/sample/check";
import { CheckReceipt, ReceiptNav } from "@/components/steps/check";
import { EventHead } from "@/components/steps/event-head";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { api, loadEvent, type Checks } from "@/lib/api";
import { at, decided, payerOptions } from "@/lib/event-steps";
import { money } from "@/lib/format";
import { pickState, type PageProps } from "@/lib/screens";

export default async function CheckReceipts({ searchParams }: PageProps) {
  const { id, state, r: asked } = await searchParams;
  if (!id) return <SampleCheckReceipts state={pickState("check-receipts", state)} />;
  const loaded = await loadEvent(id);
  const { event, club, numbers, editable } = loaded;
  const receipts = event.receipts;
  const checks = await api<Checks>(`/events/${id}/checks`);
  const open = receipts.filter((r) => !decided(r));
  const n = asked ? receipts.findIndex((r) => r.receipt_id === asked) : receipts.findIndex((r) => !decided(r));
  const receipt = receipts[n];
  const clean = open.filter((r) => r.receipt_id !== receipt?.receipt_id && !checks[r.receipt_id]?.flags.length);
  const nextOpen = receipts.slice(n + 1).concat(receipts.slice(0, Math.max(n, 0))).find((r) => !decided(r));
  const owed = Object.values(numbers.owed).reduce((a, b) => a + Number(b), 0);

  return (
    <>
      <EventHead step={3} title="Check receipts" loaded={loaded} />
      {receipt && <div className="mt-4 flex justify-end"><ReceiptNav eventId={id} receipts={receipts} current={n} /></div>}
      {receipt && editable && !event.finished && clean.length > 1 && (
        <form action={async () => { "use server"; await acceptClean(id, clean); }} className="note-gray mt-6 flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-start gap-2.5">
            <Icon name="info" className="mt-0.5 size-4 shrink-0" />
            <p><span className="font-medium text-slate-900">{clean.length} more receipts add up with no problems.</span>{" "}You can accept them all at once.</p>
          </span>
          <Button className="py-1.5" variant="secondary">Accept all {clean.length}</Button>
        </form>
      )}
      {receipt && (
        <CheckReceipt key={receipt.receipt_id} eventId={id} receipt={receipt} flags={checks[receipt.receipt_id]?.flags ?? []}
          payers={payerOptions(event)} next={nextOpen ? at("/event/check", id, `&r=${nextOpen.receipt_id}`) : null}
          photo={receipt.image_hash ? `/files/photo/${club.id}/${receipt.image_hash}` : null} />
      )}
      {!receipt && receipts.length > 0 && (
        <div className="card mt-6 p-8 text-center">
          <span className="mx-auto grid size-14 place-content-center rounded-full bg-emerald-50 text-emerald-600"><Icon name="check" className="size-7" /></span>
          <h2 className="h2 mt-2">All {receipts.length} receipts are checked</h2>
          <p className="mt-1 text-sm text-slate-600">
            {money(numbers.expenses)} spent.{owed ? ` ${Object.keys(numbers.owed).join(" and ")} ${Object.keys(numbers.owed).length === 1 ? "is" : "are"} owed ${money(owed)}.` : " Nobody is owed."}
          </p>
          <Button variant="primary" className="mt-5" asChild><Link href={at("/event/totals", id)}>Next: review totals</Link></Button>
        </div>
      )}
      {!receipts.length && (
        <div className="card mt-6 p-8 text-center">
          <span className="mx-auto grid size-14 place-content-center rounded-full bg-slate-100 text-slate-500"><Icon name="doc" className="size-7" /></span>
          <h2 className="h2 mt-2">Nothing to check yet</h2>
          <p className="mt-1 text-sm text-slate-600">Add receipts first. They show up here after the app reads them.</p>
          <Button variant="primary" className="mt-5" asChild><Link href={at("/event/receipts", id)}>Add receipts</Link></Button>
        </div>
      )}
    </>
  );
}
