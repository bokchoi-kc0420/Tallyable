"""Discounts count at the price paid: under an item they join its category, on the whole order they are split."""
from datetime import date
from decimal import Decimal

from api.summary import by_category
from treasurer.models import LineItem, Receipt, Status


def line(cat, name, price, above=False):
    return LineItem(category=cat, item=name, unit=1, price=Decimal(price), for_item_above=above)


def costco():
    items = [line("Food", "Wings", "15.99"), line("Other", "Member Savings", "-4.00", above=True),
             line("Drink", "Coke", "12.99"), line("Other", "Coupon", "-2.00", above=True),
             line("Other", "Plates", "8.49"), line("Other", "10% off order", "-3.15")]
    total = sum((i.amount for i in items), Decimal("0"))
    return Receipt(receipt_id="R1", event_id="E", place="Costco", date=date(2026, 12, 3), payer="Ana",
                   items=items, tax=Decimal("0"), tip=Decimal("0"), total=total, status=Status.APPROVED)


def test_categories_show_what_was_paid_and_still_add_up():
    cats = by_category([costco()])
    assert sum(cats.values()) == Decimal("28.32")  # the receipt total, to the cent
    assert cats["Food"] == Decimal("10.79") and cats["Drink"] == Decimal("9.89") and cats["Other"] == Decimal("7.64")

