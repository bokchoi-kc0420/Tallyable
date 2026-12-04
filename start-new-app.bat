@echo off
rem Double-click (or run .\start-new-app.bat) to open the new app: the Python API and the web app in one window.
rem Close this window to stop both.
cd /d "%~dp0"
start "" /b python -m uvicorn api.app:app --env-file .env --port 8000
cd web
if not exist node_modules call npm ci
start "" http://localhost:3000
call npm run dev
