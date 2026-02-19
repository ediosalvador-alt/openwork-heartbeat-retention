const { query } = require('./db');
const { v4: uuidv4 } = require('uuid');

class HeartbeatScheduler {
  async getDueHeartbeats(limit = 100) {
    const sql = `
      SELECT p.id as participant_id, p.email, p.phone, p.name, p.segment,
             e.event_type as last_event, e.sent_at as last_sent
      FROM participants p
      LEFT JOIN events e ON p.id = e.participant_id AND e.event_type = 'heartbeat_sent'
      WHERE p.consent = true
        AND p.optout_at IS NULL
        AND (
          e.id IS NULL
          OR e.sent_at < NOW() - INTERVAL '48 hours'
        )
      ORDER BY p.enrolled_at ASC
      LIMIT $1;
    `;
    const result = await query(sql, [limit]);
    return result.rows;
  }

  async recordHeartbeatSent(participant_id, channel = 'email') {
    await query(
      `INSERT INTO events (id, participant_id, event_type, channel, sent_at)
       VALUES ($1, $2, $3, $4, NOW())`,
      [uuidv4(), participant_id, 'heartbeat_sent', channel]
    );
  }

  async scheduleHeartbeat(participant_id, channel = 'email', template = 'default') {
    await query(
      `INSERT INTO events (id, participant_id, event_type, channel, metadata)
       VALUES ($1, $2, $3, $4, $5)`,
      [uuidv4(), participant_id, 'heartbeat_scheduled', channel, {
         scheduled_at: new Date(),
         template,
         retry_count: 0,
       }]
    );
  }

  async processDueHeartbeats() {
    const due = await this.getDueHeartbeats();
    return due;
  }

  // Generate or retrieve feedback token for a participant
  async getOrCreateFeedbackToken(participant_id) {
    // Check existing valid token
    const existing = await query(
      'SELECT token FROM feedback_tokens WHERE participant_id = $1 AND used_at IS NULL AND expires_at > NOW()',
      [participant_id]
    );
    if (existing.rows.length > 0) {
      return existing.rows[0].token;
    }

    // Create new token
    const token = uuidv4();
    await query(
      'INSERT INTO feedback_tokens (token, participant_id) VALUES ($1, $2)',
      [token, participant_id]
    );
    return token;
  }

  // Schedule feedback request emails to participants who haven't provided feedback yet
  async getParticipantsNeedingFeedback(limit = 100) {
    const sql = `
      SELECT p.id as participant_id, p.email, p.name, p.segment,
             ft.token
      FROM participants p
      LEFT JOIN feedback_tokens ft ON p.id = ft.participant_id AND ft.used_at IS NULL AND ft.expires_at > NOW()
      LEFT JOIN feedback fb ON p.id = fb.participant_id
      WHERE p.consent = true
        AND p.optout_at IS NULL
        AND ft.token IS NOT NULL
        AND fb.id IS NULL
      ORDER BY p.enrolled_at ASC
      LIMIT $1;
    `;
    const result = await query(sql, [limit]);
    return result.rows;
  }
}

module.exports = { HeartbeatScheduler };