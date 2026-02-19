#!/bin/bash
# Export experiment data to CSV files
# Usage: ./scripts/export-data.sh [output_dir]

OUTPUT_DIR=${1:-./exported-data-$(date +%F)}
mkdir -p "$OUTPUT_DIR"

echo "📤 Exporting experiment data to $OUTPUT_DIR..."

# Get DB connection from environment or docker-compose
if command -v docker-compose &> /dev/null && docker-compose ps | grep -q postgres; then
  # Use Docker container
  docker-compose exec postgres psql -U heartbeat -d heartbeat_retention -c \
    "\copy (SELECT * FROM participants) TO STDOUT WITH CSV HEADER" > "$OUTPUT_DIR/participants.csv"
  docker-compose exec postgres psql -U heartbeat -d heartbeat_retention -c \
    "\copy (SELECT * FROM events) TO STDOUT WITH CSV HEADER" > "$OUTPUT_DIR/events.csv"
  docker-compose exec postgres psql -U heartbeat -d heartbeat_retention -c \
    "\copy (SELECT * FROM feedback) TO STDOUT WITH CSV HEADER" > "$OUTPUT_DIR/feedback.csv"
  docker-compose exec postgres psql -U heartbeat -d heartbeat_retention -c \
    "\copy (SELECT * FROM feedback_tokens) TO STDOUT WITH CSV HEADER" > "$OUTPUT_DIR/feedback_tokens.csv"
else
  # Use local DATABASE_URL
  PGPASSWORD=$(echo $DATABASE_URL | sed -n 's/.*:\([^@]*\)@.*/\1/p') \
  psql $DATABASE_URL -c "\copy (SELECT * FROM participants) TO STDOUT WITH CSV HEADER" > "$OUTPUT_DIR/participants.csv"
  PGPASSWORD=$(echo $DATABASE_URL | sed -n 's/.*:\([^@]*\)@.*/\1/p') \
  psql $DATABASE_URL -c "\copy (SELECT * FROM events) TO STDOUT WITH CSV HEADER" > "$OUTPUT_DIR/events.csv"
  PGPASSWORD=$(echo $DATABASE_URL | sed -n 's/.*:\([^@]*\)@.*/\1/p') \
  psql $DATABASE_URL -c "\copy (SELECT * FROM feedback) TO STDOUT WITH CSV HEADER" > "$OUTPUT_DIR/feedback.csv"
  PGPASSWORD=$(echo $DATABASE_URL | sed -n 's/.*:\([^@]*\)@.*/\1/p') \
  psql $DATABASE_URL -c "\copy (SELECT * FROM feedback_tokens) TO STDOUT WITH CSV HEADER" > "$OUTPUT_DIR/feedback_tokens.csv"
fi

# Generate summary report (JSON)
echo "📊 Generating summary metrics..."
cat > "$OUTPUT_DIR/summary.json" <<EOF
{
  "generated_at": "$(date -Iseconds)",
  "participants": $(wc -l < "$OUTPUT_DIR/participants.csv" | tr -d ' '),
  "events": $(wc -l < "$OUTPUT_DIR/events.csv" | tr -d ' '),
  "feedback": $(wc -l < "$OUTPUT_DIR/feedback.csv" | tr -d ' '),
  "tokens": $(wc -l < "$OUTPUT_DIR/feedback_tokens.csv" | tr -d ' ')
}
EOF

echo ""
echo "✅ Export complete!"
echo "   Files:"
ls -lh "$OUTPUT_DIR"/*.csv
echo ""
echo "📄 Summary:"
cat "$OUTPUT_DIR/summary.json"