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

/** Moves the fake send on to "Sent" after a moment. */
export function FinishSending() {
  const router = useRouter();
  useEffect(() => {
    const t = setTimeout(() => router.replace("/event/export?state=sent"), 2500);
    return () => clearTimeout(t);
  }, [router]);
  return null;
}
