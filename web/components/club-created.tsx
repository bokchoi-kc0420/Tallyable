"use client";
// Shown once, right after a club is created. A refresh or a later visit shows nothing.
import Link from "next/link";
import { useEffect, useState } from "react";
import { Dialog } from "@/components/dialog";
import { Icon } from "@/components/icon";

export function ClubCreated({ name }: { name: string }) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    history.replaceState(null, "", location.pathname); // a refresh shows nothing
  }, []);
  if (!open) return null;

  return (
    <Dialog aria-labelledby="created-title" onClose={() => setOpen(false)}>
      <div className="enter-menu card w-full max-w-sm p-6 text-center">
        <span className="mx-auto grid size-12 place-content-center rounded-full bg-emerald-50 text-emerald-700"><Icon name="check" className="size-6" /></span>
        <h2 id="created-title" className="h2 mt-3">{name} is ready</h2>
        <div className="mt-5 flex flex-col gap-2">
          <Link href="/event/start" className="btn-primary">Start your first event</Link>
          <button type="button" data-autofocus className="btn-secondary" onClick={() => setOpen(false)}>Go to overview</button>
        </div>
      </div>
    </Dialog>
  );
}
