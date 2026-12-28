import { StartForm } from "@/components/start-form";
import { StepBar } from "@/components/step-bar";
import { Icon } from "@/components/icon";
import { clubOrSetup } from "@/lib/api";

export const metadata = { title: "Start an event" };

export default async function StartEvent() {
  const { club } = await clubOrSetup();
  const today = new Date().toLocaleDateString("en-CA");
  return (
    <>
      <StepBar step={1} status="Not started" crumb={`${club.name} / New event`} />
      <header className="mt-8"><h1 className="h1">Start an event</h1></header>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <StartForm members={club.members} today={today} />
        <aside className="space-y-4 text-sm">
          <div className="note-gray note-ic">
            <Icon name="info" className="size-4" />
            <p className="font-medium text-slate-900">Where this shows up</p>
            <p className="mt-1">Used on your exported spreadsheet row and funder report.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
