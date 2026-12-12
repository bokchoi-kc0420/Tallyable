// Calls to the Python API (api/ in the repo), from the server only, so the API key never reaches a browser.
import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export type Member = { name: string; email?: string | null; can_edit: boolean };
export type Club = {
  id: string; name: string; members: Member[]; editors: string[]; viewers: string[];
  start_balance: string | null; sheet: { book: string | null; ledger: string | null; title?: string | null };
};
export type EventRow = {
  id: string; name: string; date: string; finished: boolean; locked: boolean; income: string; expenses: string;
  net: string; receipts: number; checked: number; owed: string; sent: boolean;
};
export type LineItem = {
  category: "Food" | "Drink" | "Other"; item: string; printed?: string | null; unit: number; price: string;
  returned: boolean; taxed?: boolean | null; for_item_above?: boolean; spot?: number[] | null;
};
export type Receipt = {
  receipt_id: string; event_id: string; place: string; date: string; payer: string | null; items: LineItem[];
  tax: string; tip: string; total: string; image_file: string | null; image_hash: string | null;
  status: "drafted" | "approved" | "rejected" | "posted"; review_note: string | null; proof: string; left_out_why: string;
};
export type Payback = { payer: string; date: string; amount: string; method: string; note: string };
export type EventDoc = {
  id: string; club_id: string; name: string; date: string; attendees: number | null; payers: string[];
  income: Record<string, string>; receipts: Receipt[]; paybacks: Payback[]; finished: boolean; sent_at?: string | null;
};
export type Numbers = {
  income: string; expenses: string; net: string; receipts: number; checked: number; owed: Record<string, string>;
  categories: Record<string, string>; paid: Record<string, string>; spent: Record<string, { amount: string; receipts: number }>;
  posted: Record<string, string>; computed: Record<string, string>;
};
export type Flag = { code: string; severity: "block" | "warn" | "info"; message: string };
export type Checks = Record<string, { flags: Flag[]; can_accept: boolean }>;

export type Summary = {
  school_year: string; balance: string | null; events: EventRow[];
  owed: Record<string, string>; spent: Record<string, string>;
};

/** Who is signed in. Cached for the length of one page request, like the other reads below. */
export const me = cache(async () => {
  // Screenshots and checks without Google: `next dev` only, never in a production build.
  const dev = process.env.NODE_ENV === "development" && process.env.DEV_USER;
  if (dev) return { email: dev.toLowerCase(), name: dev.split("@")[0], admin: isAdmin(dev) };
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  return email ? { email, name: session?.user?.name ?? email, admin: isAdmin(email) } : null;
});

/** The app's owner (ADMIN_EMAIL): the one person who sees the Invites page. */
const isAdmin = (email: string) => !!email && email.toLowerCase() === (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();

/** A call to the API as the signed-in person. JSON bodies are sent as JSON, form data as form data. */
export async function apiFetch(path: string, init: RequestInit = {}) {
  const user = await me();
  if (!user) redirect("/");
  return fetch(`${process.env.API_URL ?? "http://127.0.0.1:8000"}/api${path}`, {
    signal: AbortSignal.timeout(30_000),
    ...init,
    cache: "no-store",
    headers: {
      ...(typeof init.body === "string" ? { "Content-Type": "application/json" } : {}),
      "X-Tallyable-Key": process.env.TALLYABLE_API_KEY ?? "",
      "X-Tallyable-User": user.email,
      ...init.headers,
    },
  });
}

/** The API's answer, or an error whose message is the API's own sentence (its "detail"). */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await apiFetch(path, init);
  if (!res.ok) {
    const text = await res.text();
    let detail = text;
    try { detail = JSON.parse(text).detail ?? text; } catch {}
    throw new ApiError(typeof detail === "string" ? detail : `API ${path} answered ${res.status}: ${text}`, res.status);
  }
  return (res.status === 204 ? null : await res.json()) as T;
}

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

// The layout and the page both need the clubs and the summary. cache() makes each one a single API call per page.
const clubsOf = cache(() => api<Club[]>("/clubs"));
export const summaryOf = cache((clubId: string) => api<Summary>(`/clubs/${clubId}/summary`));

/** The club picked in the side menu (a cookie), or the first one. Null when the person has no club yet. */
export async function currentClub() {
  const clubs = await clubsOf();
  const picked = (await cookies()).get("club")?.value;
  const club = clubs.find((c) => c.id === picked) ?? clubs[0] ?? null;
  return { clubs, club };
}

/** For pages that need a club: sends people with none to set one up. */
export async function clubOrSetup() {
  const { clubs, club } = await currentClub();
  if (!club) redirect("/clubs/new");
  return { clubs, club, summary: await summaryOf(club.id) };
}

export const canEdit = (club: Club, email: string) => club.editors.includes(email);

/** An event with its club and numbers, for the step screens. */
export async function loadEvent(id: string) {
  const event = await api<EventDoc>(`/events/${id}`);
  const [{ clubs }, numbers, summary, user] = await Promise.all([
    currentClub(), api<Numbers>(`/events/${id}/numbers`), summaryOf(event.club_id), me(),
  ]);
  const club = clubs.find((c) => c.id === event.club_id)!;
  const row = summary.events.find((e) => e.id === id)!;
  return { event, club, numbers, summary, locked: row.locked, editable: canEdit(club, user!.email) && !row.locked };
}
