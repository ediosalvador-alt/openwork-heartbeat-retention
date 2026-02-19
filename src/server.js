require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { pool } = require('./db');
const { Monitor } = require('./monitor');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Test DB connection
app.get('/health/db', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', db: 'disconnected', error: err.message });
  }
});

// Routes
app.use('/api/participants', require('./routes/participants'));
app.use('/api/events', require('./routes/events'));
app.use('/api/feedback', require('./routes/feedback'));
app.use('/api/feedback-tokens', require('./routes/feedback-tokens'));
app.use('/api/feedback/submit', require('./routes/feedback-submit'));

// Monitor endpoints
app.use('/api/monitor', require('./monitor.endpoints'));

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});