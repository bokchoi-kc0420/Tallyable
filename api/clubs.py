"""Clubs, events and receipt photos, saved in MongoDB Atlas.

The web app signs people in with Google and sends the signed-in email as X-Tallyable-User
(the X-Tallyable-Key lock in app.py proves the call came from the web app). A club lists the emails
that can edit it, so a club with a president and a treasurer is one club with two editors.
Someone who is not an editor gets 404, the same as for a club that doesn't exist.

Collections:
- clubs:  {_id, name, editors: [email], members: [name], start_balance, sheet: {book, ledger}}
- events: {_id, club_id, name, date, attendees, sources, income, receipts, paybacks, finished}
- photos: {_id: club id + sha256, data, media_type}, so a photo sent twice is kept once.
Money is kept as text ("12.50"), never as a float.
"""
from __future__ import annotations

import hashlib
import os
import uuid
from datetime import date
from decimal import Decimal
from functools import cache

from bson import Binary
from fastapi import APIRouter, Depends, File, Header, HTTPException, Response, UploadFile
from pydantic import BaseModel, Field
from pymongo import MongoClient
from pymongo.database import Database

from treasurer.models import Receipt

router = APIRouter(prefix="/api")
MAX_PHOTO = 15 * 1024 * 1024  # a MongoDB document holds 16 MB; photos are shrunk to 1600px, so only a big PDF gets near it


@cache
def db() -> Database:
    uri = os.getenv("MONGODB_URI")
    if not uri:
        raise HTTPException(503, "The database is not set up on this server (MONGODB_URI).")
    return MongoClient(uri, tz_aware=True).get_default_database("tallyable")


def user(x_tallyable_user: str = Header(default="")) -> str:
    email = x_tallyable_user.strip().lower()
    if "@" not in email:
        raise HTTPException(401, "Missing X-Tallyable-User.")
    return email


class Sheet(BaseModel):
    book: str | None = None
    ledger: str | None = None


class ClubIn(BaseModel):
    name: str = Field(min_length=1)
    members: list[str] = []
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
    sources: list[str] = []
    income: dict[str, Decimal] = {}
    receipts: list[Receipt] = []
    paybacks: list[Payback] = []
    finished: bool = False


def _doc(model: BaseModel) -> dict:
    return model.model_dump(mode="json")


def _out(doc: dict) -> dict:
    return {"id": doc["_id"], **{k: v for k, v in doc.items() if k != "_id"}}


def _club(club_id: str, email: str) -> dict:
    club = db().clubs.find_one({"_id": club_id, "editors": email})
    if not club:
        raise HTTPException(404, "No such club.")
    return club


def _event(event_id: str, email: str) -> dict:
    event = db().events.find_one({"_id": event_id})
    if not event:
        raise HTTPException(404, "No such event.")
    _club(event["club_id"], email)
    return event


def _editors(body: ClubIn, email: str) -> list[str]:
    return sorted({email, *(e.strip().lower() for e in body.editors if "@" in e)})


@router.get("/clubs")
def list_clubs(email: str = Depends(user)) -> list[dict]:
    return [_out(c) for c in db().clubs.find({"editors": email}).sort("name")]


@router.post("/clubs", status_code=201)
def create_club(body: ClubIn, email: str = Depends(user)) -> dict:
    doc = {"_id": uuid.uuid4().hex, **_doc(body), "editors": _editors(body, email)}
    db().clubs.insert_one(doc)
    return _out(doc)


@router.put("/clubs/{club_id}")
def update_club(club_id: str, body: ClubIn, email: str = Depends(user)) -> dict:
    _club(club_id, email)
    doc = {**_doc(body), "editors": _editors(body, email)}  # you can't lock yourself out
    db().clubs.update_one({"_id": club_id}, {"$set": doc})
    return _out({"_id": club_id, **doc})


@router.get("/clubs/{club_id}/events")
def list_events(club_id: str, email: str = Depends(user)) -> list[dict]:
    _club(club_id, email)
    return [_out(e) for e in db().events.find({"club_id": club_id}).sort("date", -1)]


@router.post("/clubs/{club_id}/events", status_code=201)
def create_event(club_id: str, body: EventIn, email: str = Depends(user)) -> dict:
    _club(club_id, email)
    doc = {"_id": uuid.uuid4().hex, "club_id": club_id, **_doc(body)}
    db().events.insert_one(doc)
    return _out(doc)


@router.get("/events/{event_id}")
def get_event(event_id: str, email: str = Depends(user)) -> dict:
    return _out(_event(event_id, email))


@router.put("/events/{event_id}")
def update_event(event_id: str, body: EventIn, email: str = Depends(user)) -> dict:
    event = _event(event_id, email)
    db().events.update_one({"_id": event_id}, {"$set": _doc(body)})
    return _out({"_id": event_id, "club_id": event["club_id"], **_doc(body)})


@router.delete("/events/{event_id}", status_code=204)
def delete_event(event_id: str, email: str = Depends(user)) -> Response:
    _event(event_id, email)
    db().events.delete_one({"_id": event_id})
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
    _club(club_id, email)
    found = db().photos.find_one({"_id": f"{club_id}:{sha}"})
    if not found:
        raise HTTPException(404, "No such photo.")
    return Response(bytes(found["data"]), media_type=found["media_type"] or "application/octet-stream")
