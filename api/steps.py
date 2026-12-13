"""The event steps on saved events: read receipts, fix them, check them, send the books, record paybacks.

Each call changes one thing in the event, so two tabs reading receipts at the same time don't undo each other.
A finished event takes no changes until it is reopened, and an event from an earlier school year never does:
its books are closed.
"""
from __future__ import annotations

import datetime
import hashlib
import json
import os
from datetime import date
from decimal import Decimal

from bson import Binary
from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile
from pydantic import BaseModel

from api import clubs
from api.clubs import MAX_PHOTO, EventIn, Payback, _club, _event, _out, user
from api.spend import charge_read
from api.summary import by_category, event_numbers
from treasurer.checks import can_approve, run_checks
from treasurer.ledger_view import school_year
from treasurer.models import LineItem, Receipt, Status
from treasurer.photo_pdf import receipts_sheet_pdf
from treasurer.post import TX_FIELDS
from treasurer.reader import ROOT, make_extractor, read_one
from treasurer.reimburse import Reimbursement
from treasurer.sheets import EventInfo, GoogleSheetsSink, local_transactions, local_views, sheet_id
from treasurer.xlsx_export import book_xlsx

router = APIRouter(prefix="/api")
XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"


def bot_key() -> dict | None:
    """The Google bot's key, pasted into the host's settings. Locally the file named in .env is used instead."""
    raw = os.getenv("GOOGLE_SERVICE_ACCOUNT_JSON")
    return json.loads(raw) if raw else None


def _open(event_id: str, email: str, reopening: bool = False) -> dict:
    """The event, if this person may change it now. `reopening`: the change is allowed on a finished event."""
    event = _event(event_id, email)
    if school_year(event["date"]) != school_year(date.today()):
        raise HTTPException(409, "This event is from an earlier school year, so its books are closed.")
    if event.get("finished") and not reopening:
        raise HTTPException(409, "This event is finished. Reopen it to change it.")
    return event


def _model(event: dict) -> EventIn:
    return EventIn(**{k: v for k, v in event.items() if k not in ("_id", "club_id")})


def _next_id(receipts: list[dict]) -> str:
    numbers = [int(r["receipt_id"][1:]) for r in receipts if r["receipt_id"][1:].isdigit()]
    return f"R{max(numbers, default=0) + 1:02d}"


def _add(event_id: str, receipt: Receipt) -> dict:
    doc = receipt.model_dump(mode="json")
    clubs.db().events.update_one({"_id": event_id}, {"$push": {"receipts": doc}})
    return doc


def _sink(club: dict) -> GoogleSheetsSink:
    book = sheet_id((club.get("sheet") or {}).get("book") or "")
    if not book:
        raise HTTPException(409, "Connect your club sheet first.")
    sink = GoogleSheetsSink.from_env(ROOT, bot_key(), {"book": book, "ledger": None})
    if not sink:
        raise HTTPException(503, "Google Sheets is not set up on this server.")
    return sink


def _info(event: dict, club: dict) -> EventInfo:
    start = club.get("start_balance")
    return EventInfo(event["_id"], event["name"], date.fromisoformat(event["date"]), event.get("attendees"),
                     Decimal(start) if start is not None else None)


def _read(event: dict, parts: list[tuple[str, bytes]], rid: str, seen: dict, email: str) -> tuple[Receipt, str]:
    """Read one receipt from its files and keep the photo. Returns the receipt and the photo's id."""
    if sum(len(data) for _, data in parts) > MAX_PHOTO:
        raise HTTPException(413, "These files are over 15 MB. Export just the receipt page and try again.")
    extractor, reader = make_extractor()
    if reader == "claude":
        charge_read(email)
    photo, receipt, problem, repeat = read_one(extractor, parts, event["_id"], rid, seen, date.fromisoformat(event["date"]))
    if repeat:
        raise HTTPException(409, f"This photo is already in this event as receipt {repeat}.")
    if problem:
        raise HTTPException(422, problem.replace(" You can type it in by hand below.", ""))
    sha = hashlib.sha256(photo.data).hexdigest()
    clubs.db().photos.update_one({"_id": f"{event['club_id']}:{sha}"}, {"$setOnInsert": {
        "club_id": event["club_id"], "data": Binary(photo.data), "media_type": photo.media_type}}, upsert=True)
    return receipt, sha


class SheetLink(BaseModel):
    link: str


@router.post("/clubs/{club_id}/sheet")
def connect_sheet(club_id: str, body: SheetLink, email: str = Depends(user)) -> dict:
    """Link the club's Google Sheet. It is opened once now, so a sheet not shared with the bot fails here, not at send time."""
    import gspread
    _club(club_id, email)
    book = sheet_id(body.link)
    if not book:
        raise HTTPException(422, "That is not a Google Sheets link.")
    try:
        sink = GoogleSheetsSink.from_env(ROOT, bot_key(), {"book": book, "ledger": None})
    except (gspread.exceptions.SpreadsheetNotFound, gspread.exceptions.APIError, PermissionError):
        raise HTTPException(409, "Tallyable can't open that sheet yet. "
                                 "Share it with the email above as an editor, then try again.") from None
    if not sink:
        raise HTTPException(503, "Google Sheets is not set up on this server.")
    sheet = {"book": body.link.strip(), "ledger": None, "title": sink.book.title}
    clubs.db().clubs.update_one({"_id": club_id}, {"$set": {"sheet": sheet}})
    return sheet


@router.post("/events/{event_id}/receipts/read", status_code=201)
async def read_receipt(event_id: str, files: list[UploadFile] = File(...), payer: str = Form(""),
                       email: str = Depends(user)) -> dict:
    """One receipt per call. Several files are one order's screenshots, read and kept as one tall photo."""
    event = _open(event_id, email)
    parts = [(f.filename or "receipt", await f.read()) for f in files]
    seen = {r["image_hash"]: r["receipt_id"] for r in event["receipts"] if r.get("image_hash")}
    receipt, sha = _read(event, parts, "R00", seen, email)
    name = " + ".join(n for n, _ in parts)
    receipt = receipt.model_copy(update={"payer": payer or None, "image_file": name, "image_hash": sha})
    # Several reads run at once, so the number is picked now, from the receipts saved so far.
    # The filter keeps a read that finished at the same moment from taking the same number.
    for _ in range(5):
        saved = _event(event_id, email, write=False)["receipts"]
        if repeat := next((r["receipt_id"] for r in saved if r.get("image_hash") == sha), None):
            raise HTTPException(409, f"This photo is already in this event as receipt {repeat}.")
        doc = receipt.model_copy(update={"receipt_id": _next_id(saved)}).model_dump(mode="json")
        taken = clubs.db().events.update_one({"_id": event_id, "receipts.receipt_id": {"$ne": doc["receipt_id"]}},
                                             {"$push": {"receipts": doc}})
        if taken.modified_count:
            return doc
    raise HTTPException(409, "Could not save this receipt. Try again.")


class Combine(BaseModel):
    ids: list[str]


@router.post("/events/{event_id}/receipts/combine")
def combine(event_id: str, body: Combine, email: str = Depends(user)) -> dict:
    """Read several receipts again as one order (screenshots of one online order, read apart by mistake).
    The first one keeps its id and payer; the others leave the event."""
    event = _open(event_id, email)
    picked = [r for r in event["receipts"] if r["receipt_id"] in body.ids]
    if len(picked) < 2:
        raise HTTPException(422, "Pick at least two receipts to combine.")
    parts = []
    for r in picked:
        found = r.get("image_hash") and clubs.db().photos.find_one({"_id": f"{event['club_id']}:{r['image_hash']}"})
        if not found:
            raise HTTPException(409, f"{r['place'] or r['receipt_id']} has no photo, so it can't be combined.")
        parts.append((r["image_file"] or "receipt.jpg", bytes(found["data"])))
    first = picked[0]
    receipt, sha = _read(event, parts, first["receipt_id"], {}, email)
    doc = receipt.model_copy(update={"payer": first.get("payer"), "image_hash": sha,
                                     "image_file": " + ".join(n for n, _ in parts)}).model_dump(mode="json")
    others = [r["receipt_id"] for r in picked[1:]]
    clubs.db().events.update_one({"_id": event_id, "receipts.receipt_id": first["receipt_id"]}, {"$set": {"receipts.$": doc}})
    clubs.db().events.update_one({"_id": event_id}, {"$pull": {"receipts": {"receipt_id": {"$in": others}}}})
    return doc


class HandEntry(BaseModel):
    payer: str = ""


@router.post("/events/{event_id}/receipts", status_code=201)
def type_receipt(event_id: str, body: HandEntry, email: str = Depends(user)) -> dict:
    """A blank receipt to type in by hand."""
    event = _open(event_id, email)
    blank = Receipt(receipt_id=_next_id(event["receipts"]), event_id=event_id, place="", payer=body.payer or None,
                    date=date.fromisoformat(event["date"]), total=Decimal("0"),
                    items=[LineItem(category="Other", item="Item", unit=1, price=Decimal("0"))])
    return _add(event_id, blank)


@router.put("/events/{event_id}/receipts/{receipt_id}")
def save_receipt(event_id: str, receipt_id: str, body: Receipt, email: str = Depends(user)) -> dict:
    _open(event_id, email)
    doc = body.model_copy(update={"event_id": event_id, "receipt_id": receipt_id}).model_dump(mode="json")
    done = clubs.db().events.update_one({"_id": event_id, "receipts.receipt_id": receipt_id}, {"$set": {"receipts.$": doc}})
    if not done.matched_count:
        raise HTTPException(404, "No such receipt.")
    return doc


@router.delete("/events/{event_id}/receipts/{receipt_id}", status_code=204)
def delete_receipt(event_id: str, receipt_id: str, email: str = Depends(user)) -> Response:
    _open(event_id, email)
    clubs.db().events.update_one({"_id": event_id}, {"$pull": {"receipts": {"receipt_id": receipt_id}}})
    return Response(status_code=204)


@router.get("/events/{event_id}/checks")
def checks(event_id: str, email: str = Depends(user)) -> dict:
    """Every receipt's flags. Receipts counted in the club's other events are checked for repeats too."""
    event = _event(event_id, email, write=False)
    receipts = [Receipt(**r) for r in event["receipts"]]
    earlier = [(e["name"], Receipt(**r)) for e in clubs.db().events.find({"club_id": event["club_id"], "_id": {"$ne": event_id}})
               for r in e.get("receipts", []) if r["status"] in (Status.APPROVED.value, Status.POSTED.value)]
    flags = run_checks(receipts, earlier)
    notes = {r.receipt_id: r.review_note for r in receipts}
    return {rid: {"flags": [{"code": f.code, "severity": f.severity.value, "message": f.message} for f in fs],
                  "can_accept": can_approve(fs, notes[rid])} for rid, fs in flags.items()}


@router.get("/events/{event_id}/numbers")
def numbers(event_id: str, email: str = Depends(user)) -> dict:
    """The event's money for the step screens: totals, each payer's share, each receipt's amount in the books."""
    ev = _model(_event(event_id, email, write=False))
    n = event_numbers(ev)
    paid: dict[str, Decimal] = {}
    for p in ev.paybacks:
        paid[p.payer] = paid.get(p.payer, Decimal("0")) + p.amount
    spent: dict[str, dict] = {}
    for r in (r for r in ev.receipts if r.counts):
        row = spent.setdefault(r.payer or "", {"amount": Decimal("0"), "receipts": 0})
        row["amount"] += r.posted_amount
        row["receipts"] += 1
    return {**{k: n[k] for k in ("income", "expenses", "net", "receipts", "checked", "owed")},
            "categories": by_category(ev.receipts), "paid": paid, "spent": spent,
            "posted": {r.receipt_id: r.posted_amount for r in ev.receipts},
            "computed": {r.receipt_id: r.computed_total for r in ev.receipts}}


class EventPatch(BaseModel):
    """The event details a step changes. Fields left out stay as they are."""
    name: str | None = None
    date: datetime.date | None = None
    attendees: int | None = None
    payers: list[str] | None = None
    income: dict[str, Decimal] | None = None
    finished: bool | None = None


@router.patch("/events/{event_id}")
def patch_event(event_id: str, body: EventPatch, email: str = Depends(user)) -> dict:
    change = body.model_dump(mode="json", exclude_unset=True)
    event = _open(event_id, email, reopening=change.get("finished") is False)
    clubs.db().events.update_one({"_id": event_id}, {"$set": change})
    return _out({**event, **change})


@router.get("/events/{event_id}/xlsx")
def xlsx(event_id: str, email: str = Depends(user)) -> Response:
    event = _event(event_id, email, write=False)
    club = _club(event["club_id"], email, write=False)
    ev = _model(event)
    if not any(r.counts for r in ev.receipts):
        raise HTTPException(409, "Accept at least one receipt first.")
    reimb = [Reimbursement(event_id, **p.model_dump()).row() for p in ev.paybacks]
    views = local_views(ev.receipts, _info(event, club), ev.income, reimb)
    data = book_xlsx(views, local_transactions(ev.receipts), TX_FIELDS)
    name = f"{ev.name} books.xlsx".replace('"', "")
    return Response(data, media_type=XLSX, headers={"Content-Disposition": f'attachment; filename="{name}"'})


@router.get("/events/{event_id}/receipts.pdf")
def receipts_file(event_id: str, email: str = Depends(user)) -> Response:
    """The accepted receipts' photos, four to a page."""
    event = _event(event_id, email, write=False)
    ev = _model(event)
    done = [r for r in ev.receipts if r.counts]
    if not done:
        raise HTTPException(409, "Accept at least one receipt first.")
    ids = [f"{event['club_id']}:{r.image_hash}" for r in done if r.image_hash]
    photos = {p["_id"]: p for p in clubs.db().photos.find({"_id": {"$in": ids}})}
    images = {}
    for r in done:
        p = photos.get(f"{event['club_id']}:{r.image_hash}")
        if p:
            images[r.receipt_id] = (bytes(p["data"]), p["media_type"] or "")
    title = f"{ev.name}, {date.fromisoformat(event['date']):%b %Y}"
    name = f"{ev.name} receipts.pdf".replace('"', "")
    return Response(receipts_sheet_pdf(done, images, title), media_type="application/pdf",
                    headers={"Content-Disposition": f'attachment; filename="{name}"'})


@router.post("/events/{event_id}/push")
def push(event_id: str, email: str = Depends(user)) -> dict:
    """Send the event to the club sheet. Sending again replaces this event's rows, it never adds copies."""
    event = _open(event_id, email)
    club = _club(event["club_id"], email)
    ev = _model(event)
    if not any(r.counts for r in ev.receipts):
        raise HTTPException(409, "Accept at least one receipt first.")
    sink = _sink(club)
    written = sink.post(ev.receipts, _info(event, club), ev.income)
    posted = [r.model_copy(update={"status": Status.POSTED}) if r.counts else r for r in ev.receipts]
    clubs.db().events.update_one({"_id": event_id}, {"$set": {
        "receipts": [r.model_dump(mode="json") for r in posted], "sent_at": date.today().isoformat()}})
    return {"written": written, "url": sink.url, "rows": sum(len(r.booked_lines()) for r in ev.receipts if r.counts)}


@router.post("/events/{event_id}/paybacks", status_code=201)
def add_payback(event_id: str, body: Payback, email: str = Depends(user)) -> dict:
    """Keep a record of money sent to a payer. It also goes on the sheet's Paybacks tab, once the event was sent.
    A finished event still takes paybacks: "finish now, pay back later"."""
    event = _open(event_id, email, reopening=True)
    owed = event_numbers(_model(event))["owed"].get(body.payer, Decimal("0"))
    if body.amount <= 0 or body.amount > owed:
        raise HTTPException(422, f"{body.payer} is owed ${owed}. Type an amount from $0.01 to ${owed}.")
    doc = body.model_dump(mode="json")
    clubs.db().events.update_one({"_id": event_id}, {"$push": {"paybacks": doc}})
    if event.get("sent_at"):
        _sink(_club(event["club_id"], email)).record_reimbursements([Reimbursement(event_id, **body.model_dump())])
    return doc


@router.delete("/events/{event_id}/paybacks/last", status_code=204)
def undo_payback(event_id: str, email: str = Depends(user)) -> Response:
    event = _open(event_id, email, reopening=True)
    if not event.get("paybacks"):
        raise HTTPException(409, "No payment to undo.")
    clubs.db().events.update_one({"_id": event_id}, {"$pop": {"paybacks": 1}})
    if event.get("sent_at"):
        _sink(_club(event["club_id"], email)).undo_reimbursement(event_id)
    return Response(status_code=204)

