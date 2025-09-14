@echo off
echo 🚀 Starting AI Timetable System...

REM Start MongoDB (if you have it installed)
echo Starting MongoDB...
start "MongoDB" mongod

REM Wait a bit for MongoDB to start
timeout /t 3 /nobreak >nul

REM Start AI Service
echo Starting AI Service...
start "AI Service" cmd /k "cd ai_service && python src/main.py"

REM Wait a bit
timeout /t 2 /nobreak >nul

REM Start Backend
echo Starting Backend...
start "Backend" cmd /k "cd backend && npm run dev"

REM Wait a bit
timeout /t 2 /nobreak >nul

REM Start Frontend
echo Starting Frontend...
start "Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ✅ All services starting!
echo 🌐 Frontend: http://localhost:3000
echo 🔧 Backend: http://localhost:5000
echo 🤖 AI Service: http://localhost:5001
echo.
echo Press any key to continue...
pause
