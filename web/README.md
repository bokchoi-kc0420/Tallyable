# Tallyable web app (Next.js + shadcn/ui)

The new app screens that replace the Streamlit UI. Built from the approved prototype (v36).
Design rules: `../DESIGN.md`. Colors, type and parts live in `app/globals.css`.

This first version uses sample data only. Each screen shows one state, picked with `?state=`
(the dark bar at the bottom switches screens and states). The next step connects the screens
to the Python API in `../api/` (sign-in, clubs and events in MongoDB).

## Run it

```
cd web
npm ci
npm run dev
```

Then open http://localhost:3000. `npm run lint` checks types. `npm run build` makes a production build.
