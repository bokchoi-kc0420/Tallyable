"use client";
// Board members: one box per person, with their role, what they are owed now and what they spent this year.
import { useState, useTransition } from "react";
import { saveMembers } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import type { Member } from "@/lib/api";
import { initials, money } from "@/lib/format";
import { trySave } from "@/lib/try-save";
import { useFocusNext } from "@/lib/use-focus-next";

type Props = {
  header: React.ReactNode; members: Member[]; others: string[]; me: string; myName: string; editable: boolean;
  owed: Record<string, string>; spent: Record<string, string>;
};

export function MemberList({ header, members, others, me, myName, editable, owed, spent }: Props) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<Member>({ name: "", email: "", can_edit: false });
  // The latest save: `at` is the member it changes, or null for the add form.
  const [last, setLast] = useState<{ at: string | null; error: string }>({ at: null, error: "" });
  const [pending, start] = useTransition();
  const [said, setSaid] = useState(""); // the last save, for screen readers
  const focusNext = useFocusNext(pending);
  /** `to`: where focus goes when the save takes its control away. Otherwise it returns to that control. */
  const save = (at: string | null, next: Member[], message: string, to?: string) => {
    const from = document.activeElement; // saving disables it, which drops the focus
    setLast({ at, error: "" });
    setSaid("");
    start(async () => {
      const done = await trySave(() => saveMembers(next));
      focusNext(done.ok && to ? to : from, from);
      if (!done.ok) return setLast({ at, error: done.error });
      setSaid(message);
      if (at !== null) return;
      setDraft({ name: "", email: "", can_edit: false });
      setAdding(false);
    });
  };
  const validEmail = !draft.email || /^\S+@\S+\.\S+$/.test(draft.email);

  return (
    <>
      <p role="status" className="sr-only">{said}</p>
      <header className="flex flex-wrap items-end justify-between gap-4">
        {header}
        {editable && !adding && <Button id="add-member" onClick={() => { setAdding(true); focusNext("m-name"); }}><Icon name="plus" className="size-4" />Add a member</Button>}
      </header>
      {adding && (
        <form
          noValidate className={`card mt-6 flex flex-wrap items-end gap-3 p-4 ${validEmail ? "" : "sm:pb-8"}`}
          onSubmit={(e) => {
            e.preventDefault();
            save(null, [...members, { ...draft, name: draft.name.trim(), email: draft.email?.trim() || null }], `${draft.name.trim()} added.`, "members-title");
          }}
        >
          <div className="min-w-48 flex-1">
            <label className="label" htmlFor="m-name">Name</label>
            <Input id="m-name" autoComplete="off" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          </div>
          <div className="min-w-56 flex-1">
            <label className="label" htmlFor="m-email">Email <span className="font-normal text-slate-500">(to sign in)</span></label>
            <Input
              id="m-email" type="email" inputMode="email" autoComplete="off" className={validEmail ? "" : "input-error"}
              value={draft.email ?? ""} onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              aria-invalid={!validEmail || undefined} aria-describedby={validEmail ? undefined : "m-email-err"}
            />
            {/* The negative margin keeps this field level with the others in the row. */}
            {!validEmail && <p className="error sm:-mb-5.5" id="m-email-err">Type a full email, like maya@example.com.</p>}
          </div>
          <div>
            <label className="label" htmlFor="m-role">Role</label>
            <select className="input" id="m-role" value={draft.can_edit ? "edit" : "view"} onChange={(e) => setDraft({ ...draft, can_edit: e.target.value === "edit" })}>
              <option value="view">Can view</option>
              <option value="edit">Can edit</option>
            </select>
          </div>
          <Button type="submit" disabled={!draft.name.trim() || !validEmail || pending}>
            {pending && last.at === null ? "Adding…" : "Add member"}
          </Button>
          <Button variant="link" type="button" className="mb-2.5" disabled={pending} onClick={() => { setAdding(false); setLast({ at: null, error: "" }); focusNext("add-member"); }}>Cancel</Button>
          {last.at === null && last.error && <p role="alert" className="note-red w-full">{last.error}</p>}
        </form>
      )}
      <ul className="mt-6 space-y-3">
        {others.map((email) => (
          <Row key={email} name={email === me ? myName : email} email={email} you={email === me} role="edit" owed="0" spent="0" />
        ))}
        {members.map((m, i) => (
          <Row
            key={m.name} name={m.name} email={m.email} you={m.email === me} role={m.can_edit ? "edit" : "view"}
            owed={owed[m.name] ?? "0"} spent={spent[m.name] ?? "0"} disabled={!editable || pending}
            saving={pending && last.at === m.name} error={last.at === m.name ? last.error : ""}
            onRole={(edit) => save(m.name, members.map((x, j) => (j === i ? { ...x, can_edit: edit } : x)), `${m.name} ${edit ? "can edit" : "can view"} now.`)}
            onRemove={editable ? () => save(m.name, members.filter((_, j) => j !== i), `${m.name} removed.`, "members-title") : undefined}
          />
        ))}
      </ul>
      <p className="mt-3 text-xs text-slate-600">
        Editors can sign in with Google to update finances; viewers have read-only access.
      </p>
    </>
  );
}

type RowProps = {
  name: string; email?: string | null; you: boolean; role: "edit" | "view"; owed: string; spent: string;
  disabled?: boolean; saving?: boolean; error?: string; onRole?: (edit: boolean) => void; onRemove?: () => void;
};

function Row({ name, email, you, role, owed, spent, disabled = true, saving, error, onRole, onRemove }: RowProps) {
  return (
    <li className="card p-4">
      {/* On a phone the amounts and the remove button take a second line. */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 md:flex-nowrap">
        <span className="avatar size-9">{initials(name)}</span>
        <div className="min-w-0 flex-1">
          <p className="font-medium wrap-anywhere text-slate-900">{name}{you && <>{" "}<Badge className="ms-1">You</Badge></>}</p>
          <p className="truncate text-xs text-slate-600">{email || "No email added"}</p>
        </div>
        {email ? (
          <select
            className="rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" aria-label={`Role for ${name}`}
            value={role} disabled={disabled || you} onChange={(e) => onRole?.(e.target.value === "edit")}
          >
            <option value="edit">Can edit</option>
            <option value="view">Can view</option>
          </select>
        ) : (
          <span className="text-sm text-slate-500 md:w-24">No sign-in</span>
        )}
        <div className="flex w-full items-center gap-4 md:w-auto">
          <div className="min-w-0 flex-1 md:w-28 md:flex-none">
            <p className="text-xs text-slate-600">Owed now</p>
            <p className={`num font-semibold ${Number(owed) > 0 ? "text-ink" : "text-slate-500"}`}>{money(owed)}</p>
          </div>
          <div className="min-w-0 flex-1 md:w-32 md:flex-none">
            <p className="text-xs text-slate-600">Spent this year</p>
            <p className="num text-slate-800">{money(spent)}</p>
          </div>
          {onRemove && !you
            ? <button type="button" className="icon-btn-danger disabled:opacity-50" aria-label={`Remove ${name}`} disabled={disabled} onClick={onRemove}><Icon name="trash" className="size-4" /></button>
            : <span className="size-8" />}
        </div>
      </div>
      {saving && <p role="status" className="hint">Saving…</p>}
      {error && <p role="alert" className="note-red mt-3">{error}</p>}
    </li>
  );
}
