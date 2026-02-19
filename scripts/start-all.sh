#!/bin/bash
# Start the complete Heartbeat Retention Experiment system
# Usage: ./scripts/start-all.sh [port]

set -e

PORT=${1:-3000}

echo "🚀 Starting Heartbeat Retention Experiment..."
echo "📦 Installing dependencies if needed..."
npm install --silent

echo "🗄️  Ensuring database schema exists..."
if command -v psql &> /dev/null; then
    if [ -n "$DATABASE_URL" ]; then
        psql $DATABASE_URL -f schema.sql 2>/dev/null || true
        echo "✅ Schema ensured"
    else
        echo "⚠️  DATABASE_URL not set, skipping DB setup"
    fi
else
    echo "⚠️  psql not found, skipping DB setup"
fi

echo "🌱 Seeding database (if needed)..."
node src/seed.js || true

echo "🔧 Starting API server on port $PORT..."
PORT=$PORT node src/server.js &
API_PID=$!

sleep 2

echo "⏰ Starting scheduler worker..."
node src/scheduler.worker.js &
SCHEDULER_PID=$!

echo ""
echo "✅ System started!"
echo "   API:   http://localhost:$PORT"
echo "   PIDs:  API=$API_PID Scheduler=$SCHEDULER_PID"
echo ""
echo "Press Ctrl+C to stop all processes."

trap "kill $API_PID $SCHEDULER_PID 2>/dev/null; exit 0" INT TERM

wait