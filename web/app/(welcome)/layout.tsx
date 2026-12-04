// Screens before a club exists: no side menu.
export default function WelcomeLayout({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto max-w-6xl px-4 py-8 pb-28 sm:px-8">{children}</main>;
}
