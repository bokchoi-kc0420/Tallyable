"""Clubs, events and receipt photos, saved in MongoDB Atlas.

The web app signs people in with Google and sends the signed-in email as X-Tallyable-User
(the X-Tallyable-Key lock in app.py proves the call came from the web app). A club lists the emails
that can edit it, so a club with a president and a treasurer is one club with two editors.
Board members marked "can view" may sign in and read the club but not change it.
Someone who is neither gets 404, the same as for a club that doesn't exist.

Collections:
- clubs:  {_id, name, members: [{name, email, can_edit}], editors: [email], viewers: [email],
           start_balance, sheet: {book, ledger}}  (editors and viewers come from members)
- events: {_id, club_id, name, date, attendees, payers, sources, income, receipts, paybacks, finished}
- photos: {_id: club id + sha256, data, media_type}, so a photo sent twice is kept once.
Money is kept as text ("12.50"), never as a float.
"""
from __future__ import annotations

import hashlib
import os
import re
import uuid
from datetime import date
from decimal import Decimal
from functools import cache

from bson import Binary
from fastapi import APIRouter, Depends, File, Header, HTTPException, Response, UploadFile
from pydantic import BaseModel, Field
from pymongo import MongoClient
from pymongo.database import Database

from api.summary import club_summary
from treasurer.models import Receipt

router = APIRouter(prefix="/api")
MAX_PHOTO = 15 * 1024 * 1024  # a MongoDB document holds 16 MB; photos are shrunk to 1600px, so only a big PDF gets near it


@cache
def db() -> Database:
    uri = os.getenv("MONGODB_URI")
    if not uri:
        raise HTTPException(503, "The database is not set up on this server (MONGODB_URI).")
    database = MongoClient(uri, tz_aware=True).get_default_database("tallyable")
    # Every club and event lookup filters on these. create_index does nothing when the index already exists.
    database.events.create_index("club_id")
    database.clubs.create_index("editors")
    database.clubs.create_index("viewers")
    return database


def user(x_tallyable_user: str = Header(default="")) -> str:
    email = x_tallyable_user.strip().lower()
    if "@" not in email:
        raise HTTPException(401, "Missing X-Tallyable-User.")
    return email


class Sheet(BaseModel):
    book: str | None = None
    ledger: str | None = None
    title: str | None = None  # the sheet's own name, read when it is connected


class Member(BaseModel):
    name: str = Field(min_length=1)
    email: str | None = None
    can_edit: bool = False


class ClubIn(BaseModel):
    name: str = Field(min_length=1)
    members: list[Member] = []
    start_balance: Decimal | None = None
    sheet: Sheet = Sheet()
    editors: list[str] = []  # the signed-in person is always added


class Payback(BaseModel):
    payer: str
    date: date
    amount: Decimal
    method: str
    note: str = ""


class EventIn(BaseModel):
    name: str = Field(min_length=1)
    date: date
    attendees: int | None = None
    payers: list[str] = []  # who might pay: the names in this event's Payer menu
    sources: list[str] = []
    income: dict[str, Decimal] = {}
    receipts: list[Receipt] = []
    paybacks: list[Payback] = []
    finished: bool = False


def _doc(model: BaseModel) -> dict:
    return model.model_dump(mode="json")


def _out(doc: dict) -> dict:
    return {"id": doc["_id"], **{k: v for k, v in doc.items() if k != "_id"}}


def _club(club_id: str, email: str, write: bool = True) -> dict:
    who = {"editors": email} if write else {"$or": [{"editors": email}, {"viewers": email}]}
    club = db().clubs.find_one({"_id": club_id, **who})
    if not club:
        raise HTTPException(404, "No such club.")
    return club


def _event(event_id: str, email: str, write: bool = True) -> dict:
    event = db().events.find_one({"_id": event_id})
    if not event:
        raise HTTPException(404, "No such event.")
    _club(event["club_id"], email, write)
    return event


def _access(body: ClubIn, email: str) -> dict:
    """Editors and viewers from the member list. The person saving always stays an editor, so nobody locks themselves out."""
    mail = {m.email.strip().lower(): m.can_edit for m in body.members if m.email and "@" in m.email}
    editors = sorted({email, *(e.strip().lower() for e in body.editors if "@" in e), *(e for e, ok in mail.items() if ok)})
    return {"editors": editors, "viewers": sorted(set(mail) - set(editors))}


@router.get("/clubs")
def list_clubs(email: str = Depends(user)) -> list[dict]:
    return [_out(c) for c in db().clubs.find({"$or": [{"editors": email}, {"viewers": email}]}).sort("name")]


@router.post("/clubs", status_code=201)
def create_club(body: ClubIn, email: str = Depends(user)) -> dict:
    doc = {"_id": uuid.uuid4().hex, **_doc(body), **_access(body, email)}
    db().clubs.insert_one(doc)
    return _out(doc)


@router.put("/clubs/{club_id}")
def update_club(club_id: str, body: ClubIn, email: str = Depends(user)) -> dict:
    _club(club_id, email)
    doc = {**_doc(body), **_access(body, email)}
    db().clubs.update_one({"_id": club_id}, {"$set": doc})
    return _out({"_id": club_id, **doc})


@router.delete("/clubs/{club_id}", status_code=204)
def delete_club(club_id: str, email: str = Depends(user)) -> Response:
    _club(club_id, email)
    db().events.delete_many({"club_id": club_id})
    db().photos.delete_many({"_id": {"$regex": f"^{re.escape(club_id)}:"}})
    db().clubs.delete_one({"_id": club_id})
    return Response(status_code=204)


@router.get("/clubs/{club_id}/events")
def list_events(club_id: str, email: str = Depends(user)) -> list[dict]:
    _club(club_id, email, write=False)
    return [_out(e) for e in db().events.find({"club_id": club_id}).sort("date", -1)]


@router.get("/clubs/{club_id}/summary")
def summary(club_id: str, email: str = Depends(user)) -> dict:
    club = _club(club_id, email, write=False)
    docs = list(db().events.find({"club_id": club_id}, {"club_id": 0}))
    sent = {e["_id"] for e in docs if e.get("sent_at")}
    events = [(e.pop("_id"), EventIn(**e)) for e in docs]
    result = club_summary(club.get("start_balance"), events, date.today())
    return {**result, "events": [{**row, "sent": row["id"] in sent} for row in result["events"]]}


@router.post("/clubs/{club_id}/events", status_code=201)
def create_event(club_id: str, body: EventIn, email: str = Depends(user)) -> dict:
    _club(club_id, email)
    doc = {"_id": uuid.uuid4().hex, "club_id": club_id, **_doc(body)}
    db().events.insert_one(doc)
    return _out(doc)


@router.get("/events/{event_id}")
def get_event(event_id: str, email: str = Depends(user)) -> dict:
    return _out(_event(event_id, email, write=False))


@router.put("/events/{event_id}")
def update_event(event_id: str, body: EventIn, email: str = Depends(user)) -> dict:
    event = _event(event_id, email)
    db().events.update_one({"_id": event_id}, {"$set": _doc(body)})
    return _out({"_id": event_id, "club_id": event["club_id"], **_doc(body)})


@router.delete("/events/{event_id}", status_code=204)
def delete_event(event_id: str, email: str = Depends(user)) -> Response:
    event = _event(event_id, email)
    db().events.delete_one({"_id": event_id})
    # A photo is kept once per club, so keep any that another event still uses.
    used = {r.get("image_hash") for e in db().events.find({"club_id": event["club_id"]}) for r in e.get("receipts", [])}
    gone = {r["image_hash"] for r in event.get("receipts", []) if r.get("image_hash")} - used
    db().photos.delete_many({"_id": {"$in": [f"{event['club_id']}:{sha}" for sha in gone]}})
    return Response(status_code=204)


@router.post("/clubs/{club_id}/photos", status_code=201)
async def save_photo(club_id: str, file: UploadFile = File(...), email: str = Depends(user)) -> dict:
    _club(club_id, email)
    data = await file.read()
    if len(data) > MAX_PHOTO:
        raise HTTPException(413, f"{file.filename} is over 15 MB. Export just the receipt page and try again.")
    sha = hashlib.sha256(data).hexdigest()
    db().photos.update_one({"_id": f"{club_id}:{sha}"}, {"$setOnInsert": {
        "club_id": club_id, "data": Binary(data), "media_type": file.content_type}}, upsert=True)
    return {"sha256": sha}


@router.get("/clubs/{club_id}/photos/{sha}")
def get_photo(club_id: str, sha: str, email: str = Depends(user)) -> Response:
    _club(club_id, email, write=False)
    found = db().photos.find_one({"_id": f"{club_id}:{sha}"})
    if not found:
        raise HTTPException(404, "No such photo.")
    return Response(bytes(found["data"]), media_type=found["media_type"] or "application/octet-stream")
