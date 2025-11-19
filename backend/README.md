# 🍽️ Restaurant API - Backend

Production-ready REST API for a mobile-first restaurant ordering application built with Node.js, Express, and MongoDB.

## Features

- 🔐 **JWT Authentication** with bcrypt password hashing
- 🍔 **Menu Management** with categories and items
- 🛒 **Order Management** with real-time status updates
- ⭐ **Special User Logic** - unlock loyalty status at 5 delivered orders
- 👨‍💼 **Admin Endpoints** for order status and inventory management
- 📦 **Docker & Docker Compose** for containerized deployment
- 🧪 **Jest & Supertest** for comprehensive testing
- 🔍 **Input Validation** and strong password requirements
- 📊 **MongoDB with Mongoose** ORM

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT + bcryptjs
- **Testing**: Jest + Supertest
- **Container**: Docker & Docker Compose

## Getting Started

### Prerequisites

- Node.js 18+ or Docker
- MongoDB Atlas account (for cloud) or local MongoDB
- npm or yarn

### Installation

1. **Clone and install**
```bash
cd backend
npm install
```

2. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

3. **Start development server**
```bash
npm run dev
```

Server will be running on `http://localhost:5000`

## Docker Setup

### Option 1: Docker Compose (Recommended for local development)

```bash
docker-compose up --build
```

This starts:
- Backend API on `http://localhost:5000`
- MongoDB on `mongodb://localhost:27017`
- Mongo Express UI on `http://localhost:8081` (optional admin UI)

### Option 2: Standalone Docker

```bash
docker build -t restaurant-api .
docker run -p 5000:5000 -e MONGO_URI=mongodb://... -e JWT_SECRET=your_secret restaurant-api
```

## Database Setup

### Seed Demo Data

The seed script creates categories, menu items, and a demo user (4 orders away from special status):

```bash
npm run seed
```

**Credentials after seeding:**
- Admin: `admin@restaurant.com` / `Admin@123456`
- Customer: `demo@example.com` / `Password123!`

### Reconciliation Script

For migrating historical data, reconcile delivered orders:

```bash
npm run reconcile
```

This counts delivered orders per user and updates `totalOrders` and `specialStatus`.

## API Reference

### Authentication Endpoints

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGc...",
  "user": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "totalOrders": 0,
    "specialStatus": false
  }
}
```

**Password Requirements:**
- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one number (0-9)
- At least one special character (@$!%*?&)

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

**Response includes `totalOrders` and `specialStatus`**

### Menu Endpoints (Public)

#### Get Categories
```http
GET /api/menu/categories
```

#### Get Items
```http
GET /api/menu/items?categoryId=<id>
```

#### Get Item Detail
```http
GET /api/menu/items/<itemId>
```

### Order Endpoints (Protected)

#### Create Order
```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [
    {
      "itemId": "...",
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
```

#### Get User Orders
```http
GET /api/orders
Authorization: Bearer <token>
```

#### Get Order Detail
```http
GET /api/orders/<orderId>
Authorization: Bearer <token>
```

### Admin Endpoints (Protected - Admin Only)

#### Update Order Status
```http
PUT /api/admin/orders/<orderId>/status
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "status": "delivered"
}
```

**Valid statuses:** `pending`, `confirmed`, `preparing`, `ready`, `out_for_delivery`, `delivered`, `cancelled`

**CRITICAL**: When transitioning to `delivered`, the system:
1. Increments user's `totalOrders`
2. Checks if user should unlock special status (totalOrders >= 5)
3. Sets `specialStatus = true` and `specialUnlockedAt` if threshold reached

#### Get All Orders
```http
GET /api/admin/orders?status=delivered&page=1&limit=20
Authorization: Bearer <admin_token>
```

#### Update Item Availability
```http
PUT /api/admin/items/<itemId>/availability
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "available": false
}
```

#### Create Category
```http
POST /api/admin/categories
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Appetizers",
  "description": "Starters and appetizers",
  "image": "https://...",
  "order": 1
}
```

#### Create Item
```http
POST /api/admin/items
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Caesar Salad",
  "description": "Fresh romaine with parmesan",
  "price": 9.99,
  "categoryId": "...",
  "images": [{ "url": "https://..." }],
  "modifiers": [],
  "preparationTime": 10,
  "isVegetarian": true,
  "isSpicy": false
}
```

## Special User Business Logic

A user becomes a "Special User" when they have completed 5 or more delivered orders.

### Backend Implementation

1. **Tracking**: User model includes:
   - `totalOrders` (Number): Count of delivered orders
   - `specialStatus` (Boolean): Whether user is special
   - `specialUnlockedAt` (Date): When special status was unlocked

2. **Transition Logic** (in `adminController.updateOrderStatus`):
   ```javascript
   // Only when transitioning TO 'delivered' (not already delivered)
   if (previousStatus !== 'delivered' && status === 'delivered') {
     user.totalOrders += 1;
     if (user.totalOrders >= 5 && !user.specialStatus) {
       user.specialStatus = true;
       user.specialUnlockedAt = new Date();
     }
   }
   ```

3. **Safety**: 
   - State transition check prevents double-counting
   - Only server-side (admin endpoint) can set status to delivered
   - Reconciliation script validates historical data

### Testing

```bash
npm test
```

Runs Jest test suite including:
- Auth registration/login validation
- Password strength checking
- Order creation
- **Special user unlock flow**
- Double-counting prevention
- Admin authorization

## Configuration

### Environment Variables

```bash
# Database
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/restaurant

# JWT
JWT_SECRET=generate_with: openssl rand -base64 32

# Server
PORT=5000
NODE_ENV=development

# Admin (for seed)
ADMIN_EMAIL=admin@restaurant.com
ADMIN_PASSWORD=Admin@123456
```

### Linting & Formatting

```bash
npm run lint        # Check code style
npm run lint:fix    # Auto-fix issues
npm run format      # Prettier format
```

## Deployment

### Render.com (Free Tier)

1. Push to GitHub
2. Create new Web Service on Render
3. Set environment variables
4. Deploy

### DigitalOcean App Platform

1. Connect GitHub repo
2. Configure:
   - Build: `npm install`
   - Start: `npm start`
   - Port: 5000
3. Add MongoDB (managed database)

### Heroku

```bash
heroku login
heroku create restaurant-api
heroku config:set MONGO_URI=... JWT_SECRET=...
git push heroku main
```

## Security Considerations

### Current Production-Ready
- ✅ JWT token expiration (30 days)
- ✅ bcrypt password hashing (salt rounds: 10)
- ✅ Protected admin endpoints
- ✅ Input validation
- ✅ State transition checks for special user logic

### Recommended Hardening
- 🔒 **Rate Limiting**: Already implemented (100 requests/15 min per IP)
- 🔒 **HTTPS/TLS**: Enable in production
- 🔒 **JWT Secret Rotation**: Implement quarterly rotation
- 🔒 **Webhook Signature Validation**: For third-party delivery updates
- 🔒 **CORS Whitelist**: Restrict to specific mobile app domains
- 🔒 **API Key Management**: For admin operations
- 🔒 **Database Encryption**: MongoDB Enterprise or use encrypted volumes
- 🔒 **Audit Logging**: Track admin status changes
- 🔒 **Payment PCI Compliance**: Use Stripe tokenization (not implemented)

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
- Ensure MongoDB is running: `docker-compose up mongodb`
- Or use MongoDB Atlas cloud URI

### JWT Token Expired
- Frontend should refresh automatically
- Max token lifetime: 30 days
- Add refresh token endpoint if needed

### Duplicate Email Error (409)
- Email is unique constraint
- Clear test data or use new email

## Project Structure

```
backend/
├── models/              # Mongoose schemas
│   ├── User.js
│   ├── Category.js
│   ├── Item.js
│   └── Order.js
├── controllers/         # Business logic
│   ├── authController.js
│   ├── menuController.js
│   ├── orderController.js
│   └── adminController.js
├── routes/             # API routes
│   ├── auth.js
│   ├── menu.js
│   ├── orders.js
│   └── admin.js
├── middleware/         # Express middleware
│   ├── auth.js
│   └── errorHandler.js
├── utils/             # Helpers
│   └── helpers.js
├── scripts/           # Database scripts
│   ├── seedDemo.js
│   └── reconcileUsers.js
├── tests/             # Jest test files
│   ├── auth.test.js
│   └── orders.test.js
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── server.js          # Entry point
```

## License

MIT

---

**Built with ❤️ for mobile-first food ordering**
