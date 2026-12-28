// Privacy and terms, in plain words. Must be live before any treasurer gets a link.
import Link from "next/link";
import { CONTACT } from "@/lib/format";

export const metadata = { title: "Privacy and terms" };

const SECTIONS: [string, React.ReactNode][] = [
  ["What Tallyable keeps", "Your Google email (just to keep your club's records separate), your club's name and members, your events, and your receipt photos. They are saved on Tallyable's servers (Vercel and MongoDB Atlas) so they are still there next time you sign in."],
  ["Who else sees it", <ul key="u" className="list-disc space-y-1 ps-5">
    <li>Receipt photos are sent to Anthropic's Claude to read line items. Anthropic doesn't train its models on API data.</li>
    <li>If you connect a Google Sheet, your rows are written there. That sheet is yours, so its sharing settings are up to you.</li>
  </ul>],
  ["What Tallyable does not do", "No ads, no selling data, no tracking. The only cookies are the ones that keep you signed in and keep the app secure."],
  ["Deleting", <>Delete an event with the trash icon on the Events page, or delete the whole club from Club details. Both remove the receipts and photos from Tallyable's servers. Rows already sent to your Google Sheet stay there, because the sheet is yours. For anything else, email <a className="text-accent underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>. We will answer within a week.</>],
  ["Terms", "Tallyable is a free student project, provided as is, with no warranty. Check the numbers before you reimburse anyone."],
];

export default function Privacy() {
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-2xl px-4 py-12 text-sm leading-relaxed text-slate-700">
      <Link href="/" className="text-accent hover:underline">Tallyable</Link>
      <h1 className="h1 mt-4">Privacy and terms</h1>
      <p className="mt-1 text-slate-600">Last updated December 13, 2026</p>
      {SECTIONS.map(([title, body]) => (
        <section key={title} className="mt-8">
          <h2 className="h2">{title}</h2>
          <div className="mt-2">{body}</div>
        </section>
      ))}
      <p className="mt-10 border-t border-slate-200 pt-4 text-slate-600">
        Tallyable is run by Kevin, a student. Questions? <a className="text-accent underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>
      </p>
    </main>
  );
}
