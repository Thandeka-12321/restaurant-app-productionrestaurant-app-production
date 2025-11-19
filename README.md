# 🍽️ Complete Restaurant Ordering App - Full Documentation

Production-ready, phone-first restaurant ordering platform with React Native mobile app and Node.js backend.

## Quick Start

### 1. Backend Setup (5 minutes)

```bash
cd backend
npm install
cp .env.example .env

# With Docker (recommended)
docker-compose up --build

# Or local MongoDB
npm run dev
```

Backend runs on: `http://localhost:5000`

### 2. Seed Database

```bash
# In another terminal
cd backend
npm run seed
```

**Demo Users Created:**
- Admin: `admin@restaurant.com` / `Admin@123456`
- Customer: `demo@example.com` / `Password123!` (4 orders, unlock on next)

### 3. Mobile App Setup (5 minutes)

```bash
cd mobile-app
npm install
cp .env.example .env
# Update REACT_APP_API_URL=http://localhost:5000/api
npm start
```

Scan QR code with Expo Go or press `a` for Android emulator.

### 4. Test Special User Flow

1. **Login** with demo@example.com / Password123!
2. **Create 1 order** with any items
3. **Checkout** with mock payment (token: "mock")
4. **Admin Update** order status to "delivered":
   ```bash
   curl -X PUT http://localhost:5000/api/admin/orders/<ORDER_ID>/status \
     -H "Authorization: Bearer <ADMIN_TOKEN>" \
     -H "Content-Type: application/json" \
     -d '{"status":"delivered"}'
   ```
5. **Profile shows**: "⭐ Special Customer" + toast notification
6. **totalOrders = 5** on profile

## Architecture Overview

### Frontend (React Native + Expo)

```
┌─────────────────────────────────┐
│     React Native with Expo      │
├─────────────────────────────────┤
│  Navigation:                    │
│  - Authentication Stack         │
│  - Main App (Tab Navigator)     │
├─────────────────────────────────┤
│  State Management (Zustand):    │
│  - authStore (JWT token, user)  │
│  - cartStore (offline cart)     │
│  - orderStore (orders list)     │
├─────────────────────────────────┤
│  Components:                    │
│  - ProfileScreen               │
│  - SpecialBadge & Banner       │
│  - UI Library (Button, etc)    │
├─────────────────────────────────┤
│  Persistent Storage:            │
│  - AsyncStorage (cart, token)   │
└─────────────────────────────────┘
         ↓ Axios HTTP Client
┌─────────────────────────────────┐
│     REST API (Node.js/Express)  │
└─────────────────────────────────┘
```

### Backend (Node.js + Express)

```
┌──────────────────────────────────────┐
│   Express Server                     │
├──────────────────────────────────────┤
│  Routes:                             │
│  - POST /auth/register               │
│  - POST /auth/login                  │
│  - GET  /menu/categories             │
│  - GET  /menu/items                  │
│  - POST /orders                      │
│  - PUT  /admin/orders/:id/status     │
├──────────────────────────────────────┤
│  Controllers:                        │
│  - authController.js                │
│  - menuController.js                │
│  - orderController.js               │
│  - adminController.js (special logic)│
├──────────────────────────────────────┤
│  Middleware:                         │
│  - JWT authentication               │
│  - Role-based authorization         │
│  - Error handling                   │
├──────────────────────────────────────┤
│  Models (Mongoose):                 │
│  - User (totalOrders, specialStatus)│
│  - Category                          │
│  - Item                              │
│  - Order                             │
└──────────────────────────────────────┘
         ↓ Mongoose ODM
┌──────────────────────────────────────┐
│   MongoDB Atlas (or local)           │
└──────────────────────────────────────┘
```

## Special User Business Logic

### How It Works

**Rule:** User becomes "Special" at 5 delivered orders

**Implementation:**

1. **Data Model** (User model):
   ```javascript
   {
     totalOrders: Number,      // Count of delivered orders
     specialStatus: Boolean,   // Unlock flag
     specialUnlockedAt: Date   // When unlocked
   }
   ```

2. **State Transition** (adminController):
   ```javascript
   // Only when moving TO 'delivered' (idempotent)
   if (previousStatus !== 'delivered' && status === 'delivered') {
     user.totalOrders += 1;
     if (user.totalOrders >= 5 && !user.specialStatus) {
       user.specialStatus = true;
       user.specialUnlockedAt = new Date();
     }
   }
   ```

3. **Frontend Display** (ProfileScreen):
   - Shows progress bar until 5 orders
   - Shows "⭐ Special Customer" banner when unlocked
   - Toast notification appears

4. **Safety:**
   - Double-counting prevented by state check
   - Only admin endpoint updates status
   - Reconciliation script validates historical data

### Testing Special User Flow

**Backend Test:**
```bash
cd backend
npm test

# Output:
# PASS tests/orders.test.js
#   ✓ should transition order to delivered and increment totalOrders
#   ✓ should unlock special status when totalOrders reaches 5
#   ✓ should not double-count orders on multiple status updates
```

**Frontend Test:**
```bash
cd mobile-app
npm test

# Output:
# PASS tests/ProfileScreen.test.js
#   ✓ displays special customer status when user is special
# PASS tests/SpecialBadge.test.js
#   ✓ shows special customer banner when user is special
```

**Manual E2E Flow:**
1. Seed demo user with totalOrders: 4
2. Create order as demo user
3. Admin sets order to "delivered"
4. Check: user.totalOrders = 5, specialStatus = true
5. Mobile app shows badge + toast

## API Contract

### Authentication

**Register**
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}

Response (201):
{
  "success": true,
  "token": "eyJhbGc...",
  "user": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "totalOrders": 0,
    "specialStatus": false,
    "specialUnlockedAt": null
  }
}
```

**Login**
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123!"
}

Response (200):
{
  "success": true,
  "token": "eyJhbGc...",
  "user": { ... same as register ... }
}
```

**Get Profile**
```http
GET /api/auth/profile
Authorization: Bearer eyJhbGc...

Response (200):
{
  "success": true,
  "user": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "totalOrders": 5,
    "specialStatus": true,
    "specialUnlockedAt": "2024-01-15T10:30:00Z"
  }
}
```

### Orders

**Create Order**
```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [
    {
      "itemId": "507f1f77bcf86cd799439011",
      "quantity": 2,
      "modifiers": { "cheese": "cheddar" }
    }
  ],
  "address": {
    "street": "123 Main St",
    "city": "Springfield",
    "postalCode": "12345"
  },
  "paymentToken": "mock_token_xyz"
}

Response (201):
{
  "success": true,
  "order": {
    "_id": "507f1f77bcf86cd799439012",
    "userId": "507f1f77bcf86cd799439011",
    "items": [...],
    "subtotal": 25.98,
    "tax": 2.60,
    "deliveryFee": 4.99,
    "total": 33.57,
    "status": "confirmed",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

**Admin Update Order Status**
```http
PUT /api/admin/orders/507f1f77bcf86cd799439012/status
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "status": "delivered"
}

Response (200):
{
  "success": true,
  "order": { ... updated order ... },
  "specialStatusUnlocked": true,  // When status = delivered and totalOrders >= 5
  "totalOrders": 5,
  "specialStatus": true
}
```

## Database Schema

### User Model

```javascript
{
  _id: ObjectId,
  name: String (required),
  email: String (required, unique),
  passwordHash: String (bcrypt hashed),
  role: String (enum: ['customer', 'admin']),
  
  // Special User Tracking
  totalOrders: Number (default: 0, min: 0),
  specialStatus: Boolean (default: false),
  specialUnlockedAt: Date (null until unlocked),
  
  // Address Book
  addresses: [
    {
      label: String,
      street: String,
      city: String,
      postalCode: String,
      coordinates: { latitude, longitude },
      isDefault: Boolean,
      createdAt: Date
    }
  ],
  
  // Payment Methods
  paymentTokens: [
    {
      token: String,
      lastFour: String,
      cardType: String,
      isDefault: Boolean,
      expiryMonth: Number,
      expiryYear: Number
    }
  ],
  
  createdAt: Date,
  updatedAt: Date
}
```

### Order Model

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  items: [
    {
      itemId: ObjectId (ref: Item),
      name: String,
      quantity: Number,
      price: Number,
      modifiers: Object
    }
  ],
  subtotal: Number,
  tax: Number,
  deliveryFee: Number,
  total: Number,
  
  address: {
    street: String,
    city: String,
    postalCode: String,
    coordinates: { latitude, longitude },
    instructions: String
  },
  
  paymentInfo: {
    method: String (enum: ['mock', 'stripe', 'paypal']),
    token: String,
    transactionId: String
  },
  
  status: String (enum: [
    'pending', 'confirmed', 'preparing', 'ready',
    'out_for_delivery', 'delivered', 'cancelled'
  ]),
  
  estimatedDelivery: Date,
  actualDelivery: Date,
  notes: String,
  
  createdAt: Date,
  updatedAt: Date
}
```

## File Structure

```
restaurant-app-production/
├── backend/
│   ├── models/
│   │   ├── User.js                  # User schema (totalOrders, specialStatus)
│   │   ├── Category.js
│   │   ├── Item.js
│   │   └── Order.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── menuController.js
│   │   ├── orderController.js
│   │   └── adminController.js       # Special user increment logic
│   ├── routes/
│   │   ├── auth.js
│   │   ├── menu.js
│   │   ├── orders.js
│   │   └── admin.js
│   ├── middleware/
│   │   ├── auth.js                  # JWT verification
│   │   └── errorHandler.js
│   ├── utils/
│   │   └── helpers.js               # checkAndUpdateSpecialStatus()
│   ├── scripts/
│   │   ├── seedDemo.js              # Create demo user with 4 orders
│   │   └── reconcileUsers.js        # Sync historical orders
│   ├── tests/
│   │   ├── auth.test.js
│   │   └── orders.test.js           # Special user increment tests
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── server.js                    # Entry point
│   ├── jest.config.js
│   ├── package.json
│   ├── .env.example
│   └── README.md
│
├── mobile-app/
│   ├── src/
│   │   ├── screens/
│   │   │   ├── LoginScreen.js
│   │   │   ├── RegisterScreen.js
│   │   │   ├── ProfileScreen.js     # Shows specialStatus & badge
│   │   │   └── ... (other screens)
│   │   ├── components/
│   │   │   ├── SpecialBadge.js      # Badge & progress banner
│   │   │   ├── UI.js                # Button, TextField, Badge
│   │   │   └── Layout.js            # Container, Card, Spacer
│   │   ├── store/
│   │   │   ├── authStore.js         # JWT token, user profile
│   │   │   ├── cartStore.js         # Offline cart
│   │   │   └── orderStore.js
│   │   ├── services/
│   │   │   └── apiClient.js         # Axios instance
│   │   ├── utils/
│   │   │   └── validation.js        # Password strength checker
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   └── constants/
│   │       └── theme.js             # Colors, spacing, typography
│   ├── tests/
│   │   ├── ProfileScreen.test.js
│   │   └── SpecialBadge.test.js
│   ├── assets/
│   │   ├── icon.png
│   │   ├── splash.png
│   │   └── ... (food images)
│   ├── App.js                       # Root navigator
│   ├── app.json                     # Expo config
│   ├── package.json
│   ├── .env.example
│   ├── jest.config.js
│   └── README.md
│
└── README.md (this file)
```

## Testing

### Backend Tests

```bash
cd backend
npm test

# Test files
# - tests/auth.test.js        → Register, login, password validation
# - tests/orders.test.js      → Special user increment, double-count prevention
```

**Key Test: Special User Logic**
```javascript
it('should unlock special status when totalOrders reaches 5', async () => {
  const order = /* create order */;
  const res = await PUT /api/admin/orders/:id/status
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'delivered' });

  expect(res.body.specialStatusUnlocked).toBe(true);
  const updatedUser = await User.findById(demoUser._id);
  expect(updatedUser.specialStatus).toBe(true);
});
```

### Frontend Tests

```bash
cd mobile-app
npm test

# Test files
# - tests/ProfileScreen.test.js    → Special status display
# - tests/SpecialBadge.test.js     → Badge rendering, progress bar
```

### E2E Testing Checklist

- [ ] Register with strong password validation
- [ ] Cannot register with duplicate email
- [ ] Login with correct/incorrect credentials
- [ ] Offline cart persists
- [ ] Create order and checkout
- [ ] Admin sets order to "delivered"
- [ ] User's totalOrders increments
- [ ] specialStatus unlocks at 5 orders
- [ ] Profile shows badge + toast
- [ ] Refresh app and status persists
- [ ] Order history visible

## Deployment

### Docker (Local Development)

```bash
cd backend
docker-compose up --build

# Services
# - Backend: http://localhost:5000
# - MongoDB: mongodb://localhost:27017
# - Mongo Express: http://localhost:8081
```

### Backend Deployment

**Render.com (Easy - Free tier available)**

1. Push to GitHub
2. Create Web Service on Render
3. Connect GitHub repo
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variables:
   - `MONGO_URI`: MongoDB Atlas connection
   - `JWT_SECRET`: Generate with `openssl rand -base64 32`
7. Deploy

**DigitalOcean App Platform**

1. Connect GitHub
2. Build: `npm install`
3. Run: `npm start`
4. Add MongoDB managed database
5. Configure env vars
6. Deploy

**Heroku**
```bash
heroku login
heroku create restaurant-api-prod
heroku config:set MONGO_URI=mongodb+srv://...
heroku config:set JWT_SECRET=...
git push heroku main
```

### Mobile App Deployment

**iOS App Store (with EAS)**
```bash
npm install -g eas-cli
eas build --platform ios
# Upload to App Store Connect
```

**Google Play (with EAS)**
```bash
eas build --platform android
# Upload to Google Play Console
```

## Security Checklist

- [x] JWT tokens with expiration (30 days)
- [x] bcrypt password hashing (10 rounds)
- [x] Strong password validation
- [x] Protected admin endpoints
- [x] Rate limiting (100 req/15 min)
- [ ] HTTPS/TLS in production
- [ ] JWT secret rotation
- [ ] Webhook signature validation
- [ ] CORS whitelist for mobile app
- [ ] Database encryption at rest
- [ ] Audit logging for admin actions

## Operations Manual

### Daily Operations

**Check Backend Health**
```bash
curl http://localhost:5000/api/health
# Response: { "success": true, "message": "API is healthy" }
```

**Monitor Database**
```bash
# Via Mongo Express at http://localhost:8081
# Or mongostat
mongostat --uri "mongodb://admin:password123@localhost:27017"
```

**View Recent Orders**
```bash
curl http://localhost:5000/api/admin/orders \
  -H "Authorization: Bearer <admin_token>"
```

### Troubleshooting

**Backend won't start**
```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm start
```

**MongoDB connection fails**
```bash
# Check if MongoDB is running
docker ps | grep mongodb

# Restart
docker-compose restart mongodb
```

**Mobile app shows 401**
- Token expired → User will be logged out automatically
- Check backend /api/auth/profile works with token

**Special user not unlocking**
- Verify order status changed to "delivered"
- Check user.totalOrders incremented in database
- Refresh profile on mobile app

## FAQ

**Q: Can I use this for production?**
A: Yes. It's production-ready with proper error handling, validation, and tests. Add HTTPS, secure JWT rotation, and database encryption before going live.

**Q: How do I switch from mock payment to Stripe?**
A: Replace mock payment method in orderController.js with Stripe Payment Intents. See Stripe docs for integration.

**Q: How do I add more special perks at different tiers?**
A: Add `specialTier` field to User model (0=none, 1=basic, 2=gold, etc.) and increment tier based on totalOrders.

**Q: Can I run on Windows?**
A: Yes. Docker handles OS differences. Use PowerShell terminal as shown in examples.

**Q: How do I backup the database?**
A: MongoDB Atlas has automatic daily backups. For local MongoDB, use: `mongodump --uri "..." --out ./backup`

## Support

For issues, check:
1. Backend logs: `docker-compose logs -f backend`
2. Frontend console: Expo app developer menu
3. Database: `docker exec restaurant_mongodb mongosh`

---

**Happy coding! 🚀 Built for mobile-first food ordering.**
