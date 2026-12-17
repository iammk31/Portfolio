import api from './client';

export const portfolioApi = {
  // Public & Bootstrap
  getBootstrap: (preview = false) =>
    api.get('/portfolio/bootstrap', { params: preview ? { preview: 'true' } : {} }).then((r) => r.data.data),

  getProject: (slugOrId, preview = false) =>
    api.get(`/projects/${slugOrId}`, { params: preview ? { preview: 'true', trackView: 'false' } : {} }).then((r) => r.data.data),

  trackAnalytics: (payload) => api.post('/analytics/track', payload).catch(() => {}),
  trackResumeDownload: (id) => api.post(`/resumes/${id}/download`).catch(() => {}),
  submitInquiry: (payload) => api.post('/inquiries', payload).then((r) => r.data),

  // Auth
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data.data),
  logout: (refreshToken) => api.post('/auth/logout', { refreshToken }).catch(() => {}),
  getMe: () => api.get('/auth/me').then((r) => r.data.data),
  updateAccount: (payload) => api.patch('/auth/account', payload).then((r) => r.data.data),

  // Admin Dashboard & Health
  getDashboard: () => api.get('/admin/dashboard').then((r) => r.data.data),
  getHealthAll: () => api.get('/health/all').then((r) => r.data),

  // Profile, Interests, About, Education, Socials, Resumes
  getProfile: () => api.get('/profile').then((r) => r.data.data),
  saveProfile: (data) => api.put('/profile', data).then((r) => r.data.data),

  listInterests: (includeAll = true) => api.get('/profile/interests', { params: { includeAll } }).then((r) => r.data.data),
  createInterest: (data) => api.post('/profile/interests', data).then((r) => r.data.data),
  updateInterest: (id, data) => api.put(`/profile/interests/${id}`, data).then((r) => r.data.data),
  deleteInterest: (id) => api.delete(`/profile/interests/${id}`),
  reorderInterests: (items) => api.patch('/profile/interests/reorder', { items }),

  getAbout: () => api.get('/about').then((r) => r.data.data),
  saveAbout: (data) => api.put('/about', data).then((r) => r.data.data),

  listEducation: (includeAll = true) => api.get('/education', { params: { includeAll } }).then((r) => r.data.data),
  createEducation: (data) => api.post('/education', data).then((r) => r.data.data),
  updateEducation: (id, data) => api.put(`/education/${id}`, data).then((r) => r.data.data),
  deleteEducation: (id) => api.delete(`/education/${id}`),
  reorderEducation: (items) => api.patch('/education/reorder', { items }),

  listSocialLinks: (includeAll = true) => api.get('/social-links', { params: { includeAll } }).then((r) => r.data.data),
  createSocialLink: (data) => api.post('/social-links', data).then((r) => r.data.data),
  updateSocialLink: (id, data) => api.put(`/social-links/${id}`, data).then((r) => r.data.data),
  deleteSocialLink: (id) => api.delete(`/social-links/${id}`),
  reorderSocialLinks: (items) => api.patch('/social-links/reorder', { items }),

  listResumes: () => api.get('/resumes').then((r) => r.data.data),
  createResume: (data) => api.post('/resumes', data).then((r) => r.data.data),
  updateResume: (id, data) => api.put(`/resumes/${id}`, data).then((r) => r.data.data),
  deleteResume: (id) => api.delete(`/resumes/${id}`),

  // Skills, Experiences, Certifications, Achievements
  listSkillCategories: (includeAll = true) => api.get('/skill-categories', { params: { includeAll } }).then((r) => r.data.data),
  createSkillCategory: (data) => api.post('/skill-categories', data).then((r) => r.data.data),
  updateSkillCategory: (id, data) => api.put(`/skill-categories/${id}`, data).then((r) => r.data.data),
  deleteSkillCategory: (id) => api.delete(`/skill-categories/${id}`),
  reorderSkillCategories: (items) => api.patch('/skill-categories/reorder', { items }),

  listSkills: (params = { includeAll: true }) => api.get('/skills', { params }).then((r) => r.data.data),
  createSkill: (data) => api.post('/skills', data).then((r) => r.data.data),
  updateSkill: (id, data) => api.put(`/skills/${id}`, data).then((r) => r.data.data),
  deleteSkill: (id) => api.delete(`/skills/${id}`),
  reorderSkills: (items) => api.patch('/skills/reorder', { items }),

  listExperiences: (includeAll = true) => api.get('/experiences', { params: { includeAll } }).then((r) => r.data.data),
  createExperience: (data) => api.post('/experiences', data).then((r) => r.data.data),
  updateExperience: (id, data) => api.put(`/experiences/${id}`, data).then((r) => r.data.data),
  deleteExperience: (id) => api.delete(`/experiences/${id}`),
  reorderExperiences: (items) => api.patch('/experiences/reorder', { items }),

  listCertifications: (includeAll = true) => api.get('/certifications', { params: { includeAll } }).then((r) => r.data.data),
  createCertification: (data) => api.post('/certifications', data).then((r) => r.data.data),
  updateCertification: (id, data) => api.put(`/certifications/${id}`, data).then((r) => r.data.data),
  deleteCertification: (id) => api.delete(`/certifications/${id}`),
  reorderCertifications: (items) => api.patch('/certifications/reorder', { items }),

  listAchievements: (includeAll = true) => api.get('/achievements', { params: { includeAll } }).then((r) => r.data.data),
  createAchievement: (data) => api.post('/achievements', data).then((r) => r.data.data),
  updateAchievement: (id, data) => api.put(`/achievements/${id}`, data).then((r) => r.data.data),
  deleteAchievement: (id) => api.delete(`/achievements/${id}`),
  reorderAchievements: (items) => api.patch('/achievements/reorder', { items }),

  // Projects, Categories, Architecture Diagrams
  listProjectCategories: (includeAll = true) => api.get('/project-categories', { params: { includeAll } }).then((r) => r.data.data),
  createProjectCategory: (data) => api.post('/project-categories', data).then((r) => r.data.data),
  updateProjectCategory: (id, data) => api.put(`/project-categories/${id}`, data).then((r) => r.data.data),
  deleteProjectCategory: (id) => api.delete(`/project-categories/${id}`),
  reorderProjectCategories: (items) => api.patch('/project-categories/reorder', { items }),

  listProjects: (params = { includeAll: true }) => api.get('/projects', { params }).then((r) => r.data.data),
  createProject: (data) => api.post('/projects', data).then((r) => r.data.data),
  updateProject: (id, data) => api.put(`/projects/${id}`, data).then((r) => r.data.data),
  patchProjectStatus: (id, data) => api.patch(`/projects/${id}/status`, data).then((r) => r.data.data),
  deleteProject: (id) => api.delete(`/projects/${id}`),
  reorderProjects: (items) => api.patch('/projects/reorder', { items }),

  listDiagrams: (params = { includeAll: true }) => api.get('/architecture-diagrams', { params }).then((r) => r.data.data),
  createDiagram: (data) => api.post('/architecture-diagrams', data).then((r) => r.data.data),
  updateDiagram: (id, data) => api.put(`/architecture-diagrams/${id}`, data).then((r) => r.data.data),
  deleteDiagram: (id) => api.delete(`/architecture-diagrams/${id}`),

  // Media Library
  listMedia: (params = {}) => api.get('/media', { params }).then((r) => r.data.data),
  uploadMedia: (formData) =>
    api.post('/media/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data.data),
  updateMediaMeta: (id, data) => api.put(`/media/${id}`, data).then((r) => r.data.data),
  replaceMedia: (id, formData) =>
    api.post(`/media/${id}/replace`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data.data),
  deleteMedia: (id) => api.delete(`/media/${id}`),

  // Inquiries
  listInquiries: (params = {}) => api.get('/inquiries', { params }).then((r) => r.data.data),
  updateInquiry: (id, data) => api.patch(`/inquiries/${id}`, data).then((r) => r.data.data),
  deleteInquiry: (id) => api.delete(`/inquiries/${id}`),

  // Currently Working On, Learning, Timeline, Activities
  listCurrentWork: (includeAll = true) => api.get('/currently-working', { params: { includeAll } }).then((r) => r.data.data),
  createCurrentWork: (data) => api.post('/currently-working', data).then((r) => r.data.data),
  updateCurrentWork: (id, data) => api.put(`/currently-working/${id}`, data).then((r) => r.data.data),
  deleteCurrentWork: (id) => api.delete(`/currently-working/${id}`),
  reorderCurrentWork: (items) => api.patch('/currently-working/reorder', { items }),

  listLearning: (includeAll = true) => api.get('/learning', { params: { includeAll } }).then((r) => r.data.data),
  createLearning: (data) => api.post('/learning', data).then((r) => r.data.data),
  updateLearning: (id, data) => api.put(`/learning/${id}`, data).then((r) => r.data.data),
  deleteLearning: (id) => api.delete(`/learning/${id}`),
  reorderLearning: (items) => api.patch('/learning/reorder', { items }),

  listTimeline: (includeAll = true) => api.get('/timeline', { params: { includeAll } }).then((r) => r.data.data),
  createTimeline: (data) => api.post('/timeline', data).then((r) => r.data.data),
  updateTimeline: (id, data) => api.put(`/timeline/${id}`, data).then((r) => r.data.data),
  deleteTimeline: (id) => api.delete(`/timeline/${id}`),
  reorderTimeline: (items) => api.patch('/timeline/reorder', { items }),

  listActivities: (limit = 30) => api.get('/activities', { params: { limit } }).then((r) => r.data.data),

  // Sections, Navigation, SEO, Settings
  listSections: () => api.get('/sections').then((r) => r.data.data),
  updateSection: (id, data) => api.put(`/sections/${id}`, data).then((r) => r.data.data),
  reorderSections: (items) => api.patch('/sections/reorder', { items }),

  listNavigation: (includeAll = true) => api.get('/navigation', { params: { includeAll } }).then((r) => r.data.data),
  createNavigation: (data) => api.post('/navigation', data).then((r) => r.data.data),
  updateNavigation: (id, data) => api.put(`/navigation/${id}`, data).then((r) => r.data.data),
  deleteNavigation: (id) => api.delete(`/navigation/${id}`),
  reorderNavigation: (items) => api.patch('/navigation/reorder', { items }),

  listSeo: () => api.get('/seo').then((r) => r.data.data),
  saveSeo: (pageKey, data) => api.put(`/seo/${pageKey}`, data).then((r) => r.data.data),

  getSettings: () => api.get('/settings').then((r) => r.data.data),
  saveSettings: (data) => api.put('/settings', data).then((r) => r.data.data),
};
