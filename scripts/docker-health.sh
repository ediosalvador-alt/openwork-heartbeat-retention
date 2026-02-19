#!/bin/bash
# Health check for Docker deployment

API_URL=${1:-http://localhost:3000}

echo "🔍 Checking Docker deployment health at $API_URL..."

# Check API
echo -n "  API: "
curl -s $API_URL/health | grep -q '"status":"ok"' && echo "✅" || echo "❌"

echo -n "  DB:  "
curl -s $API_URL/health/db | grep -q '"db":"connected"' && echo "✅" || echo "❌"

echo ""
echo "📊 Stats:"
curl -s $API_URL/api/monitor/stats | head -c 300
echo ""

echo ""
echo "📋 Recent events (last 5):"
curl -s $API_URL/api/monitor/events/recent?limit=5 | head -c 500
echo ""