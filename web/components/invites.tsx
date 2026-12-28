"use client";
// The Invites page's form and rows. The page passes in the server actions, which check for the owner themselves.
import { type FormEvent, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { type Saved, trySave } from "@/lib/try-save";
import { useFocusNext } from "@/lib/use-focus-next";

type Added = { added: number; skipped: number; invalid: string[]; failed: string[] };

export function InviteForm({ add }: { add: (text: string) => Promise<Added> }) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [pending, start] = useTransition();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setStatus("");
    setError("");
    setInvalid(false);
    start(async () => {
      const done = await trySave(() => add(text), "Couldn't confirm the invites. Your emails are still in the box, so check your connection and try again.");
      if (!done) return; // a redirect can arrive as undefined
      if ("error" in done) return setError(done.error);
      const left = [...done.invalid, ...done.failed];
      setText(left.join("\n"));
      setInvalid(done.invalid.length > 0);
      setStatus([
        done.added && `${done.added} invited.`,
        done.skipped && `${done.skipped} skipped: already invited or repeated.`,
      ].filter(Boolean).join(" "));
      if (!left.length) return;
      setError([
        done.invalid.length && `${done.invalid.length} not valid. Use full emails, like name@school.edu.`,
        done.failed.length && `${done.failed.length} couldn't be confirmed. Try again.`,
        "Only the emails that still need attention are in the box.",
      ].filter(Boolean).join(" "));
    });
  };

  return (
    <form onSubmit={submit} className="card space-y-3 self-start p-5 lg:col-span-1">
      <div>
        <label className="label" htmlFor="emails">Add emails</label>
        <textarea
          id="emails" rows={3} className={`input ${invalid ? "input-error" : ""}`} placeholder="name@school.edu"
          inputMode="email" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false}
          value={text} readOnly={pending} onChange={(e) => { setText(e.target.value); setInvalid(false); }}
          aria-invalid={invalid || undefined} aria-describedby={error ? "emails-hint emails-error" : "emails-hint"}
        />
        <p className="hint" id="emails-hint">Separate multiple emails with spaces, commas or new lines.</p>
      </div>
      <Button type="submit" className="w-full" disabled={pending || !/[^\s,;]/.test(text)}>
        {pending && <Icon name="spin" className="size-4 animate-spin" />}{pending ? "Inviting…" : "Invite"}
      </Button>
      <p role="status" className="text-sm text-slate-700">{status}</p>
      {error && <p role="alert" id="emails-error" className="note-red">{error}</p>}
    </form>
  );
}

type Remove = (email: string) => Promise<Saved>;

/** The invited emails. A removed row is gone before it can announce that or pass on the focus, so the list does both. */
export function InviteList({ emails, remove }: { emails: string[]; remove: Remove }) {
  const [said, setSaid] = useState(""); // the last removal, for screen readers
  const focusNext = useFocusNext();
  return (
    <div className="card lg:col-span-2">
      <p role="status" className="sr-only">{said}</p>
      <h2 id="invites-title" tabIndex={-1} className="h2 px-5 pt-5">{emails.length} invited</h2>
      {emails.length === 0 ? <p className="px-5 py-4 text-sm text-slate-600">No one yet.</p> : (
        <ul className="mt-2 divide-y divide-slate-100 text-sm">
          {emails.map((e) => <InviteRow key={e} email={e} remove={remove} onRemoved={(from) => { setSaid(`${e} removed.`); focusNext("invites-title", from); }} />)}
        </ul>
      )}
    </div>
  );
}

function InviteRow({ email, remove, onRemoved }: { email: string; remove: Remove; onRemoved: (from: Element | null) => void }) {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const focusNext = useFocusNext(pending);
  const onRemove = () => {
    const from = document.activeElement; // removing disables it, which drops the focus
    setError("");
    start(async () => {
      const done = await trySave(() => remove(email), "Couldn't confirm the invite was removed. Check your connection and try again.");
      if (!done) return; // a redirect can arrive as undefined
      if (done.ok) return onRemoved(from);
      setError(done.error);
      focusNext(from, from);
    });
  };
  return (
    <li className="px-5 py-2.5">
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 wrap-anywhere text-slate-900">{email}</span>
        <button type="button" className="icon-btn-danger shrink-0 disabled:opacity-50" aria-label={`Remove ${email}`} disabled={pending} onClick={onRemove}>
          <Icon name={pending ? "spin" : "trash"} className={`size-4 ${pending ? "animate-spin" : ""}`} />
        </button>
      </div>
      {pending && <p role="status" className="hint">Removing…</p>}
      {error && <p role="alert" className="note-red mt-2">{error}</p>}
    </li>
  );
}
