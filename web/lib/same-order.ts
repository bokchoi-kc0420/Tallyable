// "Possible same order": files that look like pages of one order, found before anything is read.
// Two signs: names that differ only by a page number (order-1.png, order-2.png), or screenshots
// taken within 3 minutes of each other. Camera names (IMG_2231, PXL_...) are not a sign: every photo has one.

export type Staged = { key: string; files: File[]; payer: string };

const CAMERA = /^(img|image|pxl|dsc|dscn|photo|scan|screenshot|screen shot|whatsapp image)$/i;
const SHOT = /^(screenshot|screen shot)|\.png$/i;
const WINDOW_MS = 3 * 60 * 1000;

/** "order-page-2.png" or "order (2).png" -> "order-page", "order". Null for names with no page number
 * (R01 and R03 are two receipts, not pages) or nothing but a camera name left. */
export function stem(name: string) {
  const whole = name.replace(/\.[^.]+$/, "");
  const base = whole.replace(/(\s*\(\d{1,2}\)|[\s_-]+\d{1,2})$/, "").trim();
  return base.length >= 3 && base !== whole && !CAMERA.test(base) ? base.toLowerCase() : null;
}

/** Groups of 2 or more single-file rows that may be one order, each group listed once. */
export function sameOrders(rows: Staged[], dismissed: string[] = []) {
  const single = rows.filter((r) => r.files.length === 1);
  const groups: Staged[][] = [];
  const used = new Set<string>();
  const add = (group: Staged[]) => {
    const fresh = group.filter((r) => !used.has(r.key));
    if (fresh.length < 2 || dismissed.includes(fresh.map((r) => r.key).join("|"))) return;
    fresh.forEach((r) => used.add(r.key));
    groups.push(fresh);
  };
  const byStem = new Map<string, Staged[]>();
  for (const r of single) {
    const s = stem(r.files[0]!.name);
    if (s) byStem.set(s, [...(byStem.get(s) ?? []), r]);
  }
  byStem.forEach(add);
  const shots = single.filter((r) => SHOT.test(r.files[0]!.name)).sort((a, b) => a.files[0]!.lastModified - b.files[0]!.lastModified);
  let run: Staged[] = [];
  for (const r of shots) {
    const last = run.at(-1);
    if (last && r.files[0]!.lastModified - last.files[0]!.lastModified > WINDOW_MS) { add(run); run = []; }
    run.push(r);
  }
  add(run);
  return groups;
}

export const groupKey = (group: Staged[]) => group.map((r) => r.key).join("|");
