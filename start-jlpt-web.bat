@echo off
title JLPT N3 Mastery Hub (localhost:5173)
cd /d "%~dp0"
echo Dang khoi dong JLPT N3 Mastery Hub tai http://localhost:5173 ...
start "" http://localhost:5173
npm run dev
pause
