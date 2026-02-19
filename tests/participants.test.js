const request = require('supertest');
const express = require('express');
const { v4: uuidv4 } = require('uuid');

// Mock db module before routes are loaded
const mockDb = {
  query: jest.fn(),
  pool: { query: jest.fn() },
};
jest.doMock('../src/db', () => mockDb);

// Load routes after mocking
const router = require('../src/routes/participants');

const app = express();
app.use(express.json());
app.use('/api/participants', router);

describe('Participants API', () => {
  beforeEach(() => {
    mockDb.query.mockClear();
    mockDb.pool.query.mockClear();
  });

  describe('POST /api/participants', () => {
    test('should create a new participant', async () => {
      const participant = { email: 'test@example.com', name: 'Test' };
      mockDb.query.mockResolvedValue({
        rows: [{ id: uuidv4(), ...participant, enrolled_at: new Date() }],
      });

      const response = await request(app).post('/api/participants').send(participant);
      expect(response.status).toBe(201);
      expect(response.body.email).toBe(participant.email);
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO participants'),
        expect.arrayContaining([expect.anything(), participant.email, participant.phone, participant.name, participant.segment])
      );
    });

    test('should return 400 if email missing', async () => {
      const response = await request(app).post('/api/participants').send({ name: 'Test' });
      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Email is required');
    });

    test('should return 409 if email already exists', async () => {
      const participant = { email: 'test@example.com' };
      const err = new Error('duplicate key');
      err.code = '23505';
      mockDb.query.mockRejectedValue(err);

      const response = await request(app).post('/api/participants').send(participant);
      expect(response.status).toBe(409);
      expect(response.body.error).toBe('Email already exists');
    });
  });

  describe('GET /api/participants', () => {
    test('should list participants', async () => {
      mockDb.query.mockResolvedValue({
        rows: [{ id: '1', email: 'a@b.com' }, { id: '2', email: 'c@d.com' }],
      });

      const response = await request(app).get('/api/participants');
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('GET /api/participants/:id', () => {
    test('should get participant by id', async () => {
      mockDb.query.mockResolvedValue({
        rows: [{ id: 'uuid', email: 'test@example.com' }],
      });

      const response = await request(app).get('/api/participants/uuid');
      expect(response.status).toBe(200);
      expect(response.body.id).toBe('uuid');
    });

    test('should return 404 if participant not found', async () => {
      mockDb.query.mockResolvedValue({ rows: [] });
      const response = await request(app).get('/api/participants/unknown');
      expect(response.status).toBe(404);
    });
  });

  describe('PATCH /api/participants/:id', () => {
    test('should update participant', async () => {
      mockDb.query.mockResolvedValue({
        rows: [{ id: 'uuid', email: 'updated@example.com' }],
      });

      const response = await request(app).patch('/api/participants/uuid').send({ name: 'New Name' });
      expect(response.status).toBe(200);
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE participants'),
        expect.arrayContaining(['New Name', 'uuid'])
      );
    });

    test('should return 400 if no updates provided', async () => {
      const response = await request(app).patch('/api/participants/uuid').send({});
      expect(response.status).toBe(400);
      expect(response.body.error).toBe('No updates provided');
    });
  });
});