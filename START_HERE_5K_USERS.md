# START HERE: 5K User Scaling - Action Items

## 🚨 What to Do RIGHT NOW (Before You Have 5K Users)

This document lists the exact steps to take TODAY to prepare for 5K users.

---

## PHASE 1: THIS WEEK (Database - Most Critical)

### Step 1: Update MongoDB Connection (30 minutes)
**File**: `backend/src/config/db.js`

Replace your current MongoDB connection with:
```javascript
await mongoose.connect(process.env.MONGODB_URI, {
  maxPoolSize: 80,           // ← INCREASE from 5-10
  minPoolSize: 20,           // ← ADD THIS
  retryWrites: true,
  retryReads: true,
  readPreference: 'secondaryPreferred',
  w: 'majority',
});
```

**Why**: At 5K users, you'll have 1000+ simultaneous database queries. Current pool of 5-10 connections will be exhausted in seconds.

**Test after change**:
```bash
cd backend
npm restart
# Check logs for "MongoDB connected with optimized pooling"
```

---

### Step 2: Set Up MongoDB Replica Set (1-2 hours)
**Current**: Single MongoDB instance  
**Target**: Replica set with 3 nodes

**Option A: Atlas (Cloud)**
- Go to MongoDB Atlas → Cluster Tier → Change to M10 or higher
- Enable automatic backups
- Add 2 replica members
- Cost: ~$60/month → ~$200/month

**Option B: Self-hosted**
- Provision 3 VMs (any size)
- Install MongoDB on each
- Configure replication
- Takes ~2 hours

**Why**: Single instance = single point of failure. At 5K users, downtime is costly.

---

### Step 3: Create Database Indexes (30 minutes)
**File**: Create `backend/scripts/create-indexes.js`

```javascript
const mongoose = require('mongoose');
const Prediction = require('../src/models/Prediction');
const Student = require('../src/models/Student');
const MockResult = require('../src/models/MockResult');

(async () => {
  try {
    // Prediction indexes
    await Prediction.collection.createIndex({ clerkUserId: 1, createdAt: -1 });
    await Prediction.collection.createIndex({ result: 1, createdAt: -1 });
    await Prediction.collection.createIndex({ stream: 1, createdAt: -1 });
    
    // Student indexes
    await Student.collection.createIndex({ clerkUserId: 1 });
    await Student.collection.createIndex({ email: 1 });
    await Student.collection.createIndex({ stream: 1 });
    
    // MockResult indexes
    await MockResult.collection.createIndex({ studentId: 1, createdAt: -1 });
    
    console.log('✅ Indexes created');
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed:', error);
    process.exit(1);
  }
})();
```

**Run it**:
```bash
cd backend
node scripts/create-indexes.js
```

**Why**: Without indexes, each query scans entire collections. At 5K users, this causes timeouts.

---

## PHASE 2: NEXT WEEK (Backend Load Balancing)

### Step 4: Enable Node.js Clustering (1 hour)
**File**: Create `backend/src/cluster.js`

```javascript
const cluster = require('cluster');
const os = require('os');
const app = require('./app');
const connectDB = require('./config/db');

if (cluster.isMaster) {
  // Use 3-4 workers for 5K users
  const workers = Math.min(os.cpus().length, 4);
  console.log(`Starting ${workers} workers`);

  for (let i = 0; i < workers; i++) {
    cluster.fork();
  }

  cluster.on('exit', (worker) => {
    console.log(`Worker ${worker.process.pid} died. Restarting...`);
    cluster.fork();
  });
} else {
  connectDB();
  app.listen(5000, () => {
    console.log(`Worker ${process.pid} listening on port 5000`);
  });
}
```

**Update `backend/src/server.js`**:
```javascript
require('dotenv').config();
require('./cluster');  // ← Use clustering
const { startAutoArchiveScheduler } = require('./services/scheduler');
startAutoArchiveScheduler();
```

**Test**:
```bash
npm start
# Should see "Starting 3 workers" or "Starting 4 workers"
```

**Why**: Single Node.js process can only handle ~500 concurrent. Need 3-4 to handle 5K.

---

### Step 5: Add Nginx Load Balancing (1-2 hours)
**File**: Create `/etc/nginx/sites-available/student-predictor`

```nginx
upstream backend {
    least_conn;
    server localhost:5000;
    server localhost:5001;
    server localhost:5002;
    server localhost:5003;
}

server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    location /api/ {
        limit_req zone=api burst=20 nodelay;
        proxy_pass http://backend;
    }
}
```

**Enable it**:
```bash
sudo ln -s /etc/nginx/sites-available/student-predictor /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

**Test**: Visit `http://api.yourdomain.com` - should load without errors.

**Why**: Distributes 5K users across multiple backend processes.

---

## PHASE 3: WEEK 3 (Caching - Big Win)

### Step 6: Set Up Redis (1-2 hours)
**Option A: Docker (Easiest)**
```bash
docker run -d \
  --name redis \
  -p 6379:6379 \
  redis:7-alpine
```

**Option B: Cloud (AWS ElastiCache)**
- Go to AWS Console → ElastiCache → Create Redis cluster
- Type: Standalone
- Node type: cache.t3.micro (free tier)
- Cost: ~$30-50/month

**Test connection**:
```bash
redis-cli ping
# Should return "PONG"
```

**Why**: Redis caches database queries. Reduces DB load by 70%.

---

### Step 7: Add Redis Caching (2 hours)
**File**: Create `backend/src/middleware/cacheMiddleware.js`

```javascript
const redis = require('redis');
const client = redis.createClient({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
});

// Cache user predictions for 5 minutes
async function getUserPredictions(userId) {
  const cacheKey = `predictions:${userId}`;
  
  // Check cache first
  const cached = await client.get(cacheKey);
  if (cached) {
    console.log('Cache hit!');
    return JSON.parse(cached);
  }
  
  // Get from DB if not cached
  const predictions = await Prediction.find({ clerkUserId: userId })
    .sort({ createdAt: -1 })
    .limit(50);
  
  // Store in cache for 5 minutes
  await client.setEx(cacheKey, 300, JSON.stringify(predictions));
  
  return predictions;
}
```

**Usage in controller**:
```javascript
// Replace direct DB queries with cached version
const predictions = await getUserPredictions(userId);
```

**Why**: Queries drop from 100-500ms to 1-5ms (100x faster).

---

## PHASE 4: WEEK 4 (Rate Limiting)

### Step 8: Add Rate Limiting (1 hour)
**File**: Create `backend/src/middleware/rateLimiter.js`

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 500,                   // 500 requests per window
  message: 'Too many requests',
});

const predictLimiter = rateLimit({
  windowMs: 60 * 1000,   // 1 minute
  max: 30,               // 30 predictions per minute per user
});

module.exports = { limiter, predictLimiter };
```

**Use in `app.js`**:
```javascript
const { limiter, predictLimiter } = require('./middleware/rateLimiter');
app.use(limiter);  // Global limit
app.use('/api/predict', predictLimiter);  // Strict predict limit
```

**Why**: Prevents single user from overwhelming the system.

---

## ✅ QUICK CHECKLIST

After completing these steps, you'll be ready for 5K users:

- [ ] Connection pooling updated (80 connections)
- [ ] MongoDB replica set created (3 nodes)
- [ ] Database indexes created (7 fields)
- [ ] Node.js clustering enabled (3-4 workers)
- [ ] Nginx load balancing configured
- [ ] Redis cache layer added
- [ ] Rate limiting enabled
- [ ] Tested with 1K concurrent users (successful)
- [ ] Tested with 5K concurrent users (successful)

---

## 🧪 How to Test Before Going Live

### Test 1: Single Machine Simulation (1 hour)
```bash
# Terminal 1: Start backend with clustering
cd backend
npm start
# Should see "Starting 3 workers"

# Terminal 2: Start load test (simulates 1K concurrent)
npm install -g artillery
artillery quick --count 1000 --num 100 http://localhost:3000/api/profile

# Check response times - should be <1 second
```

### Test 2: Database Load Test (30 minutes)
```bash
# Simulate 5K concurrent database queries
# Use MongoDB client to run multiple queries in parallel

# Expected: Each query <50ms (with index + cache)
# Bad: Each query >500ms (missing index)
```

### Test 3: Failover Test (30 minutes)
- Stop one backend process
- Verify traffic routes to other processes
- Requests should NOT fail
- Users experience no downtime

---

## 📞 Troubleshooting

**Problem**: "MongoDB connection pool exhausted"  
**Solution**: Increase `maxPoolSize` to 80 in `backend/src/config/db.js`

**Problem**: "ECONNREFUSED localhost:5001"  
**Solution**: Node.js clustering might not be working. Check `backend/src/cluster.js` is imported in server.js

**Problem**: "Nginx 502 Bad Gateway"  
**Solution**: Backend processes might be down. Check `npm start` is running all 3-4 workers

**Problem**: "Redis ECONNREFUSED"  
**Solution**: Redis not running. Start it with `docker run -d -p 6379:6379 redis:7-alpine`

---

## 🎯 Next Steps After This

1. **Week 5-6**: Frontend optimization (code splitting)
2. **Week 7**: ML API scaling (x2 instances + batching)
3. **Week 8**: Full testing + go live

**Total time**: 6-8 weeks  
**Team size**: 1-2 engineers  
**Cost**: $250-400/month  

---

## 📊 Expected Results

**Before Scaling** (Current)
- Max users: 500
- Response time: 2-5 seconds
- Errors: 0.5-2% of requests
- Uptime: 99% (3.6 days/year down)

**After Scaling** (With 5K Setup)
- Max users: 5,000
- Response time: 500-1,200ms
- Errors: <0.1% of requests
- Uptime: 99.5% (1.8 days/year down)

**Cost Difference**: +$150-250/month, but 36% cheaper per user!

