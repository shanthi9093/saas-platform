#!/bin/bash
# Quick start script for Nexus Platform

set -e

echo ""
echo "🚀 Starting Nexus Platform..."
echo ""

# ── Backend ───────────────────────────────────────────────────
echo "📦 Setting up backend..."
cd backend

if [ ! -f ".env" ]; then
  cp .env.example .env
  echo "⚙️  Created .env from example (edit it to add Stripe keys)"
fi

pip install -r requirements.txt -q

echo "🌱 Seeding admin user..."
python seed_admin.py

echo "▶️  Starting FastAPI on http://localhost:8000"
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!

cd ..

# ── Frontend ──────────────────────────────────────────────────
echo ""
echo "📦 Setting up frontend..."
cd frontend

npm install --silent

echo "▶️  Starting React on http://localhost:5173"
npm run dev &
FRONTEND_PID=$!

cd ..

echo ""
echo "✅ Platform running!"
echo ""
echo "   Frontend:  http://localhost:5173"
echo "   API Docs:  http://localhost:8000/docs"
echo ""
echo "   Admin:     admin@nexus.com / admin123"
echo ""
echo "Press Ctrl+C to stop all services."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'" INT
wait
