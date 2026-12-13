# Tallyable

[![tests](https://github.com/bokchoi-kc0420/Tallyable/actions/workflows/tests.yml/badge.svg)](https://github.com/bokchoi-kc0420/Tallyable/actions/workflows/tests.yml)

**Receipt photos in, checked expenses and reimbursements out, sent to the Google Sheet your club already uses.**

Live app: [tallyable-web.vercel.app](https://tallyable-web.vercel.app) (invite-only, with a no-sign-in sample club). Landing page: [tallyable.app](https://tallyable.app).
Demo video (1 minute): [web/public/demo/tallyable-demo.mp4](web/public/demo/tallyable-demo.mp4).

![Check screen: a receipt photo next to the lines the AI read, with a total that is $1.00 off](docs/web-check.png)

A portfolio project by a student club treasurer. All data in this repo is fake.

## The problem
After an event, the treasurer holds a pile of receipt photos from a group chat. Closing out means typing every line into the books, catching errors (a total that does not add up, a duplicate, a receipt with no payer), and working out who fronted money and who is owed. It is slow, and the mistakes end up in official books.

## How it works
1. **Upload** receipt photos (JPG, PNG, HEIC, PDF) and choose who paid.
2. **Read:** Claude transcribes each receipt into line items, tax, tip and total. Four receipts are read at once.
3. **Check:** plain code flags problems. A person approves or fixes every receipt next to its photo.
4. **Export** the approved rows to a Google Sheet or an Excel file.
5. **Reimburse:** record who has been paid back. The club balance counts finished events only.

## Results
Measured against answer keys on fake receipts (`fake_event/`, `fake_event_holdout/`).

| Metric | Result |
| --- | --- |
| Field accuracy, main set (14 receipts) | **100%** on every field |
| Field accuracy, held-out set (12 receipts the prompt never saw) | **100%** (36 lines) |
| Read time for 14 receipts | **36 seconds** (Sonnet 5.5, four at a time) |
| Planted errors caught by the checks | 6 of 6, with 0 false flags on the clean receipts |
| Close-out time | 2:53 in the app against about 10 to 11 minutes by hand (usual time, not a stopwatch run) |

The caveat: both sets are clean images drawn by a script. Real phone photos are crumpled and shadowed, so expect lower numbers there. 36 lines is a small sample. That is why a person approves every row.

## Stack
- **Web app** (`web/`): Next.js 15, React 19, Tailwind 4, shadcn/ui, Auth.js with Google sign-in and an invite list.
- **API** (`api/`): FastAPI, with MongoDB Atlas for clubs, events, receipts and photos.
- **Core** (`treasurer/`): Python. Receipt reader (Claude API), the rule checks, funder rules, Google Sheets and Excel export.
- **Hosting:** Vercel for the web app and the API.

## Key decisions
- **AI only reads, code does the math.** Every check is plain Python, so each flag is exact and explainable.
- **Transcribe, never reconcile.** The prompt forbids changing a line so the receipt adds up, because the math check can only catch an error the model leaves in place.
- **A human approves every row.** The tool drafts and flags. It never posts on its own.
- **Money is `Decimal`, never float.** Cents never drift, and rounding is half-up.
- **The spreadsheet stays the system of record.** Sending twice replaces the event's rows. It never adds copies.

## Rules
| Flag | Rule | Blocks approval |
| --- | --- | --- |
| `math_error` | items + tax + tip differs from the printed total by more than $0.01 | Yes |
| `missing_payer` | no payer | Yes |
| `possible_duplicate` | same image, or same place, date and total in one event | Yes |
| `missing_receipt` | no photo | No |
| `unusual_tax` | tax over 12% of subtotal | No |
| `returned_item` | listed, but its cost and tax share are left out of the totals | No |

## Run it
You need Python 3.12, Node 22, an Anthropic API key, a MongoDB Atlas database, and a Google OAuth client.

```bash
python -m pip install -r requirements.txt
cp .env.example .env        # add ANTHROPIC_API_KEY, MONGODB_URI, TALLYABLE_API_KEY
python -m uvicorn api.app:app --env-file .env --port 8000
```
In a second window:
```bash
cd web
npm ci
npm run dev                 # http://localhost:3000
```
The web settings (`web/.env.local`) are listed in [web/README.md](web/README.md). On Windows, `start-new-app.bat` starts both. For a quick look without Google, `DEV_USER=you@example.edu npm run dev` signs in as that email on the dev server.

Score the receipt reader yourself:
```bash
python -m treasurer.score_all                 # main set
python -m treasurer.score_all --set holdout   # held-out set
```
Tests: `python -m pytest` (they never call the API or a real sheet) and `cd web && npm run lint`.

## Older version
The first version is a Streamlit app (`app.py`, `ui/`) that runs on the same `treasurer/` core: `python -m streamlit run app.py`.

## Privacy
Receipt photos are sent to Anthropic's Claude to be read. Nothing is sold or tracked. Details: the Privacy and terms page in the app ([web/app/privacy/page.tsx](web/app/privacy/page.tsx)).

## Feedback
Email [kevchoi@ucdavis.edu](mailto:kevchoi@ucdavis.edu?subject=Tallyable%20feedback), or use Send feedback in the app.

## License
MIT. See [LICENSE](LICENSE).
