"""Every receipt photo in one PDF, one labeled page each: to attach to a funder request
or flip through while checking prices against the Expense Report.

A photo can't go inside a Google Sheet cell without being uploaded somewhere public, and
the bot account Tallyable uses has no Drive storage of its own, so the photos travel as a
file instead. A receipt typed in by hand, or uploaded as a PDF, gets a page that says so.
"""
from __future__ import annotations

import io
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from .images import pdf_pages
from .models import Receipt

PAGE = (1275, 1650)  # US letter at 150 dpi
MARGIN, HEAD = 75, 150


def _label(r: Receipt, paid: str) -> list[str]:
    who = r.payer or "no payer"
    return [f"{r.receipt_id}  ·  {r.place}  ·  {r.date.strftime('%m/%d/%Y')}",
            f"Total ${r.posted_amount:,.2f}  ·  paid by {who}" + (f"  ·  paid back: {paid}" if paid else "")]


def receipts_pdf(receipts: list[Receipt], images: dict[str, tuple[bytes, str]],
                 paid_back: dict[str, str] | None = None) -> bytes:
    """`images` is receipt id -> (bytes, media type), as the app keeps them.
    `paid_back` is receipt id -> "Yes" / "Not yet" / ..., from the Receipts tab."""
    big, small = ImageFont.load_default(size=40), ImageFont.load_default(size=30)
    pages = []
    for r in sorted(receipts, key=lambda r: (r.date, r.receipt_id)):
        page = Image.new("RGB", PAGE, "white")
        draw = ImageDraw.Draw(page)
        first, second = _label(r, (paid_back or {}).get(r.receipt_id, ""))
        draw.text((MARGIN, 45), first, fill="#222A35", font=big)
        draw.text((MARGIN, 98), second, fill="#6B7280", font=small)
        draw.line((MARGIN, HEAD - 10, PAGE[0] - MARGIN, HEAD - 10), fill="#B7B7B7", width=2)
        data, media = images.get(r.receipt_id, (None, ""))
        if data and media.startswith("image/"):
            photo = Image.open(io.BytesIO(data)).convert("RGB")
            box = (PAGE[0] - 2 * MARGIN, PAGE[1] - HEAD - MARGIN)
            scale = min(box[0] / photo.width, box[1] / photo.height)  # small photos grow to fill the page
            photo = photo.resize((int(photo.width * scale), int(photo.height * scale)))
            page.paste(photo, ((PAGE[0] - photo.width) // 2, HEAD + 10))
        else:
            note = "Typed in by hand: no photo." if not data else "Uploaded as a PDF: see the original file."
            draw.text((MARGIN, HEAD + 40), note, fill="#C62828", font=small)
        pages.append(page)
    out = io.BytesIO()
    if pages:
        pages[0].save(out, "PDF", save_all=True, append_images=pages[1:], resolution=150)
    return out.getvalue()


# The web app's receipts PDF: four receipts to a page, each with its id, store, total, date and payer under it.
FONT = Path(__file__).parent / "fonts" / "inter.woff2"
X0, GAP, CELL_W = 90, 38, 547  # two columns of CELL_W, a divider line in the middle of the gap
ROW_TOP, ROW_H, PHOTO_H = 205, 660, 508
INK, GREY, LINE = "#1E293B", "#64748B", "#E2E8F0"


def _font(size: int, weight: int = 400) -> ImageFont.FreeTypeFont:
    font = ImageFont.truetype(str(FONT), size)
    font.set_variation_by_axes([weight])
    return font


def _photo(data: bytes | None, media: str) -> Image.Image | None:
    if not data:
        return None
    if media == "application/pdf":
        pages = pdf_pages(data)
        data = pages[0] if pages else None
    return Image.open(io.BytesIO(data)).convert("RGB") if data else None


def _cell(page: Image.Image, x: int, y: int, r: Receipt, photo: Image.Image | None) -> None:
    draw = ImageDraw.Draw(page)
    if photo:
        scale = min((CELL_W - 40) / photo.width, PHOTO_H / photo.height)
        photo = photo.resize((max(1, int(photo.width * scale)), max(1, int(photo.height * scale))))
        page.paste(photo, (x + (CELL_W - photo.width) // 2, y + (PHOTO_H - photo.height) // 2))
    else:
        draw.rectangle((x + 20, y, x + CELL_W - 20, y + PHOTO_H), fill="#F8FAFC", outline=LINE, width=2)
        note = "Typed in by hand" if r.image_hash is None else "No photo"
        draw.text((x + CELL_W // 2, y + PHOTO_H // 2), note, fill=GREY, font=_font(22), anchor="mm")
    head, small = _font(27, 600), _font(22)
    draw.text((x, y + PHOTO_H + 32), f"{r.receipt_id}  {r.place or 'Receipt'}", fill=INK, font=head, anchor="ls")
    draw.text((x + CELL_W, y + PHOTO_H + 32), f"${r.posted_amount:,.2f}", fill=INK, font=head, anchor="rs")
    line = r.date.strftime("%m/%d/%Y") + (f", paid by {r.payer}" if r.payer else "")
    draw.text((x, y + PHOTO_H + 68), line, fill=GREY, font=small, anchor="ls")


def receipts_sheet_pdf(receipts: list[Receipt], images: dict[str, tuple[bytes, str]], title: str) -> bytes:
    """`images` is receipt id -> (bytes, media type). `title` is the event, e.g. "Fall Mixer, Nov 2026"."""
    ordered = sorted(receipts, key=lambda r: (r.date, r.receipt_id))
    groups = [ordered[i:i + 4] for i in range(0, len(ordered), 4)] or [[]]
    pages = []
    for n, group in enumerate(groups, 1):
        page = Image.new("RGB", PAGE, "white")
        draw = ImageDraw.Draw(page)
        draw.text((X0, 112), "Receipts", fill=INK, font=_font(40, 600), anchor="ls")
        draw.text((X0, 150), title, fill=GREY, font=_font(24), anchor="ls")
        draw.line((X0, 176, PAGE[0] - X0, 176), fill=LINE, width=2)
        mid = X0 + CELL_W + GAP // 2
        rows = (len(group) + 1) // 2
        if len(group) > 1:
            draw.line((mid, ROW_TOP, mid, ROW_TOP + rows * ROW_H - 75), fill=LINE, width=2)
        if rows > 1:
            draw.line((X0, ROW_TOP + ROW_H - 25, PAGE[0] - X0, ROW_TOP + ROW_H - 25), fill=LINE, width=2)
        for i, r in enumerate(group):
            x = X0 + (i % 2) * (CELL_W + GAP)
            _cell(page, x, ROW_TOP + (i // 2) * ROW_H, r, _photo(*images.get(r.receipt_id, (None, ""))))
        draw.text((X0, 1600), title, fill=GREY, font=_font(22), anchor="ls")
        draw.text((PAGE[0] - X0, 1600), f"Page {n} of {len(groups)}", fill=GREY, font=_font(22), anchor="rs")
        pages.append(page)
    out = io.BytesIO()
    pages[0].save(out, "PDF", save_all=True, append_images=pages[1:], resolution=150)
    return out.getvalue()
