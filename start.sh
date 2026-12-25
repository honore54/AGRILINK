#!/bin/bash

echo ""
echo "======================================"
echo "  AgriLink - Installing dependencies  "
echo "======================================"
echo ""

echo "[1/2] Installing backend dependencies..."
cd backend && npm install && cd ..

echo ""
echo "[2/2] Installing frontend dependencies..."
cd frontend && npm install && cd ..

echo ""
echo "======================================"
echo "  Seeding demo data...               "
echo "======================================"
cd backend && node seed.js && cd ..

echo ""
echo "======================================"
echo "  Starting AgriLink Servers...        "
echo "======================================"
echo ""
echo "  Backend:  http://localhost:5000"
echo "  Frontend: http://localhost:5173"
echo ""

# Start backend
cd backend && npm run dev &
BACKEND_PID=$!
cd ..

sleep 2

# Start frontend
cd frontend && npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "  AgriLink is running!"
echo "  Open: http://localhost:5173"
echo ""
echo "  Press CTRL+C to stop both servers"
echo ""

wait $BACKEND_PID $FRONTEND_PID
