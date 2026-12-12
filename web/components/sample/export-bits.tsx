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
export function RecordPayment({ to }: { to: string }) {
  const router = useRouter();
  const [amount, setAmount] = useState("98.00");
  const ok = Number(amount.replace(/[$,\s]/g, "")) > 0;
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="pay-amt">Amount sent</label>
          <Input className={`num ${ok ? "" : "input-error"}`} id="pay-amt" value={amount} inputMode="decimal" onChange={(e) => setAmount(e.target.value)} aria-invalid={!ok} />
        </div>
        <div>
          <label className="label" htmlFor="pay-how">Paid with</label>
          <select className="input" id="pay-how">
            <option>Zelle</option>
            <option>Venmo</option>
            <option>Cash</option>
            <option>Check</option>
          </select>
        </div>
      </div>
      <Button variant="primary" className="w-full" type="button" disabled={!ok} onClick={() => router.push(to)}>Record payment</Button>
    </>
  );
}
