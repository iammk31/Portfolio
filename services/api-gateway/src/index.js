require('dotenv').config();
const axios = require('axios');
const rateLimit = require('express-rate-limit');
const { createProxyMiddleware } = require('http-proxy-middleware');
const {
  createServiceApp,
  asyncHandler,
  requireAdmin,
  cacheGet,
  cacheSet,
  checkRedisHealth,
} = require('@portfolio/shared');
const openApiSpec = require('./openapi');

const PORT = Number(process.env.PORT || 4000);

const SERVICES = {
  auth: process.env.AUTH_SERVICE_URL || 'http://localhost:4001',
  profile: process.env.PROFILE_SERVICE_URL || 'http://localhost:4002',
  skills: process.env.SKILLS_EXPERIENCE_SERVICE_URL || 'http://localhost:4003',
  project: process.env.PROJECT_SERVICE_URL || 'http://localhost:4004',
  media: process.env.MEDIA_SERVICE_URL || 'http://localhost:4005',
  contact: process.env.CONTACT_SERVICE_URL || 'http://localhost:4006',
  learning: process.env.LEARNING_ACTIVITY_SERVICE_URL || 'http://localhost:4007',
  analytics: process.env.ANALYTICS_SETTINGS_SERVICE_URL || 'http://localhost:4008',
};

// Skip global JSON body parsing so http-proxy-middleware streams JSON & multipart uploads cleanly
const { app, logger, finalize } = createServiceApp('api-gateway', {
  skipDb: true,
  skipJsonBody: true,
  checkRedis: true,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
});

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many messages sent. Please try again shortly.' },
});

app.use('/api/v1/auth/login', authLimiter);
app.use('/api/v1/inquiries', (req, res, next) => {
  if (req.method === 'POST') return contactLimiter(req, res, next);
  return next();
});

// OpenAPI Docs JSON
app.get('/api/v1/docs.json', (req, res) => {
  res.json(openApiSpec);
});

// Aggregated Public Portfolio Bootstrap (Redis Cached)
async function safeGet(url, headers = {}) {
  try {
    const res = await axios.get(url, { timeout: 6000, headers });
    return res.data?.data ?? null;
  } catch (err) {
    logger.warn(`Downstream fetch failed: ${url}`, { error: err.message });
    return null;
  }
}

app.get(
  '/api/v1/portfolio/bootstrap',
  asyncHandler(async (req, res) => {
    const isPreview = req.query.preview === 'true' && Boolean(req.headers.authorization);
    if (!isPreview) {
      const cached = await cacheGet('portfolio:bootstrap');
      if (cached) {
        res.setHeader('X-Cache', 'HIT');
        return res.json({ success: true, data: cached });
      }
    }

    const headers = isPreview ? { Authorization: req.headers.authorization } : {};
    const q = isPreview ? '?includeAll=true' : '';

    const [
      profile,
      interests,
      about,
      education,
      socialLinks,
      activeResume,
      skillCategories,
      skills,
      experiences,
      certifications,
      achievements,
      projectCategories,
      projects,
      currentlyWorking,
      learningTopics,
      timeline,
      sections,
      navigation,
      seo,
      settings,
    ] = await Promise.all([
      safeGet(`${SERVICES.profile}/api/v1/profile`, headers),
      safeGet(`${SERVICES.profile}/api/v1/profile/interests${q}`, headers),
      safeGet(`${SERVICES.profile}/api/v1/about`, headers),
      safeGet(`${SERVICES.profile}/api/v1/education${q}`, headers),
      safeGet(`${SERVICES.profile}/api/v1/social-links${q}`, headers),
      safeGet(`${SERVICES.profile}/api/v1/resumes/active`, headers),
      safeGet(`${SERVICES.skills}/api/v1/skill-categories${q}`, headers),
      safeGet(`${SERVICES.skills}/api/v1/skills${q}`, headers),
      safeGet(`${SERVICES.skills}/api/v1/experiences${q}`, headers),
      safeGet(`${SERVICES.skills}/api/v1/certifications${q}`, headers),
      safeGet(`${SERVICES.skills}/api/v1/achievements${q}`, headers),
      safeGet(`${SERVICES.project}/api/v1/project-categories${q}`, headers),
      safeGet(`${SERVICES.project}/api/v1/projects${q}`, headers),
      safeGet(`${SERVICES.learning}/api/v1/currently-working${q}`, headers),
      safeGet(`${SERVICES.learning}/api/v1/learning${q}`, headers),
      safeGet(`${SERVICES.learning}/api/v1/timeline${q}`, headers),
      safeGet(`${SERVICES.analytics}/api/v1/sections`, headers),
      safeGet(`${SERVICES.analytics}/api/v1/navigation${q}`, headers),
      safeGet(`${SERVICES.analytics}/api/v1/seo`, headers),
      safeGet(`${SERVICES.analytics}/api/v1/settings`, headers),
    ]);

    const payload = {
      profile,
      interests: interests || [],
      about,
      education: education || [],
      socialLinks: socialLinks || [],
      activeResume,
      skillCategories: skillCategories || [],
      skills: skills || [],
      experiences: experiences || [],
      certifications: certifications || [],
      achievements: achievements || [],
      projectCategories: projectCategories || [],
      projects: projects || [],
      currentlyWorking: currentlyWorking || [],
      learningTopics: learningTopics || [],
      timeline: timeline || [],
      sections: sections || [],
      navigation: navigation || [],
      seo: seo || [],
      settings,
    };

    if (!isPreview) {
      await cacheSet('portfolio:bootstrap', payload, 120);
      res.setHeader('X-Cache', 'MISS');
    }

    return res.json({ success: true, data: payload });
  })
);

// Aggregated Admin Dashboard Overview
app.get(
  '/api/v1/admin/dashboard',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const headers = { Authorization: req.headers.authorization };
    const [projects, skills, experiences, inquiries, analytics, activities, currentWork, learning] =
      await Promise.all([
        safeGet(`${SERVICES.project}/api/v1/projects?includeAll=true`, headers),
        safeGet(`${SERVICES.skills}/api/v1/skills?includeAll=true`, headers),
        safeGet(`${SERVICES.skills}/api/v1/experiences?includeAll=true`, headers),
        safeGet(`${SERVICES.contact}/api/v1/inquiries`, headers),
        safeGet(`${SERVICES.analytics}/api/v1/analytics/summary?days=14`, headers),
        safeGet(`${SERVICES.learning}/api/v1/activities?limit=15`, headers),
        safeGet(`${SERVICES.learning}/api/v1/currently-working?includeAll=true`, headers),
        safeGet(`${SERVICES.learning}/api/v1/learning?includeAll=true`, headers),
      ]);

    const allProjects = projects || [];
    const allInquiries = inquiries || [];

    res.json({
      success: true,
      data: {
        counts: {
          totalProjects: allProjects.length,
          publishedProjects: allProjects.filter((p) => p.is_published).length,
          featuredProjects: allProjects.filter((p) => p.is_featured).length,
          totalSkills: (skills || []).length,
          totalExperiences: (experiences || []).length,
          totalInquiries: allInquiries.length,
          unreadInquiries: allInquiries.filter((i) => i.status === 'unread').length,
          totalLearningTopics: (learning || []).length,
        },
        analytics: analytics || { totals: {}, dailySeries: [], topProjects: [], deviceBreakdown: [] },
        recentInquiries: allInquiries.slice(0, 5),
        recentActivities: activities || [],
        activeWork: (currentWork || []).find((c) => c.is_active) || null,
      },
    });
  })
);

// Aggregated Downstream Health Check
app.get('/api/v1/health/all', async (req, res) => {
  const entries = await Promise.all(
    Object.entries(SERVICES).map(async ([name, url]) => {
      try {
        const r = await axios.get(`${url}/health`, { timeout: 2500 });
        return [name, r.data];
      } catch (err) {
        return [name, { service: name, status: 'unreachable', error: err.message }];
      }
    })
  );
  const redisUp = await checkRedisHealth();
  res.json({
    gateway: 'healthy',
    redis: redisUp ? 'up' : 'down',
    services: Object.fromEntries(entries),
  });
});

// Proxy Helper
function mountProxy(prefixes, target) {
  app.use(
    createProxyMiddleware({
      pathFilter: prefixes,
      target,
      changeOrigin: true,
      proxyTimeout: 30000,
      on: {
        error: (err, req, res) => {
          logger.error(`Proxy error to ${target}`, { error: err.message, path: req.originalUrl });
          if (!res.headersSent) {
            res.status(502).json({ success: false, message: 'Upstream microservice unavailable.' });
          }
        },
      },
    })
  );
}

mountProxy(['/api/v1/auth'], SERVICES.auth);
mountProxy(
  ['/api/v1/profile', '/api/v1/about', '/api/v1/education', '/api/v1/social-links', '/api/v1/resumes'],
  SERVICES.profile
);
mountProxy(
  ['/api/v1/skill-categories', '/api/v1/skills', '/api/v1/experiences', '/api/v1/certifications', '/api/v1/achievements'],
  SERVICES.skills
);
mountProxy(['/api/v1/project-categories', '/api/v1/projects', '/api/v1/architecture-diagrams'], SERVICES.project);
mountProxy(['/api/v1/media', '/uploads'], SERVICES.media);
mountProxy(['/api/v1/inquiries'], SERVICES.contact);
mountProxy(['/api/v1/currently-working', '/api/v1/learning', '/api/v1/timeline', '/api/v1/activities'], SERVICES.learning);
mountProxy(
  ['/api/v1/analytics', '/api/v1/sections', '/api/v1/navigation', '/api/v1/seo', '/api/v1/settings'],
  SERVICES.analytics
);

finalize();

app.listen(PORT, () => {
  logger.info(`api-gateway listening on port ${PORT}`);
});
