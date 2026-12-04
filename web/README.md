# Tallyable web app (Next.js + shadcn/ui)

The new app screens that replace the Streamlit UI, built from the approved prototype (v36).
Design rules: `../DESIGN.md`. Colors, type and parts live in `app/globals.css`.

Connected to the Python API (`../api/`): Google sign-in with the invite list, club setup and details,
overview, events, members and starting an event. The event steps (receipts to paybacks), the closed page
and the sample club still show sample data. On those screens a dark bar at the bottom switches states.

## Settings

`web/.env.local` (never committed):

```
AUTH_GOOGLE_ID=...          Google OAuth client ID
AUTH_GOOGLE_SECRET=...      Google OAuth client secret
AUTH_SECRET=...             any long random string
INVITED=a@x.edu,b@y.edu     who may sign in
TALLYABLE_API_KEY=...       same value as in the main .env
API_URL=http://127.0.0.1:8000
```

The Google client needs the redirect URL `http://localhost:3000/api/auth/callback/google`.

## Run it (two windows)

1. From the repo folder: `uvicorn api.app:app --env-file .env --port 8000`
2. From `web`: `npm ci` once, then `npm run dev`. Open http://localhost:3000.

`npm run lint` checks types. `npm run build` makes a production build.
For screenshots without Google, `DEV_USER=you@example.edu npm run dev` signs in as that email (dev server only).
