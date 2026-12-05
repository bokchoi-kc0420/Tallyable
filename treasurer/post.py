"""Turn approved receipts into rows for the sheets.

`LocalCsvSink` is the fallback when Google Sheets is not set up (see sheets.py).
The sink is idempotent: a receipt id that was already posted is skipped,
so clicking Push twice never double-counts. A reopened receipt is replaced.
"""
from __future__ import annotations

import csv
from decimal import Decimal
from pathlib import Path

from .models import Receipt, Status
from .reimburse import REIMB_FIELDS

TX_FIELDS = ["event_id", "receipt_id", "date", "place", "payer", "category", "item", "unit", "price",
             "amount", "returned", "receipt_tax", "receipt_tip", "receipt_total", "receipt_posted", "image_file"]


def left_out_cell(r: Receipt, i) -> str:
    """The Transactions `returned` cell: FALSE, TRUE (taken back to the store) or PERSONAL (the payer's own buy)."""
    if not i.returned:
        return "FALSE"
    return "TRUE" if r.left_out_why == "returned" else "PERSONAL"


def transaction_rows(r: Receipt) -> list[dict]:
    """Long format: one row per line item. Every sheet layout is built from these."""
    return [dict(event_id=r.event_id, receipt_id=r.receipt_id, date=r.date.isoformat(), place=r.place,
                 payer=r.payer or "", category=i.category, item=i.item, unit=i.unit, price=str(i.price),
                 amount=str(i.amount), returned=left_out_cell(r, i), receipt_tax=str(r.tax),
                 receipt_tip=str(r.tip), receipt_total=str(r.total), receipt_posted=str(r.posted_amount),
                 image_file=r.image_file or "") for i in r.booked_lines()]


def event_totals(receipts: list[Receipt], income: dict[str, Decimal]) -> dict[str, Decimal]:
    approved = [r for r in receipts if r.counts]
    expenses = sum((r.posted_amount for r in approved), Decimal("0"))
    inc = sum(income.values(), Decimal("0"))
    margin = (inc - expenses) / inc * 100 if inc else Decimal("0")
    return {"income": inc, "expenses": expenses, "net": inc - expenses, "margin_pct": margin.quantize(Decimal("0.01"))}


class LocalCsvSink:
    def __init__(self, path: Path):
        self.path = path

    label = "your Excel file"  # shown to the treasurer: "Each Mark paid is saved to your Excel file"

    def post(self, receipts: list[Receipt], event=None, income=None) -> list[str]:
        """Write approved, not-yet-posted receipts. A receipt reopened after a push is no longer
        "posted": its old rows are dropped, so a fixed receipt replaces the wrong one.
        Returns the ids written."""
        reopened = {(r.event_id, r.receipt_id) for r in receipts if r.status is not Status.POSTED}
        kept = []
        if self.path.exists():
            with open(self.path, newline="") as fh:
                kept = [row for row in csv.DictReader(fh) if (row["event_id"], row["receipt_id"]) not in reopened]
        done = {(row["event_id"], row["receipt_id"]) for row in kept}
        todo = [r for r in receipts if r.counts and (r.event_id, r.receipt_id) not in done]  # posted to the other book still lands
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with open(self.path, "w", newline="") as fh:
            w = csv.DictWriter(fh, fieldnames=TX_FIELDS)
            w.writeheader()
            w.writerows(kept)
            for r in todo:
                w.writerows(transaction_rows(r))
        return [r.receipt_id for r in todo]

    # Reimbursements sit next to the transactions file.
    @property
    def _reimb_path(self) -> Path:
        return self.path.with_name("reimbursements.csv")

    def reimbursements(self) -> list[dict]:
        if not self._reimb_path.exists():
            return []
        with open(self._reimb_path, newline="") as fh:
            return list(csv.DictReader(fh))

    def record_reimbursements(self, paybacks: list) -> None:
        new_file = not self._reimb_path.exists()
        self._reimb_path.parent.mkdir(parents=True, exist_ok=True)
        with open(self._reimb_path, "a", newline="") as fh:
            w = csv.DictWriter(fh, fieldnames=REIMB_FIELDS)
            if new_file:
                w.writeheader()
            w.writerows(r.row() for r in paybacks)

    def refresh_receipts(self) -> None:
        """Nothing to redraw: the Excel book is built fresh each time it's downloaded."""

    def undo_reimbursement(self, event_id: str) -> None:
        """Delete this event's most recent payback (a misclicked Mark paid)."""
        rows = self.reimbursements()
        last = max((i for i, r in enumerate(rows) if r["event_id"] == event_id), default=None)
        if last is None:
            return
        with open(self._reimb_path, "w", newline="") as fh:
            w = csv.DictWriter(fh, fieldnames=REIMB_FIELDS)
            w.writeheader()
            w.writerows(rows[:last] + rows[last + 1:])
