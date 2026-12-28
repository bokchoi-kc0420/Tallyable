import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="grid min-h-screen place-items-center px-4 py-12">
      <div className="card w-full max-w-md p-6 text-center sm:p-8">
        <Logo className="mx-auto size-9" />
        <h1 className="h1 mt-5">Page not found</h1>
        <p className="mt-2 text-sm text-slate-600">This page does not exist, or the link is wrong.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="primary" className="min-h-[42px]" asChild><Link href="/">Back to Tallyable</Link></Button>
          <Button variant="secondary" className="min-h-[42px]" asChild><Link href="/sample">Try the sample club</Link></Button>
        </div>
      </div>
    </main>
  );
}
