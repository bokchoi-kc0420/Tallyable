"use server";
// Form actions: each one saves through the API, then sends the person to the next screen.
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { api, currentClub, type Club, type Member } from "@/lib/api";
import { attempt } from "@/lib/attempt";

export async function signInWithGoogle() {
  await signIn("google", { redirectTo: "/overview" });
}

export async function signOutNow() {
  await signOut({ redirectTo: "/" });
}

export async function pickClub(id: string, created = false) {
  (await cookies()).set("club", id, { httpOnly: true, sameSite: "lax", path: "/" });
  redirect(created ? "/overview?created=1" : "/overview");
}

const toBody = (club: Pick<Club, "name" | "members" | "start_balance">, keep?: Club) => ({
  ...(keep ?? {}), name: club.name, members: club.members, start_balance: club.start_balance, editors: keep?.editors ?? [],
});

/** Create a club (no id) or save club details. Returns only on failure: a save ends in a redirect. */
export async function saveClub(id: string | null, name: string, balance: string, names: string[]) {
  const start_balance = balance.trim() ? balance.replace(/,/g, "") : null;
  return attempt(async () => {
    if (!id) {
      const members: Member[] = names.map((n) => ({ name: n, can_edit: false }));
      const club = await api<Club>("/clubs", { method: "POST", body: JSON.stringify(toBody({ name, members, start_balance })) });
      await pickClub(club.id, true);
      return;
    }
    const { clubs } = await currentClub();
    const old = clubs.find((c) => c.id === id)!;
    const members = names.map((n) => old.members.find((m) => m.name === n) ?? { name: n, can_edit: false });
    await api(`/clubs/${id}`, { method: "PUT", body: JSON.stringify(toBody({ name, members, start_balance }, old)) });
    revalidatePath("/", "layout");
    redirect("/overview");
  });
}

export async function saveMembers(members: Member[]) {
  return attempt(async () => {
    const { club } = await currentClub();
    if (!club) redirect("/clubs/new");
    await api(`/clubs/${club.id}`, { method: "PUT", body: JSON.stringify({ ...club, members }) });
  });
}

export async function startEvent(form: FormData) {
  const count = String(form.get("attendees") ?? "").trim();
  if (count && !(/^\d+$/.test(count) && Number.isSafeInteger(Number(count)))) {
    return { ok: false as const, error: "Attendees must be a whole number, like 45. You can also leave it blank." };
  }
  return attempt(async () => {
    const { club } = await currentClub();
    if (!club) redirect("/clubs/new");
    const event = await api<{ id: string }>(`/clubs/${club.id}/events`, {
      method: "POST",
      body: JSON.stringify({
        name: String(form.get("name")).trim(),
        date: String(form.get("date")),
        attendees: count ? Number(count) : null,
        payers: form.getAll("payers").map(String),
      }),
    });
    redirect(`/event/receipts?id=${event.id}`);
  }, true);
}

/** Deletes the club with all its events and photos, then opens the next club (or club setup). */
export async function deleteClub(id: string) {
  return attempt(async () => {
    await api(`/clubs/${id}`, { method: "DELETE" });
    (await cookies()).delete("club");
    revalidatePath("/", "layout");
    redirect("/overview");
  });
}

/** Deletes one event with its receipt photos, then goes back to the events list. */
export async function deleteEvent(id: string) {
  return attempt(async () => {
    await api(`/events/${id}`, { method: "DELETE" });
    revalidatePath("/", "layout");
    redirect("/events");
  });
}
