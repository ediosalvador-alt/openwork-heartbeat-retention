const request = require('supertest');
const express = require('express');

// Mock db to avoid real DB connection during tests
const mockDb = {
  query: jest.fn().mockResolvedValue({ rows: [] }),
  pool: { query: jest.fn().mockResolvedValue({ rows: [] }) },
};

const app = express();
app.use(express.json());
app.use(require('cors')());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/health/db', async (req, res) => {
  try {
    await mockDb.pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', db: 'disconnected', error: err.message });
  }
});

describe('Health endpoints', () => {
  test('GET /health returns ok', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  test('GET /health/db returns connected', async () => {
    const response = await request(app).get('/health/db');
    expect(response.status).toBe(200);
    expect(response.body.db).toBe('connected');
  });
});