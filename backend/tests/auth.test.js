import request from 'supertest';
import mongoose from 'mongoose';
import app from '../server.js';
import User from '../models/User.js';
import Order from '../models/Order.js';
import Item from '../models/Item.js';
import Category from '../models/Category.js';

describe('Authentication Controller', () => {
  beforeAll(async () => {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/restaurant_test';
    await mongoose.connect(mongoUri);
  });

  afterAll(async () => {
    await User.deleteMany({});
    await mongoose.connection.close();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user with valid credentials', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123!'
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('test@example.com');
    });

    it('should not register with weak password', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Test User 2',
        email: 'test2@example.com',
        password: 'weak'
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.requirements).toBeDefined();
    });

    it('should not register with duplicate email', async () => {
      // First registration
      await request(app).post('/api/auth/register').send({
        name: 'User One',
        email: 'duplicate@example.com',
        password: 'Password123!'
      });

      // Duplicate registration
      const res = await request(app).post('/api/auth/register').send({
        name: 'User Two',
        email: 'duplicate@example.com',
        password: 'Password123!'
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('already exists');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await User.deleteMany({});
      await request(app).post('/api/auth/register').send({
        name: 'Login Test User',
        email: 'login@example.com',
        password: 'Password123!'
      });
    });

    it('should login with correct credentials', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'login@example.com',
        password: 'Password123!'
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
    });

    it('should reject incorrect password', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'login@example.com',
        password: 'WrongPassword123!'
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});
