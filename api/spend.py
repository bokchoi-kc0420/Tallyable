"""Daily caps on paid receipt reads, so a bug or a flood of use cannot run up the Claude bill.

Each read adds 1 to a counter in MongoDB: one per person per day, and one for everyone. Days are UTC.
Set the caps with READS_PER_ACCOUNT_DAILY (default 40) and READS_GLOBAL_DAILY (default 300).
"""
import os
from datetime import datetime, timezone

from fastapi import HTTPException

from api import clubs


def _cap(name: str, default: int) -> int:
    return int(os.getenv(name) or default)


def _take(key: str, cap: int) -> bool:
    """Add one read to the counter. Give it back and return False if that went over the cap."""
    counter = clubs.db().reads
    count = counter.find_one_and_update({"_id": key}, {"$inc": {"count": 1}}, upsert=True, return_document=True)["count"]
    if count > cap:
        counter.update_one({"_id": key}, {"$inc": {"count": -1}})
    return count <= cap


def charge_read(email: str) -> None:
    """Call before each paid read. Raises 429 with a plain sentence when a cap is reached."""
    today = datetime.now(timezone.utc).date().isoformat()
    if not _take(f"{today}:all", _cap("READS_GLOBAL_DAILY", 300)):
        raise HTTPException(429, "Tallyable has reached its limit of receipt reads for today. "
                                 "Try again tomorrow, or type the receipt in by hand.")
    if not _take(f"{today}:{email}", _cap("READS_PER_ACCOUNT_DAILY", 40)):
        clubs.db().reads.update_one({"_id": f"{today}:all"}, {"$inc": {"count": -1}})
        raise HTTPException(429, "You have used your receipt reads for today. "
                                 "Try again tomorrow, or type the receipt in by hand.")
