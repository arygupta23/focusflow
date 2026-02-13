@echo off
echo Starting Productivity Planner (Unified Server)...
start "FocusFlow" cmd /k ".\venv\Scripts\python backend/app.py"
echo.
echo Application started!
echo Access at: http://localhost:8000
echo.
pause
