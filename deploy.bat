@echo off
REM AI-Based Timetable Generation System - Windows Deployment Script

setlocal enabledelayedexpansion

echo 🚀 AI-Based Timetable Generation System - Deployment Script
echo ==========================================================

REM Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is not installed. Please install Docker Desktop first.
    exit /b 1
)

docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker Compose is not installed. Please install Docker Compose first.
    exit /b 1
)

echo [SUCCESS] Docker and Docker Compose are installed

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed. Please install Node.js 18+ first.
    exit /b 1
)

echo [SUCCESS] Node.js is installed

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed. Please install Python 3.11+ first.
    exit /b 1
)

echo [SUCCESS] Python is installed

REM Setup environment files
echo [INFO] Setting up environment files...

if not exist "backend\.env" (
    if exist "backend\env.example" (
        copy "backend\env.example" "backend\.env" >nul
        echo [WARNING] Created backend\.env from example. Please update with your configuration.
    ) else (
        echo [ERROR] backend\env.example not found
        exit /b 1
    )
) else (
    echo [SUCCESS] Backend .env file already exists
)

if not exist "frontend\.env" (
    if exist "frontend\env.example" (
        copy "frontend\env.example" "frontend\.env" >nul
        echo [WARNING] Created frontend\.env from example. Please update with your configuration.
    ) else (
        echo [ERROR] frontend\env.example not found
        exit /b 1
    )
) else (
    echo [SUCCESS] Frontend .env file already exists
)

REM Install dependencies
echo [INFO] Installing dependencies...

echo [INFO] Installing backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install backend dependencies
    exit /b 1
)
cd ..

echo [INFO] Installing frontend dependencies...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install frontend dependencies
    exit /b 1
)
cd ..

echo [INFO] Installing AI service dependencies...
cd ai_service
call pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install AI service dependencies
    exit /b 1
)
cd ..

echo [SUCCESS] All dependencies installed

REM Build the application
echo [INFO] Building the application...

echo [INFO] Building frontend...
cd frontend
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Failed to build frontend
    exit /b 1
)
cd ..

echo [SUCCESS] Application built successfully

REM Start services with Docker
echo [INFO] Starting services with Docker...

docker-compose up --build -d
if %errorlevel% neq 0 (
    echo [ERROR] Failed to start Docker services
    exit /b 1
)

echo [SUCCESS] All services started with Docker
echo [INFO] Services are running on:
echo [INFO]   Frontend: http://localhost:3000
echo [INFO]   Backend: http://localhost:5000
echo [INFO]   AI Service: http://localhost:5001
echo [INFO]   MongoDB: mongodb://localhost:27017

REM Wait a moment for services to start
timeout /t 10 /nobreak >nul

REM Seed the database
echo [INFO] Seeding the database...
cd backend
call node src/comprehensive-seed.js
if %errorlevel% neq 0 (
    echo [WARNING] Failed to seed database. You may need to run this manually.
) else (
    echo [SUCCESS] Database seeded with sample data
)
cd ..

echo.
echo [SUCCESS] AI-Based Timetable Generation System is now running!
echo.
echo [INFO] Access the application at: http://localhost:3000
echo [INFO] Default login credentials:
echo [INFO]   Admin: admin@timetable.edu / password123
echo [INFO]   Faculty: sarah.johnson@timetable.edu / password123
echo [INFO]   Student: john.smith@student.edu / password123
echo.
echo [INFO] To stop the services, run: docker-compose down
echo [INFO] To view logs, run: docker-compose logs -f
echo.

pause
