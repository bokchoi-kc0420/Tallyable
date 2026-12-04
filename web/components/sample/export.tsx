// Sample data for this step (no event picked), one state at a time.
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon, SendIcon } from "@/components/icon";
import { StepBar } from "@/components/step-bar";
import { on, STATUS_TEXT } from "@/lib/screens";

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
              <thead><tr><th>Line</th><th>Income</th><th>Expenses</th></tr></thead>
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
                <tr className="bg-slate-50 font-semibold"><td>Net income</td><td /><td>$351.50</td></tr>
              </tbody>
            </table>
          </div>
          <p className="px-5 py-3 text-xs text-slate-600">Goes to 3 tabs: Summary (these lines), Receipts and Reimbursements.</p>
        </div>
        <div className="space-y-4">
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
              <label className="label mt-4" htmlFor="sheet-url">Sheet link</label>
              <Input id="sheet-url" placeholder="https://docs.google.com/spreadsheets/..." />
              <Button variant="primary" className="mt-4 w-full" asChild>
                <Link href="/event/export?state=ready">Connect sheet</Link>
              </Button>
              <Button className="mt-3" variant="link">
                <Icon name="download" className="size-4" />
                Export As Excel instead
              </Button>
            </div>
          )}
          {state === "ready" && (
            <div className="card p-5">
              <p className="text-xs text-slate-600">Goes to</p>
              <p className="mt-0.5 text-sm font-medium text-slate-900">Film Society ledger 2026–27</p>
              <dl className="mt-3 divide-y divide-slate-100 text-sm">
                <div className="flex justify-between py-2">
                  <dt className="text-slate-600">Summary tab</dt>
                  <dd className="num">7 rows</dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-slate-600">Receipts tab</dt>
                  <dd className="num">3 rows</dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-slate-600">Reimbursements tab</dt>
                  <dd className="num">2 rows</dd>
                </div>
              </dl>
              <Button variant="primary" className="mt-4 w-full" asChild>
                <Link href="/event/export?state=sending">Add 12 rows</Link>
              </Button>
              <p className="mt-2 text-xs text-slate-600">Nothing goes to your sheet until you press this.</p>
            </div>
          )}
          {on(state, "sending", "sent", "failed") && (
            <div className="card p-5">
              {state === "failed" && (
                <div>
                  <p className="text-xs text-slate-600">Club sheet</p>
                  <p className="mt-0.5 text-sm font-medium text-slate-900">Film Society ledger 2026–27</p>
                </div>
              )}
              {on(state, "sending", "sent") && (
                <div>
                  <div className="flex items-center gap-3">
                    {state === "sending" && (
                      <span className="grid size-9 shrink-0 place-content-center rounded-full bg-sky-50 text-accent">
                        <Icon name="spin" className="size-5 animate-spin" />
                      </span>
                    )}
                    {state === "sent" && (
                      <span className="grid size-9 shrink-0 place-content-center rounded-full bg-emerald-50 text-emerald-700">
                        <Icon name="check-circle" className="size-5" />
                      </span>
                    )}
                    <div>
                      <p className="font-semibold text-ink">
                        {state === "sending" && (
                          <span>Sending to your sheet</span>
                        )}
                        {state === "sent" && (
                          <span>Sent to your sheet</span>
                        )}
                      </p>
                      <p className="text-xs text-slate-600">
                        Film Society ledger 2026–27
                        {state === "sent" && (
                          <span>, today at 8:42 PM</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <dl className="mt-4 divide-y divide-slate-100 text-sm">
                    <div className="flex items-center justify-between py-2">
                      <dt className="flex items-center gap-2 text-slate-700">
                        <SendIcon index={0} done={state === "sent" ? 3 : 1} />
                        Summary tab
                      </dt>
                      <dd className="num">7 rows</dd>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <dt className="flex items-center gap-2 text-slate-700">
                        <SendIcon index={1} done={state === "sent" ? 3 : 1} />
                        Receipts tab
                      </dt>
                      <dd className="num">3 rows</dd>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <dt className="flex items-center gap-2 text-slate-700">
                        <SendIcon index={2} done={state === "sent" ? 3 : 1} />
                        Reimbursements tab
                      </dt>
                      <dd className="num">2 rows</dd>
                    </div>
                  </dl>
                  {state === "sending" && (
                    <Button className="mt-4 w-full" variant="primary" type="button" disabled>
                      <Icon name="spin" className="size-4 animate-spin" />
                      Sending
                    </Button>
                  )}
                  {state === "sent" && (
                    <div>
                      <Button variant="primary" className="mt-4 w-full" asChild>
                        <Link href="/event/paybacks">Next: reimbursements</Link>
                      </Button>
                      <div className="mt-3 flex items-center justify-between">
                        <Button variant="link"><Icon name="link" className="size-4" />Open sheet</Button>
                        <Button className="text-slate-600" variant="link"><Icon name="spin" className="size-4" />Send again</Button>
                      </div>
                      <p className="mt-2 text-xs text-slate-600">Send again replaces these 12 rows. It never adds copies.</p>
                    </div>
                  )}
                </div>
              )}
              {state === "failed" && (
                <div>
                  <div className="note-red mt-4 note-ic">
                    <Icon name="alert" className="size-4" />
                    <p className="font-medium">2 of 3 tabs were sent.</p>
                    <p className="mt-1">Google Sheets stopped at the Reimbursements tab. No rows were written twice.</p>
                  </div>
                  <Button variant="primary" className="mt-4 w-full" asChild>
                    <Link href="/event/export?state=sent">Send the Reimbursements tab</Link>
                  </Button>
                  <Button className="mt-3" variant="link">
                    <Icon name="download" className="size-4" />
                    Export As Excel instead
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
