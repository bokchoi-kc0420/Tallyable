// Step bar and heading for one event, with a read-only note for viewers and closed books.
import { StepBar } from "@/components/step-bar";
import { Icon } from "@/components/icon";
import { DeleteEvent } from "@/components/delete-event";
import type { loadEvent } from "@/lib/api";
import { reached, statusLine } from "@/lib/event-steps";

type Loaded = Awaited<ReturnType<typeof loadEvent>>;

export function EventHead({ step, title, loaded }: { step: number; title: string; loaded: Loaded }) {
  const { event, club, numbers, locked, editable } = loaded;
  return (
    <>
      <StepBar step={step} status={statusLine(event, numbers)} crumb={`${club.name} / ${event.name}`} id={event.id} reached={reached(event)} />
      <header className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="h1">{title}</h1>
        {editable && <DeleteEvent id={event.id} name={event.name} receipts={event.receipts.length} sent={!!event.sent_at} />}
      </header>
      {!editable && (
        <div className="note-gray mt-6 flex items-center gap-2">
          <Icon name="lock" className="size-4" />
          <p>{locked ? "This event is from a past school year and is read-only to preserve your records." : "View-only access. Ask a club editor to make changes."}</p>
        </div>
      )}
      {editable && event.finished && step < 6 && (
        <div className="note-gray mt-6 flex items-center gap-2">
          <Icon name="lock" className="size-4" />
          <p>This event is closed. Reopen it from the summary page to make edits.</p>
        </div>
      )}
    </>
  );
}
