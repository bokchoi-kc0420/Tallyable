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

type Props = {
  header: React.ReactNode; members: Member[]; others: string[]; me: string; myName: string; editable: boolean;
  owed: Record<string, string>; spent: Record<string, string>;
};

export function MemberList({ header, members, others, me, myName, editable, owed, spent }: Props) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<Member>({ name: "", email: "", can_edit: false });
  const [pending, start] = useTransition();
  const save = (next: Member[]) => start(() => saveMembers(next));
  const validEmail = !draft.email || /^\S+@\S+\.\S+$/.test(draft.email);

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        {header}
        {editable && !adding && <Button onClick={() => setAdding(true)}><Icon name="plus" className="size-4" />Add a member</Button>}
      </header>
      {adding && (
        <form
          className="card mt-6 flex flex-wrap items-end gap-3 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            save([...members, { ...draft, name: draft.name.trim(), email: draft.email?.trim() || null }]);
            setDraft({ name: "", email: "", can_edit: false });
            setAdding(false);
          }}
        >
          <div className="min-w-48 flex-1">
            <label className="label" htmlFor="m-name">Name</label>
            <Input id="m-name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          </div>
          <div className="min-w-56 flex-1">
            <label className="label" htmlFor="m-email">Email <span className="font-normal text-slate-500">(to sign in)</span></label>
            <Input id="m-email" className={validEmail ? "" : "input-error"} value={draft.email ?? ""} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="m-role">Role</label>
            <select className="input" id="m-role" value={draft.can_edit ? "edit" : "view"} onChange={(e) => setDraft({ ...draft, can_edit: e.target.value === "edit" })}>
              <option value="view">Can view</option>
              <option value="edit">Can edit</option>
            </select>
          </div>
          <Button type="submit" disabled={!draft.name.trim() || !validEmail || pending}>Add member</Button>
          <Button variant="link" type="button" className="mb-2.5" onClick={() => setAdding(false)}>Cancel</Button>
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
            onRole={(edit) => save(members.map((x, j) => (j === i ? { ...x, can_edit: edit } : x)))}
            onRemove={() => save(members.filter((_, j) => j !== i))}
          />
        ))}
      </ul>
      <p className="mt-3 text-xs text-slate-600">
        People who can edit sign in with Google and can change the books. People who can view only see them.
      </p>
    </>
  );
}

type RowProps = {
  name: string; email?: string | null; you: boolean; role: "edit" | "view"; owed: string; spent: string;
  disabled?: boolean; onRole?: (edit: boolean) => void; onRemove?: () => void;
};

function Row({ name, email, you, role, owed, spent, disabled = true, onRole, onRemove }: RowProps) {
  return (
    <li className="card flex items-center gap-4 p-4">
      <span className="avatar size-9">{initials(name)}</span>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-slate-900">{name}{you && <>{" "}<Badge className="ms-1">You</Badge></>}</p>
        <p className="truncate text-xs text-slate-600">{email || "No email, cannot sign in"}</p>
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
        <span className="w-24 text-sm text-slate-500">No sign-in</span>
      )}
      <div className="w-28">
        <p className="text-xs text-slate-600">Owed now</p>
        <p className={`num font-semibold ${Number(owed) > 0 ? "text-ink" : "text-slate-500"}`}>{money(owed)}</p>
      </div>
      <div className="w-32">
        <p className="text-xs text-slate-600">Spent this year</p>
        <p className="num text-slate-800">{money(spent)}</p>
      </div>
      {onRemove && !disabled && !you
        ? <button type="button" className="icon-btn-danger" aria-label={`Remove ${name}`} onClick={onRemove}><Icon name="trash" className="size-4" /></button>
        : <span className="size-8" />}
    </li>
  );
}
