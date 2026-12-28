import { MemberList } from "@/components/member-list";
import { canEdit, clubOrSetup, me } from "@/lib/api";
import { money, people } from "@/lib/format";

export const metadata = { title: "Members" };

export default async function Members() {
  const { club, summary } = await clubOrSetup();
  const user = (await me())!;
  const memberEmails = new Set(club.members.map((m) => m.email));
  const others = club.editors.filter((e) => !memberEmails.has(e));
  const owedTo = Object.keys(summary.owed).length;
  const owed = Object.values(summary.owed).reduce((a, b) => a + Number(b), 0);
  const count = club.members.length + others.length;
  return (
    <MemberList
      header={
        <div>
          <p className="eyebrow">{club.name}</p>
          <h1 id="members-title" tabIndex={-1} className="h1 mt-1">Members</h1>
          <p className="mt-1 text-sm text-slate-600">
            {count} board member{count === 1 ? "" : "s"}{owedTo ? `, ${money(owed)} owed to ${people(owedTo)}` : ""}
          </p>
        </div>
      }
      members={club.members} others={others} me={user.email} myName={user.name} editable={canEdit(club, user.email)}
      owed={summary.owed} spent={summary.spent}
    />
  );
}
