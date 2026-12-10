"use client";
// Sample data for this step (no event picked), one state at a time. In the two fix states the Soft drinks amount is live.
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { StepBar } from "@/components/step-bar";
import { on, STATUS_TEXT } from "@/lib/screens";

const SAMPLE_TOTAL_CENTS = 12650; // 60.00 + 45.00 + 21.50, as printed on the receipt
const OTHER_ITEMS_CENTS = 10500;

export function SampleCheckReceipts({ asked }: { asked: string }) {
  const [amount, setAmount] = useState(asked === "fixed" ? "21.50" : "20.50");
  const typed = Math.round(Number(amount.replace(/[$,\s]/g, "")) * 100);
  const itemsCents = OTHER_ITEMS_CENTS + (Number.isFinite(typed) ? typed : 0);
  const state = on(asked, "problem", "fixed") ? (itemsCents === SAMPLE_TOTAL_CENTS ? "fixed" : "problem") : asked;
  const diff = SAMPLE_TOTAL_CENTS - itemsCents;
  const STATUS = STATUS_TEXT["check-receipts"];
  return (
    <>
      <StepBar step={3} status={STATUS[state] ?? STATUS.all ?? ""} />
      <header className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="h1">Check receipts</h1></div>
        {on(state, "problem", "fixed", "clean") && (
          <div className="flex items-center gap-2">
            <Button variant="secondary" className="px-2.5" asChild>
              <Link href="/event/check?state=problem" aria-label="Previous receipt">
                  <Icon name="chev-left" className="size-4" />
              </Link>
            </Button>
            {on(state, "problem", "fixed") && (
              <select className="rounded-ui border border-slate-300 bg-white px-3 py-2 text-sm" aria-label="Jump to receipt">
                <option>1 of 3: market.pdf (needs a fix)</option>
                <option>2 of 3: drinks.jpg</option>
                <option>3 of 3: plates.png</option>
              </select>
            )}
            {state === "clean" && (
              <select className="rounded-ui border border-slate-300 bg-white px-3 py-2 text-sm" aria-label="Jump to receipt">
                <option>3 of 3: plates.png</option>
                <option>1 of 3: market.pdf (accepted)</option>
                <option>2 of 3: drinks.jpg</option>
              </select>
            )}
            <Button variant="secondary" className="px-2.5" asChild>
              <Link href="/event/check?state=clean" aria-label="Next receipt"><Icon name="chev-right" className="size-4" /></Link>
            </Button>
          </div>
        )}
      </header>
      {on(state, "problem", "fixed") && (
        <div className="note-gray mt-6 flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-start gap-2.5">
            <Icon name="info" className="mt-0.5 size-4 shrink-0" />
            <p>
              <span className="font-medium text-slate-900">2 receipts are ready to approve.</span>
              {" "}drinks.jpg and plates.png match their original uploads.
            </p>
          </span>
          <Button className="py-1.5" variant="secondary" type="button">Accept both</Button>
        </div>
      )}
      {on(state, "problem", "fixed", "clean") && (
        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          <div className="card p-4 lg:col-span-2">
            <p className="flex items-center gap-1.5 text-xs text-slate-600">
              {on(state, "problem", "fixed") && (
                <span className="flex items-center gap-1.5"><Icon name="file" className="size-4" />market.pdf</span>
              )}
              {state === "clean" && (
                <span className="flex items-center gap-1.5"><Icon name="photo" className="size-4" />plates.png</span>
              )}
            </p>
            <div className="mt-3 rounded-ui bg-slate-100 p-6">
              <div className="mx-auto max-w-60 bg-white p-5 font-mono text-xs leading-6 text-slate-700 shadow-card">
                {on(state, "problem", "fixed") && (
                  <div>
                    <p className="text-center font-semibold">CORNER MARKET</p>
                    <p className="text-center text-slate-500">11/14/2026 4:42 PM</p>
                    <div className="mt-3 border-t border-dashed border-slate-300 pt-2">
                      <p className="flex justify-between"><span>POPCORN</span><span>60.00</span></p>
                      <p className="flex justify-between"><span>SNACK MIX</span><span>45.00</span></p>
                      <p className="flex justify-between bg-red-100"><span>SOFT DRINKS</span><span>21.50</span></p>
                    </div>
                    <p className="mt-2 flex justify-between border-t border-dashed border-slate-300 pt-2 font-semibold">
                      <span>TOTAL</span>
                      <span>126.50</span>
                    </p>
                  </div>
                )}
                {state === "clean" && (
                  <div>
                    <p className="text-center font-semibold">PARTY SUPPLY CO</p>
                    <p className="text-center text-slate-500">11/13/2026 6:10 PM</p>
                    <div className="mt-3 border-t border-dashed border-slate-300 pt-2">
                      <p className="flex justify-between"><span>PAPER PLATES</span><span>14.00</span></p>
                      <p className="flex justify-between"><span>NAPKINS</span><span>10.00</span></p>
                    </div>
                    <p className="mt-2 flex justify-between border-t border-dashed border-slate-300 pt-2 font-semibold">
                      <span>TOTAL</span>
                      <span>24.00</span>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="card lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
              <div>
                <h2 className="h2">
                  {on(state, "problem", "fixed") && (
                    <span>Corner Market</span>
                  )}
                  {state === "clean" && (
                    <span>Party Supply Co</span>
                  )}
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  {on(state, "problem", "fixed") && (
                    <span>Payer: Maya Patel</span>
                  )}
                  {state === "clean" && (
                    <span>Payer: Club card</span>
                  )}
                  .{" "}
                  <Button variant="link">Change</Button>
                </p>
              </div>
              {state === "problem" && (
                <Badge variant="red"><Icon name="warn" className="size-3" />$1.00 short</Badge>
              )}
              {on(state, "fixed", "clean") && (
                <Badge variant="green"><Icon name="check" className="size-3" />Matches</Badge>
              )}
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="tbl">
                <thead>
                  <tr><th>Item</th><th>Category</th><th>Amount</th><th><span className="sr-only">Remove</span></th></tr>
                </thead>
                {on(state, "problem", "fixed") && (
                  <tbody>
                    <tr>
                      <td><Input className="mt-0 py-1.5" defaultValue="Popcorn" aria-label="Item" /></td>
                      <td>
                        <select className="rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" aria-label="Category">
                          <option>Food</option>
                          <option>Drink</option>
                        </select>
                      </td>
                      <td><Input className="num mt-0 w-24 py-1.5" defaultValue="60.00" aria-label="Amount" /></td>
                      <td>
                        <button className="icon-btn-danger" aria-label="Remove line">
                          <Icon name="trash" className="size-4" />
                        </button>
                      </td>
                    </tr>
                    <tr>
                      <td><Input className="mt-0 py-1.5" defaultValue="Snack mix" aria-label="Item" /></td>
                      <td>
                        <select className="rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" aria-label="Category">
                          <option>Food</option>
                          <option>Drink</option>
                        </select>
                      </td>
                      <td><Input className="num mt-0 w-24 py-1.5" defaultValue="45.00" aria-label="Amount" /></td>
                      <td>
                        <button className="icon-btn-danger" aria-label="Remove line">
                          <Icon name="trash" className="size-4" />
                        </button>
                      </td>
                    </tr>
                    <tr>
                      <td><Input className="mt-0 py-1.5" defaultValue="Soft drinks" aria-label="Item" /></td>
                      <td>
                        <select className="rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" aria-label="Category">
                          <option>Drink</option>
                          <option>Food</option>
                        </select>
                      </td>
                      <td>
                        <Input className={`num mt-0 w-24 py-1.5 ${state === "problem" ? "input-error" : ""}`} value={amount} inputMode="decimal"
                          onChange={(e) => setAmount(e.target.value)} aria-label="Amount" aria-invalid={state === "problem"} />
                      </td>
                      <td>
                        <button className="icon-btn-danger" aria-label="Remove line">
                          <Icon name="trash" className="size-4" />
                        </button>
                      </td>
                    </tr>
                  </tbody>
                )}
                {state === "clean" && (
                  <tbody>
                    <tr>
                      <td><Input className="mt-0 py-1.5" defaultValue="Paper plates" aria-label="Item" /></td>
                      <td>
                        <select className="rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" aria-label="Category">
                          <option>Other</option>
                        </select>
                      </td>
                      <td><Input className="num mt-0 w-24 py-1.5" defaultValue="14.00" aria-label="Amount" /></td>
                      <td>
                        <button className="icon-btn-danger" aria-label="Remove line">
                          <Icon name="trash" className="size-4" />
                        </button>
                      </td>
                    </tr>
                    <tr>
                      <td><Input className="mt-0 py-1.5" defaultValue="Napkins" aria-label="Item" /></td>
                      <td>
                        <select className="rounded-ui border border-slate-300 bg-white px-2 py-1.5 text-sm" aria-label="Category">
                          <option>Other</option>
                        </select>
                      </td>
                      <td><Input className="num mt-0 w-24 py-1.5" defaultValue="10.00" aria-label="Amount" /></td>
                      <td>
                        <button className="icon-btn-danger" aria-label="Remove line">
                          <Icon name="trash" className="size-4" />
                        </button>
                      </td>
                    </tr>
                  </tbody>
                )}
              </table>
            </div>
            <div className="px-5 py-3"><Button variant="link"><Icon name="plus" className="size-4" />Add item</Button></div>
            <div className="border-t border-slate-100 px-5 py-4">
              <dl className="ms-auto max-w-64 space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Items total</dt>
                  <dd className="num font-medium">
                    {on(state, "problem", "fixed") && (
                      <span className={state === "problem" ? "text-red-700" : ""}>{`$${(itemsCents / 100).toFixed(2)}`}</span>
                    )}
                    {state === "clean" && (
                      <span>$24.00</span>
                    )}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Receipt total</dt>
                  <dd className="num font-medium">
                    {on(state, "problem", "fixed") && (
                      <span>$126.50</span>
                    )}
                    {state === "clean" && (
                      <span>$24.00</span>
                    )}
                  </dd>
                </div>
              </dl>
              {state === "problem" && (
                <p className="note-red mt-3 flex items-start gap-2.5">
                  <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
                  <span>Total is off by ${(Math.abs(diff) / 100).toFixed(2)}. The receipt lists Soft drinks at $21.50.</span>
                </p>
              )}
              {state === "problem" && (
                <p className="mt-3 text-xs text-slate-600">Update the highlighted field to 21.50 to resolve this.</p>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
              <Button className="text-slate-600" variant="link">Exclude receipt</Button>
              <div className="flex flex-wrap items-center justify-end gap-3">
                {state === "problem" && (
                  <span className="text-sm text-slate-600">Resolve the ${(Math.abs(diff) / 100).toFixed(2)} difference to continue</span>
                )}
                {state === "fixed" && (
                  <span className="num text-sm text-slate-600">Adds $126.50 to what Maya is owed</span>
                )}
                {state === "clean" && (
                  <span className="text-sm text-slate-600">Club card (no reimbursement needed)</span>
                )}
                {state === "problem" && (
                  <Button variant="primary" disabled>Accept and go to next</Button>
                )}
                {state === "fixed" && (
                  <Button variant="primary" asChild>
                    <Link href="/event/check?state=clean">Accept and go to next</Link>
                  </Button>
                )}
                {state === "clean" && (
                  <Button variant="primary" asChild>
                    <Link href="/event/check?state=all">Accept receipt</Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {state === "dup" && (
        <div className="card mt-6 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="h2">These two receipts may be the same</h2>
              <p className="mt-0.5 text-sm text-slate-600">
                Same store, same day, same total. Jamie may have added the photo twice.
              </p>
            </div>
            <Badge variant="amber"><Icon name="warn" className="size-3" />Possible duplicate</Badge>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-ui border border-slate-200 p-4 text-sm">
              <p className="flex items-center gap-2 font-medium text-slate-900">
                <Icon name="photo" className="size-4 text-slate-400" />
                drinks.jpg
              </p>
              <dl className="mt-2 space-y-1 text-slate-600">
                <div className="flex justify-between"><dt>Store</dt><dd>Bev Mart</dd></div>
                <div className="flex justify-between"><dt>Date</dt><dd>Nov 14, 5:05 PM</dd></div>
                <div className="flex justify-between"><dt>Payer</dt><dd>Jamie Chen</dd></div>
                <div className="flex justify-between font-medium text-slate-900">
                  <dt>Total</dt>
                  <dd className="num">$98.00</dd>
                </div>
              </dl>
            </div>
            <div className="rounded-ui border border-slate-200 p-4 text-sm">
              <p className="flex items-center gap-2 font-medium text-slate-900">
                <Icon name="photo" className="size-4 text-slate-400" />
                IMG_2231.jpg
              </p>
              <dl className="mt-2 space-y-1 text-slate-600">
                <div className="flex justify-between"><dt>Store</dt><dd>Bev Mart</dd></div>
                <div className="flex justify-between"><dt>Date</dt><dd>Nov 14, 5:05 PM</dd></div>
                <div className="flex justify-between"><dt>Payer</dt><dd>Jamie Chen</dd></div>
                <div className="flex justify-between font-medium text-slate-900">
                  <dt>Total</dt>
                  <dd className="num">$98.00</dd>
                </div>
              </dl>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-sm text-slate-600">Keeping both adds $98.00 more to what Jamie is owed.</p>
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" asChild>
                <Link href="/event/check?state=problem">Keep both</Link>
              </Button>
              <Button variant="primary" asChild>
                <Link href="/event/check?state=problem">Exclude IMG_2231.jpg</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
      {state === "all" && (
        <div className="card mt-6 p-8 text-center">
          <span className="mx-auto grid size-14 place-content-center rounded-full bg-emerald-50 text-emerald-600">
            <Icon name="check" className="size-7" />
          </span>
          <h2 className="h2 mt-2">All 3 receipts are checked</h2>
          <p className="mt-1 text-sm text-slate-600">
            $248.50 spent. Maya and Jamie are owed $224.50. The other $24.00 was on the club card.
          </p>
          <Button variant="primary" className="mt-5" asChild>
            <Link href="/event/totals">Next: review totals</Link>
          </Button>
        </div>
      )}
      {state === "none" && (
        <div className="card mt-6 p-8 text-center">
          <span className="mx-auto grid size-14 place-content-center rounded-full bg-slate-100 text-slate-500">
            <Icon name="doc" className="size-7" />
          </span>
          <h2 className="h2 mt-2">Nothing to check yet</h2>
          <p className="mt-1 text-sm text-slate-600">Add receipts first. They show up here after the app reads them.</p>
          <Button variant="primary" className="mt-5" asChild>
            <Link href="/event/receipts">Add receipts</Link>
          </Button>
        </div>
      )}
    </>
  );
}
