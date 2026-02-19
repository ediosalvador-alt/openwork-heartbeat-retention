const request = require('supertest');
const express = require('express');
const { v4: uuidv4 } = require('uuid');

// Mock db module before routes are loaded
const mockDb = { query: jest.fn(), pool: { query: jest.fn() } };
jest.doMock('../src/db', () => mockDb);

const router = require('../src/routes/feedback');

const app = express();
app.use(express.json());
app.use('/api/feedback', router);

describe('Feedback API', () => {
  beforeEach(() => {
    mockDb.query.mockClear();
    mockDb.pool.query.mockClear();
  });

  test('POST /api/feedback creates feedback', async () => {
    mockDb.query.mockResolvedValue({
      rows: [{ id: uuidv4(), participant_id: 'pid', nps_score: 9 }],
    });
    const response = await request(app).post('/api/feedback').send({
      participant_id: 'pid',
      nps_score: 9,
      satisfaction: 5,
    });
    expect(response.status).toBe(201);
    expect(response.body.nps_score).toBe(9);
  });

  test('POST /api/feedback fails without participant_id', async () => {
    const response = await request(app).post('/api/feedback').send({ nps_score: 5 });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('participant_id is required');
  });

  test('GET /api/feedback returns list', async () => {
    mockDb.query.mockResolvedValue({ rows: [{ id: '1' }] });
    const response = await request(app).get('/api/feedback');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  test('GET /api/feedback/:id returns feedback by id', async () => {
    mockDb.query.mockResolvedValue({
      rows: [{ id: 'fid', participant_id: 'pid' }],
    });
    const response = await request(app).get('/api/feedback/fid');
    expect(response.status).toBe(200);
    expect(response.body.id).toBe('fid');
  });

  test('GET /api/feedback/:id returns 404 if not found', async () => {
    mockDb.query.mockResolvedValue({ rows: [] });
    const response = await request(app).get('/api/feedback/unknown');
    expect(response.status).toBe(404);
  });
});