const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Mohit Kumar Developer Portfolio & Admin CMS API',
    version: '1.0.0',
    description:
      'Microservices REST API Gateway powering Mohit Kumar personal portfolio, interactive project case studies, media library, and private single-admin dashboard.',
  },
  servers: [{ url: '/api/v1', description: 'API Gateway v1' }],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  paths: {
    '/health': { get: { summary: 'Aggregated microservices health check', tags: ['System'] } },
    '/portfolio/bootstrap': { get: { summary: 'Cached aggregated public portfolio payload', tags: ['Public'] } },
    '/admin/dashboard': {
      get: { summary: 'Admin dashboard metrics & activity overview', security: [{ BearerAuth: [] }], tags: ['Admin'] },
    },
    '/auth/login': { post: { summary: 'Admin login (single ADMIN role)', tags: ['Auth'] } },
    '/auth/refresh': { post: { summary: 'Refresh Admin access token', tags: ['Auth'] } },
    '/auth/me': { get: { summary: 'Get authenticated Admin details', security: [{ BearerAuth: [] }], tags: ['Auth'] } },
    '/profile': {
      get: { summary: 'Get personal profile', tags: ['Profile'] },
      put: { summary: 'Update personal profile', security: [{ BearerAuth: [] }], tags: ['Profile'] },
    },
    '/skills': {
      get: { summary: 'List technical skills with filters', tags: ['Skills'] },
      post: { summary: 'Create technical skill', security: [{ BearerAuth: [] }], tags: ['Skills'] },
    },
    '/projects': {
      get: { summary: 'List portfolio projects', tags: ['Projects'] },
      post: { summary: 'Create project with case study & tech stack', security: [{ BearerAuth: [] }], tags: ['Projects'] },
    },
    '/projects/{slugOrId}': {
      get: { summary: 'Get full project details, case study, and diagrams', tags: ['Projects'] },
    },
    '/media/upload': {
      post: { summary: 'Upload image or PDF to Media Library', security: [{ BearerAuth: [] }], tags: ['Media'] },
    },
    '/inquiries': {
      post: { summary: 'Submit public contact inquiry', tags: ['Contact'] },
      get: { summary: 'List contact inquiries', security: [{ BearerAuth: [] }], tags: ['Contact'] },
    },
    '/currently-working': { get: { summary: 'Get active building updates', tags: ['Learning & Activity'] } },
    '/learning': { get: { summary: 'Get learning journey topics', tags: ['Learning & Activity'] } },
    '/timeline': { get: { summary: 'Get development journey timeline', tags: ['Learning & Activity'] } },
    '/analytics/summary': {
      get: { summary: 'Get visitor & project analytics summary', security: [{ BearerAuth: [] }], tags: ['Analytics'] },
    },
    '/settings': {
      get: { summary: 'Get website settings & appearance', tags: ['Settings'] },
      put: { summary: 'Update website settings & appearance', security: [{ BearerAuth: [] }], tags: ['Settings'] },
    },
  },
};

module.exports = openApiSpec;
