// Signed-in screens: side menu + main column.
import { Suspense } from "react";
import { Sidebar, TopBar } from "@/components/sidebar";

export default function ClubLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Suspense><Sidebar /></Suspense>
      <main className="min-w-0 flex-1 pb-28">
        <Suspense><TopBar /></Suspense>
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</div>
      </main>
    </div>
  );
}
