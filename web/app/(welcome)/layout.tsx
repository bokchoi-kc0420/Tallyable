import { FEEDBACK_HREF } from "@/lib/format";

// Screens before a club exists: no side menu.
export default function WelcomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-8 pb-28 sm:px-8">
      {children}
      <div className="mt-10 flex gap-4 text-xs text-slate-600">
        <a href="/privacy" className="hover:underline">Privacy and terms</a>
        <a href={FEEDBACK_HREF} className="hover:underline">Send feedback</a>
      </div>
    </main>
  );
}
