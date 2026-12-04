import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { pickState, type PageProps } from "@/lib/screens";

export default async function Members({ searchParams }: PageProps) {
  const state = pickState("members", (await searchParams).state);
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Film Society</p>
          <h1 className="h1 mt-1">Members</h1>
          <p className="mt-1 text-sm text-slate-600">5 board members, $164.50 owed to 2 people</p>
        </div>
        {state === "list" && (
          <Button variant="primary" asChild>
            <Link href="/members?state=add"><Icon name="plus" className="size-4" />Add a member</Link>
          </Button>
        )}
      </header>
      {state === "add" && (
        <form className="card mt-6 flex flex-wrap items-end gap-3 p-4">
          <div className="min-w-48 flex-1">
            <label className="label" htmlFor="m-name">Name</label>
            <Input id="m-name" defaultValue="Lena Park" />
          </div>
          <div className="min-w-56 flex-1">
            <label className="label" htmlFor="m-email">Email</label>
            <Input id="m-email" defaultValue="lena@example.edu" />
          </div>
          <div>
            <label className="label" htmlFor="m-role">Role</label>
            <select className="input" id="m-role"><option>Can view</option><option>Can edit</option></select>
          </div>
          <Button variant="primary" asChild>
            <Link href="/members?state=list">Add member</Link>
          </Button>
          <Button variant="link" className="mb-2.5" asChild>
            <Link href="/members?state=list">Cancel</Link>
          </Button>
        </form>
      )}
      <ul className="mt-6 space-y-3">
        <li className="card flex items-center gap-4 p-4">
          <span className="avatar size-9">AM</span>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-slate-900">Alex Morgan{" "}<Badge className="ms-1" variant="gray">You</Badge></p>
            <p className="truncate text-xs text-slate-600">alex@example.edu</p>
          </div>
          <select className="rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" aria-label="Role for Alex Morgan" disabled defaultValue="Can edit">
            <option>Can edit</option>
            <option>Can view</option>
          </select>
          <div className="w-28">
            <p className="text-xs text-slate-600">Owed now</p>
            <p className="num font-semibold text-slate-500">$0.00</p>
          </div>
          <div className="w-32">
            <p className="text-xs text-slate-600">Spent this year</p>
            <p className="num text-slate-800">$0.00</p>
          </div>
          <span className="size-8" />
        </li>
        <li className="card flex items-center gap-4 p-4">
          <span className="avatar size-9">MP</span>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-slate-900">Maya Patel</p>
            <p className="truncate text-xs text-slate-600">maya@example.edu</p>
          </div>
          <select className="rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" aria-label="Role for Maya Patel" defaultValue="Can edit">
            <option>Can edit</option>
            <option>Can view</option>
          </select>
          <div className="w-28">
            <p className="text-xs text-slate-600">Owed now</p>
            <p className="num font-semibold text-ink">$66.50</p>
          </div>
          <div className="w-32">
            <p className="text-xs text-slate-600">Spent this year</p>
            <p className="num text-slate-800">$126.50</p>
          </div>
          <button className="icon-btn-danger" aria-label="Remove Maya Patel"><Icon name="trash" className="size-4" /></button>
        </li>
        <li className="card flex items-center gap-4 p-4">
          <span className="avatar size-9">JC</span>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-slate-900">Jamie Chen</p>
            <p className="truncate text-xs text-slate-600">jamie@example.edu</p>
          </div>
          <select className="rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" aria-label="Role for Jamie Chen" defaultValue="Can view">
            <option>Can edit</option>
            <option>Can view</option>
          </select>
          <div className="w-28">
            <p className="text-xs text-slate-600">Owed now</p>
            <p className="num font-semibold text-ink">$98.00</p>
          </div>
          <div className="w-32">
            <p className="text-xs text-slate-600">Spent this year</p>
            <p className="num text-slate-800">$98.00</p>
          </div>
          <button className="icon-btn-danger" aria-label="Remove Jamie Chen"><Icon name="trash" className="size-4" /></button>
        </li>
        <li className="card flex items-center gap-4 p-4">
          <span className="avatar size-9">PS</span>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-slate-900">Priya Shah</p>
            <p className="truncate text-xs text-slate-600">priya@example.edu</p>
          </div>
          <select className="rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" aria-label="Role for Priya Shah" defaultValue="Can view">
            <option>Can edit</option>
            <option>Can view</option>
          </select>
          <div className="w-28">
            <p className="text-xs text-slate-600">Owed now</p>
            <p className="num font-semibold text-slate-500">$0.00</p>
          </div>
          <div className="w-32">
            <p className="text-xs text-slate-600">Spent this year</p>
            <p className="num text-slate-800">$45.00</p>
          </div>
          <button className="icon-btn-danger" aria-label="Remove Priya Shah"><Icon name="trash" className="size-4" /></button>
        </li>
        <li className="card flex items-center gap-4 p-4">
          <span className="avatar size-9">SL</span>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-slate-900">Sam Lee</p>
            <p className="truncate text-xs text-slate-600">sam@example.edu</p>
          </div>
          <select className="rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" aria-label="Role for Sam Lee" defaultValue="Can edit">
            <option>Can edit</option>
            <option>Can view</option>
          </select>
          <div className="w-28">
            <p className="text-xs text-slate-600">Owed now</p>
            <p className="num font-semibold text-slate-500">$0.00</p>
          </div>
          <div className="w-32">
            <p className="text-xs text-slate-600">Spent this year</p>
            <p className="num text-slate-800">$0.00</p>
          </div>
          <button className="icon-btn-danger" aria-label="Remove Sam Lee"><Icon name="trash" className="size-4" /></button>
        </li>
      </ul>
      <p className="mt-3 text-xs text-slate-600">
        People who can edit sign in with Google and can change the books. People who can view only see them.
      </p>
    </>
  );
}
