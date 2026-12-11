// The owner's invite list. People added here can sign in with Google right away, on top of the INVITED setting.
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { api, me } from "@/lib/api";

async function owner() {
  const user = await me();
  if (!user?.admin) redirect("/");
}

async function add(form: FormData) {
  "use server";
  await owner();
  const emails = String(form.get("emails") ?? "").split(/[\s,;]+/).filter(Boolean);
  for (const e of emails) await api(`/invites/${encodeURIComponent(e)}`, { method: "PUT" }).catch(() => null);
  revalidatePath("/invites");
}

async function remove(email: string) {
  "use server";
  await owner();
  await api(`/invites/${encodeURIComponent(email)}`, { method: "DELETE" });
  revalidatePath("/invites");
}

export default async function Invites() {
  await owner();
  const { emails } = await api<{ emails: string[] }>("/invites");
  return (
    <>
      <h1 className="h1">Invites</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <form action={add} className="card space-y-3 p-5 lg:col-span-1">
          <label className="label" htmlFor="emails">Add emails</label>
          <Input id="emails" name="emails" placeholder="name@school.edu" autoComplete="off" />
          <p className="hint">Separate multiple emails with commas.</p>
          <Button type="submit" variant="primary" className="w-full">Invite</Button>
        </form>
        <div className="card lg:col-span-2">
          <h2 className="h2 px-5 pt-5">{emails.length} invited</h2>
          {emails.length === 0 ? <p className="px-5 py-4 text-sm text-slate-600">No one yet.</p> : (
            <ul className="mt-2 divide-y divide-slate-100 text-sm">
              {emails.map((e) => (
                <li key={e} className="flex items-center justify-between px-5 py-2.5">
                  <span className="text-slate-900">{e}</span>
                  <form action={remove.bind(null, e)}>
                    <button className="icon-btn-danger" aria-label={`Remove ${e}`}><Icon name="trash" className="size-4" /></button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
