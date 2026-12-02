# Tallyable design system (UI restart, 2026-12-02)

Source of truth: the clickable prototype https://claude.ai/artifact/VXMvEHbp9XNtgWhBWGScgg
This replaces the old Streamlit look (cream/green, Fredoka/Outfit, Tally poses). Do not reuse the old look in new screens.

## Principles
- Calm, neutral, direct. The money and the next step are the loudest things on screen.
- One primary button per screen. Everything else is secondary or a link.
- A user reading top to bottom must see what comes next without thinking.
- Color means status. Red is for problems only, never for decoration.
- Desktop and laptop first (1280 to 1440 px wide).
- No emoji. One icon set (outline, 20 px).

## Color
| Token | Value | Use |
|---|---|---|
| accent | #2C5F8F | Primary buttons, links, current step, focus ring |
| accent-dark | #234C73 | Hover on primary buttons |
| ink | #1B2430 | Headings and main text. Not used for buttons |
| canvas | #F6F7F9 | Page background |
| surface | #FFFFFF | Cards, inputs, tables |
| slate scale | Tailwind slate | Borders (200/300), secondary text (500/600), body (800) |

Status colors (badges and notes only): green = done or paid, amber = needs a look, red = wrong or failed, blue = info, gray = not started. Badges use a 50 tint, an 800 text and a 200 ring.

Money in vs out bars: blue for money in, gray for money out. No red.

## Type
- Font: Figtree, one family only. Weights 400 (body), 500 (medium) and 600 (semibold), nothing else.
- Self-hosted: ship the font files with the app and site. Never load them from Google Fonts or another CDN.
- h1: 24 px, semibold, tight tracking, ink.
- h2: 16 px, semibold, ink.
- Body: 14 px, slate-800.
- Small/hint: 12 px, slate-500.
- Eyebrow and table headers: 12 px, medium, uppercase, wide tracking, slate-500.
- All numbers use tabular figures.

## Shape and depth
- One corner radius: 6 px, everywhere (badges are full pills).
- Shadow 1 (cards): 0 1px 2px rgb(16 24 40 / 0.06).
- Shadow 2 (pop-ups, toasts, menus): 0 12px 32px -8px rgb(16 24 40 / 0.22).
- Spacing on a 4/8 px grid.

## Components
- Button primary: accent fill, white text. Disabled: slate-200 fill, slate-500 text, not-allowed cursor.
- Button secondary: white fill, slate-300 border, slate-800 text.
- Link button: accent text, underline on hover.
- Input: white, slate-300 border, 6 px radius. Active: accent border + soft accent ring. Error: red-600 border + red text under the field. Empty: slate-400 placeholder.
- Card: white, slate-200 border, shadow 1. Do not put cards inside cards.
- Table: uppercase small headers, light row lines, money right-aligned.
- Notes (inline messages): gray, green, amber, red variants with a tinted fill and border.
- Side menu link: slate-600; current page = slate-100 fill, slate-900 text.

## Layout
- Left side menu + main column.
- Event screens show a 6-step bar (Add receipts, Check receipts, Money, Books, Settle up, Close out) with a one-line status under it, for example "3 of 3 checked, $224.50 to pay back".
- Future steps are locked until earlier steps are done.

## Copy
- Plain, short sentences. Say the number and what it means ("Adds $126.50 to what Maya is owed").
- Next to a primary action, say its result in one line.
- No middle dot as a divider. No hype.
- Demo data is fake and says so.
