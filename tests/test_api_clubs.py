"""Saved clubs and events: only a club's editors can see or change it, and money comes back exact."""
import mongomock
import pytest
from fastapi.testclient import TestClient

from api import clubs
from api.app import app

KEY = "test-key"


@pytest.fixture
def api(monkeypatch):
    monkeypatch.setenv("TALLYABLE_API_KEY", KEY)
    fake = mongomock.MongoClient().tallyable
    monkeypatch.setattr(clubs, "db", lambda: fake)
    return TestClient(app)


def as_(email: str) -> dict:
    return {"X-Tallyable-Key": KEY, "X-Tallyable-User": email}


ANA, BEN = as_("ana@school.edu"), as_("Ben@School.edu")


def test_only_editors_see_a_club(api):
    club = api.post("/api/clubs", headers=ANA, json={"name": "Film Society", "editors": ["ben@school.edu"]}).json()
    assert club["editors"] == ["ana@school.edu", "ben@school.edu"]
    assert [c["name"] for c in api.get("/api/clubs", headers=BEN).json()] == ["Film Society"]  # email case doesn't matter
    stranger = as_("eve@school.edu")
    assert api.get("/api/clubs", headers=stranger).json() == []
    assert api.get(f"/api/clubs/{club['id']}/events", headers=stranger).status_code == 404
    # Ben drops Ana and himself from the list: he stays on it, so nobody locks themselves out.
    api.put(f"/api/clubs/{club['id']}", headers=BEN, json={"name": "Film Society", "editors": []})
    assert api.get("/api/clubs", headers=ANA).json() == []
    assert api.get("/api/clubs", headers=BEN).json()[0]["editors"] == ["ben@school.edu"]


def test_event_round_trip_keeps_money_exact(api):
    club = api.post("/api/clubs", headers=ANA, json={"name": "Film Society"}).json()
    receipt = {"receipt_id": "R1", "event_id": "x", "place": "Costco", "date": "2026-11-01", "payer": "Ana",
               "items": [{"category": "Food", "item": "Pizza", "unit": 3, "price": "10.10"}], "total": "30.30"}
    event = api.post(f"/api/clubs/{club['id']}/events", headers=ANA,
                     json={"name": "Movie night", "date": "2026-11-01", "income": {"Dues": "40.00"}}).json()
    body = {**event, "receipts": [receipt]}
    assert api.put(f"/api/events/{event['id']}", headers=ANA, json=body).status_code == 200
    saved = api.get(f"/api/events/{event['id']}", headers=ANA).json()
    assert saved["receipts"][0]["items"][0]["price"] == "10.10" and saved["income"] == {"Dues": "40.00"}
    assert api.get(f"/api/events/{event['id']}", headers=as_("eve@school.edu")).status_code == 404
    assert api.delete(f"/api/events/{event['id']}", headers=ANA).status_code == 204
    assert api.get(f"/api/clubs/{club['id']}/events", headers=ANA).json() == []


def test_photo_saved_once_and_only_for_its_club(api):
    club = api.post("/api/clubs", headers=ANA, json={"name": "Film Society"}).json()
    other = api.post("/api/clubs", headers=BEN, json={"name": "Chess"}).json()
    send = {"file": ("r1.jpg", b"jpeg bytes", "image/jpeg")}
    sha = api.post(f"/api/clubs/{club['id']}/photos", headers=ANA, files=send).json()["sha256"]
    api.post(f"/api/clubs/{club['id']}/photos", headers=ANA, files=send)
    assert clubs.db().photos.count_documents({}) == 1
    got = api.get(f"/api/clubs/{club['id']}/photos/{sha}", headers=ANA)
    assert got.content == b"jpeg bytes" and got.headers["content-type"] == "image/jpeg"
    assert api.get(f"/api/clubs/{other['id']}/photos/{sha}", headers=BEN).status_code == 404


def test_needs_the_key_and_a_user(api):
    assert api.get("/api/clubs", headers={"X-Tallyable-User": "ana@school.edu"}).status_code == 401
    assert api.get("/api/clubs", headers={"X-Tallyable-Key": KEY}).status_code == 401
