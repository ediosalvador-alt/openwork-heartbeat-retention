#!/usr/bin/env node
/**
 * Generate test data for Heartbeat Retention Experiment
 * Creates participants, events, and feedback to simulate a running experiment
 */

require('dotenv').config();
const { randomUUID } = require('crypto');

const API = process.env.API_URL || 'http://localhost:3000';

async function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function createParticipant(index) {
  const email = `test-${index}-${Date.now()}@example.com`;
  const name = `Participant ${index}`;
  const segment = index % 2 === 0 ? 'restaurant' : 'clinic';

  const res = await fetch(`${API}/api/participants`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name, segment })
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to create participant: ${err}`);
  }

  return res.json();
}

async function createEvent(participant_id, event_type, channel = 'email', metadata = {}) {
  const res = await fetch(`${API}/api/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      participant_id,
      event_type,
      channel,
      metadata,
      sent_at: new Date().toISOString(),
      delivered_at: new Date().toISOString(),
      opened_at: event_type === 'heartbeat_opened' ? new Date().toISOString() : null,
      clicked_at: null,
      replied_at: null
    })
  });

  if (!res.ok) {
    console.warn(`Failed to create event ${event_type}: ${await res.text()}`);
  }
}

async function generateTestData(numParticipants = 30) {
  console.log(`🚀 Generating test data for ${numParticipants} participants...`);

  const participants = [];
  const now = Date.now();
  const oneHour = 60 * 60 * 1000;

  // Create participants
  for (let i = 1; i <= numParticipants; i++) {
    try {
      const p = await createParticipant(i);
      participants.push(p);
      console.log(`   Created participant ${i}/${numParticipants}: ${p.email}`);
      await wait(100); // rate limit friendly
    } catch (err) {
      console.error(`   Error creating participant ${i}:`, err.message);
    }
  }

  console.log(`\n📨 Generating events for ${participants.length} participants...`);

  // For each participant, generate a timeline of events
  for (let i = 0; i < participants.length; i++) {
    const p = participants[i];
    const enrolledAt = new Date(p.enrolled_at);
    const heartbeatIntervalHours = 48;
    const heartbeatIntervalMs = heartbeatIntervalHours * oneHour;

    // Generate 2-3 heartbeats per participant (48h intervals)
    const numHeartbeats = 2 + Math.floor(Math.random() * 2);

    for (let h = 0; h < numHeartbeats; h++) {
      const sentAt = new Date(enrolledAt.getTime() + (h * heartbeatIntervalMs));
      const openedAt = new Date(sentAt.getTime() + Math.random() * oneHour);

      // Send heartbeat
      await createEvent(p.id, 'heartbeat', 'email', { version: '1.0' });
      // Opened (80% chance)
      if (Math.random() < 0.8) {
        await createEvent(p.id, 'heartbeat_opened', 'email', { opened_after_minutes: Math.floor(Math.random() * 60) });
      }

      await wait(50);
    }

    // Generate feedback request (if past 10am on some day, simulate)
    if (Math.random() < 0.6) {
      await createEvent(p.id, 'feedback_request', 'email');
    }

    // Generate feedback (30% chance)
    if (Math.random() < 0.3) {
      const nps = Math.floor(Math.random() * 11); // 0-10
      const satisfaction = Math.floor(Math.random() * 5) + 1; // 1-5
      await createEvent(p.id, 'feedback_submitted', 'email', {
        nps_score: nps,
        satisfaction,
        would_recommend: nps >= 9,
        comments: 'Generated test feedback'
      });
    }

    if (i % 10 === 0) {
      console.log(`   Processed events for ${i}/${participants.length} participants`);
    }

    await wait(100);
  }

  console.log('\n✅ Test data generation complete!');
  console.log(`   Participants: ${participants.length}`);

  // Print sample participant
  if (participants.length > 0) {
    console.log(`\nSample participant:`);
    console.log(`   ID: ${participants[0].id}`);
    console.log(`   Email: ${participants[0].email}`);
    console.log(`   Enrolled: ${participants[0].enrolled_at}`);
  }

  console.log('\n💡 Next steps:');
  console.log('   - Check stats: curl http://localhost:3000/api/monitor/stats');
  console.log('   - Export data: make docker-export');
}

// Run
generateTestData(30).catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});