"use client";
import { useState, useTransition } from "react";
import { deleteEvent } from "@/app/actions";
import { Icon } from "@/components/icon";

type Props = { id: string; name: string; receipts: number; sent: boolean; icon?: boolean };

/** Trash icon (events list) or "Delete event" link (inside an event). Opens a confirm box. */
export function DeleteEvent({ id, name, receipts, sent, icon }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, start] = useTransition();
  const trigger = icon
    ? <button type="button" aria-label={`Delete ${name}`} className="rounded-ui p-2 text-slate-400 hover:bg-red-50 hover:text-red-700" onClick={() => setOpen(true)}><Icon name="trash" className="size-4" /></button>
    : <button type="button" className="inline-flex items-center gap-1.5 text-sm font-medium text-red-700 hover:text-red-800" onClick={() => setOpen(true)}><Icon name="trash" className="size-4" />Delete event</button>;
  return (
    <>
      {trigger}
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4" role="dialog" aria-modal="true" aria-label={`Delete ${name}`}>
          <div className="card w-full max-w-md p-6">
            <h2 className="h2">Delete {name}?</h2>
            <p className="mt-2 text-sm text-slate-600">This deletes the event, its {receipts} receipt{receipts === 1 ? "" : "s"} and their photos.</p>
            <p className="mt-1 text-sm text-slate-600">You cannot undo it.</p>
            {sent && <p className="mt-3 text-sm text-slate-600">It was already sent to your Google Sheet. Those rows stay in the sheet, so delete them there too.</p>}
            <div className="mt-5 flex gap-2">
              <button type="button" className="btn bg-red-700 text-white hover:bg-red-800 disabled:bg-slate-200 disabled:text-slate-500" disabled={busy} onClick={() => start(() => deleteEvent(id))}>{busy ? "Deleting…" : "Delete event"}</button>
              <button type="button" className="btn-secondary" disabled={busy} onClick={() => setOpen(false)}>Keep event</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
