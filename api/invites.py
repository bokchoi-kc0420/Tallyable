"""The invite list the app's owner edits in the web app, on top of the INVITED setting.
Only the web server calls these (with the API key); it shows the page to the owner (ADMIN_EMAIL) alone."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException, Response

from api import clubs

router = APIRouter(prefix="/api/invites")


def _email(raw: str) -> str:
    email = raw.strip().lower()
    if "@" not in email or " " in email:
        raise HTTPException(422, f"{raw!r} is not an email address.")
    return email


@router.get("")
def list_invites() -> dict:
    return {"emails": sorted(d["_id"] for d in clubs.db().invites.find())}


@router.get("/{email}")
def is_invited(email: str) -> dict:
    return {"invited": clubs.db().invites.count_documents({"_id": email.strip().lower()}) > 0}


@router.put("/{email}", status_code=204)
def invite(email: str) -> Response:
    e = _email(email)
    clubs.db().invites.replace_one({"_id": e}, {"_id": e}, upsert=True)
    return Response(status_code=204)


@router.delete("/{email}", status_code=204)
def uninvite(email: str) -> Response:
    clubs.db().invites.delete_one({"_id": email.strip().lower()})
    return Response(status_code=204)
