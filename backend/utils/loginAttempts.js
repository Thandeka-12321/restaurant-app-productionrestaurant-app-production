import Redis from 'ioredis';

// Configuration
const MAX_ATTEMPTS = Number(process.env.LOGIN_MAX_ATTEMPTS) || 5; // block after N failed attempts
const BLOCK_SECONDS = Number(process.env.LOGIN_BLOCK_SECONDS) || 5 * 60; // default 5 minutes

// If REDIS_URL provided, use Redis for counting; otherwise fall back to in-memory Map
let redisClient;
if (process.env.REDIS_URL) {
  redisClient = new Redis(process.env.REDIS_URL);
}

const attempts = new Map(); // fallback

const keyForIp = (ip) => `login_attempts:${ip}`;

export const incrementAttempt = async (ip) => {
  if (!ip) ip = 'unknown';
  if (redisClient) {
    const key = keyForIp(ip);
    const tx = redisClient.multi();
    tx.incr(key);
    tx.expire(key, BLOCK_SECONDS);
    const res = await tx.exec();
    const count = Number(res[0][1] || 0);
    const blocked = count >= MAX_ATTEMPTS;
    if (blocked) {
      // set block key indicating until when
      await redisClient.set(`${key}:blocked`, '1', 'EX', BLOCK_SECONDS);
    }
    return { count, blocked, ip };
  }

  const now = Date.now();
  const entry = attempts.get(ip) || { count: 0, blockedUntil: null, lastAttempt: now };
  if (entry.blockedUntil && entry.blockedUntil > now) {
    attempts.set(ip, entry);
    return { count: entry.count, blocked: true, ip };
  }

  entry.count = (entry.count || 0) + 1;
  entry.lastAttempt = now;
  if (entry.count >= MAX_ATTEMPTS) {
    entry.blockedUntil = now + BLOCK_SECONDS * 1000;
  }

  attempts.set(ip, entry);
  return { count: entry.count, blocked: !!entry.blockedUntil, ip };
};

export const resetAttempts = async (ip) => {
  if (!ip) ip = 'unknown';
  if (redisClient) {
    const key = keyForIp(ip);
    await redisClient.del(key);
    await redisClient.del(`${key}:blocked`);
    return;
  }
  attempts.delete(ip);
};

export const isBlocked = async (ip) => {
  if (!ip) ip = 'unknown';
  if (redisClient) {
    const key = `${keyForIp(ip)}:blocked`;
    const val = await redisClient.get(key);
    return !!val;
  }
  const entry = attempts.get(ip);
  if (!entry) return false;
  if (entry.blockedUntil && entry.blockedUntil > Date.now()) return true;
  return false;
};

export const getRemainingBlockedMs = async (ip) => {
  if (!ip) ip = 'unknown';
  if (redisClient) {
    const ttl = await redisClient.ttl(`${keyForIp(ip)}:blocked`);
    if (ttl > 0) return ttl * 1000;
    return 0;
  }
  const entry = attempts.get(ip);
  if (!entry || !entry.blockedUntil) return 0;
  return Math.max(0, entry.blockedUntil - Date.now());
};
