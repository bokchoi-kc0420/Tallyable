"use client";
// Sample export: nothing is sent anywhere. These two pieces make the fake flow behave like the real one.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Sheet link box. Connect stays off until something is typed. */
export function ConnectSheet() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  return (
    <>
      <label className="label mt-4" htmlFor="sheet-url">Sheet link</label>
      <Input id="sheet-url" placeholder="https://docs.google.com/spreadsheets/..." value={url} onChange={(e) => setUrl(e.target.value)} />
      <Button variant="primary" className="mt-4 w-full" disabled={!url.trim()} onClick={() => router.push("/event/export?state=ready")}>Connect sheet</Button>
    </>
  );
}

/** Moves a fake wait on to its next screen after a moment. */
export function AutoAdvance({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => {
    const t = setTimeout(() => router.replace(to), 2500);
    return () => clearTimeout(t);
  }, [router, to]);
  return null;
}

/** Payer picker for the sample: choosing a payer moves on to the next state. */
export function PickPayer({ to, className, children }: { to: string; className: string; children: React.ReactNode }) {
  const router = useRouter();
  return <select className={className} aria-label="Payer" aria-invalid="true" defaultValue="" onChange={() => router.push(to)}>{children}</select>;
}

/** Amount, method and Record payment for the sample: the button stays off until the amount is above zero. */
