@echo off
echo.
echo  ======================================
echo    AgriLink - Installing dependencies
echo  ======================================
echo.

echo [1/2] Installing backend dependencies...
cd backend
call npm install
cd ..

echo.
echo [2/2] Installing frontend dependencies...
cd frontend
call npm install
cd ..

echo.
echo  ======================================
echo    Starting AgriLink...
echo  ======================================
echo.
echo  Make sure MongoDB is running!
echo  Then open: http://localhost:5173
echo.

start "AgriLink Backend" cmd /k "cd backend && node seed.js && npm run dev"
timeout /t 3
start "AgriLink Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo  Both servers are starting...
echo  Backend:  http://localhost:5000
echo  Frontend: http://localhost:5173
echo.
pause
