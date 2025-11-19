# 📋 Operations & Deployment Guide

Complete guide for deploying and operating the restaurant ordering platform in production.

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Backend Deployment](#backend-deployment)
3. [Mobile App Deployment](#mobile-app-deployment)
4. [Production Configuration](#production-configuration)
5. [Monitoring & Logging](#monitoring--logging)
6. [Backup & Recovery](#backup--recovery)
7. [Security Hardening](#security-hardening)
8. [Scaling](#scaling)

---

## Pre-Deployment Checklist

### Code Quality

- [ ] Run all tests: `npm test` (backend & mobile)
- [ ] Check linting: `npm run lint`
- [ ] Format code: `npm run format`
- [ ] Review security: Check for hardcoded secrets
- [ ] Update version numbers
- [ ] Create release notes

### Environment Configuration

- [ ] Generate strong JWT_SECRET: `openssl rand -base64 32`
- [ ] Configure MongoDB Atlas (or secure self-hosted)
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS/SSL certificates
- [ ] Configure CORS for mobile app domain
- [ ] Update API URLs in mobile app

### Database

- [ ] Backup existing data
- [ ] Run migrations
- [ ] Test rollback procedures
- [ ] Verify indices are created
- [ ] Check database capacity

### Monitoring

- [ ] Set up error tracking (Sentry, DataDog)
- [ ] Configure uptime monitoring
- [ ] Set up log aggregation
- [ ] Create alerts for critical errors
- [ ] Set up performance monitoring

---

## Backend Deployment

### Option 1: Render.com (Recommended - Free Tier)

**Pros:** Free tier, auto-deploys from GitHub, simple

**Steps:**

1. **Push code to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git push origin main
```

2. **Create Render Account**
   - Visit [render.com](https://render.com)
   - Sign up with GitHub

3. **Create Web Service**
   - Click "Create" → "Web Service"
   - Select your repository
   - Build command: `npm install`
   - Start command: `npm start`
   - Environment: Node
   - Plan: Free

4. **Set Environment Variables**
   ```
   NODE_ENV=production
   MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/restaurant
   JWT_SECRET=<generated strong secret>
   PORT=5000
   ADMIN_EMAIL=admin@restaurant.com
   ADMIN_PASSWORD=<secure password>
   ```

5. **Deploy**
   - Render auto-deploys on GitHub push
   - Check deployment status on dashboard
   - Get production URL: `https://restaurant-api.render.com`

**Monitor:**
- Render dashboard shows logs
- Metrics tab shows CPU/memory

### Option 2: DigitalOcean App Platform

**Pros:** Managed database included, scalable

**Steps:**

1. **Create DigitalOcean Account**
   - Visit [digitalocean.com](https://digitalocean.com)
   - Create account

2. **Create App**
   - Apps → Create App
   - Connect GitHub repository
   - Choose `backend` directory

3. **Configure Build**
   ```
   Build Command: npm install
   Run Command: npm start
   ```

4. **Add Database**
   - Create Managed MySQL or use MongoDB Atlas
   - Add connection string to environment

5. **Set Environment Variables**
   - Add all variables (see Render section)

6. **Deploy**
   - Click Deploy
   - Get production URL

**Scale:**
- Use DigitalOcean Droplets for auto-scaling
- Configure load balancer

### Option 3: Heroku (Legacy but still works)

```bash
# Install Heroku CLI
npm install -g heroku-cli

# Login
heroku login

# Create app
heroku create restaurant-api-prod

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set MONGO_URI=mongodb+srv://...
heroku config:set JWT_SECRET=$(openssl rand -base64 32)

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

### Option 4: Self-Hosted (AWS, GCP, Azure)

**Docker deployment:**

```bash
# Build Docker image
docker build -t restaurant-api:latest .

# Tag for registry
docker tag restaurant-api:latest yourregistry/restaurant-api:latest

# Push to registry
docker push yourregistry/restaurant-api:latest

# Deploy with docker-compose or Kubernetes
docker-compose -f docker-compose.prod.yml up -d
```

---

## Mobile App Deployment

### iOS App Store (via EAS Build)

**Prerequisites:**
- Apple Developer Account ($99/year)
- EAS CLI: `npm install -g eas-cli`

**Steps:**

```bash
cd mobile-app

# Install EAS
npm install -g eas-cli

# Login with Expo account
eas login

# Configure EAS
eas build:configure

# Build for iOS
eas build --platform ios --auto-submit

# Or build locally
eas build --platform ios --local

# When build completes:
# 1. Download IPA
# 2. Open App Store Connect
# 3. Create new app version
# 4. Upload build
# 5. Complete app info (screenshots, description)
# 6. Submit for review
```

**App Store Requirements:**
- Privacy policy URL
- 2 screenshots (min)
- App description
- Keywords
- Support email
- App icon (1024x1024)

### Google Play Store (via EAS Build)

**Prerequisites:**
- Google Play Developer Account ($25 one-time)
- Generate keystore

**Steps:**

```bash
cd mobile-app

# Build for Android
eas build --platform android --auto-submit

# Or build locally
eas build --platform android --local

# When build completes:
# 1. Download AAB (Android App Bundle)
# 2. Open Google Play Console
# 3. Create new app
# 4. Upload AAB
# 5. Complete store listing
# 6. Request review
```

**Google Play Requirements:**
- Privacy policy URL
- 2 screenshots (min)
- App description
- Content rating
- Contact email

---

## Production Configuration

### Environment Variables

**Backend (.env)**
```bash
# Server
NODE_ENV=production
PORT=5000

# Database
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/restaurant?retryWrites=true&w=majority

# Authentication
JWT_SECRET=$(openssl rand -base64 32)

# Admin
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=<SECURE_PASSWORD>

# Optional: Stripe integration
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLIC_KEY=pk_live_...

# Logging
LOG_LEVEL=info
```

**Mobile App (.env)**
```bash
REACT_APP_API_URL=https://api.yourrestaurant.com/api
REACT_APP_ENABLE_STRIPE=true
REACT_APP_ENABLE_PUSH_NOTIFICATIONS=true
```

### HTTPS/SSL Configuration

**Render/DigitalOcean:** Auto-provisioned
```
https://restaurant-api.render.com
```

**Self-hosted:**
```bash
# Using Let's Encrypt + Certbot
sudo apt-get install certbot
certbot certonly --standalone -d api.yourrestaurant.com

# Nginx configuration
server {
    listen 443 ssl http2;
    server_name api.yourrestaurant.com;

    ssl_certificate /etc/letsencrypt/live/api.yourrestaurant.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yourrestaurant.com/privkey.pem;

    location / {
        proxy_pass http://localhost:5000;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### CORS Configuration

Update `server.js` for production:

```javascript
import cors from 'cors';

const allowedOrigins = [
  'https://yourmobileapp.com',
  'https://api.yourrestaurant.com'
];

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### Rate Limiting Production Config

```javascript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 100,                   // 100 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === '/api/health'  // Don't rate limit health checks
});
```

---

## Monitoring & Logging

### Error Tracking (Sentry)

```bash
npm install @sentry/node
```

**server.js:**
```javascript
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1
});

app.use(Sentry.Handlers.errorHandler());
```

### Logging

```bash
npm install winston
```

**logger.js:**
```javascript
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

export default logger;
```

### Uptime Monitoring

**Uptime Robot:**
- Monitor: `https://api.yourrestaurant.com/api/health`
- Alert email on downtime
- Check interval: 5 minutes

### Performance Monitoring

**New Relic or DataDog:**
```bash
npm install newrelic
```

**newrelic.js:**
```javascript
exports.config = {
  app_name: ['Restaurant API'],
  license_key: process.env.NEW_RELIC_LICENSE_KEY,
  logging: {
    level: 'info'
  }
};
```

---

## Backup & Recovery

### MongoDB Backup

**Automated Backup (MongoDB Atlas):**
- MongoDB Atlas handles daily backups automatically
- Retention: 35 days for free tier
- Accessible via Atlas dashboard

**Manual Backup:**
```bash
# Backup
mongodump --uri "mongodb+srv://user:pass@cluster..." --out backup_$(date +%Y%m%d)

# Restore
mongorestore --uri "mongodb+srv://user:pass@cluster..." backup_20240115/
```

**Docker:**
```bash
# Backup
docker exec restaurant_mongodb mongodump --out /backup

# Copy to host
docker cp restaurant_mongodb:/backup ./backup

# Restore
docker cp backup restaurant_mongodb:/
docker exec restaurant_mongodb mongorestore /backup
```

### Application Backup

```bash
# Create git backup
git tag production-v1.0.0
git push origin production-v1.0.0

# Archive code
tar -czf app_backup_$(date +%Y%m%d).tar.gz ./backend ./mobile-app
```

### Disaster Recovery Plan

**If backend is down:**
1. Check error logs: `docker-compose logs backend`
2. Restart services: `docker-compose restart`
3. Check database connection
4. Rollback to previous version if needed

**If database is corrupted:**
1. Stop application
2. Restore from backup: `mongorestore`
3. Verify data integrity
4. Restart application

---

## Security Hardening

### JWT Secret Rotation

Every 3 months:

```bash
# Generate new secret
NEW_SECRET=$(openssl rand -base64 32)

# Update environment
heroku config:set JWT_SECRET=$NEW_SECRET

# Old tokens will expire naturally (30 days)
```

### Webhook Security

For order status updates from delivery service:

```javascript
import crypto from 'crypto';

const verifyWebhookSignature = (payload, signature) => {
  const hash = crypto
    .createHmac('sha256', process.env.WEBHOOK_SECRET)
    .update(payload)
    .digest('hex');
  
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(hash));
};

app.post('/api/webhooks/order-status', (req, res) => {
  const signature = req.headers['x-signature'];
  const payload = JSON.stringify(req.body);
  
  if (!verifyWebhookSignature(payload, signature)) {
    return res.status(401).json({ error: 'Invalid signature' });
  }
  
  // Process webhook
});
```

### Input Validation

Already implemented with express-validator:

```javascript
import { body, validationResult } from 'express-validator';

app.post('/api/orders', [
  body('items').isArray().notEmpty(),
  body('address.street').trim().escape(),
  body('paymentToken').trim().escape()
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  // Process...
});
```

### SQL Injection / NoSQL Injection Prevention

**Already safe:** Mongoose sanitizes queries automatically

### Password Security

- ✅ Minimum 8 characters required
- ✅ Bcrypt hashing (10 rounds)
- ✅ No plaintext in database
- ✅ Strong validation enforced

### API Key Security (Future)

```javascript
// Add API key authentication for admin endpoints
const apiKeyAuth = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  
  if (!apiKey || apiKey !== process.env.ADMIN_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  next();
};
```

---

## Scaling

### Horizontal Scaling

**Load Balancer Setup:**

```nginx
upstream backend {
  server backend1.restaurant.com:5000;
  server backend2.restaurant.com:5000;
  server backend3.restaurant.com:5000;
}

server {
  listen 80;
  server_name api.restaurant.com;

  location / {
    proxy_pass http://backend;
    proxy_set_header Connection "";
    proxy_http_version 1.1;
  }
}
```

### Database Scaling

**MongoDB Replication:**

1. Convert to replica set
2. Add secondary nodes
3. Configure automatic failover
4. Monitor replication lag

```bash
# Connection string with replica set
MONGO_URI=mongodb+srv://user:pass@cluster-0.mongodb.net,cluster-1.mongodb.net,cluster-2.mongodb.net/restaurant?replicaSet=rs0
```

### Caching Layer

```bash
npm install redis
```

**Redis Cache:**
```javascript
import redis from 'redis';

const client = redis.createClient({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT
});

// Cache categories (expire after 1 hour)
const getCategories = async (req, res) => {
  const cached = await client.get('categories');
  
  if (cached) {
    return res.json(JSON.parse(cached));
  }
  
  const categories = await Category.find();
  await client.setex('categories', 3600, JSON.stringify(categories));
  
  res.json(categories);
};
```

### Queue System (For Heavy Operations)

```bash
npm install bull
```

**Order processing queue:**
```javascript
import Queue from 'bull';

const orderQueue = new Queue('orders', {
  redis: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT
  }
});

// Add job to queue
orderQueue.add({ orderId, userId }, { delay: 5000 });

// Process jobs
orderQueue.process(async (job) => {
  // Send confirmation email
  // Update delivery tracking
  // etc
});
```

---

## Performance Optimization

### Database Indices

Already configured in models. Verify in production:

```bash
db.users.getIndexes()
db.orders.getIndexes()
db.items.getIndexes()
```

### Query Optimization

```javascript
// ✅ Good: Select only needed fields
db.orders.find({}, { userId: 1, total: 1, status: 1 })

// ❌ Avoid: Fetching all fields
db.orders.find({})

// ✅ Good: Use indexes for filtering
db.orders.find({ status: 'delivered', createdAt: { $gte: lastMonth } })
```

### Response Compression

```javascript
import compression from 'compression';

app.use(compression());
```

---

## Rollback Procedure

If production deploy breaks:

```bash
# View previous versions
git log --oneline

# Rollback code
git revert <commit-hash>
git push origin main

# Redeploy
# Render/DigitalOcean will auto-redeploy

# Or manual
docker-compose down
docker-compose up -d
```

---

## Success Metrics

Track in production:

- **Uptime:** Target > 99.9%
- **Response Time:** p50 < 200ms, p95 < 1s
- **Error Rate:** < 0.1%
- **Database Latency:** < 100ms avg
- **User Growth:** Track signups/day
- **Order Volume:** Track orders/day
- **Special Users:** Track count reaching 5+ orders

---

## Support & Maintenance

### Weekly Tasks
- [ ] Review error logs
- [ ] Check database size
- [ ] Monitor API performance
- [ ] Review recent deployments

### Monthly Tasks
- [ ] Security audit
- [ ] Capacity planning
- [ ] User feedback review
- [ ] Performance optimization

### Quarterly Tasks
- [ ] Penetration testing
- [ ] JWT secret rotation
- [ ] Dependency updates
- [ ] Disaster recovery drill

---

## Contact & Escalation

| Issue | Contact | Response Time |
|-------|---------|----------------|
| API Down | DevOps Team | 15 minutes |
| Database Issue | Database Admin | 30 minutes |
| Security Issue | Security Team | 1 hour |
| General Support | Support Team | 4 hours |

---

**Last Updated:** January 2024

**Ready for production! 🚀**
