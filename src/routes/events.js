const express = require('express');
const router = express.Router();
const db = require('../db');
const { v4: uuidv4 } = require('uuid');

// POST /api/events - Record an event
router.post('/', async (req, res) => {
  try {
    const { participant_id, event_type, channel, metadata } = req.body;
    if (!participant_id || !event_type) {
      return res.status(400).json({ error: 'participant_id and event_type are required' });
    }

    const id = uuidv4();
    const result = await db.query(
      `INSERT INTO events (id, participant_id, event_type, channel, metadata)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [id, participant_id, event_type, channel, metadata || {}]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/events - List events with filters
router.get('/', async (req, res) => {
  try {
    const { participant_id, event_type, channel, limit = 100, offset = 0, start_date, end_date } = req.query;
    let query = 'SELECT * FROM events';
    const params = [];
    const conditions = [];

    if (participant_id) {
      conditions.push(`participant_id = $${params.length + 1}`);
      params.push(participant_id);
    }
    if (event_type) {
      conditions.push(`event_type = $${params.length + 1}`);
      params.push(event_type);
    }
    if (channel) {
      conditions.push(`channel = $${params.length + 1}`);
      params.push(channel);
    }
    if (start_date) {
      conditions.push(`sent_at >= $${params.length + 1}`);
      params.push(start_date);
    }
    if (end_date) {
      conditions.push(`sent_at <= $${params.length + 1}`);
      params.push(end_date);
    }

    if (conditions.length) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY sent_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(parseInt(limit), parseInt(offset));

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/events/:id - Update event timestamps (e.g., mark as delivered/opened)
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const allowedFields = ['sent_at', 'delivered_at', 'opened_at', 'clicked_at', 'replied_at', 'metadata'];
    const setClause = [];
    const values = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        setClause.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    }

    if (setClause.length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    values.push(id);
    const query = `UPDATE events SET ${setClause.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    const result = await db.query(query, values);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;