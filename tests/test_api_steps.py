"""The event steps on a saved event: read, fix, accept, pay back, finish. Money stays exact and closed books stay closed."""
from datetime import date

import mongomock
import pytest
from fastapi.testclient import TestClient

from api import clubs
from api.app import app
from treasurer.reader import ROOT

KEY = "test-key"
ANA = {"X-Tallyable-Key": KEY, "X-Tallyable-User": "ana@school.edu"}


@pytest.fixture
def api(monkeypatch):
    monkeypatch.setenv("TALLYABLE_API_KEY", KEY)
    monkeypatch.setenv("TALLYABLE_EXTRACTOR", "stub")
    fake = mongomock.MongoClient().tallyable
    monkeypatch.setattr(clubs, "db", lambda: fake)
    return TestClient(app)


def new_event(api, day: date | None = None) -> str:
    club = api.post("/api/clubs", headers=ANA, json={"name": "Film Society", "start_balance": "100.00"}).json()
    body = {"name": "Film Night", "date": (day or date.today()).isoformat()}
    return api.post(f"/api/clubs/{club['id']}/events", headers=ANA, json=body).json()["id"]


def read(api, eid: str, name: str = "R01.jpg", payer: str = "Maya"):
    photo = (ROOT / "fake_event" / "receipts" / name).read_bytes()
    return api.post(f"/api/events/{eid}/receipts/read", headers=ANA, data={"payer": payer},
                    files=[("files", (name, photo, "image/jpeg"))])


def test_read_accept_pay_back_and_finish(api):
    eid = new_event(api)
    r = read(api, eid).json()
    assert (r["receipt_id"], r["payer"], r["total"]) == ("R01", "Maya", "31.07")
    assert read(api, eid).status_code == 409  # the same photo twice is not read (or paid for) twice
    assert api.get(f"/api/events/{eid}/checks", headers=ANA).json()["R01"]["can_accept"]
    api.put(f"/api/events/{eid}/receipts/R01", headers=ANA, json={**r, "status": "approved"})
    api.patch(f"/api/events/{eid}", headers=ANA, json={"income": {"Tickets": "50.00"}})

    too_much = {"payer": "Maya", "date": "2026-12-01", "amount": "40.00", "method": "Venmo"}
    assert api.post(f"/api/events/{eid}/paybacks", headers=ANA, json=too_much).status_code == 422
    assert api.post(f"/api/events/{eid}/paybacks", headers=ANA, json={**too_much, "amount": "31.07"}).status_code == 201

    api.patch(f"/api/events/{eid}", headers=ANA, json={"finished": True})
    assert read(api, eid, "R02.jpg").status_code == 409  # finished: reopen first
    undo = api.delete(f"/api/events/{eid}/paybacks/last", headers=ANA)
    assert undo.status_code == 204  # paybacks still work: "finish now, pay back later"
    api.post(f"/api/events/{eid}/paybacks", headers=ANA, json={**too_much, "amount": "31.07"})
    club_id = api.get(f"/api/events/{eid}", headers=ANA).json()["club_id"]
    summary = api.get(f"/api/clubs/{club_id}/summary", headers=ANA).json()
    assert summary["balance"] == "118.93" and summary["owed"] == {}
    api.patch(f"/api/events/{eid}", headers=ANA, json={"finished": False})
    assert read(api, eid, "R02.jpg").status_code == 201


def test_hand_entry_edit_and_remove(api):
    eid = new_event(api)
    blank = api.post(f"/api/events/{eid}/receipts", headers=ANA, json={"payer": "Club card"}).json()
    fixed = {**blank, "place": "Corner Market", "total": "12.50",
             "items": [{"category": "Food", "item": "Popcorn", "unit": 1, "price": "12.50"}]}
    assert api.put(f"/api/events/{eid}/receipts/{blank['receipt_id']}", headers=ANA, json=fixed).json()["total"] == "12.50"
    assert api.delete(f"/api/events/{eid}/receipts/{blank['receipt_id']}", headers=ANA).status_code == 204
    assert api.get(f"/api/events/{eid}", headers=ANA).json()["receipts"] == []


def test_last_school_year_is_read_only(api):
    eid = new_event(api, date(date.today().year - 2, 9, 1))
    assert api.post(f"/api/events/{eid}/receipts", headers=ANA, json={}).status_code == 409
    assert api.patch(f"/api/events/{eid}", headers=ANA, json={"finished": False}).status_code == 409


def test_downloads_need_an_accepted_receipt(api):
    eid = new_event(api)
    r = read(api, eid).json()
    assert api.get(f"/api/events/{eid}/xlsx", headers=ANA).status_code == 409
    assert api.get(f"/api/events/{eid}/receipts.pdf", headers=ANA).status_code == 409
    api.put(f"/api/events/{eid}/receipts/R01", headers=ANA, json={**r, "status": "approved"})
    got = api.get(f"/api/events/{eid}/xlsx", headers=ANA)
    assert got.status_code == 200 and got.content[:2] == b"PK"
    pdf = api.get(f"/api/events/{eid}/receipts.pdf", headers=ANA)
    assert pdf.status_code == 200 and pdf.content.startswith(b"%PDF")


def test_numbers_split_tax_and_tip_onto_their_own_line(api):
    eid = new_event(api)
    r = read(api, eid, "R03.jpg").json()
    api.put(f"/api/events/{eid}/receipts/R01", headers=ANA, json={**r, "status": "approved"})
    n = api.get(f"/api/events/{eid}/numbers", headers=ANA).json()
    assert n["categories"] == {"Food": "82.95", "Tax and tip": "18.84"} and n["expenses"] == "101.79"
    assert n["owed"] == {"Maya": "101.79"} and n["spent"]["Maya"]["receipts"] == 1


def test_combine_reads_two_receipts_again_as_one(api):
    eid = new_event(api)
    read(api, eid, "R01.jpg")
    read(api, eid, "R03.jpg", payer="Jamie")
    one = api.post(f"/api/events/{eid}/receipts/combine", headers=ANA, json={"ids": ["R01", "R02"]}).json()
    assert (one["receipt_id"], one["payer"], one["image_file"]) == ("R01", "Maya", "R01.jpg + R03.jpg")
    assert [r["receipt_id"] for r in api.get(f"/api/events/{eid}", headers=ANA).json()["receipts"]] == ["R01"]


def test_receipts_read_at_the_same_time_get_their_own_numbers(api):
    from concurrent.futures import ThreadPoolExecutor
    eid = new_event(api)
    names = ["R01.jpg", "R02.jpg", "R03.jpg", "R04.jpg"]
    with ThreadPoolExecutor(4) as pool:
        done = list(pool.map(lambda n: read(api, eid, n), names))
    assert [d.status_code for d in done] == [201] * 4
    ids = [r["receipt_id"] for r in api.get(f"/api/events/{eid}", headers=ANA).json()["receipts"]]
    assert sorted(ids) == ["R01", "R02", "R03", "R04"]


def test_daily_read_caps_stop_paid_reads(api, monkeypatch):
    from api import steps
    from treasurer.reader import make_extractor
    monkeypatch.setattr(steps, "make_extractor", lambda: (make_extractor(True)[0], "claude"))  # pretend the paid reader
    monkeypatch.setenv("READS_PER_ACCOUNT_DAILY", "2")
    monkeypatch.setenv("READS_GLOBAL_DAILY", "3")
    eid = new_event(api)
    assert [read(api, eid, n).status_code for n in ("R01.jpg", "R02.jpg")] == [201, 201]
    third = read(api, eid, "R03.jpg")
    assert third.status_code == 429 and "your receipt reads for today" in third.json()["detail"]
    other = {"X-Tallyable-Key": KEY, "X-Tallyable-User": "bo@school.edu"}
    club = api.post("/api/clubs", headers=other, json={"name": "Chess"}).json()
    day = date.today().isoformat()
    ev = api.post(f"/api/clubs/{club['id']}/events", headers=other, json={"name": "Open", "date": day}).json()["id"]
    photo = (ROOT / "fake_event" / "receipts" / "R03.jpg").read_bytes()

    def read_as_bo():
        return api.post(f"/api/events/{ev}/receipts/read", headers=other, files=[("files", ("R03.jpg", photo, "image/jpeg"))])

    assert read_as_bo().status_code == 201
    assert "Tallyable has reached" in read_as_bo().json()["detail"]  # the global cap of 3 is used up
