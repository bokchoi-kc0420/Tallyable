// Expenses split by category: one bar with each share inside, and a list with the amounts.
import { Icon } from "@/components/icon";
import { money } from "@/lib/format";

export const CATEGORY_LOOK: Record<string, { icon: string; bg: string; fg: string }> = {
  Food: { icon: "pizza", bg: "#2c5f8f", fg: "#fff" },
  Drink: { icon: "cup", bg: "#4f7ca6", fg: "#fff" },
  Other: { icon: "tag", bg: "#94a3b8", fg: "#1b2430" },
  "Tax and tip": { icon: "receipt", bg: "#cbd5e1", fg: "#1b2430" },
};

export const ordered = (categories: Record<string, string>) =>
  Object.keys(CATEGORY_LOOK).filter((k) => Number(categories[k] ?? 0) > 0).map((k) => [k, categories[k]!] as const);

export function ExpenseBar({ categories, checked }: { categories: Record<string, string>; checked: number }) {
  const rows = ordered(categories);
  const total = rows.reduce((s, [, v]) => s + Number(v), 0);
  const pct = (v: string) => (Number(v) / total) * 100;
  return (
    <div className="border-t border-slate-100 px-5 py-4">
      <h3 className="text-sm font-medium text-slate-900">Expenses from {checked} checked receipt{checked === 1 ? "" : "s"}</h3>
      {!total && <p className="mt-2 text-sm text-slate-600">No accepted receipts yet.</p>}
      {total > 0 && (
        <>
          <div className="mt-3 flex overflow-hidden rounded-ui text-xs font-semibold" style={{ height: "28px", gap: "2px" }} role="img"
            aria-label={rows.map(([k, v]) => `${k} ${Math.round(pct(v))}%`).join(", ")}>
            {rows.map(([k, v]) => (
              <div key={k} className="num grid place-content-center" style={{ width: `${pct(v).toFixed(1)}%`, background: CATEGORY_LOOK[k]!.bg, color: CATEGORY_LOOK[k]!.fg }}>
                {pct(v) >= 6 ? `${Math.round(pct(v))}%` : ""}
              </div>
            ))}
          </div>
          <ul className="mt-2 divide-y divide-slate-100 text-sm">
            {rows.map(([k, v]) => (
              <li key={k} className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2">
                  <span style={{ width: 10, height: 10, borderRadius: 2, display: "inline-block", background: CATEGORY_LOOK[k]!.bg }} />
                  <Icon name={CATEGORY_LOOK[k]!.icon} className="size-4 text-slate-500" />{k}
                </span>
                <span className="num">{money(v)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
