# 🧪 QA Checklist - Restaurant Ordering App

Complete end-to-end quality assurance checklist for manual and automated testing.

## Prerequisites

- Backend running: `docker-compose up` (or `npm run dev`)
- Database seeded: `npm run seed` in backend
- Mobile app running: `npm start` in mobile-app

## Test Users

```
Admin:
- Email: admin@restaurant.com
- Password: Admin@123456

Demo Customer (4 orders, unlock on 5th):
- Email: demo@example.com
- Password: Password123!
```

---

## 1. Authentication & Registration

### Register - Happy Path
- [ ] **Test Case:** User registers with valid strong password
  - **Steps:**
    1. Navigate to Register screen
    2. Enter name: "QA Test User"
    3. Enter email: "qatest-{timestamp}@example.com"
    4. Enter password: "TestPass123!"
    5. Confirm password
    6. Tap "Create Account"
  - **Expected:** User is created, logged in automatically, redirected to home
  - **Result:** ✅ / ❌

### Register - Email Validation
- [ ] **Test Case:** Cannot register with invalid email
  - **Steps:**
    1. Enter name: "Test"
    2. Enter email: "invalid-email"
    3. Password: "TestPass123!"
  - **Expected:** Error: "Please enter a valid email"
  - **Result:** ✅ / ❌

### Register - Duplicate Email
- [ ] **Test Case:** Cannot register with existing email
  - **Steps:**
    1. Register first user with demo+1@example.com
    2. Try registering again with same email
  - **Expected:** Error: "A user with email demo+1@example.com already exists"
  - **Result:** ✅ / ❌

### Register - Weak Password
- [ ] **Test Case:** Password must meet all requirements
  - **Test each requirement:**
    - [ ] "Password123" (no special char) → ❌ Error shown
    - [ ] "password123!" (no uppercase) → ❌ Error shown
    - [ ] "PASSWORD123!" (no lowercase) → ❌ Error shown
    - [ ] "Pass1!" (only 6 chars) → ❌ Error shown
    - [ ] "Password@123" → ✅ Accepted
  - **Result:** ✅ / ❌

### Register - Password Requirements Display
- [ ] **Test Case:** Visual indicators show password requirements in real-time
  - **Steps:**
    1. Focus on password field
    2. Type password character by character
  - **Expected:**
    - ✅ Green check when requirement met
    - ❌ Red X when requirement not met
    - Updates in real-time
  - **Result:** ✅ / ❌

### Login - Happy Path
- [ ] **Test Case:** User can login with correct credentials
  - **Steps:**
    1. Navigate to Login
    2. Email: demo@example.com
    3. Password: Password123!
    4. Tap "Login"
  - **Expected:** Logged in, redirected to home
  - **Result:** ✅ / ❌

### Login - Invalid Credentials
- [ ] **Test Case:** Login fails with wrong password
  - **Steps:**
    1. Email: demo@example.com
    2. Password: WrongPassword123!
  - **Expected:** Error: "Invalid email or password"
  - **Result:** ✅ / ❌

### Login - Non-existent User
- [ ] **Test Case:** Login fails for non-existent email
  - **Steps:**
    1. Email: nonexistent@example.com
    2. Password: Password123!
  - **Expected:** Error: "Invalid email or password"
  - **Result:** ✅ / ❌

### Token Persistence
- [ ] **Test Case:** Auth token persists across app restarts
  - **Steps:**
    1. Login as demo user
    2. Close app completely
    3. Reopen app
  - **Expected:** Still logged in, no need to re-login
  - **Result:** ✅ / ❌

---

## 2. Menu & Browsing (Public)

### Browse Categories
- [ ] **Test Case:** View all menu categories without login
  - **Steps:**
    1. Don't login, stay on login screen
    2. Or logout from profile
    3. See if categories visible
  - **Expected:** At least 6 categories visible (Burgers, Pizza, Salads, Pasta, Desserts, Beverages)
  - **Result:** ✅ / ❌

### Browse Items by Category
- [ ] **Test Case:** View items filtered by category
  - **Steps:**
    1. Tap "Burgers" category
    2. See items list
  - **Expected:** 2 burger items displayed with images
  - **Result:** ✅ / ❌

### Item Detail
- [ ] **Test Case:** View item detail and modifiers
  - **Steps:**
    1. Tap on "Classic Cheeseburger"
    2. See name, description, price, image, modifiers
  - **Expected:**
    - Name: "Classic Cheeseburger"
    - Price: $12.99
    - Modifiers: Cheese (radio), Extra Toppings (checkbox)
  - **Result:** ✅ / ❌

---

## 3. Cart Management

### Add to Cart (Without Login)
- [ ] **Test Case:** Cannot add to cart without authentication
  - **Steps:**
    1. NOT logged in
    2. Try to tap "Add to Cart" button
  - **Expected:** Prompt to login/register
  - **Result:** ✅ / ❌

### Add to Cart (With Login)
- [ ] **Test Case:** Add item to cart as authenticated user
  - **Steps:**
    1. Login as demo@example.com
    2. Navigate to Burgers
    3. Tap "Classic Cheeseburger" → "Add to Cart"
  - **Expected:**
    - Item added (toast: "Added to cart")
    - Cart count updates
    - Item appears in cart
  - **Result:** ✅ / ❌

### Offline Cart Persistence
- [ ] **Test Case:** Cart persists across app restarts
  - **Steps:**
    1. Add 3 items to cart
    2. Verify cart shows 3 items
    3. Close app
    4. Reopen app
  - **Expected:** Cart still contains all 3 items
  - **Result:** ✅ / ❌

### Update Quantity
- [ ] **Test Case:** Update item quantity in cart
  - **Steps:**
    1. Add item to cart
    2. In cart, increase quantity to 3
    3. Check total updates
  - **Expected:**
    - Quantity changes
    - Total recalculates correctly
  - **Result:** ✅ / ❌

### Remove from Cart
- [ ] **Test Case:** Remove item from cart
  - **Steps:**
    1. Add item to cart
    2. Tap remove/delete icon
  - **Expected:** Item removed, total recalculates
  - **Result:** ✅ / ❌

### Cart Totals Calculation
- [ ] **Test Case:** Verify cart math
  - **Steps:**
    1. Add item: $10
    2. Add item: $20
    3. Check totals
  - **Expected:**
    - Subtotal: $30
    - Tax (10%): $3.00
    - Delivery (if < $50): $4.99
    - Total: $37.99
  - **Result:** ✅ / ❌

---

## 4. Checkout & Orders

### Checkout Flow
- [ ] **Test Case:** Complete checkout with mock payment
  - **Steps:**
    1. Add 2 items to cart
    2. Tap "Checkout"
    3. Select/confirm delivery address
    4. Enter payment token: "mock_token"
    5. Confirm order
  - **Expected:**
    - Order created
    - Order confirmation screen
    - Order appears in history
  - **Result:** ✅ / ❌

### Order Confirmation
- [ ] **Test Case:** Order confirmation screen displays correctly
  - **Steps:**
    1. Complete checkout
    2. View confirmation
  - **Expected:**
    - Shows order ID
    - Lists all items
    - Shows total price
    - Estimated delivery time
    - Order status: "Confirmed"
  - **Result:** ✅ / ❌

### Order History
- [ ] **Test Case:** View all user orders
  - **Steps:**
    1. Navigate to Orders tab
    2. See list of all orders
  - **Expected:**
    - Multiple orders listed
    - Newest first
    - Shows status and date
    - Can tap to view details
  - **Result:** ✅ / ❌

### Order Status Tracking
- [ ] **Test Case:** Order status is visible and updates
  - **Steps:**
    1. View order in history
    2. See current status
    3. Admin updates status
  - **Expected:**
    - Status displayed with icon and color
    - Updates when admin changes it
  - **Result:** ✅ / ❌

---

## 5. Special User - Core Business Logic

### Prerequisites for Special User Testing
- Demo user created with totalOrders: 4
- Demo user NOT yet special (specialStatus: false)
- Run: `npm run seed` to create this user

### Step 1: Verify Demo User Setup
```bash
# Check demo user in database
mongosh --authenticationDatabase admin -u admin -p password123
use restaurant
db.users.findOne({ email: "demo@example.com" })

# Should show:
# {
#   _id: ObjectId(...),
#   email: "demo@example.com",
#   totalOrders: 4,
#   specialStatus: false,
#   specialUnlockedAt: null,
#   addresses: [...]
# }
```

### Special User Unlock - Full E2E Test
- [ ] **Test Case:** User unlocks special status at 5th delivered order
  
  **Part 1: Prepare**
  - [ ] Seed database: `cd backend && npm run seed`
  - [ ] Backend running: `docker-compose up`
  - [ ] Mobile app running: `npm start`
  - [ ] Verify demo user has totalOrders: 4 in database

  **Part 2: Create Final Order**
  - [ ] Login as: demo@example.com / Password123!
  - [ ] Navigate to Profile → Check "Loyalty Progress" shows "4 of 5"
  - [ ] Go to Menu → Add any item to cart
  - [ ] Checkout with mock payment token
  - [ ] Confirm order creation
  - [ ] Note the Order ID

  **Part 3: Admin Transitions to Delivered**
  - [ ] Get Admin Token:
    ```bash
    curl -X POST http://localhost:5000/api/auth/login \
      -H "Content-Type: application/json" \
      -d '{"email":"admin@restaurant.com","password":"Admin@123456"}'
    # Copy the token
    ```

  - [ ] Update Order Status:
    ```bash
    curl -X PUT http://localhost:5000/api/admin/orders/{ORDER_ID}/status \
      -H "Authorization: Bearer {ADMIN_TOKEN}" \
      -H "Content-Type: application/json" \
      -d '{"status":"delivered"}'
    ```

  - [ ] Check Response:
    ```json
    {
      "success": true,
      "specialStatusUnlocked": true,
      "totalOrders": 5,
      "specialStatus": true
    }
    ```

  **Part 4: Verify Mobile UI Update**
  - [ ] Pull to refresh on Profile screen
  - [ ] Toast notification appears: "⭐ Special Customer!"
  - [ ] Profile shows:
    - [x] Special badge with star icon
    - [x] "⭐ Special Customer" banner
    - [x] Loyalty progress complete (5 of 5)
    - [x] "Enjoy exclusive rewards and perks!"
  - [ ] Badge has star icon (⭐) in orange/gold color

  **Part 5: Verify Database State**
  ```bash
  db.users.findOne({ email: "demo@example.com" })
  # Check:
  # - totalOrders: 5 ✅
  # - specialStatus: true ✅
  # - specialUnlockedAt: [date] ✅
  ```

  **Part 6: Verify Order Database**
  ```bash
  db.orders.findOne({ _id: ObjectId("{ORDER_ID}") })
  # Check:
  # - status: "delivered" ✅
  # - userId: [demo user id] ✅
  ```

  **Part 7: Test Idempotency (No Double-Counting)**
  - [ ] Admin tries to set same order to "delivered" again:
    ```bash
    curl -X PUT http://localhost:5000/api/admin/orders/{ORDER_ID}/status \
      -H "Authorization: Bearer {ADMIN_TOKEN}" \
      -H "Content-Type: application/json" \
      -d '{"status":"delivered"}'
    ```
  - [ ] Response shows:
    - `specialStatusUnlocked: false` (already unlocked)
    - `totalOrders: 5` (NOT incremented to 6)
  - [ ] Database confirms totalOrders still 5

  **Result:** ✅ / ❌

### Special User Toast Notification
- [ ] **Test Case:** Toast appears when unlocking
  - **Expected:**
    - Animated toast shows "⭐ Special Customer!"
    - Appears at top of screen
    - Auto-dismisses after 4 seconds
    - Styled with primary green background
  - **Result:** ✅ / ❌

### Special Status Persists Across Sessions
- [ ] **Test Case:** Special status remains after app restart
  - **Steps:**
    1. User unlocked special status
    2. Close app completely
    3. Reopen app
    4. Navigate to Profile
  - **Expected:**
    - Badge still shows
    - Status still marked special
    - totalOrders: 5
  - **Result:** ✅ / ❌

### Non-Delivered Orders Don't Count
- [ ] **Test Case:** Only delivered orders count toward special status
  - **Steps:**
    1. Create order and set to "preparing"
    2. Create another order and set to "cancelled"
    3. Check totalOrders
  - **Expected:**
    - totalOrders unchanged
    - specialStatus still false
  - **Result:** ✅ / ❌

---

## 6. Profile Screen

### Profile Display
- [ ] **Test Case:** Profile shows all user information
  - **Expected:**
    - User name displayed
    - Email displayed
    - Profile icon/avatar
    - Delivered orders count
    - Address count
    - Special status badge (if applicable)
  - **Result:** ✅ / ❌

### Addresses
- [ ] **Test Case:** Display saved addresses
  - **Expected:**
    - Lists all addresses
    - Shows label, street, city, postal code
    - "Default" badge on default address
  - **Result:** ✅ / ❌

### Logout
- [ ] **Test Case:** User can logout
  - **Steps:**
    1. Tap "Logout" button
    2. Confirm
  - **Expected:**
    - Logged out
    - Redirected to Login screen
    - Cart cleared
    - Token removed
  - **Result:** ✅ / ❌

---

## 7. Error Handling & Edge Cases

### Network Error
- [ ] **Test Case:** App handles network disconnection gracefully
  - **Steps:**
    1. Disconnect internet
    2. Try to fetch data
  - **Expected:** Error message, retry option
  - **Result:** ✅ / ❌

### Server Error (500)
- [ ] **Test Case:** App handles server errors
  - **Expected:** User-friendly error message
  - **Result:** ✅ / ❌

### Unauthorized (401)
- [ ] **Test Case:** Token expiration
  - **Steps:**
    1. Manually expire token or wait 30 days
    2. Try API call
  - **Expected:**
    - Auto logout
    - Redirect to login
    - Clear token from storage
  - **Result:** ✅ / ❌

### Validation Errors
- [ ] **Test Case:** Form validation feedback
  - **Expected:**
    - Clear error messages
    - Highlight invalid fields
    - Prevent submission
  - **Result:** ✅ / ❌

---

## 8. Backend API Tests

### Run Test Suite
```bash
cd backend
npm test
```

### Expected Output
```
PASS tests/auth.test.js
  ✓ should register a new user (100ms)
  ✓ should not register with weak password (50ms)
  ✓ should not register with duplicate email (80ms)
  ✓ should login with correct credentials (75ms)

PASS tests/orders.test.js
  ✓ should create an order successfully (120ms)
  ✓ should transition order to delivered (100ms)
  ✓ should unlock special status at 5 orders (110ms)
  ✓ should not double-count orders (95ms)
  ✓ should require admin role (65ms)

Test Suites: 2 passed, 2 total
Tests: 9 passed, 9 total
```

### Manual API Tests

**Health Check**
```bash
curl http://localhost:5000/api/health
# Response: { "success": true, "message": "API is healthy" }
```

**Seed Database**
```bash
cd backend && npm run seed
# Output: ✅ Database seeding completed successfully!
```

**Reconcile Users**
```bash
cd backend && npm run reconcile
# Output: ✅ Reconciliation completed!
```

---

## 9. Frontend Component Tests

### Run Tests
```bash
cd mobile-app
npm test
```

### Expected Output
```
PASS tests/ProfileScreen.test.js
  ✓ displays user profile information (85ms)
  ✓ displays special customer status (70ms)
  ✓ displays total orders count (60ms)

PASS tests/SpecialBadge.test.js
  ✓ renders when show is true (50ms)
  ✓ does not render when show is false (45ms)
  ✓ shows loyalty progress when not special (65ms)
  ✓ shows special customer banner (55ms)

Test Suites: 2 passed, 2 total
Tests: 8 passed, 8 total
```

---

## 10. Docker & Infrastructure

### Docker Compose Health
- [ ] **Test Case:** All services start correctly
  ```bash
  docker-compose up --build
  ```
  - [ ] MongoDB healthy (port 27017)
  - [ ] Backend running (port 5000)
  - [ ] Mongo Express running (port 8081)
  - [ ] No errors in logs

### Container Persistence
- [ ] **Test Case:** Data persists after container restart
  - [ ] Create order
  - [ ] Restart containers: `docker-compose restart`
  - [ ] Order still exists in database

---

## 11. Performance & Load Testing

### Response Time
- [ ] **Test Case:** API responses are fast
  - [ ] Login: < 1s
  - [ ] Get categories: < 500ms
  - [ ] Create order: < 2s
  - [ ] Get profile: < 500ms

### Mobile App Performance
- [ ] **Test Case:** No lag in UI interactions
  - [ ] Scroll categories smoothly
  - [ ] Cart updates instantly
  - [ ] Screens transition smoothly

---

## 12. Security Checklist

### Authentication
- [ ] JWT token present in all protected requests
- [ ] Token rejected when expired/invalid
- [ ] Password hashed in database (not plaintext)
- [ ] Cannot access other user's data

### Authorization
- [ ] Non-admin cannot call admin endpoints
- [ ] Non-authenticated cannot create orders
- [ ] Only admin can update order status

### Data Validation
- [ ] Invalid email rejected
- [ ] Weak passwords rejected
- [ ] Negative prices rejected
- [ ] Duplicate emails rejected

### Rate Limiting
- [ ] Multiple rapid requests throttled
- [ ] After 100 requests/15min: 429 error

---

## Sign-Off

| Test Area | Status | Notes |
|-----------|--------|-------|
| Authentication | ✅ / ❌ | |
| Registration | ✅ / ❌ | |
| Menu & Browsing | ✅ / ❌ | |
| Cart | ✅ / ❌ | |
| Checkout | ✅ / ❌ | |
| **Special User Unlock** | ✅ / ❌ | **CRITICAL** |
| Profile | ✅ / ❌ | |
| Error Handling | ✅ / ❌ | |
| API Tests | ✅ / ❌ | |
| Component Tests | ✅ / ❌ | |
| Docker | ✅ / ❌ | |
| Security | ✅ / ❌ | |

**Overall Status:** ✅ / ❌

**QA Sign-Off Date:** ___________

**Tester Name:** ___________

---

## Notes

Use this section to document any issues found or additional observations:

```
[Notes here]
```

---

**Last Updated:** January 2024
