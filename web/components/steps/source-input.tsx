"use client";
// An income source box that finishes the word in grey as you type. Tab or the right arrow takes it.
export const COMMON_SOURCES = [
  "Ticket sales", "Sponsorship", "Member dues", "Concessions", "Donations", "Fundraiser", "Merch sales", "Raffle",
  "Grant", "Bake sale", "Auction", "Admission", "Registration fees", "Food sales", "Drink sales",
  "Student government funding", "University funding", "Vendor fees", "Workshop fees", "Ad revenue",
];

type Props = { id: string; label: string; errorIds?: string; value: string; options: string[]; disabled?: boolean; onChange: (v: string) => void };

export function SourceInput({ id, label, errorIds, value, options, disabled, onChange }: Props) {
  const typed = value.toLowerCase();
  const match = typed.trim() ? options.find((o) => o.toLowerCase().startsWith(typed) && o.length > value.length) : undefined;
  const rest = match?.slice(value.length) ?? "";

  return (
    <div className="relative flex-1">
      <input id={id} className="input mt-0" placeholder="e.g., Ticket sales" aria-label={label} value={value} disabled={disabled}
        aria-invalid={!!errorIds || undefined} aria-describedby={errorIds}
        autoComplete="off" aria-description={match ? `Press Tab for ${match}` : undefined}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (!match) return;
          const atEnd = e.currentTarget.selectionStart === value.length;
          if (e.key === "Tab" || (e.key === "ArrowRight" && atEnd)) { e.preventDefault(); onChange(match); }
        }} />
      {rest && (
        <span aria-hidden className="pointer-events-none absolute inset-y-0 start-0 flex items-center overflow-hidden border border-transparent px-3 text-sm whitespace-pre">
          <span className="invisible">{value}</span><span className="text-slate-400">{rest}</span>
        </span>
      )}
    </div>
  );
}
