"""Pick the receipt reader: real Claude if an API key is set, else the stub.

The key lives in a local .env file at the repo root (git ignores it):
    ANTHROPIC_API_KEY=sk-ant-...
    TALLYABLE_MODEL=claude-sonnet-5-5   (optional; or claude-haiku-5-5, claude-opus-5-5)
Set TALLYABLE_EXTRACTOR=stub to force the stub (the tests do this).
"""
from __future__ import annotations

import hashlib
import os
from datetime import date
from pathlib import Path

from dotenv import load_dotenv

from .extract import STUB_MISREADS, ExtractionError, Extractor, StubExtractor
from .images import Prepared, UnsupportedFile, prepare, stack

ROOT = Path(__file__).resolve().parent.parent
ANSWER_KEY = ROOT / "fake_event" / "answer_key.csv"
HOLDOUT_KEY = ROOT / "fake_event_holdout" / "answer_key.csv"  # never tune the prompt on this set


def make_extractor(demo: bool = False) -> tuple[Extractor, str]:
    """Returns (extractor, label). Label is "claude" or "stub". The demo always gets the stub: its
    receipts are the fake event's, already read in the answer key, so they never cost API credits."""
    load_dotenv(ROOT / ".env")
    if not demo and os.getenv("TALLYABLE_EXTRACTOR", "").lower() != "stub" and os.getenv("ANTHROPIC_API_KEY"):
        from .claude_extract import MODEL, ClaudeExtractor
        return ClaudeExtractor(model=os.getenv("TALLYABLE_MODEL") or MODEL), "claude"
    # The demo plants one math mistake (R02's tax), not four: one clear thing to catch and fix (Kevin, 2026-11-24).
    return StubExtractor(ANSWER_KEY, {k: STUB_MISREADS[k] for k in ("R02", "R08")} if demo else None), "stub"


def read_one(ex, parts: list[tuple[str, bytes]], event_id: str, rid: str, seen: dict, undated: date | None = None) -> tuple:
    """One receipt, safe on a worker thread: (photo, receipt, problem, repeat).
    `repeat` is the id of the receipt a photo already read became: it isn't read (or paid for) twice.
    Several screenshots are read together as one receipt, and kept as one tall photo."""
    try:
        fs = [prepare(data, name) for name, data in parts]
    except UnsupportedFile as e:
        return None, None, str(e), None
    f = fs[0]
    if len(fs) > 1:
        f = Prepared(stack([x.data for x in fs]), f.filename, "image/jpeg", [w for x in fs for w in x.warnings])
    repeat = seen.get(hashlib.sha256(f.data).hexdigest())
    if repeat:
        return f, None, None, repeat
    try:
        more = [(x.data, x.filename) for x in fs[1:]]
        return f, ex.extract(fs[0].data, fs[0].filename, event_id, rid, more, undated), None, None
    except ExtractionError as e:
        return f, None, f"{e} You can type it in by hand below.", None
