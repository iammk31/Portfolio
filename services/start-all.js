const { spawn } = require('child_process');
const http = require('http');
const path = require('path');

const GATEWAY_PORT = String(process.env.PORT || '4000');

const INTERNAL_SERVICES = [
  { name: 'auth-service', port: 4001 },
  { name: 'profile-service', port: 4002 },
  { name: 'skills-experience-service', port: 4003 },
  { name: 'project-service', port: 4004 },
  { name: 'media-service', port: 4005 },
  { name: 'contact-service', port: 4006 },
  { name: 'learning-activity-service', port: 4007 },
  { name: 'analytics-settings-service', port: 4008 },
];

const children = new Map();
let shuttingDown = false;

function buildNodeOptions() {
  const existing = process.env.NODE_OPTIONS || '';
  if (existing.includes('--max-old-space-size')) return existing;
  return `${existing} --max-old-space-size=96`.trim();
}

function spawnService(name, port, extraEnv = {}) {
  const serviceDir = path.join(__dirname, name);
  const child = spawn(process.execPath, ['src/index.js'], {
    cwd: serviceDir,
    stdio: 'inherit',
    env: {
      ...process.env,
      PORT: String(port),
      PG_POOL_MAX: process.env.PG_POOL_MAX || '4',
      NODE_OPTIONS: buildNodeOptions(),
      ...extraEnv,
    },
  });

  children.set(name, child);

  child.on('exit', (code, signal) => {
    children.delete(name);
    if (shuttingDown) return;
    console.error(`[supervisor] ${name} exited (code=${code}, signal=${signal}); restarting in 2s...`);
    setTimeout(() => {
      if (!shuttingDown) {
        spawnService(name, port, extraEnv);
      }
    }, 2000);
  });

  return child;
}

function probeHealth(port) {
  return new Promise((resolve) => {
    const req = http.get(`http://127.0.0.1:${port}/health`, { timeout: 1500 }, (res) => {
      res.resume();
      resolve(true);
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function waitForInternalServices(timeoutMs = 12000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline && !shuttingDown) {
    const results = await Promise.all(INTERNAL_SERVICES.map((s) => probeHealth(s.port)));
    if (results.every(Boolean)) return;
    await new Promise((r) => setTimeout(r, 250));
  }
}

function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[supervisor] Received ${signal}, stopping all services...`);
  for (const child of children.values()) {
    child.kill('SIGTERM');
  }
  setTimeout(() => process.exit(0), 2500).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

async function main() {
  console.log(`[supervisor] Starting ${INTERNAL_SERVICES.length} internal microservices...`);
  for (const svc of INTERNAL_SERVICES) {
    spawnService(svc.name, svc.port);
  }

  await waitForInternalServices();
  if (shuttingDown) return;

  console.log(`[supervisor] Starting api-gateway on port ${GATEWAY_PORT}...`);
  spawnService('api-gateway', GATEWAY_PORT, {
    AUTH_SERVICE_URL: process.env.AUTH_SERVICE_URL || 'http://127.0.0.1:4001',
    PROFILE_SERVICE_URL: process.env.PROFILE_SERVICE_URL || 'http://127.0.0.1:4002',
    SKILLS_EXPERIENCE_SERVICE_URL: process.env.SKILLS_EXPERIENCE_SERVICE_URL || 'http://127.0.0.1:4003',
    PROJECT_SERVICE_URL: process.env.PROJECT_SERVICE_URL || 'http://127.0.0.1:4004',
    MEDIA_SERVICE_URL: process.env.MEDIA_SERVICE_URL || 'http://127.0.0.1:4005',
    CONTACT_SERVICE_URL: process.env.CONTACT_SERVICE_URL || 'http://127.0.0.1:4006',
    LEARNING_ACTIVITY_SERVICE_URL: process.env.LEARNING_ACTIVITY_SERVICE_URL || 'http://127.0.0.1:4007',
    ANALYTICS_SETTINGS_SERVICE_URL: process.env.ANALYTICS_SETTINGS_SERVICE_URL || 'http://127.0.0.1:4008',
  });
}

main().catch((err) => {
  console.error('[supervisor] Fatal startup error:', err);
  process.exit(1);
});
