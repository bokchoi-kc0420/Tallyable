// Step bar and heading for one event, with a read-only note for viewers and closed books.
import { StepBar } from "@/components/step-bar";
import { Icon } from "@/components/icon";
import type { loadEvent } from "@/lib/api";
import { reached, statusLine } from "@/lib/event-steps";

type Loaded = Awaited<ReturnType<typeof loadEvent>>;

export function EventHead({ step, title, loaded }: { step: number; title: string; loaded: Loaded }) {
  const { event, club, numbers, locked, editable } = loaded;
  return (
    <>
      <StepBar step={step} status={statusLine(event, numbers)} crumb={`${club.name} / ${event.name}`} id={event.id} reached={reached(event)} />
      <header className="mt-8"><h1 className="h1">{title}</h1></header>
      {!editable && (
        <div className="note-gray mt-6 flex items-center gap-2">
          <Icon name="lock" className="size-4" />
          <p>{locked ? "This event is from an earlier school year. It is read-only, so past records stay the same." : "You can view this club. Ask an editor to make changes."}</p>
        </div>
      )}
      {editable && event.finished && step < 6 && (
        <div className="note-gray mt-6 flex items-center gap-2">
          <Icon name="lock" className="size-4" />
          <p>This event is finished. Reopen it from its closed page to change it.</p>
        </div>
      )}
    </>
  );
}
