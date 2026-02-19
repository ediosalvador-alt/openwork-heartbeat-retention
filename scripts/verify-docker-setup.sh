#!/bin/bash
# Verify Docker setup is correct

echo "🔍 Verifying Docker setup..."

ERRORS=0

# Check Docker
echo ""
echo "🐳 Checking Docker..."
if ! command -v docker &> /dev/null; then
  echo "  ❌ Docker not found"
  ((ERRORS++))
else
  echo "  ✅ Docker installed"
fi

if ! command -v docker-compose &> /dev/null; then
  echo "  ❌ docker-compose not found"
  ((ERRORS++))
else
  echo "  ✅ docker-compose installed"
fi

# Check required files
echo ""
echo "📁 Checking required files..."
FILES=(
  "docker-compose.yml"
  "Dockerfile"
  ".docker.env"
  "schema.sql"
  "src/server.js"
  "src/scheduler.worker.js"
)

for f in "${FILES[@]}"; do
  if [ -f "$f" ]; then
    echo "  ✅ $f"
  else
    echo "  ❌ $f (missing)"
    ((ERRORS++))
  fi
done

# Check .env configuration
echo ""
echo "🔐 Checking .env configuration..."
if [ -f ".env" ]; then
  echo "  ✅ .env exists"
  grep -q "SENDGRID_API_KEY" .env && echo "  ✅ SENDGRID_API_KEY set" || echo "  ❌ SENDGRID_API_KEY missing (emails won't work)"
  grep -q "SENDER_EMAIL" .env && echo "  ✅ SENDER_EMAIL set" || echo "  ❌ SENDER_EMAIL missing"
else
  echo "  ⚠️  .env not found (copy from .docker.env)"
fi

# Summary
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [ $ERRORS -eq 0 ]; then
  echo "✅ Docker setup verification passed!"
  echo ""
  echo "Next steps:"
  echo "  1. Ensure .env has SENDGRID_API_KEY and SENDER_EMAIL"
  echo "  2. make docker-up"
  echo "  3. ./scripts/docker-health.sh"
else
  echo "❌ Docker setup verification failed with $ERRORS error(s)"
  echo "   Fix the issues above before starting."
fi
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"