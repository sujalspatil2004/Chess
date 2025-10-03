@echo off
echo 🚀 Setting up Chess Platform...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js v18 or higher.
    pause
    exit /b 1
)

echo 📦 Installing dependencies...

REM Install root dependencies
npm install

REM Install server dependencies
cd server
npm install

REM Install client dependencies
cd ..\client
npm install

REM Go back to root
cd ..

echo 🔧 Setting up environment files...

REM Copy environment files
copy server\env.example server\.env
copy client\env.example client\.env

echo ✅ Setup complete!
echo.
echo 📝 Next steps:
echo 1. Make sure MongoDB and Redis are running
echo 2. Update server\.env with your MongoDB and Redis URLs
echo 3. Update client\.env with your server URLs
echo 4. Run 'npm run dev' to start the development servers
echo.
echo 🌐 The application will be available at:
echo    Frontend: http://localhost:5173
echo    Backend:  http://localhost:5000
echo.
echo Happy coding! ♔
pause
