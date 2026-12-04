"use client";
// Set up a club, or edit its details. The preview on the right updates as you type.
import Link from "next/link";
import { useState, useTransition } from "react";
import { saveClub } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { shortYear } from "@/lib/year";
import { initials } from "@/lib/format";

const NUMBER = /^\d[\d,]*(\.\d{1,2})?$/;

type Props = { id?: string; name?: string; balance?: string; members?: string[]; year: string; cancel: string };

export function ClubForm({ id, name: name0 = "", balance: balance0 = "", members: members0 = [], year, cancel }: Props) {
  const [name, setName] = useState(name0);
  const [balance, setBalance] = useState(balance0);
  const [members, setMembers] = useState(members0);
  const [typing, setTyping] = useState("");
  const [pending, start] = useTransition();
  const wrong = balance.trim() !== "" && !NUMBER.test(balance.trim());
  const ok = name.trim() !== "" && !wrong && (id ? true : balance.trim() !== "");

  const add = () => {
    const n = typing.trim();
    if (n && !members.includes(n)) setMembers([...members, n]);
    setTyping("");
  };

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-3">
      <form
        className="card space-y-5 p-6 lg:col-span-2"
        onSubmit={(e) => { e.preventDefault(); if (ok) start(() => saveClub(id ?? null, name.trim(), balance, members)); }}
      >
        <div>
          <label className="label" htmlFor="club-name">Club name</label>
          <Input id="club-name" placeholder="For example, Film Society" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="club-bank">{id ? "Opening balance" : "Current bank balance"}</label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 start-3 mt-1.5 grid place-content-center text-sm text-slate-500">$</span>
            <Input
              id="club-bank" className={`num ps-7 ${wrong ? "input-error" : ""}`} placeholder="0.00" inputMode="decimal"
              value={balance} onChange={(e) => setBalance(e.target.value)}
              aria-invalid={wrong || undefined} aria-describedby={wrong ? "bank-err" : undefined}
            />
          </div>
          {wrong
            ? <p className="error" id="bank-err">Type a number, like 1200 or 1,200.00. &quot;{balance.trim()}&quot; has letters in it.</p>
            : <p className="hint">Use what is in the account today, not the yearly budget.</p>}
        </div>
        <div>
          <label className="label" htmlFor="club-members">Members <span className="font-normal text-slate-500">(optional)</span></label>
          <div className="mt-1.5 flex flex-wrap gap-2 rounded-ui border border-slate-300 bg-white p-2">
            {members.map((m) => (
              <span key={m} className="badge-gray">
                {m}
                <button type="button" aria-label={`Remove ${m}`} onClick={() => setMembers(members.filter((x) => x !== m))}>
                  <Icon name="x" className="size-3" />
                </button>
              </span>
            ))}
            <input
              id="club-members" className="min-w-24 flex-1 border-0 p-1 text-sm focus:outline-none"
              placeholder={members.length ? "Add a name" : "Type a name and press Enter"} value={typing}
              onChange={(e) => setTyping(e.target.value)} onBlur={add}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
            />
          </div>
          <p className="hint">You can add people later. You need them to say who paid.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
          <Button type="submit" disabled={!ok || pending}>{id ? "Save club details" : "Create club"}</Button>
          <Button variant="link" asChild><Link href={cancel}>Cancel</Link></Button>
        </div>
      </form>
      <aside className="text-sm">
        <p className="eyebrow">Preview</p>
        <div className="card mt-2 p-5 shadow-float">
          <p className="text-xs text-slate-600">School year {shortYear(year)}</p>
          <p className="mt-1 text-lg font-semibold text-ink">{name.trim() || "Your club"}</p>
          <div className="mt-4 rounded-ui border border-slate-200 p-3">
            <p className="text-xs text-slate-600">Club balance</p>
            <p className={`num text-xl font-semibold ${wrong ? "text-slate-400" : "text-ink"}`}>
              {wrong ? "—" : `$${balance.trim() || "0.00"}`}
            </p>
          </div>
          <p className="mt-4 text-xs text-slate-600">Members</p>
          {members.length
            ? <div className="mt-1 flex gap-1">{members.map((m) => <span key={m} className="avatar">{initials(m)}</span>)}</div>
            : <p className="mt-1 text-slate-500">None yet</p>}
          <div className="mt-4 rounded-ui border border-dashed border-slate-300 p-3 text-slate-600">Your first event shows up here.</div>
        </div>
      </aside>
    </div>
  );
}
