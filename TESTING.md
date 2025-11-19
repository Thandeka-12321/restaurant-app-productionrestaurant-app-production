# 🧪 Testing & Deployment Guide

## Local Testing with Docker

### Prerequisites
- Docker Desktop installed and running
- MongoDB and Redis will run in containers
- Backend will auto-install dependencies via Docker

### Step 1: Start Services with Docker Compose

```powershell
cd backend
docker-compose up --build
```

**Wait for all services to be healthy:**
- MongoDB: `restaurant_mongodb` → healthy
- Redis: `restaurant_redis` → healthy
- Backend: `restaurant_api` → listening on port 5000

**Services running:**
- API: http://localhost:5000
- Mongo Express (admin UI): http://localhost:8081
- MongoDB: localhost:27017
- Redis: localhost:6379

### Step 2: Seed Demo Data

In a new terminal:

```powershell
cd backend
npm run seed
```

This creates:
- Demo user: `demo@example.com` / `Password123!` (4 orders, ready to unlock special status)
- Admin user: `admin@restaurant.com` / `Admin@123456`
- 6 categories and 8 menu items

---

## Manual Test Procedures

### Test 1: Login Rate Limiting (IP Blocking after 5 attempts)

**Objective:** Verify IP is blocked after 5 failed login attempts for 5 minutes.

**Steps:**

1. Attempt login 6 times with wrong password:

```powershell
$email = "demo@example.com"
$wrongPass = "wrongpassword"

for ($i = 1; $i -le 6; $i++) {
    $body = @{email=$email; password=$wrongPass} | ConvertTo-Json
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
        -Method Post -ContentType "application/json" -Body $body
    Write-Host "Attempt $i - Status: $($response.StatusCode)"
}
```

**Expected Results:**
- Attempts 1-5: `401 Unauthorized` (invalid credentials)
- Attempt 6: `429 Too Many Requests` (IP blocked)
- Response includes: `"Too many failed login attempts. Try again in X seconds."`

**Verify in Audit Log:**
```powershell
# In MongoDB (Mongo Express or mongosh):
db.audits.find({action: "login_failed"})
```

---

### Test 2: Password Reset Flow

**Objective:** User can reset forgotten password via email token.

**Steps:**

1. Request password reset:

```powershell
$body = @{email="demo@example.com"} | ConvertTo-Json
$response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/forgot-password" `
    -Method Post -ContentType "application/json" -Body $body
Write-Host $response.Content
```

**Expected:** `200 OK` with message `"If that email exists, a reset link has been sent"`

2. Check Ethereal preview (if using dev SMTP):
   - Look in browser console or check nodemail response for preview URL
   - Extract reset token from URL: `/reset-password?token=xxxxx`

3. Reset password:

```powershell
$token = "extracted_token_from_email"
$newPassword = "NewPassword123!"
$body = @{token=$token; password=$newPassword} | ConvertTo-Json
$response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/reset-password" `
    -Method Post -ContentType "application/json" -Body $body
Write-Host $response.Content
```

**Expected:** `200 OK` with `"Password has been reset successfully"`

4. Login with new password:

```powershell
$body = @{email="demo@example.com"; password="NewPassword123!"} | ConvertTo-Json
$response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
    -Method Post -ContentType "application/json" -Body $body
$token = ($response.Content | ConvertFrom-Json).token
Write-Host "Login successful, token: $token"
```

---

### Test 3: Special Customer Email Broadcast

**Objective:** Admin can trigger emails to all users with 5+ delivered orders.

**Steps:**

1. Get admin token:

```powershell
$body = @{email="admin@restaurant.com"; password="Admin@123456"} | ConvertTo-Json
$response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
    -Method Post -ContentType "application/json" -Body $body
$adminToken = ($response.Content | ConvertFrom-Json).token
Write-Host "Admin token: $adminToken"
```

2. Create a test user with 5 orders (or update existing demo user):

```powershell
# In MongoDB:
db.users.updateOne(
  {email: "demo@example.com"},
  {$set: {totalOrders: 5}}
)
```

3. Trigger special email broadcast:

```powershell
$headers = @{Authorization="Bearer $adminToken"}
$response = Invoke-WebRequest -Uri "http://localhost:5000/api/admin/send-special-emails" `
    -Method Post -ContentType "application/json" -Headers $headers
Write-Host ($response.Content | ConvertFrom-Json)
```

**Expected:** 
```json
{
  "success": true,
  "count": 1,
  "results": [
    {
      "user": "demo@example.com",
      "status": "sent"
    }
  ]
}
```

**Verify in Audit Log:**
```powershell
db.audits.find({action: "special_email_sent_admin"})
```

---

### Test 4: Order Creation with Payment-on-Delivery

**Objective:** User can create order with COD flag, no immediate payment.

**Steps:**

1. Get customer token:

```powershell
$body = @{email="demo@example.com"; password="Password123!"} | ConvertTo-Json
$response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
    -Method Post -ContentType "application/json" -Body $body
$custToken = ($response.Content | ConvertFrom-Json).token
```

2. Get menu items:

```powershell
$headers = @{Authorization="Bearer $custToken"}
$response = Invoke-WebRequest -Uri "http://localhost:5000/api/menu/items" `
    -Method Get -Headers $headers
$items = ($response.Content | ConvertFrom-Json).items
$itemId = $items[0]._id
Write-Host "Item ID: $itemId"
```

3. Create order with COD:

```powershell
$body = @{
    items = @(@{itemId=$itemId; quantity=2})
    address = @{street="123 Main St"; city="NYC"; postalCode="10001"; instructions="Leave at door"}
    paymentOnDelivery = $true
    paymentToken = "dummy_token"
} | ConvertTo-Json
$response = Invoke-WebRequest -Uri "http://localhost:5000/api/orders" `
    -Method Post -ContentType "application/json" -Headers $headers -Body $body
$order = $response.Content | ConvertFrom-Json
Write-Host "Order created: $($order.order._id)"
```

**Expected:**
- `201 Created`
- `order.paymentOnDelivery = true`
- `order.paymentInfo.method = "cod"`
- No immediate charge recorded

**Verify in MongoDB:**
```powershell
db.orders.findOne({_id: ObjectId("order_id_from_response")})
# Should show paymentOnDelivery: true, payment.method: "cod"
```

---

### Test 5: Order "Ready for Collection" Status

**Objective:** Admin updates order to "ready", customer sees green alert.

**Steps:**

1. Create an order (see Test 4)

2. Admin updates status to "ready_for_collection":

```powershell
$orderId = "order_id_from_test_4"
$body = @{status="ready_for_collection"} | ConvertTo-Json
$headers = @{Authorization="Bearer $adminToken"}
$response = Invoke-WebRequest -Uri "http://localhost:5000/api/admin/orders/$orderId/status" `
    -Method Put -ContentType "application/json" -Headers $headers -Body $body
Write-Host ($response.Content | ConvertFrom-Json)
```

**Expected:** `200 OK` with updated order showing `status: "ready_for_collection"`

3. Customer sees order status via mobile app:
   - Green alert: "✅ Your order is ready!"
   - "Please come to the restaurant to collect your order."

---

### Test 6: Order Audit Trail

**Objective:** All order events are logged for compliance.

**Steps:**

1. Check audit log:

```powershell
db.audits.find({collectionName: "Order"})
```

**Expected Events:**
- `order_created` — when order placed
- `order_status_updated` — when status changed
- `special_email_sent` — when special status unlocked

---

## Running Jest Tests

### Prerequisites

```powershell
cd backend
npm install
```

### Run all tests:

```powershell
$env:MONGO_URI="mongodb://admin:password123@localhost:27017/restaurant?authSource=admin"
$env:REDIS_URL="redis://localhost:6379"
npm test
```

### Run specific test:

```powershell
npm test -- security.test.js
npm test -- passwordReset.test.js
npm test -- specialEmail.test.js
```

**Test files:**
- `tests/auth.test.js` — register, login, duplicate email
- `tests/security.test.js` — rate limiting, password reset
- `tests/passwordReset.test.js` — forgot/reset flow with mocked email
- `tests/specialEmail.test.js` — admin broadcast to qualifying users
- `tests/orders.test.js` — order creation, special status unlock

---

## Postman / cURL Commands

### 1. Register

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Password123!"
  }'
```

### 2. Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@example.com",
    "password": "Password123!"
  }'
```

### 3. Forgot Password

```bash
curl -X POST http://localhost:5000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email": "demo@example.com"}'
```

### 4. Reset Password

```bash
curl -X POST http://localhost:5000/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "token": "reset_token_from_email",
    "password": "NewPassword123!"
  }'
```

### 5. Get Profile

```bash
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer $TOKEN"
```

### 6. Create Order (with COD)

```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [{"itemId": "item_id", "quantity": 2}],
    "address": {
      "street": "123 Main St",
      "city": "NYC",
      "postalCode": "10001"
    },
    "paymentOnDelivery": true,
    "paymentToken": "dummy"
  }'
```

### 7. Update Order Status (Admin)

```bash
curl -X PUT http://localhost:5000/api/admin/orders/order_id/status \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "ready_for_collection"}'
```

### 8. Send Special Emails (Admin)

```bash
curl -X POST http://localhost:5000/api/admin/send-special-emails \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

---

## Checklist

- [ ] Docker services start without errors
- [ ] Seed data created successfully
- [ ] Login rate limiting blocks after 5 attempts
- [ ] Password reset flow works end-to-end
- [ ] Special email broadcast sends to qualifying users
- [ ] COD orders created with correct payment method
- [ ] Order status updates to "ready for collection"
- [ ] Audit logs record all events
- [ ] Jest tests pass (npm test)
- [ ] Mobile app connects and displays order status
- [ ] All endpoints respond with proper auth headers

---

## Troubleshooting

**MongoDB connection fails:**
```powershell
# Check if MongoDB container is running
docker ps | grep restaurant_mongodb
# Check logs
docker logs restaurant_mongodb
```

**Redis connection fails:**
```powershell
# Check if Redis container is running
docker ps | grep restaurant_redis
# Test connection
redis-cli -h localhost ping  # should return PONG
```

**Email not sending:**
- Check SMTP env vars in .env
- If empty, will use Ethereal preview (check response URL)
- For real SMTP, use Gmail app password: https://myaccount.google.com/apppasswords

**Tests fail:**
- Ensure MongoDB is running: `docker ps | grep mongodb`
- Clear test DB: `mongo mongodb://admin:password123@localhost:27017/restaurant?authSource=admin`
- Run single test with verbose: `npm test -- security.test.js --verbose`

