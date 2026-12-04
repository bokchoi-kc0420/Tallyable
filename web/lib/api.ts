// Calls to the Python API (api/ in the repo), from the server only, so the API key never reaches a browser.
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export type Member = { name: string; email?: string | null; can_edit: boolean };
export type Club = {
  id: string; name: string; members: Member[]; editors: string[]; viewers: string[];
  start_balance: string | null; sheet: { book: string | null; ledger: string | null };
};
export type EventRow = {
  id: string; name: string; date: string; finished: boolean; locked: boolean; income: string; expenses: string;
  net: string; receipts: number; checked: number; owed: string;
};
export type Summary = {
  school_year: string; balance: string | null; events: EventRow[];
  owed: Record<string, string>; spent: Record<string, string>;
};

export async function me() {
  // Screenshots and checks without Google: `next dev` only, never in a production build.
  const dev = process.env.NODE_ENV === "development" && process.env.DEV_USER;
  if (dev) return { email: dev.toLowerCase(), name: dev.split("@")[0] };
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  return email ? { email, name: session?.user?.name ?? email } : null;
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const user = await me();
  if (!user) redirect("/");
  const res = await fetch(`${process.env.API_URL ?? "http://localhost:8000"}/api${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      "X-Tallyable-Key": process.env.TALLYABLE_API_KEY ?? "",
      "X-Tallyable-User": user.email,
      ...init.headers,
    },
  });
  if (!res.ok) throw new Error(`API ${path} answered ${res.status}: ${await res.text()}`);
  return (res.status === 204 ? null : await res.json()) as T;
}

/** The club picked in the side menu (a cookie), or the first one. Null when the person has no club yet. */
export async function currentClub() {
  const clubs = await api<Club[]>("/clubs");
  const picked = (await cookies()).get("club")?.value;
  const club = clubs.find((c) => c.id === picked) ?? clubs[0] ?? null;
  return { clubs, club };
}

/** For pages that need a club: sends people with none to set one up. */
export async function clubOrSetup() {
  const { clubs, club } = await currentClub();
  if (!club) redirect("/clubs/new");
  const summary = await api<Summary>(`/clubs/${club.id}/summary`);
  return { clubs, club, summary };
}

export const canEdit = (club: Club, email: string) => club.editors.includes(email);
