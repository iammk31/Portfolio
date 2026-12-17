const Redis = require('ioredis');

let client = null;
let ready = false;

function getRedisClient() {
  if (!client && process.env.REDIS_URL) {
    client = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 2,
      enableReadyCheck: true,
      lazyConnect: true,
      retryStrategy(times) {
        if (times > 10) return null;
        return Math.min(times * 250, 3000);
      },
    });
    client.on('ready', () => {
      ready = true;
    });
    client.on('error', (err) => {
      ready = false;
      console.warn('[redis] Connection warning:', err.message);
    });
    client.connect().catch(() => {});
  }
  return client;
}

async function cacheGet(key) {
  try {
    const r = getRedisClient();
    if (!r || !ready) return null;
    const raw = await r.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function cacheSet(key, value, ttlSeconds = 120) {
  try {
    const r = getRedisClient();
    if (!r || !ready) return;
    await r.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  } catch {
    // Non-fatal cache write failure
  }
}

async function cacheDel(...keys) {
  try {
    const r = getRedisClient();
    if (!r || !ready || keys.length === 0) return;
    await r.del(...keys);
  } catch {
    // Non-fatal
  }
}

async function cacheInvalidatePattern(pattern) {
  try {
    const r = getRedisClient();
    if (!r || !ready) return;
    const keys = await r.keys(pattern);
    if (keys.length > 0) {
      await r.del(...keys);
    }
  } catch {
    // Non-fatal
  }
}

async function invalidatePortfolioCache() {
  await cacheInvalidatePattern('portfolio:*');
}

async function checkRedisHealth() {
  try {
    const r = getRedisClient();
    if (!r) return false;
    const pong = await r.ping();
    return pong === 'PONG';
  } catch {
    return false;
  }
}

module.exports = {
  getRedisClient,
  cacheGet,
  cacheSet,
  cacheDel,
  cacheInvalidatePattern,
  invalidatePortfolioCache,
  checkRedisHealth,
};
