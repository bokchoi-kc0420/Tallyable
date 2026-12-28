"use client";

import { signOutNow } from "@/app/actions";
import { Dialog } from "@/components/dialog";
import { Button } from "@/components/ui/button";

export function SignOutDialog({ email, onCancel }: { email: string; onCancel: () => void }) {
  return (
    <Dialog aria-labelledby="signout-title" onClose={onCancel}>
      <div className="enter-menu card w-full max-w-[400px] p-6 shadow-float">
        <h2 id="signout-title" className="h2">Sign out of Tallyable?</h2>
        <p className="mt-2 text-sm text-slate-600">Signed in as {email}</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" data-autofocus onClick={onCancel}>Cancel</Button>
          <Button variant="danger" onClick={() => signOutNow()}>Sign out</Button>
        </div>
      </div>
    </Dialog>
  );
}
