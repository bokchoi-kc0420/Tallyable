# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, weighted equally:

- **Student club treasurers** closing out an event. They're left holding a pile of receipt photos from a group chat and have to turn them into an expense report, balance sheet and ledger, work out who fronted money and is owed, and check the funder's rules before asking for money. They work alone, usually soon after the event, and the result ends up in official books.
- **Portfolio reviewers** (recruiters, interviewers) looking at the project. They judge it by the product, the honesty of its claims, and the measured results. They usually arrive through the landing page or the demo with the fake event.

Neither audience gets designed for at the other's expense: the demo has to be a real treasurer workflow, and the real workflow has to hold up when someone is looking closely.

## Product Purpose

Close out a club event in minutes: receipt photos in, checked expenses, who's owed, and a funder report out. Success means the books are faster to produce *and* no less trustworthy than doing it by hand.

## Positioning

AI only reads; plain code checks the math; a person approves every row before it reaches the books. It's built for club close-out specifically: paybacks to members, funder rule packs (food caps, club share, deadlines), and Google Sheets staying the system of record. A generic receipt scanner or expense app can't make that claim truthfully.

## Operating Context

- Flow: Upload (JPG, PNG, HEIC, PDF; tag who paid) → Draft (Claude transcribes) → Review (six rule checks; blocking flags need a written note to override; every receipt approved or rejected) → Summary/Push to Google Sheets → Close out (who's owed, paybacks, funder rules, funder report).
- Every event is saved and can be reopened under Past events. A club home lists clubs and events.
- Club setup (members, income sources like Venmo, ticket sales, sponsors, grants) lives in the sidebar.
- No Google account needed: download the whole book as one Excel file, or import it into your own sheet.
- Surfaces: the Streamlit app (`app.py`, `ui/`), the static landing site (`site/`, built to `landing/`), an intro animation and guided tour (`static/`), and a privacy page.

## Capabilities and Constraints

- Stack already set: Streamlit app in Python; landing site in Next.js 15 + Tailwind 4 + Framer Motion, exported static.
- Hosted mode uses Google sign-in per treasurer; `APP_PASSWORD` gates deployments.
- The app runs with no API key (stub extractor plus answer key), so the demo always works.
- Money is `Decimal`; pushing twice never double-counts.
- Funder rules are data (`RulePack`); UC Davis CFC and ORG ship as examples, and clubs type in their own.
- Streamlit limits what UI can do: styling goes through `.streamlit/config.toml` and `ui/*.css`.
- Open: Haiku 5.5 accuracy and edits per receipt are still _TBD_ in the README.

## Brand Commitments

- **Name:** Tallyable.
- **Plain, honest copy.** Short sentences, no hype. Numbers come with their caveats (clean generated images, small sample, by-hand time is an estimate). Say "demo data is fake" wherever demo data appears.
- **No third-party loads.** Fonts and assets are self-hosted; visitors load nothing from Google or other CDNs.
- Existing assets, not binding: the Tally mascot in many poses (`assets/`, `static/poses/`, `site/public/art/`) and `logo.png` (final logo, unedited).

## Evidence on Hand

- Measured results in `README.md`: 6 of 6 planted errors caught with 0 false flags; 99.5% field accuracy (Sonnet 5.5) on the fake event; 100.0% on a 12-receipt held-out set; $0.079 API cost per 14-receipt event; 2:53 timed close-out vs. about 10–11 minutes by hand (estimate, not timed).
- Fake events with answer keys: `fake_event/`, `fake_event_holdout/`.
- Screenshots: `docs/review.png`, `docs/summary.png`, `docs/closeout.png`.
- Talking points: `docs/interview_notes.md`.
- There are no real customers, testimonials, user counts or treasurer interviews yet (interviewing 5 treasurers is listed as a next step). Don't invent any.

## Product Principles

1. **Trust over speed.** Make the books faster only in ways that keep them checkable: the AI drafts, code flags, a person decides.
2. **Every flag is explainable.** A treasurer should be able to show any flag or number to a funder and say why it's there.
3. **The spreadsheet stays home.** Fit into the club's existing Sheets and layouts instead of replacing them.
4. **Claims match the measurements.** Show the numbers, show their limits, and never fabricate.
5. **Works for any club.** Members, income sources and funder rules are data the club types in, not assumptions baked in.
