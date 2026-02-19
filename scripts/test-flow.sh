#!/bin/bash
# Test the complete flow: create participant, generate token, submit feedback

API=${1:-http://localhost:3000}

echo "🧪 Testing complete flow at $API"

# 1. Create participant
echo ""
echo "1️⃣ Creating participant..."
TIMESTAMP=$(date +%s)
EMAIL="test-flow-${TIMESTAMP}@example.com"
PARTICIPANT=$(curl -s -X POST $API/api/participants \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"name\":\"Test Flow\",\"segment\":\"test\"}")
echo "   Response: $PARTICIPANT"
PARTICIPANT_ID=$(echo $PARTICIPANT | grep -o '"id":"[^"]*"' | cut -d'"' -f4)
echo "   ID: $PARTICIPANT_ID"

if [ -z "$PARTICIPANT_ID" ]; then
  echo "❌ Failed to create participant"
  exit 1
fi

# 2. Generate feedback token
echo ""
echo "2️⃣ Generating feedback token..."
TOKEN_RESP=$(curl -s -X POST $API/api/feedback-tokens \
  -H "Content-Type: application/json" \
  -d "{\"participant_id\":\"$PARTICIPANT_ID\"}")
echo "   Response: $TOKEN_RESP"
TOKEN=$(echo $TOKEN_RESP | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
echo "   Token: $TOKEN"

if [ -z "$TOKEN" ]; then
  echo "❌ Failed to generate token"
  exit 1
fi

# 3. Access form (HTML)
echo ""
echo "3️⃣ Accessing form (HTML)..."
FORM_RESP=$(curl -s "$API/api/feedback-tokens/form/$TOKEN")
if echo "$FORM_RESP" | grep -q "Feedback do Experimento Heartbeat"; then
  echo "   ✅ Form page OK"
else
  echo "   ❌ Form page failed"
  echo "   Content: $(echo $FORM_RESP | head -c 200)"
  exit 1
fi

# 4. Submit feedback
echo ""
echo "4️⃣ Submitting feedback..."
FEEDBACK_RESP=$(curl -s -X POST $API/api/feedback/submit \
  -H "Content-Type: application/json" \
  -d "{\"participant_id\":\"$PARTICIPANT_ID\",\"nps_score\":9,\"satisfaction\":5,\"comments\":\"Testando fluxo completo!\",\"would_recommend\":true,\"token\":\"$TOKEN\"}")
echo "   Response: $FEEDBACK_RESP"

if echo "$FEEDBACK_RESP" | grep -q '"nps_score":9'; then
  echo "   ✅ Feedback submitted"
else
  echo "   ❌ Feedback submission failed"
  exit 1
fi

# 5. Check stats
echo ""
echo "5️⃣ Checking final stats..."
STATS=$(curl -s $API/api/monitor/stats)
echo "   Stats: $STATS"

# Parse counts
PARTICIPANTS_COUNT=$(echo $STATS | grep -o '"participants":[0-9]*' | cut -d: -f2)
FEEDBACK_COUNT=$(echo $STATS | grep -o '"feedback":[0-9]*' | cut -d: -f2)

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Flow test completed!"
echo "   Participants: $PARTICIPANTS_COUNT"
echo "   Feedback: $FEEDBACK_COUNT"
echo ""
echo "To clean up test data:"
echo "  docker compose exec postgres psql -U heartbeat -d heartbeat_retention -c \"DELETE FROM participants WHERE email='test-flow@example.com';\""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"