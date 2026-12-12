"use client";
// The Payer menu: the event's payers, Club card, and "Add a person…", which turns the menu into a name box.
import { useState } from "react";
import { CLUB_CARD } from "@/lib/event-steps";

type Props = { id?: string; value: string; payers: string[]; invalid?: boolean; onChange: (p: string) => void; onAdd: (name: string) => void };
const ADD = "__add__";

export function PayerSelect({ id, value, payers, invalid, onChange, onAdd }: Props) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const done = () => {
    const n = name.trim();
    setAdding(false);
    setName("");
    if (!n) return;
    if (!payers.includes(n)) onAdd(n);
    onChange(n);
  };
  if (adding) {
    return (
      <input id={id} autoFocus className="w-40 rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" placeholder="Name, then Enter"
        aria-label="New payer name" value={name} onChange={(e) => setName(e.target.value)} onBlur={done}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); done(); } if (e.key === "Escape") setAdding(false); }} />
    );
  }
  return (
    <select id={id} aria-label="Payer" aria-invalid={invalid || undefined} value={value}
      className={`w-56 max-w-full rounded-ui border bg-white px-2 py-1.5 text-sm ${invalid ? "border-red-600" : "border-slate-300"}`}
      onChange={(e) => (e.target.value === ADD ? setAdding(true) : onChange(e.target.value))}>
      <option value="" disabled>Select payer</option>
      {payers.map((p) => <option key={p} value={p}>{p === CLUB_CARD ? "Club card (no reimbursement needed)" : p}</option>)}
      <option value={ADD}>Add a person…</option>
    </select>
  );
}
