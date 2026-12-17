const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const { checkDbHealth } = require('./db');
const { checkRedisHealth } = require('./redis');
const { checkRabbitHealth } = require('./rabbitmq');
const { createLogger } = require('./logger');
const { notFoundHandler, createErrorHandler } = require('./middleware');

function createServiceApp(serviceName, options = {}) {
  const app = express();
  const logger = createLogger(serviceName);
  const startedAt = Date.now();

  app.set('trust proxy', 1);
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

  const origins = (process.env.CORS_ORIGIN || '*')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: origins.includes('*') ? true : origins,
      credentials: true,
    })
  );
  app.use(compression());

  if (!options.skipJsonBody) {
    app.use(express.json({ limit: options.bodyLimit || '5mb' }));
    app.use(express.urlencoded({ extended: true, limit: options.bodyLimit || '5mb' }));
  }

  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      if (req.path !== '/health') {
        logger.info('HTTP request', {
          method: req.method,
          path: req.originalUrl,
          statusCode: res.statusCode,
          durationMs: Date.now() - start,
        });
      }
    });
    next();
  });

  app.get('/health', async (req, res) => {
    const dbOk = options.skipDb ? true : await checkDbHealth();
    const redisOk = options.checkRedis ? await checkRedisHealth() : null;
    const rabbitOk = options.checkRabbit ? checkRabbitHealth() : null;
    const healthy = dbOk;
    res.status(healthy ? 200 : 503).json({
      service: serviceName,
      status: healthy ? 'healthy' : 'degraded',
      uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
      dependencies: {
        postgres: options.skipDb ? 'not_required' : dbOk ? 'up' : 'down',
        redis: redisOk === null ? 'not_checked' : redisOk ? 'up' : 'down',
        rabbitmq: rabbitOk === null ? 'not_checked' : rabbitOk ? 'up' : 'down',
      },
      timestamp: new Date().toISOString(),
    });
  });

  function finalize() {
    app.use(notFoundHandler);
    app.use(createErrorHandler(logger));
    return app;
  }

  return { app, logger, finalize };
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

module.exports = { createServiceApp, slugify };
