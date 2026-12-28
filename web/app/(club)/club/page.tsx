import { ClubForm } from "@/components/club-form";
import { clubOrSetup } from "@/lib/api";

export const metadata = { title: "Club details" };

export default async function ClubDetails() {
  const { club, summary } = await clubOrSetup();
  return (
    <>
      <header><p className="eyebrow">{club.name}</p><h1 className="h1 mt-1">Club details</h1></header>
      <ClubForm
        id={club.id} name={club.name} balance={club.start_balance ?? ""} members={club.members.map((m) => m.name)}
        year={summary.school_year} cancel="/overview"
      />
    </>
  );
}
