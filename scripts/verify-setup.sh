#!/bin/bash
# Verify that the project is properly set up

echo "🔍 Verifying Heartbeat Retention Experiment setup..."

ERRORS=0

# Check required files
echo ""
echo "📁 Checking required files..."
FILES=(
  "package.json"
  "schema.sql"
  "src/server.js"
  "src/db.js"
  "src/routes/participants.js"
  "src/routes/events.js"
  "src/routes/feedback.js"
  "src/scheduler.js"
  "src/scheduler.worker.js"
  "src/providers/email.js"
  "src/templates.js"
  "src/monitor.js"
  "src/monitor.endpoints.js"
)

for f in "${FILES[@]}"; do
  if [ -f "$f" ]; then
    echo "  ✅ $f"
  else
    echo "  ❌ $f (missing)"
    ((ERRORS++))
  fi
done

# Check node_modules
echo ""
echo "📦 Checking node_modules..."
if [ -d "node_modules" ]; then
  echo "  ✅ node_modules exists"
else
  echo "  ❌ node_modules missing (run npm install)"
  ((ERRORS++))
fi

# Check .env file
echo ""
echo "🔐 Checking .env configuration..."
if [ -f ".env" ]; then
  echo "  ✅ .env exists"
  grep -q "DATABASE_URL" .env && echo "  ✅ DATABASE_URL set" || echo "  ❌ DATABASE_URL missing"
  grep -q "SENDGRID_API_KEY" .env && echo "  ✅ SENDGRID_API_KEY set" || echo "  ⚠️  SENDGRID_API_KEY missing (emails won't work)"
else
  echo "  ⚠️  .env not found (copy from .env.example)"
fi

# Check database connectivity (if DATABASE_URL set)
if [ -f ".env" ] && grep -q "DATABASE_URL" .env; then
  echo ""
  echo "🗄️  Checking database connection..."
  source .env
  if command -v psql &> /dev/null; then
    # Simple test: try to connect and list tables
    if psql $DATABASE_URL -c "\dt" &>/dev/null; then
      echo "  ✅ Database connected"
    else
      echo "  ⚠️  Could not connect to database or schema not created"
    fi
  else
    echo "  ⚠️  psql not installed, skipping DB check"
  fi
fi

# Run tests
echo ""
echo "🧪 Running tests..."
npm test > /dev/null 2>&1
if [ $? -eq 0 ]; then
  echo "  ✅ All tests passed"
else
  echo "  ❌ Some tests failed (run 'npm test' for details)"
  ((ERRORS++))
fi

# Summary
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [ $ERRORS -eq 0 ]; then
  echo "✅ Setup verification passed!"
  echo ""
  echo "Next steps:"
  echo "  1. Create and init DB: createdb heartbeat_retention && psql heartbeat_retention -f schema.sql"
  echo "  2. Seed sample data: npm run seed"
  echo "  3. Start system: make all"
else
  echo "❌ Setup verification failed with $ERRORS error(s)"
  echo "   Fix the issues above before starting."
fi
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"