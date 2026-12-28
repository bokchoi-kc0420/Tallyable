"use client";
// Finishes or reopens an event. The action redirects when it works; a failure shows under the button.
import { useState, useTransition } from "react";
import { type Saved, trySave } from "@/lib/try-save";

type Props = {
  action: () => Promise<Saved>; label: string; busyLabel: string; lost: string; className: string;
  before?: React.ReactNode; after?: React.ReactNode;
};

export function StatusButton({ action, label, busyLabel, lost, className, before, after }: Props) {
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const run = () => {
    setError("");
    start(async () => {
      const done = await trySave(() => action(), lost);
      if (done?.ok === false) setError(done.error); // a redirect can arrive as undefined
    });
  };
  return (
    <>
      <button type="button" className={className} disabled={busy} onClick={run}>{before}{busy ? busyLabel : label}{after}</button>
      {error && <p role="alert" className="note-red mt-3">{error}</p>}
    </>
  );
}
