# 🔌 API Reference & Testing

## Base URL
- **Local:** `http://localhost:5000`
- **Production:** `https://your-api-domain.com`

---

## Authentication Endpoints

### 1. Register

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123!"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer",
    "totalOrders": 0,
    "specialStatus": false
  }
}
```

**Error (409):**
```json
{
  "success": false,
  "message": "A user with email john@example.com already exists. Please try a different email or login instead."
}
```

---

### 2. Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "Password123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer",
    "totalOrders": 4,
    "specialStatus": false,
    "specialUnlockedAt": null
  }
}
```

**Error (429 - Rate Limited):**
```json
{
  "success": false,
  "message": "Too many failed login attempts. Try again in 298 seconds."
}
```

---

### 3. Get Profile

```http
GET /api/auth/profile
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer",
    "totalOrders": 4,
    "specialStatus": false,
    "addresses": [
      {
        "_id": "addr_id",
        "label": "Home",
        "street": "123 Main St",
        "city": "NYC",
        "postalCode": "10001",
        "isDefault": true
      }
    ]
  }
}
```

---

### 4. Forgot Password

```http
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "john@example.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "If that email exists, a reset link has been sent"
}
```

*(Always returns success even if email doesn't exist, for security)*

---

### 5. Reset Password

```http
POST /api/auth/reset-password
Content-Type: application/json

{
  "token": "reset_token_from_email",
  "password": "NewPassword123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password has been reset successfully"
}
```

**Error (400):**
```json
{
  "success": false,
  "message": "Invalid or expired reset token"
}
```

---

## Menu Endpoints (Public - No Auth Required)

### 6. Get Categories

```http
GET /api/menu/categories
```

**Response (200):**
```json
{
  "success": true,
  "count": 6,
  "categories": [
    {
      "_id": "cat_id",
      "name": "Burgers",
      "slug": "burgers",
      "description": "Delicious burgers",
      "image": "https://unsplash.com/...",
      "order": 1
    }
  ]
}
```

---

### 7. Get Items (with optional category filter)

```http
GET /api/menu/items?categoryId=cat_id
```

**Response (200):**
```json
{
  "success": true,
  "count": 3,
  "items": [
    {
      "_id": "item_id",
      "name": "Classic Burger",
      "description": "100% beef patty...",
      "price": 12.99,
      "images": ["https://..."],
      "categoryId": "cat_id",
      "available": true,
      "isVegetarian": false,
      "isSpicy": false,
      "preparationTime": 15,
      "rating": 4.5
    }
  ]
}
```

---

## Order Endpoints

### 8. Create Order

```http
POST /api/orders
Authorization: Bearer {token}
Content-Type: application/json

{
  "items": [
    {
      "itemId": "item_id",
      "quantity": 2,
      "modifiers": {
        "size": { "label": "Large", "price": 2.00 },
        "extra_toppings": { "label": "Bacon", "price": 1.50 }
      }
    }
  ],
  "address": {
    "street": "123 Main St",
    "city": "NYC",
    "postalCode": "10001",
    "instructions": "Leave at door"
  },
  "paymentToken": "mock_token",
  "paymentOnDelivery": true
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Order created successfully",
  "order": {
    "_id": "order_id",
    "userId": "user_id",
    "items": [
      {
        "itemId": "item_id",
        "name": "Classic Burger",
        "quantity": 2,
        "price": 12.99
      }
    ],
    "subtotal": 25.98,
    "tax": 2.60,
    "deliveryFee": 4.99,
    "total": 33.57,
    "status": "confirmed",
    "paymentOnDelivery": true,
    "paymentInfo": {
      "method": "cod"
    },
    "estimatedDelivery": "2025-11-19T15:45:00.000Z",
    "createdAt": "2025-11-19T15:00:00.000Z"
  }
}
```

---

### 9. Get User Orders

```http
GET /api/orders
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "count": 5,
  "orders": [
    {
      "_id": "order_id",
      "status": "delivered",
      "total": 33.57,
      "createdAt": "2025-11-19T15:00:00.000Z",
      "items": [...]
    }
  ]
}
```

---

### 10. Get Order Detail

```http
GET /api/orders/order_id
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "order": {
    "_id": "order_id",
    "userId": "user_id",
    "items": [...],
    "status": "ready_for_collection",
    "readyForCollection": true,
    "paymentOnDelivery": true,
    "auditLogs": [
      {
        "action": "order_created",
        "by": "user_id",
        "ip": "192.168.1.1",
        "createdAt": "2025-11-19T15:00:00.000Z"
      }
    ]
  }
}
```

---

## Admin Endpoints (Requires admin role)

### 11. Get All Orders

```http
GET /api/admin/orders?status=pending&page=1&limit=20
Authorization: Bearer {admin_token}
```

**Response (200):**
```json
{
  "success": true,
  "count": 15,
  "total": 150,
  "pages": 8,
  "page": 1,
  "orders": [...]
}
```

---

### 12. Update Order Status

```http
PUT /api/admin/orders/order_id/status
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "status": "ready_for_collection"
}
```

**Valid Statuses:**
- `pending` → Received, processing
- `confirmed` → Confirmed by restaurant
- `preparing` → Being prepared
- `ready_for_collection` → Ready for pickup
- `ready` → Alternate ready status
- `out_for_delivery` → Out for delivery
- `delivered` → Delivered (triggers special user check)
- `cancelled` → Order cancelled

**Response (200):**
```json
{
  "success": true,
  "message": "Order status updated successfully",
  "order": {
    "_id": "order_id",
    "status": "ready_for_collection",
    "readyForCollection": true
  },
  "specialStatusUnlocked": true,
  "totalOrders": 5,
  "specialStatus": true
}
```

*(If order reached 5 deliveries, user is promoted to special customer and email is sent)*

---

### 13. Send Special Customer Emails

```http
POST /api/admin/send-special-emails
Authorization: Bearer {admin_token}
```

**Response (200):**
```json
{
  "success": true,
  "count": 3,
  "results": [
    {
      "user": "customer1@example.com",
      "status": "sent"
    },
    {
      "user": "customer2@example.com",
      "status": "sent"
    },
    {
      "user": "customer3@example.com",
      "status": "error",
      "error": "Email service unavailable"
    }
  ]
}
```

---

### 14. Update Item Availability

```http
PUT /api/admin/items/item_id/availability
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "available": false
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Item availability updated",
  "item": {
    "_id": "item_id",
    "name": "Classic Burger",
    "available": false
  }
}
```

---

## Error Responses

### 400 - Bad Request
```json
{
  "success": false,
  "message": "Please provide email and password"
}
```

### 401 - Unauthorized
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

### 403 - Forbidden
```json
{
  "success": false,
  "message": "Not authorized to view this order"
}
```

### 404 - Not Found
```json
{
  "success": false,
  "message": "Order not found"
}
```

### 429 - Too Many Requests
```json
{
  "success": false,
  "message": "Too many failed login attempts. Try again in 298 seconds."
}
```

### 500 - Server Error
```json
{
  "success": false,
  "message": "Error updating order status"
}
```

---

## cURL Examples

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Password123!"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Password123!"
  }' | jq .token
```

### Create Order
```bash
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"Password123!"}' | jq -r .token)

curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [{"itemId":"item_id","quantity":1}],
    "address": {"street":"123 Main St","city":"NYC","postalCode":"10001"},
    "paymentToken": "mock",
    "paymentOnDelivery": true
  }'
```

### Update Order to Ready
```bash
ADMIN_TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@restaurant.com","password":"Admin@123456"}' | jq -r .token)

curl -X PUT http://localhost:5000/api/admin/orders/order_id/status \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"ready_for_collection"}'
```

### Send Special Emails
```bash
curl -X POST http://localhost:5000/api/admin/send-special-emails \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

---

## Postman Collection Import

Save as `postman-collection.json` and import into Postman:

```json
{
  "info": {
    "name": "Restaurant API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Register",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/auth/register",
        "body": {
          "mode": "raw",
          "raw": "{\"name\":\"John\",\"email\":\"john@example.com\",\"password\":\"Password123!\"}"
        }
      }
    }
  ]
}
```

Set `{{baseUrl}}` variable to `http://localhost:5000` or production URL.

