// "Possible same order": receipts the app read with the same store and the same date, none checked yet.
// Screenshots of one online order are often read as two receipts; combining reads them again as one.
import type { Receipt } from "@/lib/api";

const store = (r: Receipt) => r.place.trim().toLowerCase().replace(/[^a-z0-9]+/g, " ");

export function sameOrders(receipts: Receipt[], dismissed: string[] = []) {
  const groups = new Map<string, Receipt[]>();
  for (const r of receipts) {
    if (r.status !== "drafted" || !store(r) || !r.image_hash) continue;
    const key = `${store(r)}|${r.date}`;
    groups.set(key, [...(groups.get(key) ?? []), r]);
  }
  return [...groups.values()].filter((g) => g.length > 1 && !dismissed.includes(groupKey(g)));
}

export const groupKey = (group: Receipt[]) => group.map((r) => r.receipt_id).join("|");
