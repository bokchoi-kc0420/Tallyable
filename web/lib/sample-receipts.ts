// The sample Add receipts step as data: the rows each state starts with, and the wording that follows from the rows.
import { CLUB_CARD } from "@/lib/event-steps";

/** `queued` rows are read in order: the first one shows as Reading, the rest as Waiting. `manual` ones get typed in on the next step. */
type Status = "ready" | "queued" | "read" | "failed" | "manual";
export type Row = { id: string; name: string; payer: string; status: Status; files: number; detail?: string; group?: string; picked?: boolean };

const row = (name: string, payer: string, group?: string): Row => ({ id: name, name, payer, status: "ready", files: 1, group });

const THREE = [row("market.pdf", "Maya Patel"), row("drinks.jpg", "Jamie Chen"), row("plates.png", CLUB_CARD)];
const SEVEN = [
  row("market.pdf", "Maya Patel"),
  row("order-page-1.png", "Jamie Chen", "Target"), row("order-page-2.png", "Jamie Chen", "Target"),
  row("pizza-1.png", "Alex Morgan", "Domino's"), row("pizza-2.png", "Alex Morgan", "Domino's"),
  row("gas-1.png", "Maya Patel"), row("gas-2.png", "Maya Patel"),
];
const PAYER_OF = new Map([...THREE, ...SEVEN].map((r) => [r.id, r.payer]));

export const isSampleFile = (r: Row) => PAYER_OF.has(r.id);

export function startRows(state: string): Row[] {
  if (state === "nofiles") return [];
  if (state === "same") return SEVEN;
  if (state === "missing") return THREE.map((r) => (r.name === "drinks.jpg" ? { ...r, payer: "" } : r));
  if (state !== "reading" && state !== "failed") return THREE;
  const [market, drinks, plates] = THREE as [Row, Row, Row];
  const read: Row = { ...market, status: "read", detail: "Corner Market, Nov 14, $126.50" };
  return state === "reading"
    ? [read, { ...drinks, status: "queued" }, { ...plates, status: "queued" }]
    : [read, { ...drinks, status: "failed" }, { ...plates, status: "read" }];
}

/** True once the list no longer matches the sample files that the next steps show. */
export const isEdited = (rows: Row[], state: string) =>
  rows.length !== startRows(state).length || rows.some((r) => r.payer && r.payer !== PAYER_OF.get(r.id));

/** Merges rows into one receipt at the first one's place. Different payers leave the payer to be chosen again. */
export function combineRows(rows: Row[], ids: string[]): Row[] {
  const parts = rows.filter((r) => ids.includes(r.id));
  const first = parts[0]!;
  const merged: Row = {
    id: parts.map((r) => r.id).join("+"),
    name: parts.map((r) => r.name).join(", "),
    payer: parts.every((r) => r.payer === first.payer) ? first.payer : "",
    status: "ready",
    files: parts.reduce((sum, r) => sum + r.files, 0),
  };
  return rows.flatMap((r) => (r === first ? [merged] : ids.includes(r.id) ? [] : [r]));
}

/** Neighboring rows of one possible order stay together. A group with one file left is no longer a group. */
export function segments(rows: Row[]) {
  const groupOf = (r: Row) => (rows.filter((x) => x.group === r.group).length > 1 ? r.group : undefined);
  const out: { group?: string; rows: Row[] }[] = [];
  for (const r of rows) {
    const group = groupOf(r), last = out.at(-1);
    if (last && last.group === group) last.rows.push(r);
    else out.push({ group, rows: [r] });
  }
  return out;
}

/** "1 file", "3 files". Once files are combined, the rows are receipts. */
export const unitOf = (rows: Row[]) => (rows.some((r) => r.files > 1) ? "receipt" : "file");
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

type Summary = { status: string; title: string; text: string; cta: string; href?: string };

/** Step bar status, headline and main button. A summary without `href` has its button off. */
export function summarize(rows: Row[], state: string): Summary {
  const n = rows.length;
  const typing = state === "noai";
  const count = (s: Status) => rows.filter((r) => r.status === s).length;
  const startCta = typing ? "Type in the first receipt" : "Read receipts";
  if (!n) return { status: "No receipts yet", title: "No receipts yet", text: "Add a file to start. Select a payer for each one.", cta: startCta };

  const read = count("read"), manual = count("manual"), ready = count("ready");
  if (count("queued")) {
    return {
      status: `Reading ${read + 1} of ${plural(n, "receipt")}`, title: "Reading your receipts",
      text: n === 1 ? "You can check it when it is read." : `You can check them when all ${n} are read.`, cta: "Check receipts",
    };
  }

  const noPayer = rows.filter((r) => !r.payer);
  if (noPayer.length) {
    const title = `${plural(noPayer.length, "receipt")} ${noPayer.length === 1 ? "needs" : "need"} a payer`;
    return {
      status: title, title, cta: ready ? startCta : "Check receipts",
      text: noPayer.length === 1 ? `${noPayer[0]!.name} needs a payer. Select one in the Payer column.` : "Select one for each in the Payer column.",
    };
  }

  if (typing) {
    return { status: `${plural(n, "receipt")} to type in`, title: "Type in your receipts", text: "Open each file and type the total and items.", cta: startCta, href: "/event/check" };
  }

  if (ready) {
    const unit = unitOf(rows);
    const groups = segments(rows).filter((s) => s.group).length;
    const next = { cta: startCta, href: "/event/receipts?state=reading" };
    if (groups) {
      return { ...next, status: "", title: `${plural(n, unit)}, ${plural(groups, "possible same order")}`, text: "Combine each pair that is one order, so its total is counted once." };
    }
    const all = n === 1 ? `1 ${unit} has` : n === 2 ? `Both ${unit}s have` : `All ${n} ${unit}s have`;
    return { ...next, status: `${plural(n, "receipt")} ready to read`, title: `${all} a payer`, text: "Press Read receipts to start." };
  }

  const failed = rows.filter((r) => r.status === "failed");
  const usable = read + manual;
  const check = { cta: usable ? `Check ${plural(usable, "receipt")}` : "Check receipts", href: usable ? "/event/check" : undefined };
  const title = `${read} of ${n} read`;
  if (failed.length) {
    const worked = usable === 1 ? "the one that worked" : usable === 2 ? "the two that worked" : `the ${usable} that worked`;
    return {
      ...check, title, status: `${plural(failed.length, "receipt")} could not be read`,
      text: usable ? `Fix ${failed[0]!.name}, or check ${worked} now.` : `Fix ${failed[0]!.name} to continue.`,
    };
  }
  return {
    ...check, title, status: `${plural(n, "receipt")} ready to check`,
    text: manual ? "You type in the unread one on the next step." : "Check that each one matches its photo.",
  };
}
