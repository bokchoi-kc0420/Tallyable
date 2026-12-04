import { SampleAddReceipts } from "@/components/sample/receipts";
import { EventHead } from "@/components/steps/event-head";
import { ReceiptsStep } from "@/components/steps/receipts";
import { loadEvent } from "@/lib/api";
import { pickState, type PageProps } from "@/lib/screens";

export default async function AddReceipts({ searchParams }: PageProps) {
  const { id, state } = await searchParams;
  if (!id) return <SampleAddReceipts state={pickState("add-receipts", state)} />;
  const loaded = await loadEvent(id);
  return (
    <>
      <EventHead step={2} title="Add receipts" loaded={loaded} />
      {loaded.editable && !loaded.event.finished && <ReceiptsStep event={loaded.event} />}
    </>
  );
}
