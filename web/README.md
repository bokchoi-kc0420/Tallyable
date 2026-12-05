# Tallyable web app (Next.js + shadcn/ui)

The new app screens that replace the Streamlit UI, built from the approved prototype (v36).
Design rules: `../DESIGN.md`. Colors, type and parts live in `app/globals.css`.

Connected to the Python API (`../api/`): Google sign-in with the invite list, club setup and details,
overview, events, members and every event step. An event step opened without `?id=` shows sample data,
with a dark bar at the bottom that switches states.

## Settings

`web/.env.local` (never committed):

```
AUTH_GOOGLE_ID=...          Google OAuth client ID
AUTH_GOOGLE_SECRET=...      Google OAuth client secret
AUTH_SECRET=...             any long random string
INVITED=a@x.edu,b@y.edu     who may sign in
ADMIN_EMAIL=you@x.edu         the owner: sees the Invites page and can invite people without Vercel
TALLYABLE_API_KEY=...       same value as in the main .env
API_URL=http://127.0.0.1:8000
```

The Google client needs the redirect URL `http://localhost:3000/api/auth/callback/google`.

## Run it

From the repo folder: `.\start-new-app.bat`. It starts the API and the web app in one window and opens
http://localhost:3000. Close the window to stop both.

By hand, in two windows:
1. From the repo folder: `python -m uvicorn api.app:app --env-file .env --port 8000`
2. From `web`: `npm ci` once, then `npm run dev`.

`npm run lint` checks types. `npm run build` makes a production build.
For screenshots without Google, `DEV_USER=you@example.edu npm run dev` signs in as that email (dev server only).
