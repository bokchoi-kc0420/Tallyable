// Sample data for this step (no event picked), one state at a time.
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/icon";
import { AutoAdvance, PickPayer } from "@/components/sample/export-bits";
import { StepBar } from "@/components/step-bar";
import { on, STATUS_TEXT } from "@/lib/screens";

export function SampleAddReceipts({ state }: { state: string }) {
  const STATUS = STATUS_TEXT["add-receipts"];
  return (
    <>
      <StepBar step={2} status={STATUS[state] ?? STATUS.all ?? ""} />
      <header className="mt-8"><h1 className="h1">Add receipts</h1></header>
      {state === "noai" && (
        <div className="note-gray mt-6 note-ic">
          <Icon name="info" className="size-4" />
          <p>
            <span className="font-medium text-slate-900">Receipt reading is off for your account.</span>
            {" "}You can still type each receipt by hand. Ask the app owner to add your email to turn reading on.
          </p>
        </div>
      )}
      <div className="mt-6 max-w-4xl">
        <div className="space-y-4">
          {on(state, "nofiles", "missing", "picked", "failed", "noai", "same") && (
            <label className="flex cursor-pointer flex-col items-center gap-2 rounded-ui border-2 border-dashed border-slate-300 bg-white p-8 text-center hover:border-accent" htmlFor="files">
              <Icon name="upload" className="size-7 text-slate-400" />
              <span className="text-sm font-medium text-slate-900">
                {on(state, "nofiles", "noai") && (
                  <span>Drop receipt files here</span>
                )}
                {on(state, "missing", "picked", "failed", "same") && (
                  <span>Add more files</span>
                )}
              </span>
              <span className="text-xs text-slate-600">Photos, screenshots or PDFs, up to 20 MB each</span>
              <input className="sr-only" id="files" type="file" multiple />
            </label>
          )}
          {on(state, "missing", "picked", "reading", "failed", "noai") && (
            <div className="card">
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
                <h2 className="h2">3 files</h2>
                {on(state, "missing", "picked", "failed", "noai") && (
                  <div className="flex items-center gap-2 text-sm">
                    <label className="text-slate-600" htmlFor="payer-all">Same payer for all</label>
                    <select className="rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" id="payer-all">
                      <option>Select payer</option>
                      <option>Maya Patel</option>
                      <option>Jamie Chen</option>
                      <option>Club card (no reimbursement needed)</option>
                      <option>Add a person…</option>
                    </select>
                  </div>
                )}
              </div>
              <div className="mx-5 mt-3 flex flex-wrap items-center justify-between gap-3 rounded-ui border border-accent/30 bg-sky-50 px-4 py-2.5 text-sm" hidden>
                <span className="font-medium text-ink">2 files selected</span>
                <span className="flex items-center gap-2">
                  <label className="sr-only" htmlFor="payer-bulk">Payer for selected files</label>
                  <select className="rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" id="payer-bulk">
                    <option>Maya Patel</option>
                    <option>Jamie Chen</option>
                    <option>Club card (no reimbursement needed)</option>
                  </select>
                  <Button className="py-1.5" variant="secondary" type="button">Set payer for 2 files</Button>
                </span>
              </div>
              <div className="mt-3 overflow-x-auto">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th className="w-8"><span className="sr-only">Select</span></th>
                      <th>File</th>
                      <th>Payer</th>
                      <th>Status</th>
                      <th><span className="sr-only">Remove</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><input className="size-4" type="checkbox" aria-label="Select market.pdf" readOnly /></td>
                      <td className="font-medium">
                        <span className="flex items-center gap-2">
                          <Icon name="file" className="size-4 text-slate-400" />
                          market.pdf
                        </span>
                        {on(state, "reading", "failed") && (
                          <span className="num mt-0.5 block ps-6 text-xs font-normal text-slate-600">
                            Corner Market, Nov 14, $126.50
                          </span>
                        )}
                      </td>
                      <td>
                        <select className="rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" aria-label="Payer">
                          <option>Maya Patel</option>
                          <option>Jamie Chen</option>
                          <option>Club card (no reimbursement needed)</option>
                          <option>Add a person…</option>
                        </select>
                      </td>
                      <td>
                        {on(state, "missing", "picked", "noai") && (
                          <Badge variant="gray"><Icon name="clock" className="size-3" />Ready</Badge>
                        )}
                        {on(state, "reading", "failed") && (
                          <Badge variant="green"><Icon name="check" className="size-3" />Read</Badge>
                        )}
                      </td>
                      <td>
                        <button className="icon-btn-danger" aria-label="Remove file">
                          <Icon name="trash" className="size-4" />
                        </button>
                      </td>
                    </tr>
                    <tr>
                      <td><input className="size-4" type="checkbox" aria-label="Select drinks.jpg" readOnly /></td>
                      <td className="font-medium">
                        <span className="flex items-center gap-2">
                          <Icon name="photo" className="size-4 text-slate-400" />
                          drinks.jpg
                        </span>
                      </td>
                      <td>
                        {state === "missing" && (
                          <PickPayer to="/event/receipts?state=picked" className="rounded-ui border border-red-600 bg-white px-2 py-1.5 text-sm">
                            <option value="" disabled>Select payer</option>
                            <option>Maya Patel</option>
                            <option>Jamie Chen</option>
                            <option>Club card (no reimbursement needed)</option>
                            <option>Add a person…</option>
                          </PickPayer>
                        )}
                        {on(state, "reading", "picked", "failed", "noai") && (
                          <select className="rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" aria-label="Payer">
                            <option>Jamie Chen</option>
                            <option>Maya Patel</option>
                            <option>Club card (no reimbursement needed)</option>
                            <option>Add a person…</option>
                          </select>
                        )}
                      </td>
                      <td>
                        {state === "missing" && (
                          <Badge variant="red"><Icon name="alert" className="size-3" />Needs a payer</Badge>
                        )}
                        {state === "reading" && (
                          <Badge variant="blue"><Icon name="spin" className="size-3 animate-spin" />Reading</Badge>
                        )}
                        {state === "failed" && (
                          <Badge variant="red"><Icon name="alert" className="size-3" />Could not read</Badge>
                        )}
                        {on(state, "picked", "noai") && (
                          <Badge variant="gray"><Icon name="clock" className="size-3" />Ready</Badge>
                        )}
                      </td>
                      <td>
                        <button className="icon-btn-danger" aria-label="Remove file">
                          <Icon name="trash" className="size-4" />
                        </button>
                      </td>
                    </tr>
                    <tr>
                      <td><input className="size-4" type="checkbox" aria-label="Select plates.png" readOnly /></td>
                      <td className="font-medium">
                        <span className="flex items-center gap-2">
                          <Icon name="photo" className="size-4 text-slate-400" />
                          plates.png
                        </span>
                      </td>
                      <td>
                        <select className="rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" aria-label="Payer">
                          <option>Club card (no reimbursement needed)</option>
                          <option>Maya Patel</option>
                          <option>Jamie Chen</option>
                          <option>Add a person…</option>
                        </select>
                      </td>
                      <td>
                        {on(state, "missing", "picked", "noai") && (
                          <Badge variant="gray"><Icon name="clock" className="size-3" />Ready</Badge>
                        )}
                        {state === "reading" && (
                          <Badge variant="gray"><Icon name="clock" className="size-3" />Waiting</Badge>
                        )}
                        {state === "failed" && (
                          <Badge variant="green"><Icon name="check" className="size-3" />Read</Badge>
                        )}
                      </td>
                      <td>
                        <button className="icon-btn-danger" aria-label="Remove file">
                          <Icon name="trash" className="size-4" />
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              {on(state, "missing", "picked", "noai") && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-sm">
                  <Button variant="link">Combine selected screenshots into one receipt</Button>
                  <span className="text-xs text-slate-600">
                    For purchases on the club card, select Club card. Files stay saved if you leave.
                  </span>
                </div>
              )}
              {state === "reading" && (
                <div className="border-t border-slate-100 px-5 py-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-700">Reading receipt 2 of 3</span>
                    <span className="num text-slate-500">About 20 seconds left</span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-slate-100"><div className="h-2 w-1/2 rounded-full bg-accent" /></div>
                  <p className="mt-2 text-xs text-slate-600">You can leave this page - scanning continues in the background.</p>
                </div>
              )}
            </div>
          )}
          {state === "failed" && (
            <div className="note-red note-ic">
              <Icon name="alert" className="size-4" />
              <p className="font-medium">drinks.jpg could not be read.</p>
              <p className="mt-1">The photo may be blurry or cut off. Try a new photo, or type it in by hand.</p>
              <div className="mt-3 flex flex-wrap gap-4">
                <Button className="text-red-800" variant="link">Try again</Button>
                <Button className="text-red-800" variant="link">Type it in by hand</Button>
                <Button className="text-red-800" variant="link">Remove it</Button>
              </div>
            </div>
          )}
          {state === "same" && (
            <div className="card">
              <div className="px-5 pt-5"><h2 className="h2">7 files</h2></div>
              <div className="mt-3 overflow-x-auto">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th className="w-8"><span className="sr-only">Select</span></th>
                      <th>File</th>
                      <th>Payer</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="w-8"><input className="size-4" type="checkbox" aria-label="Select market.pdf" readOnly /></td>
                      <td className="font-medium">
                        <span className="flex items-center gap-2">
                          <Icon name="file" className="size-4 text-slate-400" />
                          market.pdf
                        </span>
                      </td>
                      <td>Maya Patel</td>
                      <td><Badge variant="gray"><Icon name="clock" className="size-3" />Ready</Badge></td>
                    </tr>
                  </tbody>
                  <tbody>
                    <tr aria-hidden="true"><td className="!p-0 h-2 bg-canvas" colSpan={4} /></tr>
                    <tr className="bg-amber-50/70">
                      <td className="!py-2" colSpan={4}>
                        <div className="flex items-center justify-between gap-3">
                          <span className="flex items-center gap-2 text-sm font-medium text-amber-900">
                            <Icon name="copy" className="size-4" />
                            Possible same order{" "}
                            <span className="font-normal text-amber-800">Target, 2 files</span>
                          </span>
                          <span className="flex items-center gap-3">
                            <Button className="py-1" variant="secondary" type="button">
                              <Icon name="copy" className="size-4" />
                              Combine
                            </Button>
                            <Button className="text-slate-600" variant="link" type="button">Keep separate</Button>
                          </span>
                        </div>
                      </td>
                    </tr>
                    <tr className="bg-amber-50/30">
                      <td className="w-8">
                        <input className="size-4" type="checkbox" aria-label="Select order-page-1.png" readOnly />
                      </td>
                      <td className="font-medium">
                        <span className="flex items-center gap-2">
                          <Icon name="photo" className="size-4 text-slate-400" />
                          order-page-1.png
                        </span>
                      </td>
                      <td>Jamie Chen</td>
                      <td><span className="text-xs text-slate-600">In this group</span></td>
                    </tr>
                    <tr className="bg-amber-50/30">
                      <td className="w-8">
                        <input className="size-4" type="checkbox" aria-label="Select order-page-2.png" readOnly />
                      </td>
                      <td className="font-medium">
                        <span className="flex items-center gap-2">
                          <Icon name="photo" className="size-4 text-slate-400" />
                          order-page-2.png
                        </span>
                      </td>
                      <td>Jamie Chen</td>
                      <td><span className="text-xs text-slate-600">In this group</span></td>
                    </tr>
                  </tbody>
                  <tbody>
                    <tr aria-hidden="true"><td className="!p-0 h-2 bg-canvas" colSpan={4} /></tr>
                    <tr className="bg-amber-50/70">
                      <td className="!py-2" colSpan={4}>
                        <div className="flex items-center justify-between gap-3">
                          <span className="flex items-center gap-2 text-sm font-medium text-amber-900">
                            <Icon name="copy" className="size-4" />
                            Possible same order{" "}
                            <span className="font-normal text-amber-800">Domino's, 2 files</span>
                          </span>
                          <span className="flex items-center gap-3">
                            <Button className="py-1" variant="secondary" type="button">
                              <Icon name="copy" className="size-4" />
                              Combine
                            </Button>
                            <Button className="text-slate-600" variant="link" type="button">Keep separate</Button>
                          </span>
                        </div>
                      </td>
                    </tr>
                    <tr className="bg-amber-50/30">
                      <td className="w-8">
                        <input className="size-4" type="checkbox" aria-label="Select pizza-1.png" readOnly />
                      </td>
                      <td className="font-medium">
                        <span className="flex items-center gap-2">
                          <Icon name="photo" className="size-4 text-slate-400" />
                          pizza-1.png
                        </span>
                      </td>
                      <td>Alex Morgan</td>
                      <td><span className="text-xs text-slate-600">In this group</span></td>
                    </tr>
                    <tr className="bg-amber-50/30">
                      <td className="w-8">
                        <input className="size-4" type="checkbox" aria-label="Select pizza-2.png" readOnly />
                      </td>
                      <td className="font-medium">
                        <span className="flex items-center gap-2">
                          <Icon name="photo" className="size-4 text-slate-400" />
                          pizza-2.png
                        </span>
                      </td>
                      <td>Alex Morgan</td>
                      <td><span className="text-xs text-slate-600">In this group</span></td>
                    </tr>
                  </tbody>
                  <tbody>
                    <tr aria-hidden="true"><td className="!p-0 h-2 bg-canvas" colSpan={4} /></tr>
                    <tr>
                      <td className="w-8"><input className="size-4" type="checkbox" aria-label="Select gas-1.png" readOnly /></td>
                      <td className="font-medium">
                        <span className="flex items-center gap-2">
                          <Icon name="photo" className="size-4 text-slate-400" />
                          gas-1.png
                        </span>
                      </td>
                      <td>Maya Patel</td>
                      <td><Badge variant="gray"><Icon name="clock" className="size-3" />Ready</Badge></td>
                    </tr>
                    <tr>
                      <td className="w-8"><input className="size-4" type="checkbox" aria-label="Select gas-2.png" readOnly /></td>
                      <td className="font-medium">
                        <span className="flex items-center gap-2">
                          <Icon name="photo" className="size-4 text-slate-400" />
                          gas-2.png
                        </span>
                      </td>
                      <td>Maya Patel</td>
                      <td><Badge variant="gray"><Icon name="clock" className="size-3" />Ready</Badge></td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-sm">
                <span className="text-slate-600">
                  Split across two receipts? Select both to merge them.
                </span>
                <Button className="py-1.5 disabled:opacity-50" variant="secondary" type="button" disabled>
                  <Icon name="copy" className="size-4" />
                  Combine selected
                </Button>
              </div>
            </div>
          )}
          <div className="card flex flex-wrap items-center justify-between gap-4 border-slate-300 p-5">
            <div className="min-w-0">
              <p className="font-semibold text-ink">
                {state === "nofiles" && (
                  <span>No receipts yet</span>
                )}
                {state === "missing" && (
                  <span>1 receipt needs a payer</span>
                )}
                {state === "picked" && (
                  <span>All 3 files have a payer</span>
                )}
                {state === "same" && (
                  <span>7 files, 2 possible same orders</span>
                )}
                {state === "reading" && (
                  <span>Reading your receipts</span>
                )}
                {state === "failed" && (
                  <span>2 of 3 read</span>
                )}
                {state === "noai" && (
                  <span>Type in your receipts</span>
                )}
              </p>
              <p className="mt-0.5 text-sm text-slate-600">
                {state === "nofiles" && (
                  <span>Add a file to start. Select a payer for each one.</span>
                )}
                {state === "missing" && (
                  <span>drinks.jpg needs a payer. Select one in the Payer column.</span>
                )}
                {state === "picked" && (
                  <span>Press Read receipts to start.</span>
                )}
                {state === "same" && (
                  <span>Combine each pair that is one order, so its total is counted once.</span>
                )}
                {state === "reading" && (
                  <span>You can check them when all 3 are read.</span>
                )}
                {state === "failed" && (
                  <span>Fix drinks.jpg, or check the two that worked now.</span>
                )}
                {state === "noai" && (
                  <span>Open each file and type the total and items.</span>
                )}
              </p>
            </div>
            {on(state, "nofiles", "missing") && (
              <Button variant="primary" type="button" disabled>Read receipts</Button>
            )}
            {on(state, "picked", "same") && (
              <Button variant="primary" asChild><Link href="/event/receipts?state=reading">Read receipts</Link></Button>
            )}
            {state === "reading" && (
              <Button variant="primary" type="button" disabled><AutoAdvance to="/event/check" />Check receipts</Button>
            )}
            {state === "failed" && (
              <Button variant="primary" asChild>
                <Link href="/event/check">Check 2 receipts</Link>
              </Button>
            )}
            {state === "noai" && (
              <Button variant="primary" asChild>
                <Link href="/event/check">Type in the first receipt</Link>
              </Button>
            )}
          </div>
          {on(state, "nofiles", "missing", "picked", "failed", "same") && (
            <Button variant="link" asChild>
              <Link href="/event/check"><Icon name="pencil" className="size-4" />Enter a receipt by hand</Link>
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
