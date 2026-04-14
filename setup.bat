@echo off
echo 🔧 Setting up Mibro Watchface Creator...

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ first.
    echo    Visit: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js detected

REM Install dependencies
echo 📦 Installing dependencies...
call npm install

if %errorlevel% == 0 (
    echo ✅ Dependencies installed successfully!
    echo.
    echo 🚀 To start the development server, run:
    echo    npm run dev
    echo.
    echo 🌐 The app will be available at: http://localhost:5173
    pause
) else (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)