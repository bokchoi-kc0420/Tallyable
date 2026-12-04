import { SampleMoney } from "@/components/sample/totals";
import { EventHead } from "@/components/steps/event-head";
import { ExpenseBar } from "@/components/steps/expense-bar";
import { TotalsStep } from "@/components/steps/totals";
import { loadEvent } from "@/lib/api";
import { pickState, type PageProps } from "@/lib/screens";

export default async function Money({ searchParams }: PageProps) {
  const { id, state } = await searchParams;
  if (!id) return <SampleMoney state={pickState("money", state)} />;
  const loaded = await loadEvent(id);
  const { event, numbers } = loaded;
  return (
    <>
      <EventHead step={4} title="Event totals" loaded={loaded} />
      <TotalsStep eventId={id} name={event.name} income={event.income} expenses={numbers.expenses} readOnly={!loaded.editable || event.finished}>
        <ExpenseBar categories={numbers.categories} checked={numbers.checked} />
      </TotalsStep>
    </>
  );
}
