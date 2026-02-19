#!/usr/bin/env node
/**
 * Simulate 48h experiment data for participants
 * Generates heartbeat events, opens, feedback tokens, and feedback submissions
 */

require('dotenv').config();
const { Pool } = require('pg');
const { randomUUID } = require('crypto');

const pool = new Pool({
  host: 'localhost',
  port: 5433,
  database: 'heartbeat_retention',
  user: 'heartbeat',
  password: 'heartbeat123',
  ssl: false,
});

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Helper to generate random timestamp within a range
function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// Helper: random integer between min and max (inclusive)
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function simulateForParticipant(participant) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const enrolledAt = new Date(participant.enrolled_at);
    const experimentEnd = new Date(enrolledAt.getTime() + 48 * 60 * 60 * 1000);
    const now = new Date();

    // Determine number of heartbeats (2-4)
    const numHeartbeats = randInt(2, 4);
    let lastHeartbeatTime = enrolledAt;

    for (let i = 0; i < numHeartbeats; i++) {
      // Schedule next heartbeat at least 12h after previous, up to 48h total
      const minNext = new Date(lastHeartbeatTime.getTime() + 12 * 60 * 60 * 1000);
      const maxNext = new Date(Math.min(minNext.getTime() + 36 * 60 * 60 * 1000, experimentEnd.getTime()));
      if (minNext > experimentEnd) break;

      const sentAt = randomDate(minNext, maxNext);
      lastHeartbeatTime = sentAt;

      // Insert heartbeat event (sent)
      const sentEvent = await client.query(
        `INSERT INTO events (id, participant_id, event_type, channel, sent_at, delivered_at, opened_at, clicked_at, replied_at, metadata)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
        [randomUUID(), participant.id, 'heartbeat', 'email', sentAt, sentAt, null, null, null, { version: '1.0' }]
      );

      // 80% chance of open within 2h
      if (Math.random() < 0.8) {
        const openedAfter = randInt(5, 120); // minutes
        const openedAt = new Date(sentAt.getTime() + openedAfter * 60 * 1000);
        await client.query(
          `INSERT INTO events (id, participant_id, event_type, channel, sent_at, delivered_at, opened_at, clicked_at, replied_at, metadata)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [randomUUID(), participant.id, 'heartbeat_opened', 'email', sentAt, sentAt, openedAt, null, null, { opened_after_minutes: openedAfter }]
        );
      }
    }

    // Generate feedback token (if not exists) and possibly feedback
    // Only if participant received at least one heartbeat (most will)
    if (numHeartbeats > 0 && Math.random() < 0.7) {
      // Create feedback token
      const expiresAt = new Date(enrolledAt.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days
      await client.query(
        `INSERT INTO feedback_tokens (token, participant_id, expires_at) VALUES ($1, $2, $3)`,
        [randomUUID(), participant.id, expiresAt]
      );

      // 30% chance of submitting feedback
      if (Math.random() < 0.3) {
        const nps = randInt(0, 10);
        const satisfaction = randInt(1, 5);
        const wouldRec = nps >= 9;
        await client.query(
          `INSERT INTO feedback (id, participant_id, submitted_at, nps_score, satisfaction, comments, how_use_heartbeat, would_recommend, metadata)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [randomUUID(), participant.id, randomDate(enrolledAt, experimentEnd), nps, satisfaction,
           Math.random() < 0.5 ? 'Ajuda no atendimento' : 'Automação útil', 'regular', wouldRec, { source: 'simulated' }]
        );
      }
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function runSimulation(batchSize = 100) {
  console.log('🧪 Starting simulation for 48h experiment data...');

  // Get total participants count
  const countRes = await pool.query('SELECT COUNT(*) as total FROM participants');
  const total = parseInt(countRes.rows[0].total, 10);
  console.log(`   Total participants: ${total}`);

  let offset = 0;
  let processed = 0;

  while (offset < total) {
    const participants = await pool.query(
      'SELECT id, email, name, enrolled_at FROM participants ORDER BY enrolled_at LIMIT $1 OFFSET $2',
      [batchSize, offset]
    );

    if (participants.rows.length === 0) break;

    for (const p of participants.rows) {
      try {
        await simulateForParticipant(p);
        processed++;
        if (processed % 50 === 0) {
          console.log(`   Simulated ${processed}/${total}...`);
        }
      } catch (err) {
        console.error(`   Error for ${p.email}:`, err.message);
      }
    }

    offset += batchSize;
  }

  console.log(`✅ Simulation complete! Processed ${processed} participants.`);
  await pool.end();
}

runSimulation().catch(err => {
  console.error('❌ Simulation failed:', err);
  process.exit(1);
});