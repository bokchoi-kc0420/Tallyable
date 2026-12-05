"""The owner's invite list: add, check, remove. Locked behind the API key like the rest."""
import mongomock
import pytest
from fastapi.testclient import TestClient

from api import clubs
from api.app import app

KEY = {"X-Tallyable-Key": "test-key"}


@pytest.fixture
def api(monkeypatch):
    monkeypatch.setenv("TALLYABLE_API_KEY", "test-key")
    fake = mongomock.MongoClient().tallyable
    monkeypatch.setattr(clubs, "db", lambda: fake)
    return TestClient(app)


def test_invite_check_and_remove(api):
    assert api.get("/api/invites").status_code == 401
    assert api.put("/api/invites/Maya@School.edu", headers=KEY).status_code == 204
    assert api.get("/api/invites/maya@school.edu", headers=KEY).json() == {"invited": True}
    assert api.get("/api/invites", headers=KEY).json() == {"emails": ["maya@school.edu"]}
    assert api.put("/api/invites/not an email", headers=KEY).status_code == 422
    api.delete("/api/invites/maya@school.edu", headers=KEY)
    assert api.get("/api/invites/maya@school.edu", headers=KEY).json() == {"invited": False}
