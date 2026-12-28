"use client";
// Record a payback: who, how much, how. Tallyable only keeps the record; it never sends money.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { addPayback, undoPayback } from "@/app/(club)/event/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { cents, fromCents, METHODS } from "@/lib/event-steps";
import { money } from "@/lib/format";
import { trySave } from "@/lib/try-save";

type Open = { who: string; left: number };

/** With an event id it saves the payment. In the sample club there is none: `onSave` gets the payment instead. */
export function PaybackForm({ eventId, open, today = "", onSave }: { eventId?: string; open: Open[]; today?: string; onSave?: (who: string, cents: number, method: string) => void }) {
  const router = useRouter();
  const [who, setWho] = useState(open[0]?.who ?? "");
  const [amount, setAmount] = useState(open[0] ? open[0].left.toFixed(2) : "");
  const [method, setMethod] = useState("Zelle");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const left = open.find((o) => o.who === who)?.left ?? 0;
  const c = cents(amount);
  const wrong = c === null || c <= 0 || c > Math.round(left * 100);

  async function save() {
    if (!eventId) return onSave?.(who, c!, method);
    setBusy(true);
    setError("");
    const done = await trySave(() => addPayback(eventId, { payer: who, amount: fromCents(c!), method, date: today, note: "" }),
      "Couldn't confirm the payment was recorded. It may already be saved, so refresh the page and look at the payments before you try again.");
    setBusy(false);
    if (!done.ok) return setError(done.error);
    router.refresh();
  }

  return (
    <form className="card space-y-4 p-5" onSubmit={(e) => { e.preventDefault(); save(); }}>
      <h2 className="h2">Record a payment</h2>
      <div>
        <label className="label" htmlFor="pay-who">Paid to</label>
        <select className="input" id="pay-who" value={who}
          onChange={(e) => { setWho(e.target.value); setAmount((open.find((o) => o.who === e.target.value)?.left ?? 0).toFixed(2)); }}>
          {open.map((o) => <option key={o.who} value={o.who}>{o.who} ({money(o.left)} remaining)</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="pay-amt">Amount sent</label>
          <Input className={`num ${amount && wrong ? "input-error" : ""}`} id="pay-amt" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)}
            aria-invalid={(!!amount && wrong) || undefined} aria-describedby={amount && wrong ? "pay-amt-err" : undefined} />
          {amount && wrong && <p id="pay-amt-err" className="error">From $0.01 to {money(left)}.</p>}
        </div>
        <div>
          <label className="label" htmlFor="pay-how">Paid with</label>
          <select className="input" id="pay-how" value={method} onChange={(e) => setMethod(e.target.value)}>
            {METHODS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>
      </div>
      {error && <p role="alert" className="note-red">{error}</p>}
      <Button variant="primary" className="w-full" disabled={wrong || busy}>{busy && <Icon name="spin" className="size-4 animate-spin" />}Record payment</Button>
      <p className="text-xs text-slate-600">For tracking only.</p>
    </form>
  );
}

export function UndoPayback({ eventId }: { eventId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function undo() {
    setBusy(true);
    setError("");
    // After a lost connection the undo may still have gone through, and a second try would undo the payment before it.
    const done = await trySave(() => undoPayback(eventId), "Couldn't confirm the undo. Refresh the page before trying again.");
    setBusy(false);
    if (!done.ok) return setError(done.error);
    router.refresh();
  }

  return (
    <>
      <Button variant="link" type="button" disabled={busy} onClick={undo}>
        <Icon name="undo" className="size-4" />Undo last payment
      </Button>
      {error && <p role="alert" className="note-red w-full">{error}</p>}
    </>
  );
}
