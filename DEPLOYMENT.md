# 🚀 Production Deployment Guide

## Deployment Platforms

Choose one of these platforms for production deployment:

---

## Option 1: Render.com (Recommended - Easiest)

### Prerequisites
- Render account (free tier available)
- GitHub repo with backend code
- MongoDB Atlas account (free tier)
- Redis Cloud account (free tier)

### Step 1: Set up MongoDB Atlas

1. Go to https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Create database user (NOT root admin)
4. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/restaurant?retryWrites=true&w=majority`

### Step 2: Set up Redis Cloud

1. Go to https://redis.com/try-free/
2. Create free database
3. Get connection URL: `redis://:password@host:port`

### Step 3: Deploy to Render

1. Push code to GitHub
2. Go to Render Dashboard: https://dashboard.render.com
3. Click "New +" → "Web Service"
4. Connect your GitHub repo
5. Fill in details:
   - **Name:** `restaurant-api`
   - **Runtime:** `Node`
   - **Build Command:** `npm install --legacy-peer-deps && npm run seed`
   - **Start Command:** `npm start`
   - **Plan:** Free (or paid)
6. Add environment variables:

```
MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/restaurant?retryWrites=true&w=majority
REDIS_URL=redis://:password@host:port
JWT_SECRET=your_long_random_secret_string_here
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
FROM_EMAIL=noreply@restaurant.com
NODE_ENV=production
LOGIN_MAX_ATTEMPTS=5
LOGIN_BLOCK_SECONDS=300
PORT=10000
```

7. Click "Create Web Service"
8. Wait for deployment (~5 minutes)
9. Your API is live at: `https://restaurant-api.onrender.com`

**Costs:**
- Free: $0/month (500 hours/month, spins down after 15 min of inactivity)
- Paid: $7/month (always on, 100GB bandwidth)

---

## Option 2: DigitalOcean (Mid-tier - More Control)

### Prerequisites
- DigitalOcean account ($5-12/month droplets)
- Domain name (optional)
- SSH key for server access

### Step 1: Create Droplet

1. Go to DigitalOcean Console
2. Click "Create" → "Droplet"
3. Choose:
   - Image: Ubuntu 22.04 LTS
   - CPU: Basic (1GB RAM is minimum, 2GB recommended)
   - Region: Closest to users
4. Add SSH key for authentication
5. Click "Create Droplet"

### Step 2: Server Setup (SSH into droplet)

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 (process manager)
sudo npm install -g pm2

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod

# Install Redis
sudo apt install -y redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server

# Create app directory
mkdir -p ~/restaurant-app
cd ~/restaurant-app
```

### Step 3: Deploy Code

```bash
# Clone repo
git clone <your-repo-url> .
cd backend

# Install dependencies
npm install --legacy-peer-deps

# Create .env file
nano .env
# Add:
# MONGO_URI=mongodb://localhost:27017/restaurant
# REDIS_URL=redis://localhost:6379
# JWT_SECRET=your_long_random_secret
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=587
# SMTP_USER=your-email@gmail.com
# SMTP_PASS=your-app-password
# FROM_EMAIL=noreply@restaurant.com
# NODE_ENV=production
# PORT=5000

# Seed database
npm run seed

# Start with PM2
pm2 start npm --name "restaurant-api" -- start
pm2 save
pm2 startup

# Check status
pm2 status
```

### Step 4: Set up Nginx Reverse Proxy

```bash
# Install Nginx
sudo apt install -y nginx

# Create Nginx config
sudo nano /etc/nginx/sites-available/restaurant

# Add:
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Enable site
sudo ln -s /etc/nginx/sites-available/restaurant /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Step 5: Enable HTTPS (SSL)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renew
sudo systemctl enable certbot.timer
```

**Costs:**
- Droplet: $5-12/month
- Domain: $3-12/year

---

## Option 3: Heroku (Legacy - Slower, Higher Cost)

### Prerequisites
- Heroku account (paid required for 24/7 dynos)
- Heroku CLI installed
- Git

### Step 1: Prepare for Heroku

```bash
cd backend

# Create Procfile
echo "web: npm start" > Procfile

# Create runtime.txt
echo "18.17.0" > runtime.txt

# Commit
git add Procfile runtime.txt
git commit -m "Add Heroku config"
```

### Step 2: Deploy

```bash
# Login to Heroku
heroku login

# Create app
heroku create restaurant-api

# Add MongoDB Atlas
heroku addons:create mongolab:sandbox
# Or manually set:
heroku config:set MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/restaurant

# Add other env vars
heroku config:set \
  JWT_SECRET=your_secret \
  REDIS_URL=redis://localhost:6379 \
  SMTP_HOST=smtp.gmail.com \
  SMTP_USER=your-email \
  SMTP_PASS=your-pass \
  FROM_EMAIL=noreply@restaurant.com

# Deploy
git push heroku main

# View logs
heroku logs --tail

# Seed database
heroku run npm run seed
```

**Costs:**
- Dyno: $7-25+/month
- Add-ons (DB, Cache): $9-50+/month
- **Total: $16+/month**

---

## Environment Variables Checklist

Before deploying to any platform, ensure these are set:

```
✓ MONGO_URI            → MongoDB Atlas connection string
✓ REDIS_URL            → Redis Cloud connection string (optional)
✓ JWT_SECRET           → Long random string (32+ chars)
✓ NODE_ENV             → "production"
✓ PORT                 → 5000 (or platform default)
✓ SMTP_HOST            → smtp.gmail.com (or your SMTP)
✓ SMTP_PORT            → 587
✓ SMTP_USER            → your-email@gmail.com
✓ SMTP_PASS            → app-specific password
✓ FROM_EMAIL           → noreply@restaurant.com
✓ FRONTEND_URL         → https://your-frontend-domain.com
✓ LOGIN_MAX_ATTEMPTS   → 5
✓ LOGIN_BLOCK_SECONDS  → 300
```

### Get Gmail App Password (for SMTP)

1. Go to https://myaccount.google.com/security
2. Enable 2-Factor Authentication if not already enabled
3. Under "App passwords", select "Mail" and "Windows Computer"
4. Use the generated 16-character password as `SMTP_PASS`

---

## Post-Deployment

### 1. Test API

```bash
curl https://your-api-domain/api/health
# Should return: {"success":true,"message":"API is healthy"}
```

### 2. Create Admin User

```bash
curl -X POST https://your-api-domain/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin",
    "email": "admin@restaurant.com",
    "password": "Admin@123456"
  }'

# Then manually update in MongoDB:
# db.users.updateOne({email: "admin@restaurant.com"}, {$set: {role: "admin"}})
```

### 3. Test Special Email

```bash
# Login as admin, get token
# Then call:
curl -X POST https://your-api-domain/api/admin/send-special-emails \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Monitor

**Render:** Check dashboard for logs and metrics
**DigitalOcean:** Use `pm2 plus` for monitoring
**Heroku:** `heroku logs --tail`

---

## Troubleshooting Deployments

**Error: Module not found (e.g., nodemailer)**
```bash
npm install --legacy-peer-deps
```

**Error: Connection timeout to MongoDB**
- Check MONGO_URI format
- Verify IP whitelist in MongoDB Atlas (add 0.0.0.0/0 for all IPs, or restrict)
- Test connection: `mongosh "$MONGO_URI"`

**Error: Redis connection refused**
- If using Redis Cloud, verify connection string format
- If local, ensure Redis is running: `redis-cli ping`

**Memory issues**
- Upgrade droplet/dyno to higher tier
- Enable PM2 clustering: `pm2 start npm --name "api" -i max -- start`

**Slow deployments**
- Delete `node_modules` and `package-lock.json` locally
- Re-run `npm install --legacy-peer-deps`
- Use `npm ci` instead of `npm install` in CI/CD

---

## Performance Optimization

### 1. Enable Gzip Compression (Render/DigitalOcean)

Add to Express server (server.js):
```javascript
import compression from 'compression';
app.use(compression());
```

### 2. Set up CDN (Optional)

Use Cloudflare free tier for:
- DDoS protection
- Caching
- SSL/TLS termination
- DNS

### 3. Database Indexing

Already done in models, but verify:
```bash
db.orders.getIndexes()
db.users.getIndexes()
```

### 4. Rate Limiting

Already set: 100 req/15min per IP

Increase for internal services:
```javascript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000, // increase if needed
  skip: (req) => req.ip === '127.0.0.1' // skip local
});
```

---

## Monitoring & Logging

### Send Logs to Sentry (Error Tracking)

1. Create account at https://sentry.io
2. Create project for Node.js
3. Get DSN
4. Install package: `npm install @sentry/node`
5. Add to server.js:

```javascript
import * as Sentry from "@sentry/node";
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 1.0,
});
app.use(Sentry.Handlers.errorHandler());
```

### Monitor Database

Use MongoDB Atlas monitoring dashboard

### Health Checks

Render/Heroku auto-check `/api/health` endpoint

---

## Scaling

**When to scale:**
- >100 req/sec → Add caching layer (Redis)
- >1000 concurrent users → Add database replicas
- >10GB data → Database sharding

**Easy scaling:**
- Render: Upgrade plan → auto-scales
- DigitalOcean: SSH and scale manually or use load balancer
- Heroku: Upgrade dyno tier

---

## Backup & Disaster Recovery

### Backup MongoDB

```bash
# Manual backup
mongodump --uri="$MONGO_URI" --archive=backup.archive

# Restore
mongorestore --uri="$MONGO_URI" --archive=backup.archive
```

### MongoDB Atlas Auto-Backup
- Enabled by default (snapshots every 6 hours)
- Kept for 7 days free
- Restore via Atlas console

---

## Cost Comparison

| Platform | Min Cost/Month | Ease | Scalability |
|----------|---|---|---|
| **Render** | $7 (free tier) | ⭐⭐⭐⭐⭐ | ⭐⭐ |
| **DigitalOcean** | $5 | ⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Heroku** | $7 (Eco) | ⭐⭐⭐⭐ | ⭐⭐ |

**Recommendation:** Start with **Render** (easiest), then move to **DigitalOcean** (more control) when you need to scale.

