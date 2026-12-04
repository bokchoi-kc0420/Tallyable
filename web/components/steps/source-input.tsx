"use client";
// An income source box with a menu of common sources. Typing narrows the menu; Enter takes the top match.
import { useState } from "react";

export const COMMON_SOURCES = ["Ticket sales", "Food sales", "Drink sales", "Merch sales", "Member dues", "Sponsorship", "Donations", "Grant", "Fundraiser", "Raffle"];

type Props = { value: string; options: string[]; disabled?: boolean; onChange: (v: string) => void };

export function SourceInput({ value, options, disabled, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const typed = value.trim().toLowerCase();
  const matches = options.filter((o) => o.toLowerCase().includes(typed) && o.toLowerCase() !== typed)
    .sort((a, b) => Number(!a.toLowerCase().startsWith(typed)) - Number(!b.toLowerCase().startsWith(typed))).slice(0, 6);
  const pick = (o: string) => { onChange(o); setOpen(false); };
  const show = open && matches.length > 0;

  return (
    <div className="relative flex-1">
      <input className="input mt-0" placeholder="For example, Ticket sales" aria-label="Source" value={value} disabled={disabled}
        role="combobox" aria-expanded={show} aria-autocomplete="list" autoComplete="off"
        onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 120)}
        onChange={(e) => { onChange(e.target.value); setOpen(true); setAt(0); }}
        onKeyDown={(e) => {
          if (!show) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setAt((at + 1) % matches.length); }
          if (e.key === "ArrowUp") { e.preventDefault(); setAt((at - 1 + matches.length) % matches.length); }
          if (e.key === "Enter" || (e.key === "Tab" && typed)) { e.preventDefault(); pick(matches[at]!); }
          if (e.key === "Escape") setOpen(false);
        }} />
      {show && (
        <ul role="listbox" className="enter-menu absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-ui border border-slate-200 bg-white py-1 text-sm shadow-card">
          {matches.map((o, n) => (
            <li key={o} role="option" aria-selected={n === at} onMouseDown={(e) => { e.preventDefault(); pick(o); }} onMouseEnter={() => setAt(n)}
              className={`flex cursor-pointer items-center justify-between px-3 py-2 ${n === at ? "bg-slate-100" : ""}`}>
              {o}{n === at && <span className="text-xs text-slate-500">Enter</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
