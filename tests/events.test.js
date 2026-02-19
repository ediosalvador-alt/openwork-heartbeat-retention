const request = require('supertest');
const express = require('express');
const { v4: uuidv4 } = require('uuid');

// Mock db module before routes are loaded
const mockDb = { query: jest.fn(), pool: { query: jest.fn() } };
jest.doMock('../src/db', () => mockDb);

const router = require('../src/routes/events');

const app = express();
app.use(express.json());
app.use('/api/events', router);

describe('Events API', () => {
  beforeEach(() => {
    mockDb.query.mockClear();
    mockDb.pool.query.mockClear();
  });

  test('POST /api/events creates an event', async () => {
    mockDb.query.mockResolvedValue({
      rows: [{ id: uuidv4(), participant_id: 'pid', event_type: 'heartbeat_sent' }],
    });
    const response = await request(app).post('/api/events').send({
      participant_id: 'pid',
      event_type: 'heartbeat_sent',
    });
    expect(response.status).toBe(201);
    expect(response.body.event_type).toBe('heartbeat_sent');
  });

  test('POST /api/events fails without participant_id', async () => {
    const response = await request(app).post('/api/events').send({ event_type: 'test' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('participant_id and event_type are required');
  });

  test('POST /api/events fails without event_type', async () => {
    const response = await request(app).post('/api/events').send({ participant_id: 'pid' });
    expect(response.status).toBe(400);
  });

  test('GET /api/events returns list', async () => {
    mockDb.query.mockResolvedValue({ rows: [{ id: '1' }] });
    const response = await request(app).get('/api/events');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  test('PATCH /api/events/:id updates event', async () => {
    mockDb.query.mockResolvedValue({
      rows: [{ id: 'eid', delivered_at: new Date() }],
    });
    const response = await request(app).patch('/api/events/eid').send({ delivered_at: new Date() });
    expect(response.status).toBe(200);
    expect(response.body.delivered_at).toBeDefined();
  });

  test('PATCH /api/events/:id rejects invalid fields', async () => {
    mockDb.query.mockResolvedValue({ rows: [] });
    const response = await request(app).patch('/api/events/eid').send({ invalid_field: 'x' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('No valid fields to update');
  });
});