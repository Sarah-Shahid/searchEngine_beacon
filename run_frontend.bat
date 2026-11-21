@echo off
echo ========================================================
echo   BEACON Search Engine - Starting Frontend (Person C)
echo ========================================================
cd frontend
if not exist node_modules (
    echo Installing dependencies...
    call npm install
)
echo Starting Vite Development Server at http://localhost:5173 ...
call npm run dev -- --host
pause
