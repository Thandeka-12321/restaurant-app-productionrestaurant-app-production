import request from 'supertest';
import app from '../server.js';
import User from '../models/User.js';
import mongoose from 'mongoose';
import { generateTestToken } from './testHelpers.js';

jest.mock('nodemailer', () => {
  const sendMailMock = jest.fn().mockResolvedValue({ messageId: 'mock-id' });
  return {
    createTransport: jest.fn(() => ({ sendMail: sendMailMock })),
    createTestAccount: jest.fn(),
    getTestMessageUrl: jest.fn(() => 'http://ethereal.mock/test')
  };
});

describe('Special email broadcast', () => {
  beforeAll(async () => {
    // connect if not already connected by app
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/restaurant_test');
    }
    // clear users
    await User.deleteMany({});
  });

  afterAll(async () => {
    try {
      await mongoose.connection.close();
    } catch (e) {}
  });

  test('admin can trigger special email broadcast to qualifying users', async () => {
    // create admin and normal users
    const admin = new User({ name: 'Admin', email: `admin+${Date.now()}@example.com`, passwordHash: 'Admin@1234', role: 'admin' });
    await admin.save();

    const u1 = new User({ name: 'User1', email: `u1+${Date.now()}@example.com`, passwordHash: 'Password1!', totalOrders: 5 });
    const u2 = new User({ name: 'User2', email: `u2+${Date.now()}@example.com`, passwordHash: 'Password2!', totalOrders: 6 });
    const u3 = new User({ name: 'User3', email: `u3+${Date.now()}@example.com`, passwordHash: 'Password3!', totalOrders: 2 });
    await u1.save();
    await u2.save();
    await u3.save();

    // login admin - use helper to generate token
    const token = generateTestToken(admin._id.toString(), 'admin');

    const res = await request(app)
      .post('/api/admin/send-special-emails')
      .set('Authorization', `Bearer ${token}`)
      .send();

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('results');
    // expect at least two recipients (u1 and u2)
    const sent = res.body.results.filter(r => r.status === 'sent');
    expect(sent.length).toBeGreaterThanOrEqual(2);
  }, 20000);
});
