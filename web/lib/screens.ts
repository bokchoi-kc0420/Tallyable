// Every screen, its path and its place in the step bar. Event steps opened without ?id= show sample data,
// one state at a time picked by ?state=.

export type PageProps = { searchParams: Promise<{ state?: string; id?: string; r?: string; just?: string }> };

type Screen = { id: string; title: string; path: string; states: [string, string][]; step?: number; nav?: string; sample?: boolean };

const s = (id: string, title: string, path: string, states: string, extra: Partial<Screen> = {}): Screen => ({
  id, title, path, states: states.split("|").map((p) => p.split(":") as [string, string]), ...extra,
});

export const SCREENS: Screen[] = [
  s("first-visit", "1. First visit", "/", "out:Signed out|in:Signed in, no club yet"),
  s("create-club", "2. Create a club", "/clubs/new", "empty:Empty form|typing:Typing|wrong:Wrong value"),
  s("sample-guide", "3. Sample data guide", "/sample", "guide:Guide step showing|skipped:Guide skipped", { sample: true }),
  s("overview", "4. Club overview", "/overview", "progress:Event in progress|new:New club, no events|done:All events finished", { nav: "overview" }),
  s("start-event", "5. Start an event", "/event/start", "filled:Filled in|empty:Empty|nomembers:No members yet", { step: 1 }),
  s("add-receipts", "6. Add receipts", "/event/receipts", "missing:Files added, payer missing|picked:All payers chosen|nofiles:No files yet|reading:Reading|failed:Some files failed|noai:Not allowed to use AI reading|same:Possible same order", { step: 2, sample: true }),
  s("check-receipts", "7. Check receipts", "/event/check", "problem:Receipt with a problem|fixed:Problem fixed|drinks:Clean receipt (drinks)|clean:Clean receipt (plates)|dup:Possible duplicate|all:All checked|none:Nothing to check", { step: 3, sample: true }),
  s("money", "8. Event totals", "/event/totals", "totals:Totals shown|noincome:No income yet|wrong:Wrong amount typed", { step: 4, sample: true }),
  s("books", "9. Export", "/event/export", "nosheet:No sheet connected|ready:Ready to send|sending:Sending|sent:Sent|failed:Send failed partway", { step: 5, sample: true }),
  s("settle", "10. Reimbursements", "/event/paybacks", "owed:People still owed|part:Part paid|paid:Everyone paid", { step: 6, sample: true }),
  s("closed", "11. Event closed", "/event/closed", "done:Closed, all done|open:Closed, items still open|locked:Locked (last school year)", { sample: true }),
  s("past-events", "12. Past events", "/events", "all:All events|open:Open events|finished:Finished events|none:No past events", { nav: "events" }),
  s("members", "13. Members", "/members", "list:Board list|add:Adding a member", { nav: "members" }),
];

export const screenAt = (path: string) => SCREENS.find((x) => x.path === path) ?? SCREENS[0];

/** The state named in the URL, or the screen's first state. */
export function pickState(id: string, asked?: string) {
  const states = SCREENS.find((x) => x.id === id)!.states.map(([k]) => k);
  return asked && states.includes(asked) ? asked : states[0];
}

export const on = (state: string, ...names: string[]) => names.includes(state);

export const STEPS = ["Event", "Receipts", "Check", "Totals", "Export", "Reimbursements"];
export const STEP_PATHS = SCREENS.filter((x) => x.step).map((x) => x.path);

const OWED = "$224.50 owed";
// Status line on the right of the step bar. "all" applies to every state of that screen.
export const STATUS_TEXT: Record<string, Record<string, string>> = {
  "start-event": { all: "Not started" },
  "add-receipts": { nofiles: "No receipts yet", missing: "1 receipt needs a payer", picked: "3 receipts ready to read", reading: "Reading 2 of 3 receipts", failed: "1 receipt could not be read", noai: "3 receipts to type in" },
  "check-receipts": { problem: "0 of 3 checked", fixed: "0 of 3 checked", drinks: "1 of 3 checked", clean: "2 of 3 checked", dup: "2 receipts may be the same", all: `3 of 3 checked, ${OWED}`, none: "No receipts yet" },
  money: { all: `3 of 3 checked, ${OWED}` },
  books: { nosheet: `Not in your sheet yet, ${OWED}`, ready: `Not in your sheet yet, ${OWED}`, sending: "Sending to your sheet", sent: `In your sheet, ${OWED}`, failed: "Reimbursements tab not sent yet" },
  settle: { all: "" },
};
