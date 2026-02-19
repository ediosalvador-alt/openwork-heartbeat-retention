#!/bin/bash
# Health check script for the Heartbeat Retention Experiment

API_URL=${1:-http://localhost:3000}

echo "🔍 Checking health at $API_URL..."

# Check API health
echo -n "  API health: "
curl -s $API_URL/health | grep -q '"status":"ok"' && echo "✅ OK" || echo "❌ FAIL"

# Check DB health
echo -n "  DB health:  "
curl -s $API_URL/health/db | grep -q '"db":"connected"' && echo "✅ OK" || echo "❌ FAIL"

# Get stats
echo ""
echo "📊 Current stats:"
curl -s $API_URL/api/monitor/stats | head -c 200
echo ""