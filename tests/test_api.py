"""The web app's Python API: locked by its key, and it gives the same money answers as the Streamlit app."""
from io import BytesIO
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from openpyxl import load_workbook

from api.app import app

RECEIPTS = Path(__file__).resolve().parent.parent / "fake_event" / "receipts"
KEY = {"X-Tallyable-Key": "test-key"}
EVENT = {"event_id": "EVT-1", "name": "Movie night", "date": "2026-11-01"}


@pytest.fixture
def api(monkeypatch):
    monkeypatch.setenv("TALLYABLE_API_KEY", "test-key")
    return TestClient(app)


def read(api, name: str) -> dict:
    files = [("files", (name, (RECEIPTS / name).read_bytes(), "image/jpeg"))]
    res = api.post("/api/receipts/read", headers=KEY, files=files,
                   data={"event_id": "EVT-1", "receipt_id": name[:3], "demo": "true"})
    assert res.status_code == 200, res.text
    return res.json()["receipt"]


def test_locked_without_the_key(api, monkeypatch):
    assert api.post("/api/checks", json={"receipts": []}).status_code == 401
    assert api.post("/api/checks", json={"receipts": []}, headers={"X-Tallyable-Key": "wrong"}).status_code == 401
    monkeypatch.delenv("TALLYABLE_API_KEY")
    assert api.post("/api/checks", json={"receipts": []}, headers={"X-Tallyable-Key": ""}).status_code == 401
    assert api.get("/api/health").json() == {"ok": True}


def test_read_check_and_export(api):
    r02 = read(api, "R02.jpg")  # the demo misreads R02's tax, so the math check must catch it
    r01 = read(api, "R01.jpg")
    r01["payer"] = r02["payer"] = "Ana"  # the payer comes from the upload tag, never from the reader
    flags = api.post("/api/checks", headers=KEY, json={"receipts": [r01, r02]}).json()
    assert flags["R01"]["can_approve"] and not flags["R01"]["flags"]
    assert "math_error" in {f["code"] for f in flags["R02"]["flags"]}

    r01["status"] = "approved"
    res = api.post("/api/books/xlsx", headers=KEY, json={"receipts": [r01, r02], "event": EVENT})
    assert res.status_code == 200
    book = load_workbook(BytesIO(res.content))
    rows = list(book["Transactions"].iter_rows(values_only=True))[1:]
    assert {row[1] for row in rows} == {"R01"}  # only approved receipts reach the books


def test_bad_upload_and_bad_link_say_why(api):
    files = [("files", ("notes.txt", b"hello", "text/plain"))]
    res = api.post("/api/receipts/read", headers=KEY, files=files, data={"event_id": "E", "receipt_id": "R1"})
    assert res.status_code == 422 and "notes.txt" in res.json()["detail"]
    body = {"receipts": [], "event": EVENT, "linked": {"book": "not a link"}}
    assert api.post("/api/books/push", headers=KEY, json=body).status_code == 422
