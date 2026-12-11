"use client";

import { useEffect } from "react";
import { signOutNow } from "@/app/actions";
import { Button } from "@/components/ui/button";

export function SignOutDialog({ email, onCancel }: { email: string; onCancel: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-30 grid place-content-center bg-slate-900/40 p-4" onClick={onCancel}>
      <div role="dialog" aria-modal="true" aria-labelledby="signout-title" className="enter-menu card w-[400px] p-6 shadow-float" onClick={(e) => e.stopPropagation()}>
        <h2 id="signout-title" className="h2">Sign out of Tallyable?</h2>
        <p className="mt-2 text-sm text-slate-600">Signed in as {email}</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" autoFocus onClick={onCancel}>Cancel</Button>
          <Button variant="danger" onClick={() => signOutNow()}>Sign out</Button>
        </div>
      </div>
    </div>
  );
}
