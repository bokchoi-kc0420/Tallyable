// What an open event needs next, for the overview's "Next up" card and the side menu.
import type { EventRow } from "@/lib/api";
import { money } from "@/lib/format";

export function nextFor(e: EventRow) {
  const at = (path: string) => `${path}?id=${e.id}`;
  if (!e.receipts) return { step: 2, title: `Add receipts for ${e.name}`, text: "Upload the photos or PDFs and say who paid.", button: "Add receipts", href: at("/event/receipts") };
  const left = e.receipts - e.checked;
  if (left) return { step: 3, title: `Check ${left} receipt${left === 1 ? "" : "s"} for ${e.name}`, text: "The app read them. Your files and drafts are saved.", button: "Check receipts", href: at("/event/check") };
  if (Number(e.owed) > 0) return { step: 6, title: `Reimburse ${money(e.owed)} for ${e.name}`, text: "Record each payment when you send it.", button: "Record reimbursements", href: at("/event/paybacks") };
  return { step: 4, title: `Finish ${e.name}`, text: "All receipts reviewed. No reimbursements needed.", button: "Review totals", href: at("/event/totals") };
}

export const thisYear = (events: EventRow[]) => events.filter((e) => !e.locked);
export const openEvents = (events: EventRow[]) => events.filter((e) => !e.finished);
