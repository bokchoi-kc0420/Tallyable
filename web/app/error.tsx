"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();

  // reset() alone re-renders the failed server data; refresh() fetches it again.
  function retry() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <main id="main" tabIndex={-1} className="grid min-h-screen place-items-center px-4 py-12">
      <div className="card w-full max-w-md p-6 text-center sm:p-8">
        <Logo className="mx-auto size-9" />
        <h1 className="h1 mt-5">Something went wrong</h1>
        <p className="mt-2 text-sm text-slate-600">Try again, or go back to the start.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="primary" className="min-h-[42px]" onClick={retry}>Try again</Button>
          {/* Plain link: a full page load also recovers when the error happened on "/". */}
          <Button variant="secondary" className="min-h-[42px]" asChild><a href="/">Back to the start</a></Button>
        </div>
      </div>
    </main>
  );
}
