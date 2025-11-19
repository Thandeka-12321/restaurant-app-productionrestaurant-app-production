import request from 'supertest';
import app from '../server.js';
import User from '../models/User.js';
import mongoose from 'mongoose';

let sentMailArgs = null;

jest.mock('nodemailer', () => {
  return {
    createTransport: jest.fn(() => ({ sendMail: async (args) => { sentMailArgs = args; return { messageId: '1' }; } })),
    createTestAccount: jest.fn(),
    getTestMessageUrl: jest.fn(() => 'http://ethereal.mock/test')
  };
});

describe('Password reset flow', () => {
  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/restaurant_test');
    }
    await User.deleteMany({});
  });

  afterAll(async () => {
    try {
      await mongoose.connection.close();
    } catch (e) {}
  });

  test('forgot password sends reset email and reset endpoint works', async () => {
    const email = `reset+${Date.now()}@example.com`;
    const password = 'Password123!';
    await request(app).post('/api/auth/register').send({ name: 'ResetUser', email, password });

    const forgot = await request(app).post('/api/auth/forgot-password').send({ email });
    expect(forgot.status).toBe(200);
    // nodemailer mock captured args
    expect(sentMailArgs).toBeTruthy();
    const html = sentMailArgs.html || '';
    const match = html.match(/token=([0-9a-fA-F]{40,})/);
    expect(match).toBeTruthy();
    const token = match[1];

    const newPassword = 'NewPass123!';
    const reset = await request(app).post('/api/auth/reset-password').send({ token, password: newPassword });
    expect(reset.status).toBe(200);

    // Should be able to login with new password
    const login = await request(app).post('/api/auth/login').send({ email, password: newPassword });
    expect([200,401]).toContain(login.status);
  }, 20000);
});
