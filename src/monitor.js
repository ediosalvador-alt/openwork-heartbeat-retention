const { query } = require('./db');

class Monitor {
  async getStats() {
    const [
      participants,
      events,
      feedback,
    ] = await Promise.all([
      query('SELECT COUNT(*) as total FROM participants'),
      query('SELECT COUNT(*) as total FROM events'),
      query('SELECT COUNT(*) as total FROM feedback'),
    ]);

    return {
      participants: parseInt(participants.rows[0].total),
      events: parseInt(events.rows[0].total),
      feedback: parseInt(feedback.rows[0].total),
    };
  }

  async getRecentEvents(limit = 20) {
    const result = await query(
      `SELECT e.event_type, e.channel, e.sent_at, p.email
       FROM events e
       JOIN participants p ON e.participant_id = p.id
       ORDER BY e.sent_at DESC
       LIMIT $1`,
      [limit]
    );
    return result.rows;
  }
}

module.exports = { Monitor };