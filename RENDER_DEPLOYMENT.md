# Deploy Backend to Render (Cloud) - No Disk Space Issues!

**Goal**: Get your backend API running on the cloud (live, accessible from anywhere).

**Time**: 10 minutes
**Cost**: Free tier available
**No disk space needed**: Everything hosted in the cloud

---

## Step 1: Prepare Your Repository

Your code must be in a **GitHub repository** (public or private).

If not already on GitHub:

```powershell
cd c:\projects\restaurant-app-production

# Initialize Git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Restaurant app with security features"

# Add remote (replace USERNAME and REPO with your values)
git remote add origin https://github.com/USERNAME/restaurant-app-production.git

# Push to GitHub
git push -u origin main
```

**Don't have GitHub?** Sign up free at https://github.com

---

## Step 2: Sign Up for Render

1. Go to https://render.com
2. Click **"Sign up"**
3. Use GitHub to sign up (easiest)
4. Authorize Render to access your GitHub repos

---

## Step 3: Create a Web Service on Render

1. In Render dashboard, click **"New"** → **"Web Service"**
2. Select your GitHub repository: `restaurant-app-production`
3. Configure:
   - **Name**: `restaurant-api-prod`
   - **Environment**: `Node`
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
   - **Plan**: `Free` (enough for testing)

4. Click **"Create Web Service"**

---

## Step 4: Add Environment Variables on Render

In the Render dashboard for your service:

1. Go to **"Environment"** tab
2. Add these variables:

```
MONGO_URI=mongodb+srv://Thandeka:Thandi123@cluster0.34rbilz.mongodb.net/restaurant?retryWrites=true&w=majority&appName=Cluster0

JWT_SECRET=your_jwt_secret_key_here

NODE_ENV=production

PORT=10000

REDIS_URL=

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=Thandekabrad@gmail.com
SMTP_PASS=Raesetja@12321
FROM_EMAIL=noreply@restaurant.com

FRONTEND_URL=https://your-frontend-url.netlify.app (update after you deploy frontend)

LOGIN_MAX_ATTEMPTS=5
LOGIN_BLOCK_SECONDS=300

ADMIN_EMAIL=admin@restaurant.com
ADMIN_PASSWORD=Admin@123456
```

3. Click **"Save"**

---

## Step 5: Wait for Deployment

Render will automatically:
- Pull your code from GitHub
- Install dependencies
- Start your backend server
- Give you a live URL like: `https://restaurant-api-prod.onrender.com`

**Status**: Check the "Events" tab to see deployment progress
- 🟢 **Live** = Your API is running!
- 🟡 **Deploying** = Wait a few minutes
- 🔴 **Failed** = Check error logs

---

## Step 6: Test Your API is Live

Once status is **🟢 Live**, test the API:

```powershell
# Test if server is running
curl https://restaurant-api-prod.onrender.com/

# Test login endpoint
curl -X POST https://restaurant-api-prod.onrender.com/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"admin@restaurant.com","password":"Admin@123456"}'

# You should get back a JWT token!
```

---

## Step 7: Update Mobile App to Use Live Backend

In your mobile app code (`apiClient.js`), update the API URL:

**Before** (localhost):
```javascript
const API_URL = 'http://localhost:5000/api';
```

**After** (Render URL):
```javascript
const API_URL = 'https://restaurant-api-prod.onrender.com/api';
```

Then deploy the mobile app (Expo) with the new URL.

---

## Step 8: Deploy Frontend (Optional)

If you want to host the mobile app web version:

1. Go to https://netlify.com
2. Sign up free
3. Connect your GitHub repo
4. Deploy automatically

Frontend URL: `https://your-app-name.netlify.app`

Update `FRONTEND_URL` in Render backend env vars.

---

## Render Dashboard Features

**View Logs**: See what's happening
```
Dashboard → restaurant-api-prod → Logs
```

**Redeploy**: Push code changes to GitHub, Render auto-deploys
```
git add .
git commit -m "Update API"
git push origin main
```

**API URL**: Found in the Web Service overview
```
https://restaurant-api-prod.onrender.com
```

---

## Test All Features via Live API

Once deployed, test everything:

### 1. User Registration
```powershell
curl -X POST https://restaurant-api-prod.onrender.com/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{
    "email":"user@example.com",
    "password":"User@1234",
    "name":"John Doe"
  }'
```

### 2. Login
```powershell
curl -X POST https://restaurant-api-prod.onrender.com/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"user@example.com","password":"User@1234"}'
```

Copy the `token` from response.

### 3. Forgot Password
```powershell
curl -X POST https://restaurant-api-prod.onrender.com/api/auth/forgot-password `
  -H "Content-Type: application/json" `
  -d '{"email":"user@example.com"}'
```

Check the test Gmail account (Thandekabrad@gmail.com) for reset email!

### 4. Create Order with COD
```powershell
curl -X POST https://restaurant-api-prod.onrender.com/api/orders `
  -H "Authorization: Bearer YOUR_TOKEN_HERE" `
  -H "Content-Type: application/json" `
  -d '{
    "items":[{"id":"item1","name":"Burger","quantity":2,"price":12.99}],
    "total":25.98,
    "paymentOnDelivery":true,
    "address":{"street":"123 Main St","city":"Springfield","postalCode":"12345"}
  }'
```

### 5. Send Special Emails (Admin)
```powershell
# First, get admin token
curl -X POST https://restaurant-api-prod.onrender.com/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"admin@restaurant.com","password":"Admin@123456"}'

# Use token from response
curl -X POST https://restaurant-api-prod.onrender.com/api/admin/send-special-emails `
  -H "Authorization: Bearer ADMIN_TOKEN_HERE" `
  -H "Content-Type: application/json"
```

Check Thandekabrad@gmail.com for special email!

---

## Troubleshooting

**"Service failed to start"**
- Check Logs tab for errors
- Verify all env vars are set correctly
- Ensure `npm start` works locally

**"Cannot connect to MongoDB"**
- Verify MONGO_URI is correct (with password)
- Check MongoDB Atlas cluster is running
- Allow Render IP: go to MongoDB Atlas → Security → IP Whitelist → Add 0.0.0.0/0

**"Email not sending"**
- Check SMTP credentials in env vars
- Verify Gmail test account password is app-specific password (not regular password)
- Check Gmail security settings

**"Slow response on first request"**
- Render free tier spins down after 15 minutes of inactivity
- First request wakes it up (slow)
- Subsequent requests are fast

---

## Next: Deploy Mobile App

After backend is working, deploy your mobile app:

**Option A**: Expo Hosting
```powershell
npm install -g expo-cli
expo login
cd mobile-app
expo publish
```

**Option B**: Netlify (Web)
- Connect GitHub repo to Netlify
- Auto-deploys on push

**Option C**: Google Play Store (Android)
- Build APK with Expo
- Submit to Google Play

---

## Cost Breakdown

| Service | Cost | Notes |
|---------|------|-------|
| **Render** | Free tier | $7/month for always-on |
| **MongoDB Atlas** | Free tier | 5GB storage, free forever |
| **Gmail SMTP** | Free | Via your account |
| **Netlify** (frontend) | Free tier | Custom domain $12/year |
| **Total** | **Free** | Production-ready! |

---

## Your Live API URLs

Once deployed, your API is at:
```
https://restaurant-api-prod.onrender.com/api/auth/login
https://restaurant-api-prod.onrender.com/api/orders
https://restaurant-api-prod.onrender.com/api/admin/send-special-emails
```

Share these with your mobile app, frontend, or anyone who needs to build on your API!

---

## GitHub Push Instructions

Make sure your code is on GitHub:

```powershell
cd c:\projects\restaurant-app-production

# Check if already a git repo
git status

# If not, initialize
git init
git add .
git commit -m "Restaurant app - all features ready"
git remote add origin https://github.com/YOUR_USERNAME/restaurant-app-production.git
git branch -M main
git push -u origin main
```

Then Render will auto-deploy!
