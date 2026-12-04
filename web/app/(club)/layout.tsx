// Club screens: side menu + main column. Event step screens still show sample data until they are connected.
import { Sidebar, TopBar, type MenuData } from "@/components/sidebar";
import { api, currentClub, me, type Summary } from "@/lib/api";
import { nextFor, openEvents } from "@/lib/events";

const SAMPLE: MenuData = { user: null, clubs: [], club: "Sample club", open: [] };

async function menu(): Promise<MenuData> {
  const user = await me();
  if (!user) return SAMPLE;
  const { clubs, club } = await currentClub();
  if (!club) return { user, clubs: [], club: "", open: [] };
  const summary = await api<Summary>(`/clubs/${club.id}/summary`);
  const open = openEvents(summary.events).map((e) => ({ name: e.name, ...nextFor(e) }));
  return { user, clubs: clubs.map((c) => ({ id: c.id, name: c.name })), club: club.name, open };
}

export default async function ClubLayout({ children }: { children: React.ReactNode }) {
  const data = await menu();
  return (
    <div className="flex min-h-screen">
      <Sidebar {...data} />
      <main className="min-w-0 flex-1 pb-28">
        <TopBar club={data.club} />
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</div>
      </main>
    </div>
  );
}
