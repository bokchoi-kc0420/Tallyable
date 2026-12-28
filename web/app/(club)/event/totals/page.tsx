import { SampleMoney } from "@/components/sample/totals";
import { EventHead } from "@/components/steps/event-head";
import { ExpenseBar } from "@/components/steps/expense-bar";
import { TotalsStep } from "@/components/steps/totals";
import { api, loadEvent, type EventDoc } from "@/lib/api";
import { pickState, type PageProps } from "@/lib/screens";

export const metadata = { title: "Event totals" };

export default async function Money({ searchParams }: PageProps) {
  const { id, state } = await searchParams;
  const sample = pickState("money", state);
  if (!id) return <SampleMoney key={sample} state={sample} />;
  const loaded = await loadEvent(id);
  const { event, numbers, club } = loaded;
  const others = await api<EventDoc[]>(`/clubs/${club.id}/events`);
  const used = [...new Set(others.flatMap((e) => Object.keys(e.income)))];
  return (
    <>
      <EventHead step={4} title="Event totals" loaded={loaded} />
      <TotalsStep eventId={id} name={event.name} income={event.income} expenses={numbers.expenses} readOnly={!loaded.editable || event.finished} used={used}>
        <ExpenseBar categories={numbers.categories} checked={numbers.checked} />
      </TotalsStep>
    </>
  );
}
