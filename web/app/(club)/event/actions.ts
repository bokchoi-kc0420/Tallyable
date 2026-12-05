"use server";
// Event step actions. Each one saves through the API. A failure comes back as { error } with the API's
// own sentence, so the screen can show it next to the button that failed.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { api, ApiError, currentClub, type Checks, type Payback, type Receipt } from "@/lib/api";

type Result<T = null> = { ok: true; data: T } | { ok: false; error: string };

async function attempt<T>(work: () => Promise<T>): Promise<Result<T>> {
  try {
    const data = await work();
    revalidatePath("/", "layout");
    return { ok: true, data };
  } catch (e) {
    if (!(e instanceof ApiError)) throw e; // redirects and real bugs go on as usual
    return { ok: false, error: e.message };
  }
}

const json = (method: string, body: unknown): RequestInit => ({ method, body: JSON.stringify(body) });

/** Read one receipt: one file, or several files of one order. */
export async function readReceipt(eventId: string, form: FormData) {
  return attempt(() => api<Receipt>(`/events/${eventId}/receipts/read`, { method: "POST", body: form }));
}

/** Read several receipts again as one order. */
export async function combineReceipts(eventId: string, ids: string[]) {
  return attempt(() => api<Receipt>(`/events/${eventId}/receipts/combine`, json("POST", { ids })));
}

export async function typeReceipt(eventId: string, payer = "") {
  const r = await api<Receipt>(`/events/${eventId}/receipts`, json("POST", { payer }));
  redirect(`/event/check?id=${eventId}&r=${r.receipt_id}`);
}

export async function saveReceipt(eventId: string, receipt: Receipt) {
  return attempt(() => api<Receipt>(`/events/${eventId}/receipts/${receipt.receipt_id}`, json("PUT", receipt)));
}

export async function removeReceipt(eventId: string, receiptId: string) {
  return attempt(() => api(`/events/${eventId}/receipts/${receiptId}`, { method: "DELETE" }));
}

/** Save the receipt, then accept it if no check blocks it (or the note explains why it is fine). */
export async function acceptReceipt(eventId: string, receipt: Receipt) {
  return attempt(async () => {
    await api(`/events/${eventId}/receipts/${receipt.receipt_id}`, json("PUT", { ...receipt, status: "drafted" }));
    const checks = await api<Checks>(`/events/${eventId}/checks`);
    const mine = checks[receipt.receipt_id]!;
    if (!mine.can_accept) throw new ApiError(mine.flags.filter((f) => f.severity === "block").map((f) => f.message).join(". "), 409);
    return api<Receipt>(`/events/${eventId}/receipts/${receipt.receipt_id}`, json("PUT", { ...receipt, status: "approved" }));
  });
}

/** Accept every unchecked receipt that has no flag at all. */
export async function acceptClean(eventId: string, receipts: Receipt[]) {
  return attempt(async () => {
    const checks = await api<Checks>(`/events/${eventId}/checks`);
    const clean = receipts.filter((r) => r.status === "drafted" && !checks[r.receipt_id]?.flags.length);
    for (const r of clean) await api(`/events/${eventId}/receipts/${r.receipt_id}`, json("PUT", { ...r, status: "approved" }));
    return clean.length;
  });
}

export async function patchEvent(eventId: string, change: { payers?: string[]; income?: Record<string, string>; finished?: boolean }) {
  return attempt(() => api(`/events/${eventId}`, json("PATCH", change)));
}

export async function saveIncomeAndGo(eventId: string, income: Record<string, string>) {
  const done = await patchEvent(eventId, { income });
  if (!done.ok) return done;
  redirect(`/event/export?id=${eventId}`);
}

export async function connectSheet(link: string) {
  return attempt(async () => {
    const { club } = await currentClub();
    if (!club) redirect("/clubs/new");
    await api(`/clubs/${club.id}/sheet`, json("POST", { link }));
  });
}

export async function pushBooks(eventId: string) {
  return attempt(() => api<{ written: string[]; url: string; rows: number }>(`/events/${eventId}/push`, { method: "POST" }));
}

export async function addPayback(eventId: string, payback: Payback) {
  return attempt(() => api(`/events/${eventId}/paybacks`, json("POST", payback)));
}

export async function undoPayback(eventId: string) {
  return attempt(() => api(`/events/${eventId}/paybacks/last`, { method: "DELETE" }));
}

export async function finishEvent(eventId: string) {
  await api(`/events/${eventId}`, json("PATCH", { finished: true }));
  revalidatePath("/", "layout");
  redirect(`/event/closed?id=${eventId}&just=1`);
}

/** Reopen a finished event and go to the step that changes it. */
export async function reopenEvent(eventId: string, to: "receipts" | "check") {
  await api(`/events/${eventId}`, json("PATCH", { finished: false }));
  revalidatePath("/", "layout");
  redirect(`/event/${to}?id=${eventId}`);
}
