# Tallyable landing site

One static page: Next.js 15 exported as plain HTML/CSS. No Tailwind, no animation library.
Look and copy follow `DESIGN.md` (Figtree, accent #2C5F8F). Figtree is self-hosted in `public/fonts/`.

```
cd site
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in site/out
```

Buttons point at the new web app: "Try the demo" opens the sample club
(https://tallyable-web.vercel.app/sample). Links live at the top of `app/page.tsx`.

## Online

Live at https://tallyable.app (custom domain, `public/CNAME`). `.github/workflows/pages.yml` rebuilds and
publishes it on every merge to main that touches `site/`. The site is served from the domain root, so
image and font paths start with `/`. `public/sitemap.xml` and `robots.txt` go live with it.

## Pictures

`public/img/hero.webp`, `step-check.webp` and `step-paybacks.webp` are screenshots of the web app's
sample club (`web/`, `npm run dev`, pages `/event/check` and `/event/paybacks?state=part`) at
1440 px wide, 2x, with the sample data bar hidden. Retake them when those screens change.
`receipt.jpg` is a fake receipt photo.

## The built copy in `landing/`

`start.bat` opens the landing page from `landing/` (a static build of this folder), so it
works without Node. After changing the site, rebuild that copy from the repo root:

```
cd site && npm run build && cd .. && rm -rf landing && cp -r site/out landing
```
