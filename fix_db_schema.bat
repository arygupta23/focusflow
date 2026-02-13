@echo off
echo ===================================================
echo      FocusFlow Database Reset Tool
echo ===================================================
echo.
echo This script will delete the existing database to fix the "Server Error 500".
echo.
echo IMPORTANT: Please ensure you have CLOSED the running FocusFlow server window 
echo before continuing, or this will fail.
echo.
pause

echo.
echo Deleting database files...
if exist "backend\instance\planner.db" (
    del /F /Q "backend\instance\planner.db"
    echo Deleted backend\instance\planner.db
) else (
    echo backend\instance\planner.db not found (Clean)
)

if exist "instance\planner.db" (
    del /F /Q "instance\planner.db"
    echo Deleted instance\planner.db
) else (
    echo instance\planner.db not found (Clean)
)

echo.
echo ===================================================
echo Done! Please run start_app.bat to restart the app.
echo ===================================================
pause
