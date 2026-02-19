const express = require('express');
const router = express.Router();
const db = require('../db');
const { v4: uuidv4 } = require('uuid');

// POST /api/feedback/submit — receive feedback from form
router.post('/', async (req, res) => {
  try {
    const { participant_id, nps_score, satisfaction, comments, how_use_heartbeat, would_recommend, token } = req.body;

    if (!participant_id || !nps_score || !satisfaction) {
      return res.status(400).json({ error: 'participant_id, nps_score, and satisfaction are required' });
    }

    // If token provided, validate and mark used
    if (token) {
      const tokenCheck = await db.query(
        'SELECT token FROM feedback_tokens WHERE token = $1 AND participant_id = $2 AND used_at IS NULL AND expires_at > NOW()',
        [token, participant_id]
      );
      if (tokenCheck.rows.length === 0) {
        return res.status(400).json({ error: 'Token inválido ou expirado.' });
      }
      await db.query('UPDATE feedback_tokens SET used_at = NOW() WHERE token = $1', [token]);
    }

    const id = uuidv4();
    const result = await db.query(
      `INSERT INTO feedback (id, participant_id, nps_score, satisfaction, comments, how_use_heartbeat, would_recommend)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [id, participant_id, nps_score, satisfaction, comments || null, how_use_heartbeat || null, would_recommend || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Feedback submit error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;