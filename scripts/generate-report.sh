#!/bin/bash
# Generate a simple experiment report from current data

API_URL=${1:-http://localhost:3000}

echo "📊 Heartbeat Retention Experiment — Report"
echo "Generated: $(date -Iseconds)"
echo ""

echo "== Overall Stats =="
curl -s $API_URL/api/monitor/stats | head -c 300
echo ""

echo ""
echo "== Recent Events (last 10) =="
curl -s $API_URL/api/monitor/events/recent?limit=10 | head -c 500
echo ""

echo ""
echo "== Due Heartbeats =="
curl -s $API_URL/api/scheduler/due | head -c 500
echo ""