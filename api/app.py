"""Tallyable's Python API: the money logic in treasurer/, for the new web app.

It keeps no data. The web app sends the receipts it has, and the API reads, checks, exports or pushes them.
Every call except /api/health needs the header X-Tallyable-Key, equal to the TALLYABLE_API_KEY setting.
With no key set, every call is refused: a reader that is open to anyone spends the club's Claude credits.

Run it locally:  uvicorn api.app:app --reload
"""
from __future__ import annotations

import hmac
import json
import os
from datetime import date
from decimal import Decimal

from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, Response, UploadFile
from pydantic import BaseModel

from api.clubs import router as clubs
from treasurer.checks import can_approve, run_checks
from treasurer.models import Receipt
from treasurer.post import TX_FIELDS
from treasurer.reader import ROOT, make_extractor, read_one
from treasurer.reimburse import Reimbursement
from treasurer.sheets import EventInfo, GoogleSheetsSink, bot_email, local_transactions, local_views, sheet_id
from treasurer.xlsx_export import book_xlsx

XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"


def signed_in(x_tallyable_key: str = Header(default="")) -> None:
    want = os.getenv("TALLYABLE_API_KEY", "")
    if not want or not hmac.compare_digest(x_tallyable_key, want):
        raise HTTPException(401, "Missing or wrong X-Tallyable-Key.")


app = FastAPI(title="Tallyable API")
locked = [Depends(signed_in)]


def bot_key() -> dict | None:
    """The Google bot's key, pasted into the host's settings. Locally the file named in .env is used instead."""
    raw = os.getenv("GOOGLE_SERVICE_ACCOUNT_JSON")
    return json.loads(raw) if raw else None


class Event(BaseModel):
    event_id: str
    name: str
    date: date
    attendees: int | None = None
    start_balance: Decimal | None = None

    def info(self) -> EventInfo:
        return EventInfo(**self.model_dump())


class Earlier(BaseModel):
    event_name: str
    receipt: Receipt


class ChecksIn(BaseModel):
    receipts: list[Receipt]
    earlier: list[Earlier] = []
    override_notes: dict[str, str] = {}  # receipt id -> the note that lets a blocked receipt through


class BooksIn(BaseModel):
    receipts: list[Receipt]
    event: Event
    income: dict[str, Decimal] = {}
    reimbursements: list[dict] = []  # Reimbursements-tab rows, for the Receipts tab's "paid back" column


class Linked(BaseModel):
    book: str  # a Google Sheets link or id
    ledger: str | None = None  # the General Ledger's own file, if the club keeps it apart

    def sink(self) -> GoogleSheetsSink:
        ids = {"book": sheet_id(self.book), "ledger": self.ledger and sheet_id(self.ledger)}
        if not ids["book"] or (self.ledger and not ids["ledger"]):
            raise HTTPException(422, "That is not a Google Sheets link.")
        sink = GoogleSheetsSink.from_env(ROOT, bot_key(), ids)
        if not sink:
            raise HTTPException(503, "Google Sheets is not set up on this server.")
        return sink


class PushIn(BooksIn):
    linked: Linked


class Payback(BaseModel):
    payer: str
    date: date
    amount: Decimal
    method: str
    note: str = ""


class PaybacksIn(BaseModel):
    linked: Linked
    event_id: str
    paybacks: list[Payback]


@app.get("/api/health")
def health() -> dict:
    return {"ok": True}


@app.post("/api/receipts/read", dependencies=locked)
async def read_receipt(files: list[UploadFile] = File(...), event_id: str = Form(...), receipt_id: str = Form(...),
                       undated: date | None = Form(None), demo: bool = Form(False)) -> dict:
    """One receipt per call (several screenshots of one order count as one). The host's time limit is per call,
    so a big batch is many short calls, not one long one."""
    parts = [(f.filename or "receipt", await f.read()) for f in files]
    extractor, reader = make_extractor(demo)
    photo, receipt, problem, _ = read_one(extractor, parts, event_id, receipt_id, {}, undated)
    if problem:
        raise HTTPException(422, problem)
    return {"receipt": receipt.model_dump(mode="json"), "warnings": photo.warnings, "reader": reader}


@app.post("/api/checks", dependencies=locked)
def checks(body: ChecksIn) -> dict:
    flags = run_checks(body.receipts, [(e.event_name, e.receipt) for e in body.earlier])
    return {rid: {"flags": [{"code": f.code, "severity": f.severity.value, "message": f.message} for f in fs],
                  "can_approve": can_approve(fs, body.override_notes.get(rid))}
            for rid, fs in flags.items()}


@app.post("/api/books/xlsx", dependencies=locked)
def xlsx(body: BooksIn) -> Response:
    if not any(r.counts for r in body.receipts):
        raise HTTPException(422, "Approve at least one receipt first.")
    views = local_views(body.receipts, body.event.info(), body.income, body.reimbursements)
    data = book_xlsx(views, local_transactions(body.receipts), TX_FIELDS)
    name = f"{body.event.name} books.xlsx".replace('"', "")
    return Response(data, media_type=XLSX, headers={"Content-Disposition": f'attachment; filename="{name}"'})


@app.post("/api/books/push", dependencies=locked)
def push(body: PushIn) -> dict:
    sink = body.linked.sink()
    written = sink.post(body.receipts, body.event.info(), body.income)
    return {"written": written, "url": sink.url, "format_errors": sink.format_errors}


@app.post("/api/books/paybacks", dependencies=locked)
def paybacks(body: PaybacksIn) -> dict:
    body.linked.sink().record_reimbursements([Reimbursement(body.event_id, **p.model_dump()) for p in body.paybacks])
    return {"recorded": len(body.paybacks)}


@app.get("/api/sheets/bot-email", dependencies=locked)
def sheets_bot() -> dict:
    """The address a treasurer shares their sheet with."""
    return {"email": bot_email(ROOT, bot_key())}


app.include_router(clubs, dependencies=locked)
