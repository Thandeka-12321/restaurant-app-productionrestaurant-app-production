import request from 'supertest';
import app from '../server.js';
import User from '../models/User.js';
import mongoose from 'mongoose';

describe('Security flows (rate limiting and password reset)', () => {
  beforeAll(async () => {
    // Ensure test DB connected (server start will connect using env MONGO_URI_TEST if set)
  });

  afterAll(async () => {
    // Close mongoose connection if open
    try {
      await mongoose.connection.close();
    } catch (e) {}
  });

  test('login route blocks after repeated failures (integration-style)', async () => {
    const ip = '127.0.0.1';
    // Create test user
    const email = `testuser+${Date.now()}@example.com`;
    const password = 'Password123!';
    await request(app).post('/api/auth/register').send({ name: 'Test', email, password });

    // Attempt 6 invalid logins to trigger block
    for (let i = 0; i < 6; i++) {
      const res = await request(app)
        .post('/api/auth/login')
        .set('X-Forwarded-For', ip)
        .send({ email, password: 'badpassword' });
      if (i < 5) {
        expect([401, 429]).toContain(res.status);
      } else {
        // By 6th try we expect blocked (429)
        expect(res.status).toBe(429);
      }
    }
  }, 20000);

  test('forgot and reset password flow (skeleton)', async () => {
    const email = `reset+${Date.now()}@example.com`;
    const password = 'Password123!';
    await request(app).post('/api/auth/register').send({ name: 'ResetTest', email, password });

    const forgot = await request(app).post('/api/auth/forgot-password').send({ email });
    expect(forgot.status).toBe(200);

    // The actual reset token is emailed; for tests you should mock sendMail to capture token.
    // This test acts as a smoke test that the endpoint responds.
  });
});
