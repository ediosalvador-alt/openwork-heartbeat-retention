const express = require('express');
const router = express.Router();
const db = require('../db');
const { v4: uuidv4 } = require('uuid');

// POST /api/participants - Register new participant
router.post('/', async (req, res) => {
  try {
    const { email, phone, name, segment } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const id = uuidv4();
    const result = await db.query(
      'INSERT INTO participants (id, email, phone, name, segment) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [id, email, phone, name, segment]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

// GET /api/participants - List participants (with optional filters)
router.get('/', async (req, res) => {
  try {
    const { segment, limit = 100, offset = 0 } = req.query;
    let query = 'SELECT id, email, phone, name, segment, consent, enrolled_at, optout_at FROM participants';
    const params = [];
    const conditions = [];

    if (segment) {
      conditions.push(`segment = $${params.length + 1}`);
      params.push(segment);
    }

    if (conditions.length) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY enrolled_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(parseInt(limit), parseInt(offset));

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/participants/:id - Get participant by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM participants WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Participant not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/participants/:id - Update participant
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const setClause = [];
    const values = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(updates)) {
      setClause.push(`${key} = $${paramCount}`);
      values.push(value);
      paramCount++;
    }

    if (setClause.length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }

    values.push(id);
    const query = `UPDATE participants SET ${setClause.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    const result = await db.query(query, values);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Participant not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;