"use client";
// Start an event: name, date, head count and who might pay.
import { useState } from "react";
import { saveMembers, startEvent } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Member } from "@/lib/api";

export function StartForm({ members, today }: { members: Member[]; today: string }) {
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<string[]>(members.map((m) => m.name));
  const [newName, setNewName] = useState("");
  const toggle = (n: string) => setPicked(picked.includes(n) ? picked.filter((x) => x !== n) : [...picked, n]);

  return (
    <form action={startEvent} className="card space-y-5 p-6 lg:col-span-2">
      <div>
        <label htmlFor="ev-name" className="label">Event name</label>
        <Input id="ev-name" name="name" placeholder="For example, Film Night" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="ev-date" className="label">Date</label>
          <Input id="ev-date" name="date" type="date" className="num" defaultValue={today} required />
        </div>
        <div>
          <label htmlFor="ev-count" className="label">Head count</label>
          <Input id="ev-count" name="attendees" className="num" placeholder="0" inputMode="numeric" pattern="[0-9]*" />
          <p className="hint">How many people came. Some funders ask for it.</p>
        </div>
      </div>
      <fieldset>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <legend className="label">
            Who might pay for things?{" "}
            {members.length > 0 && <span className="font-normal text-slate-500">{picked.length} of {members.length} picked</span>}
          </legend>
          {members.length > 0 && (
            <div className="flex gap-4">
              <Button variant="link" type="button" onClick={() => setPicked(members.map((m) => m.name))}>Select all</Button>
              <Button variant="link" type="button" onClick={() => setPicked([])}>Clear all</Button>
            </div>
          )}
        </div>
        {members.length > 0 ? (
          <>
            <p className="hint">Only these people show in the Payer menu. You can add someone later, next to their receipt.</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {members.map((m) => (
                <label key={m.name} className="flex cursor-pointer items-center gap-3 rounded-ui border border-slate-200 px-3 py-2.5 text-sm has-checked:border-accent has-checked:bg-sky-50">
                  <input type="checkbox" name="payers" value={m.name} className="size-4 accent-[#2c5f8f]" checked={picked.includes(m.name)} onChange={() => toggle(m.name)} />
                  {m.name}
                </label>
              ))}
            </div>
          </>
        ) : (
          <div className="mt-3 rounded-ui border border-dashed border-slate-300 p-5 text-center">
            <p className="text-sm font-medium text-slate-900">Your club has no members yet</p>
            <p className="mt-1 text-sm text-slate-500">Add the people who paid for things, so you can pay them back.</p>
            <div className="mx-auto mt-4 flex max-w-sm gap-2">
              <Input className="mt-0" placeholder="Name" aria-label="Member name" value={newName} onChange={(e) => setNewName(e.target.value)} />
              <Button
                variant="secondary" type="button" disabled={!newName.trim()}
                onClick={() => saveMembers([{ name: newName.trim(), can_edit: false }]).then(() => setNewName(""))}
              >
                Add
              </Button>
            </div>
          </div>
        )}
      </fieldset>
      <div className="flex justify-end border-t border-slate-100 pt-5">
        <Button type="submit" disabled={!name.trim() || !members.length}>Next: add receipts</Button>
      </div>
    </form>
  );
}
