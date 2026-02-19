const { query } = require('./db');
const { v4: uuidv4 } = require('uuid');

async function seed() {
  console.log('🌱 Seeding database...');

  // Insert sample participants
  const participants = [
    { email: 'alice@example.com', name: 'Alice', segment: 'control' },
    { email: 'bob@example.com', name: 'Bob', segment: 'treatment_a' },
    { email: 'carol@example.com', name: 'Carol', segment: 'treatment_b' },
  ];

  for (const p of participants) {
    await query(
      `INSERT INTO participants (id, email, name, segment, consent, enrolled_at)
       VALUES ($1, $2, $3, $4, true, NOW() - INTERVAL '2 days')
       ON CONFLICT (email) DO NOTHING`,
      [uuidv4(), p.email, p.name, p.segment]
    );
  }

  console.log('✅ Participants seeded');

  // Insert sample events
  const events = [
    { event_type: 'heartbeat_sent', channel: 'email' },
    { event_type: 'opened', channel: 'email' },
    { event_type: 'clicked', channel: 'email' },
  ];

  for (const ev of events) {
    await query(
      `INSERT INTO events (id, participant_id, event_type, channel, sent_at)
       SELECT $1, id, $2, $3, NOW() - INTERVAL '1 day'
       FROM participants WHERE email = 'alice@example.com'
       LIMIT 1`,
      [uuidv4(), ev.event_type, ev.channel]
    );
  }

  console.log('✅ Events seeded');

  // Insert sample feedback
  const feedback = [
    { nps_score: 9, satisfaction: 5, comments: 'Muito útil!' },
    { nps_score: 7, satisfaction: 4, comments: 'Bom, mas pode melhorar' },
  ];

  for (const fb of feedback) {
    await query(
      `INSERT INTO feedback (id, participant_id, nps_score, satisfaction, comments)
       SELECT $1, id, $2, $3, $4
       FROM participants WHERE email = 'alice@example.com'
       LIMIT 1`,
      [uuidv4(), fb.nps_score, fb.satisfaction, fb.comments]
    );
  }

  console.log('✅ Feedback seeded');

  // Insert feedback tokens for participants (for testing form)
  const tokenData = [
    { email: 'alice@example.com' },
    { email: 'bob@example.com' },
    { email: 'carol@example.com' },
  ];

  for (const td of tokenData) {
    await query(
      `INSERT INTO feedback_tokens (token, participant_id)
       SELECT $1, id FROM participants WHERE email = $2
       ON CONFLICT DO NOTHING`,
      [uuidv4(), td.email]
    );
  }

  console.log('✅ Feedback tokens seeded');
  console.log('🎉 Database seeded successfully!');
}

seed().catch(err => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});