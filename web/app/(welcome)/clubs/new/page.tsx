import Link from "next/link";
import { redirect } from "next/navigation";
import { ClubForm } from "@/components/club-form";
import { Logo } from "@/components/logo";
import { me } from "@/lib/api";
import { schoolYear } from "@/lib/year";

export const metadata = { title: "Create a club" };

export default async function CreateClub() {
  if (!(await me())) redirect("/");
  return (
    <div className="mx-auto max-w-5xl">
      <Link className="flex items-center gap-2" href="/">
        <Logo className="size-8 shrink-0" />
        <span className="text-base font-semibold tracking-tight text-ink">Tallyable</span>
      </Link>
      <header className="mt-10"><p className="eyebrow">New club</p><h1 className="h1 mt-1">Set up your club</h1></header>
      <ClubForm year={schoolYear()} cancel="/" />
    </div>
  );
}
