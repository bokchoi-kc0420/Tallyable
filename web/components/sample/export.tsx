// Sample data for this step (no event picked), one state at a time.
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { StepBar } from "@/components/step-bar";
import { ConnectSheet, AutoAdvance } from "@/components/sample/export-bits";
import { DownloadCard } from "@/components/steps/download";
import { on, STATUS_TEXT } from "@/lib/screens";

// View-only copy of what the export writes: Expense Report, Balance Sheet, Receipts and General Ledger tabs.
const SAMPLE_SHEET = "https://docs.google.com/spreadsheets/d/16WBGFdmV26BvrPUEPONoov6-BRwfSMW9wK3hutB6bhc/edit?usp=sharing";

export function SampleBooks({ state }: { state: string }) {
  const STATUS = STATUS_TEXT["books"];
  return (
    <>
      <StepBar step={5} status={STATUS[state] ?? STATUS.all ?? ""} />
      <header className="mt-8"><h1 className="h1">Export to your sheet</h1></header>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="px-5 pt-5">
            <h2 className="h2">Preview</h2>
            <p className="mt-0.5 text-sm text-slate-600">Film Night, Nov 14, 2026, 40 people</p>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="tbl">
              <thead><tr><th>Category</th><th>Income</th><th>Expenses</th></tr></thead>
              <tbody className="num">
                <tr><td>Ticket sales</td><td>$480.00</td><td style={{"color":"#94a3b8"}}>—</td></tr>
                <tr><td>Concessions</td><td>$120.00</td><td style={{"color":"#94a3b8"}}>—</td></tr>
                <tr>
                  <td>
                    <span className="flex items-center gap-2"><Icon name="pizza" className="size-4 text-slate-500" />Food</span>
                  </td>
                  <td style={{"color":"#94a3b8"}}>—</td>
                  <td>$105.00</td>
                </tr>
                <tr>
                  <td>
                    <span className="flex items-center gap-2"><Icon name="cup" className="size-4 text-slate-500" />Drink</span>
                  </td>
                  <td style={{"color":"#94a3b8"}}>—</td>
                  <td>$99.50</td>
                </tr>
                <tr>
                  <td>
                    <span className="flex items-center gap-2"><Icon name="tag" className="size-4 text-slate-500" />Other</span>
                  </td>
                  <td style={{"color":"#94a3b8"}}>—</td>
                  <td>$24.00</td>
                </tr>
                <tr>
                  <td>
                    <span className="flex items-center gap-2">
                      <Icon name="receipt" className="size-4 text-slate-500" />
                      Tax and tip
                    </span>
                  </td>
                  <td style={{"color":"#94a3b8"}}>—</td>
                  <td>$20.00</td>
                </tr>
                <tr className="font-semibold"><td>Total</td><td>$600.00</td><td>$248.50</td></tr>
                <tr className="bg-slate-100 font-semibold"><td>Net income</td><td colSpan={2}>$351.50</td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          {state === "nosheet" && (
            <div className="card p-5">
              <h2 className="h2">Connect your club sheet</h2>
              <ol className="mt-3 list-decimal space-y-2 ps-5 text-sm text-slate-700">
                <li>Open your Google Sheet and click Share.</li>
                <li>
                  Add this email as an editor:
                  <div className="mt-2 flex items-center justify-between gap-3 rounded-ui border border-slate-300 bg-slate-50 py-1.5 ps-3 pe-1.5">
                    <span className="truncate text-sm font-medium text-slate-900">books@tallyable.app</span>
                    <Button className="py-1.5" variant="secondary" type="button">
                      <Icon name="copy" className="size-4" />
                      <span>Copy</span>
                    </Button>
                  </div>
                </li>
                <li>Paste the sheet link here.</li>
              </ol>
              <ConnectSheet />
            </div>
          )}
          {on(state, "ready", "sending", "sent", "failed") && (
            <div className="card p-5">
              <div className="flex items-center gap-3">
                <span className={`grid size-9 shrink-0 place-content-center rounded-full ${state === "sending" ? "bg-sky-50 text-accent" : state === "sent" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                  <Icon name={state === "sending" ? "spin" : state === "sent" ? "check-circle" : "table"} className={`size-5 ${state === "sending" ? "animate-spin" : ""}`} />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{state === "sending" ? "Sending to your sheet" : state === "sent" ? "Sent to your sheet" : "Ready to send"}</p>
                  <a className="block truncate text-xs text-accent underline-offset-4 hover:underline" href={SAMPLE_SHEET} target="_blank" rel="noreferrer">Film Society ledger 2026-27 (sample)</a>
                </div>
              </div>
              {state === "failed" && (
                <p className="note-red mt-4 flex items-start gap-2.5">
                  <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
                  <span>Sending stopped partway. No rows were written twice.</span>
                </p>
              )}
              {on(state, "ready", "failed") && (
                <Button variant="primary" className="mt-4 w-full" asChild>
                  <Link href="/event/export?state=sending">Send to your sheet</Link>
                </Button>
              )}
              {state === "sending" && (
                <Button className="mt-4 w-full" variant="primary" type="button" disabled>
                  <AutoAdvance to="/event/export?state=sent" />
                  <Icon name="spin" className="size-4 animate-spin" />
                  Sending
                </Button>
              )}
              {state === "sent" && (
                <>
                  <Button variant="primary" className="mt-4 w-full" asChild>
                    <Link href="/event/paybacks">Next: reimbursements</Link>
                  </Button>
                  <div className="mt-3 flex items-center justify-between">
                    <Button variant="link" asChild>
                      <a href={SAMPLE_SHEET} target="_blank" rel="noreferrer"><Icon name="link" className="size-4" />Open sheet</a>
                    </Button>
                    <Button className="text-slate-600" variant="link" asChild>
                      <Link href="/event/export?state=sending"><Icon name="spin" className="size-4" />Update sheet</Link>
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}
          <DownloadCard eventId={null} />
        </div>
      </div>
    </>
  );
}
