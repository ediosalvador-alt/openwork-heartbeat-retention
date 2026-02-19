const express = require('express');
const router = express.Router();
const db = require('../db');
const { v4: uuidv4 } = require('uuid');

// POST /api/feedback - Submit feedback
router.post('/', async (req, res) => {
  try {
    const { participant_id, nps_score, satisfaction, comments, how_use_heartbeat, would_recommend, metadata } = req.body;
    if (!participant_id) {
      return res.status(400).json({ error: 'participant_id is required' });
    }

    const id = uuidv4();
    const result = await db.query(
      `INSERT INTO feedback (id, participant_id, nps_score, satisfaction, comments, how_use_heartbeat, would_recommend, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [id, participant_id, nps_score, satisfaction, comments, how_use_heartbeat, would_recommend, metadata || {}]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/feedback - List feedback submissions with optional filters
router.get('/', async (req, res) => {
  try {
    const { participant_id, limit = 100, offset = 0 } = req.query;
    let query = 'SELECT * FROM feedback';
    const params = [];
    const conditions = [];

    if (participant_id) {
      conditions.push(`participant_id = $${params.length + 1}`);
      params.push(participant_id);
    }

    if (conditions.length) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY submitted_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(parseInt(limit), parseInt(offset));

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/feedback/:id - Get feedback by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM feedback WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Feedback not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;