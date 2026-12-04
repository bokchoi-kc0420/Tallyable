// Screens before a club exists: no side menu.
export default function WelcomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 pb-28 sm:px-8">
      {children}
      <a href="/privacy" className="mt-10 block text-xs text-slate-500 hover:underline">Privacy and terms</a>
    </main>
  );
}
