"use client";
// The Payer menu: the event's payers, Club card, and "Add a person…", which turns the menu into a name box.
import { useId, useState } from "react";
import { CLUB_CARD } from "@/lib/event-steps";
import { useFocusNext } from "@/lib/use-focus-next";

/** `label` says whose payer this is, since a page can hold many of these menus. */
type Props = { id?: string; label: string; value: string; payers: string[]; invalid?: boolean; onChange: (p: string) => void; onAdd: (name: string) => void };
const ADD = "__add__";

export function PayerSelect({ id: ownId, label, value, payers, invalid, onChange, onAdd }: Props) {
  const autoId = useId();
  const id = ownId ?? autoId;
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const focusNext = useFocusNext();
  const close = () => { setAdding(false); setName(""); };
  const done = () => {
    const n = name.trim();
    close();
    if (!n) return;
    if (!payers.includes(n)) onAdd(n);
    onChange(n);
  };
  if (adding) {
    return (
      <input id={id} autoFocus className="w-40 rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" placeholder="Name, then Enter"
        aria-label={`${label}, new payer name`} value={name} onChange={(e) => setName(e.target.value)}
        onBlur={(e) => { done(); if (!e.relatedTarget) focusNext(id); }} // tabbing or clicking to another control keeps the focus there
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== "Escape") return;
          e.preventDefault();
          if (e.key === "Enter") done(); else close();
          focusNext(id);
        }} />
    );
  }
  const options = value && !payers.includes(value) ? [value, ...payers] : payers; // a payer missing from the list still shows by name
  return (
    <select id={id} aria-label={label} aria-invalid={invalid || undefined} value={value}
      className={`w-56 max-w-full rounded-ui border bg-white px-2 py-1.5 text-sm ${invalid ? "border-red-600" : "border-slate-300"}`}
      onChange={(e) => (e.target.value === ADD ? setAdding(true) : onChange(e.target.value))}>
      <option value="" disabled>Select payer</option>
      {options.map((p) => <option key={p} value={p}>{p === CLUB_CARD ? "Club card (no reimbursement needed)" : p}</option>)}
      <option value={ADD}>Add a person…</option>
    </select>
  );
}
