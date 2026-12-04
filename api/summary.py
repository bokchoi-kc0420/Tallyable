"""Club numbers for the web app's overview, events and members screens.

The money rules match the Streamlit app: the club balance counts FINISHED events this school year only,
an event's net is income minus the receipts that count, and a payer is owed what they fronted minus
what was paid back. A receipt paid with the club card is nobody's to pay back.
"""
from __future__ import annotations

from collections import defaultdict
from datetime import date
from decimal import Decimal
from typing import TYPE_CHECKING

from treasurer.ledger_view import school_year
from treasurer.models import money

if TYPE_CHECKING:
    from api.clubs import EventIn

CLUB_CARD = "Club card"
TAX_TIP = "Tax and tip"
ZERO = Decimal("0")


def event_numbers(event: EventIn) -> dict:
    counted = [r for r in event.receipts if r.counts]
    income = money(sum(event.income.values(), ZERO))
    expenses = money(sum((r.posted_amount for r in counted), ZERO))
    fronted: dict[str, Decimal] = defaultdict(lambda: ZERO)
    for r in counted:
        if r.payer and r.payer != CLUB_CARD:
            fronted[r.payer] += r.posted_amount
    paid: dict[str, Decimal] = defaultdict(lambda: ZERO)
    for p in event.paybacks:
        paid[p.payer] += p.amount
    owed = {who: money(amount - paid[who]) for who, amount in fronted.items() if amount > paid[who]}
    return {"income": income, "expenses": expenses, "net": money(income - expenses),
            "receipts": len(event.receipts), "checked": len(counted), "fronted": dict(fronted), "owed": owed}


def club_summary(start_balance: Decimal | None, events: list[tuple[str, EventIn]], today: date) -> dict:
    year = school_year(today)
    rows, owed, spent = [], defaultdict(lambda: ZERO), defaultdict(lambda: ZERO)
    finished_net = ZERO
    for event_id, event in sorted(events, key=lambda pair: pair[1].date, reverse=True):
        n = event_numbers(event)
        this_year = school_year(event.date) == year
        if event.finished and this_year:
            finished_net += n["net"]
        for who, amount in n["owed"].items():
            owed[who] += amount
        if this_year:
            for who, amount in n["fronted"].items():
                spent[who] += amount
        rows.append({"id": event_id, "name": event.name, "date": event.date, "finished": event.finished,
                     "locked": not this_year, "income": n["income"], "expenses": n["expenses"], "net": n["net"],
                     "receipts": n["receipts"], "checked": n["checked"], "owed": money(sum(n["owed"].values(), ZERO))})
    balance = None if start_balance is None else money(Decimal(str(start_balance)) + finished_net)
    return {"school_year": year, "balance": balance, "events": rows,
            "owed": {k: money(v) for k, v in owed.items()}, "spent": {k: money(v) for k, v in spent.items()}}


def by_category(receipts: list) -> dict[str, Decimal]:
    """Expenses per category, as the sheet's expense report splits them: tax and tip on their own line.
    A receipt whose lines don't add up (accepted with a note) puts it all under its biggest category."""
    out: dict[str, Decimal] = defaultdict(lambda: ZERO)
    for r in (r for r in receipts if r.counts):
        own: dict[str, Decimal] = defaultdict(lambda: ZERO)
        for i, o in zip(r.items, r.owners, strict=True):
            if not o.returned:
                own[i.category] += i.amount
        if own and abs(r.computed_total - r.total) > Decimal("0.01"):
            own = {max(own, key=own.get): r.posted_amount - r.tax - r.tip}
        for k, v in own.items():
            out[k] += v
        out[TAX_TIP] += r.posted_amount - sum(own.values(), ZERO)
    return {k: money(v) for k, v in out.items() if v}
