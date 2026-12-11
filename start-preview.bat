@echo off
cd /d "%~dp0"
echo Starting Yoshitake CAC406 Training App at http://localhost:4173 ...
start "" http://localhost:4173
npm run preview -- --port 4173
