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


def test_viewers_read_but_cannot_change(api):
    members = [{"name": "Ben", "email": "ben@school.edu", "can_edit": False}]
    club = api.post("/api/clubs", headers=ANA, json={"name": "Film Society", "members": members}).json()
    assert club["viewers"] == ["ben@school.edu"]
    assert api.get(f"/api/clubs/{club['id']}/summary", headers=BEN).status_code == 200
    assert api.post(f"/api/clubs/{club['id']}/events", headers=BEN, json={"name": "X", "date": "2026-11-01"}).status_code == 404


def receipt(rid: str, payer: str, total: str, status: str = "approved") -> dict:
    return {"receipt_id": rid, "event_id": "x", "place": "Store", "date": "2026-11-01", "payer": payer, "status": status,
            "items": [{"category": "Food", "item": "Snacks", "unit": 1, "price": total}], "total": total}


def test_summary_balance_counts_finished_events_and_owed_counts_paybacks(api):
    club = api.post("/api/clubs", headers=ANA, json={"name": "Film Society", "start_balance": "1000.00"}).json()
    new = lambda body: api.post(f"/api/clubs/{club['id']}/events", headers=ANA, json=body)  # noqa: E731
    new({"name": "Social", "date": "2026-09-26", "finished": True, "income": {"Dues": "100.00"},
         "receipts": [receipt("A", "Maya", "40.00")], "paybacks": [{"payer": "Maya", "date": "2026-09-27",
                                                                     "amount": "40.00", "method": "Venmo"}]})
    new({"name": "Film Night", "date": "2026-11-14", "income": {"Tickets": "600.00"},
         "receipts": [receipt("B", "Maya", "126.50"), receipt("C", "Club card", "24.00"),
                      receipt("D", "Jamie", "98.00", status="drafted")],
         "paybacks": [{"payer": "Maya", "date": "2026-11-15", "amount": "60.00", "method": "Venmo"}]})
    s = api.get(f"/api/clubs/{club['id']}/summary", headers=ANA).json()
    assert s["balance"] == "1060.00"  # Film Night is still open, so only Social's $60 net counts
    night = s["events"][0]
    assert (night["name"], night["net"], night["owed"], night["checked"]) == ("Film Night", "449.50", "66.50", 2)
    assert s["owed"] == {"Maya": "66.50"}  # Jamie's receipt is not checked yet, the club card is owed nothing
    assert s["spent"] == {"Maya": "166.50"}


def test_delete_club_removes_its_events_and_photos_only(api):
    members = [{"name": "Ben", "email": "ben@school.edu", "can_edit": False}]
    club = api.post("/api/clubs", headers=ANA, json={"name": "Film Society", "members": members}).json()
    other = api.post("/api/clubs", headers=ANA, json={"name": "Chess"}).json()
    for c in (club, other):
        api.post(f"/api/clubs/{c['id']}/events", headers=ANA, json={"name": "Night", "date": "2026-11-01"})
        api.post(f"/api/clubs/{c['id']}/photos", headers=ANA, files={"file": ("r.jpg", b"x", "image/jpeg")})
    assert api.delete(f"/api/clubs/{club['id']}", headers=BEN).status_code == 404  # viewers can't
    assert api.delete(f"/api/clubs/{club['id']}", headers=ANA).status_code == 204
    assert [c["name"] for c in api.get("/api/clubs", headers=ANA).json()] == ["Chess"]
    assert clubs.db().events.count_documents({}) == 1 and clubs.db().photos.count_documents({}) == 1


def test_delete_event_removes_its_photos_but_keeps_ones_another_event_uses(api):
    club = api.post("/api/clubs", headers=ANA, json={"name": "Film"}).json()["id"]
    ids = [api.post(f"/api/clubs/{club}/events", headers=ANA, json={"name": n, "date": "2026-11-01"}).json()["id"] for n in "AB"]
    for sha in ("one", "shared"):
        clubs.db().photos.insert_one({"_id": f"{club}:{sha}", "data": b"x", "media_type": "image/png"})
    for event_id, hashes in zip(ids, (["one", "shared"], ["shared"]), strict=True):
        clubs.db().events.update_one({"_id": event_id}, {"$set": {"receipts": [{"image_hash": h} for h in hashes]}})
    assert api.delete(f"/api/events/{ids[0]}", headers=ANA).status_code == 204
    assert clubs.db().photos.find_one({"_id": f"{club}:one"}) is None
    assert clubs.db().photos.find_one({"_id": f"{club}:shared"})
