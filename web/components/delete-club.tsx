"use client";
import { useState, useTransition } from "react";
import { deleteClub } from "@/app/actions";
import { Icon } from "@/components/icon";
import { trySave } from "@/lib/try-save";
import { useFocusNext } from "@/lib/use-focus-next";

/** "Delete club" link; opens a confirm box where the person types the club name. */
export function DeleteClub({ id, name, events }: { id: string; name: string; events: number }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const focusNext = useFocusNext(busy);
  const remove = () => {
    const from = document.activeElement; // deleting disables it, which drops the focus
    setError("");
    start(async () => {
      const done = await trySave(() => deleteClub(id), "Couldn't confirm the club was deleted. Refresh the page to see if it is still there.");
      if (done?.ok !== false) return; // a redirect can arrive as undefined
      setError(done.error);
      focusNext(from, from);
    });
  };
  if (!open) return (
    <button id="delete-club" type="button" className="nav-link w-full px-0 text-red-700 hover:bg-red-50 hover:text-red-800" onClick={() => setOpen(true)}>
      <Icon name="trash" className="size-4" />Delete club
    </button>
  );
  return (
    <div className="note-red mt-2">
      <p className="font-medium">Delete {name}?</p>
      <p className="mt-1">Deletes {events} event{events === 1 ? "" : "s"} with their receipts and photos. You cannot undo this.</p>
      <label className="label mt-3 text-red-900" htmlFor="confirm-name">Type the club name to confirm</label>
      <input id="confirm-name" className="input bg-white" value={typed} autoFocus onChange={(e) => setTyped(e.target.value)} />
      {error && <p role="alert" className="mt-3 font-medium">{error}</p>}
      <div className="mt-3 flex gap-2">
        <button type="button" className="btn bg-red-700 text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          disabled={typed.trim() !== name || busy} onClick={remove}>{busy ? "Deleting…" : "Delete club"}</button>
        <button type="button" className="btn-secondary disabled:opacity-50" disabled={busy} onClick={() => { setOpen(false); setTyped(""); setError(""); focusNext("delete-club"); }}>Cancel</button>
      </div>
    </div>
  );
}
