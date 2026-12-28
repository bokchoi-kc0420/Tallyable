"use client";
import { useState, useTransition } from "react";
import { deleteEvent } from "@/app/actions";
import { Dialog } from "@/components/dialog";
import { Icon } from "@/components/icon";
import { trySave } from "@/lib/try-save";

type Props = { id: string; name: string; receipts: number; sent: boolean; icon?: boolean };

/** Trash icon (events list) or "Delete event" link (inside an event). Opens a confirm box. */
export function DeleteEvent({ id, name, receipts, sent, icon }: Props) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const close = () => { setOpen(false); setError(""); };
  const remove = () => {
    setError("");
    start(async () => {
      const done = await trySave(() => deleteEvent(id), "Couldn't confirm the event was deleted. Refresh the page to see if it is still there.");
      if (done?.ok === false) setError(done.error); // a redirect can arrive as undefined
    });
  };
  const trigger = icon
    ? <button type="button" aria-label={`Delete ${name}`} className="relative rounded-ui p-2 text-slate-500 before:absolute before:-inset-1 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" onClick={() => setOpen(true)}><Icon name="trash" className="size-4" /></button>
    : <button type="button" className="inline-flex items-center gap-1.5 rounded-ui text-sm font-medium text-red-700 hover:text-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" onClick={() => setOpen(true)}><Icon name="trash" className="size-4" />Delete event</button>;
  return (
    <>
      {trigger}
      {open && (
        <Dialog aria-label={`Delete ${name}`} onClose={() => !busy && close()}>
          <div className="card w-full max-w-md p-6">
            <h2 className="h2">Delete {name}?</h2>
            <p className="mt-2 text-sm text-slate-600">This deletes the event, its {receipts} receipt{receipts === 1 ? "" : "s"} and their photos.</p>
            <p className="mt-1 text-sm text-slate-600">You cannot undo it.</p>
            {sent && <p className="mt-3 text-sm text-slate-600">It was already sent to your Google Sheet. Those rows stay in the sheet, so delete them there too.</p>}
            {error && <p role="alert" className="note-red mt-4">{error}</p>}
            <div className="mt-5 flex gap-2">
              <button type="button" className="btn bg-red-700 text-white hover:bg-red-800 disabled:bg-slate-200 disabled:text-slate-500" disabled={busy} onClick={remove}>{busy ? "Deleting…" : "Delete event"}</button>
              <button type="button" data-autofocus className="btn-secondary disabled:opacity-50" disabled={busy} onClick={close}>Keep event</button>
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
}
