import request from 'supertest';
import mongoose from 'mongoose';
import app from '../server.js';
import User from '../models/User.js';
import Order from '../models/Order.js';
import Item from '../models/Item.js';
import Category from '../models/Category.js';
import { getSignedToken } from '../utils/helpers.js';

describe('Order Controller - Special User Logic', () => {
  let testUser;
  let demoUser;
  let adminUser;
  let testItem;
  let testCategory;
  let authToken;
  let adminToken;

  beforeAll(async () => {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/restaurant_test';
    await mongoose.connect(mongoUri);
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Order.deleteMany({});
    await Item.deleteMany({});
    await Category.deleteMany({});

    // Create category
    testCategory = await Category.create({
      name: 'Test Category',
      slug: 'test-category'
    });

    // Create item
    testItem = await Item.create({
      name: 'Test Item',
      description: 'Test description',
      price: 10,
      categoryId: testCategory._id,
      available: true
    });

    // Create test user
    testUser = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      passwordHash: 'Password123!',
      totalOrders: 0,
      specialStatus: false
    });
    authToken = getSignedToken(testUser._id, 'customer');

    // Create demo user with 4 orders
    demoUser = await User.create({
      name: 'Demo User',
      email: 'demo@example.com',
      passwordHash: 'Password123!',
      totalOrders: 4,
      specialStatus: false
    });

    // Create admin user
    adminUser = await User.create({
      name: 'Admin',
      email: 'admin@example.com',
      passwordHash: 'Password123!',
      role: 'admin'
    });
    adminToken = getSignedToken(adminUser._id, 'admin');
  });

  afterAll(async () => {
    await User.deleteMany({});
    await Order.deleteMany({});
    await Item.deleteMany({});
    await Category.deleteMany({});
    await mongoose.connection.close();
  });

  describe('POST /api/orders', () => {
    it('should create an order successfully', async () => {
      const res = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          items: [
            {
              itemId: testItem._id,
              quantity: 2,
              modifiers: {}
            }
          ],
          address: {
            street: '123 Main St',
            city: 'Springfield',
            postalCode: '12345'
          },
          paymentToken: 'mock_token'
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.order).toBeDefined();
      expect(res.body.order.total).toBe(22); // 20 + 2 tax
    });

    it('should require authentication', async () => {
      const res = await request(app).post('/api/orders').send({
        items: [{ itemId: testItem._id, quantity: 1 }],
        address: { street: '123 Main St', city: 'Springfield', postalCode: '12345' },
        paymentToken: 'mock_token'
      });

      expect(res.status).toBe(401);
    });
  });

  describe('PUT /api/admin/orders/:id/status - Special User Logic', () => {
    it('should transition order to delivered and increment totalOrders', async () => {
      // Create an order for demo user
      const order = await Order.create({
        userId: demoUser._id,
        items: [
          {
            itemId: testItem._id,
            name: testItem.name,
            quantity: 1,
            price: testItem.price,
            modifiers: {}
          }
        ],
        subtotal: 10,
        tax: 1,
        deliveryFee: 0,
        total: 11,
        address: { street: '123 Main St', city: 'Springfield', postalCode: '12345' },
        paymentInfo: { method: 'mock', token: 'test_token' },
        status: 'confirmed'
      });

      const res = await request(app)
        .put(`/api/admin/orders/${order._id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'delivered' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      // Verify totalOrders incremented
      const updatedUser = await User.findById(demoUser._id);
      expect(updatedUser.totalOrders).toBe(5);
    });

    it('should unlock special status when totalOrders reaches 5', async () => {
      // Create an order for demo user
      const order = await Order.create({
        userId: demoUser._id,
        items: [
          {
            itemId: testItem._id,
            name: testItem.name,
            quantity: 1,
            price: testItem.price,
            modifiers: {}
          }
        ],
        subtotal: 10,
        tax: 1,
        deliveryFee: 0,
        total: 11,
        address: { street: '123 Main St', city: 'Springfield', postalCode: '12345' },
        paymentInfo: { method: 'mock', token: 'test_token' },
        status: 'confirmed'
      });

      const res = await request(app)
        .put(`/api/admin/orders/${order._id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'delivered' });

      expect(res.status).toBe(200);
      expect(res.body.specialStatusUnlocked).toBe(true);

      // Verify special status is set
      const updatedUser = await User.findById(demoUser._id);
      expect(updatedUser.specialStatus).toBe(true);
      expect(updatedUser.specialUnlockedAt).toBeDefined();
    });

    it('should not double-count orders on multiple status updates', async () => {
      const order = await Order.create({
        userId: demoUser._id,
        items: [
          {
            itemId: testItem._id,
            name: testItem.name,
            quantity: 1,
            price: testItem.price,
            modifiers: {}
          }
        ],
        subtotal: 10,
        tax: 1,
        deliveryFee: 0,
        total: 11,
        address: { street: '123 Main St', city: 'Springfield', postalCode: '12345' },
        paymentInfo: { method: 'mock', token: 'test_token' },
        status: 'confirmed'
      });

      // First transition to delivered
      await request(app)
        .put(`/api/admin/orders/${order._id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'delivered' });

      let updatedUser = await User.findById(demoUser._id);
      const firstCount = updatedUser.totalOrders;

      // Try to update again (should not increment)
      await request(app)
        .put(`/api/admin/orders/${order._id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'delivered' });

      updatedUser = await User.findById(demoUser._id);
      expect(updatedUser.totalOrders).toBe(firstCount); // Should not change
    });

    it('should require admin role', async () => {
      const order = await Order.create({
        userId: testUser._id,
        items: [
          {
            itemId: testItem._id,
            name: testItem.name,
            quantity: 1,
            price: testItem.price,
            modifiers: {}
          }
        ],
        subtotal: 10,
        tax: 1,
        deliveryFee: 0,
        total: 11,
        address: { street: '123 Main St', city: 'Springfield', postalCode: '12345' },
        paymentInfo: { method: 'mock', token: 'test_token' },
        status: 'confirmed'
      });

      const res = await request(app)
        .put(`/api/admin/orders/${order._id}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'delivered' });

      expect(res.status).toBe(403);
    });
  });
});
