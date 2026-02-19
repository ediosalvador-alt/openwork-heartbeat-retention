const express = require('express');
const router = express.Router();
const { Monitor } = require('./monitor');
const { HeartbeatScheduler } = require('./scheduler');

const monitor = new Monitor();
const scheduler = new HeartbeatScheduler();

// GET /api/monitor/stats
router.get('/stats', async (req, res) => {
  try {
    const stats = await monitor.getStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/monitor/events/recent?limit=20
router.get('/events/recent', async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const events = await monitor.getRecentEvents(parseInt(limit));
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/scheduler/run — manual trigger
router.post('/scheduler/run', async (req, res) => {
  try {
    const count = await scheduler.scheduleNextBatch();
    res.json({ scheduled: count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/scheduler/due
router.get('/scheduler/due', async (req, res) => {
  try {
    const due = await scheduler.getDueHeartbeats();
    res.json({ due_count: due.length, due: due });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;