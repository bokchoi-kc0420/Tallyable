// What the step screens share: how far an event got, the status line, the payer menu, cents math.
import type { EventDoc, Numbers, Receipt } from "@/lib/api";
import { money } from "@/lib/format";

export const CLUB_CARD = "Club card";
export const METHODS = ["Zelle", "Venmo", "Cash", "Check", "PayPal", "Cash App", "Apple Pay", "Bank transfer", "Other"];

export const decided = (r: Receipt) => r.status !== "drafted";
export const counts = (r: Receipt) => r.status === "approved" || r.status === "posted";

/** The last step this event can open: receipts first, then checking, then all the rest. */
export function reached(event: EventDoc) {
  if (!event.receipts.length) return 2;
  if (!event.receipts.every(decided)) return 3;
  return 6;
}

export function statusLine(event: EventDoc, n: Numbers) {
  if (!event.receipts.length) return "No receipts yet";
  const owed = Object.values(n.owed).reduce((a, b) => a + Number(b), 0);
  const checked = `${event.receipts.filter(decided).length} of ${event.receipts.length} checked`;
  return owed ? `${checked}, ${money(owed)} owed` : checked;
}

/** Who might pay, as the event's Payer menus list them. */
export const payerOptions = (event: EventDoc) => [...event.payers.filter((p) => p !== CLUB_CARD), CLUB_CARD];

/** Cents as a whole number, so sums never drift. "12.5" -> 1250. Null when it is not an amount. Commas only group thousands. */
export function cents(text: string | number) {
  const s = String(text).replace(/[$\s]/g, "");
  if (!/^-?(\d*|[1-9]\d{0,2}(,\d{3})+)(\.\d{0,2})?$/.test(s) || s === "" || s === "-" || s === ".") return null;
  return Math.round(Number(s.replace(/,/g, "")) * 100);
}

export const fromCents = (c: number) => (c / 100).toFixed(2);

export const at = (path: string, id: string, extra = "") => `${path}?id=${id}${extra}`;

/** Payback bar color: orange while little is paid, gold at half, green when paid in full. */
export const payColor = (pct: number) =>
  pct <= 50 ? `color-mix(in oklch, #e0a526 ${pct * 2}%, #e07b39)` : `color-mix(in oklch, #059669 ${(pct - 50) * 2}%, #e0a526)`;

/** Each payer's spent, owed back, paid and remaining for one event. Club card and "no payer" are left out. */
export function payerRows(n: Numbers) {
  return Object.entries(n.spent)
    .filter(([who]) => who && who !== CLUB_CARD)
    .map(([who, s]) => {
      const paid = Number(n.paid[who] ?? 0), owed = Number(s.amount);
      return { who, receipts: s.receipts, owed, paid, left: Math.max(owed - paid, 0), pct: owed ? Math.min((paid / owed) * 100, 100) : 100 };
    });
}
