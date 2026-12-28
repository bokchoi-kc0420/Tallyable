// The owner's invite list. People added here can sign in with Google right away, on top of the INVITED setting.
import { redirect, unstable_rethrow } from "next/navigation";
import { revalidatePath } from "next/cache";
import { InviteForm, InviteList } from "@/components/invites";
import { api, me } from "@/lib/api";
import { attempt } from "@/lib/attempt";

async function owner() {
  const user = await me();
  if (!user?.admin) redirect("/");
}

async function add(text: string) {
  "use server";
  await owner();
  const typed = text.toLowerCase().split(/[\s,;]+/).filter(Boolean);
  const unique = [...new Set(typed)];
  const invalid = unique.filter((e) => !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(e));
  const { emails } = await api<{ emails: string[] }>("/invites");
  const fresh = unique.filter((e) => !invalid.includes(e) && !emails.includes(e));
  const failed: string[] = [];
  await Promise.all(fresh.map((e) => api(`/invites/${encodeURIComponent(e)}`, { method: "PUT" }).catch((err) => {
    unstable_rethrow(err); // signed out: the redirect has to go through
    failed.push(e);
  })));
  const added = fresh.length - failed.length;
  if (added) revalidatePath("/invites");
  return { added, skipped: typed.length - invalid.length - fresh.length, invalid, failed };
}

async function remove(email: string) {
  "use server";
  await owner();
  return attempt(() => api(`/invites/${encodeURIComponent(email)}`, { method: "DELETE" }), true);
}

export const metadata = { title: "Invites" };

export default async function Invites() {
  await owner();
  const { emails } = await api<{ emails: string[] }>("/invites");
  return (
    <>
      <h1 className="h1">Invites</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <InviteForm add={add} />
        <InviteList emails={emails} remove={remove} />
      </div>
    </>
  );
}
