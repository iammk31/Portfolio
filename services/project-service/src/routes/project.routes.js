const express = require('express');
const { z } = require('zod');
const { asyncHandler, requireAdmin, optionalAdmin, validate } = require('@portfolio/shared');
const svc = require('../services/project.service');

const router = express.Router();

const reorderSchema = z.object({
  items: z.array(z.object({ id: z.string().uuid(), display_order: z.number().int() })),
});

const categorySchema = z.object({
  name: z.string().min(2).max(150),
  slug: z.string().max(160).optional(),
  description: z.string().nullable().optional(),
  color_accent: z.string().max(40).optional(),
  display_order: z.number().int().optional(),
  is_published: z.boolean().optional(),
});

const projectSchema = z.object({
  category_id: z.string().uuid().nullable().optional(),
  name: z.string().min(2).max(200),
  slug: z.string().max(220).optional(),
  tagline: z.string().min(2).max(255),
  short_description: z.string().min(5),
  detailed_description: z.string().nullable().optional(),
  logo_url: z.string().nullable().optional(),
  thumbnail_url: z.string().nullable().optional(),
  start_date: z.string().nullable().optional(),
  completion_date: z.string().nullable().optional(),
  status: z.enum(['completed', 'in_progress', 'planned', 'archived', 'prototype']).optional(),
  is_featured: z.boolean().optional(),
  is_published: z.boolean().optional(),
  display_order: z.number().int().optional(),
  technologies: z.array(z.object({
    name: z.string().min(1),
    layer: z.enum(['frontend', 'backend', 'database', 'architecture', 'tools', 'hosting']).optional(),
    icon_name: z.string().nullable().optional(),
    display_order: z.number().int().optional(),
  })).optional(),
  media: z.array(z.object({
    media_url: z.string().min(1),
    title: z.string().nullable().optional(),
    alt_text: z.string().nullable().optional(),
    caption: z.string().nullable().optional(),
    media_type: z.enum(['screenshot', 'diagram', 'video', 'other']).optional(),
    display_order: z.number().int().optional(),
  })).optional(),
  links: z.array(z.object({
    label: z.string().min(1),
    link_type: z.enum(['live', 'github_frontend', 'github_backend', 'github_fullstack', 'documentation', 'demo', 'other']).optional(),
    url: z.string().min(1),
    display_order: z.number().int().optional(),
  })).optional(),
  case_study: z.object({
    overview: z.string().nullable().optional(),
    objectives: z.string().nullable().optional(),
    my_role: z.string().nullable().optional(),
    my_contribution: z.string().nullable().optional(),
    responsibilities: z.array(z.string()).optional(),
    features_implemented: z.array(z.string()).optional(),
    technical_challenges: z.array(z.string()).optional(),
    solutions_implemented: z.array(z.string()).optional(),
    key_learnings: z.array(z.string()).optional(),
    architecture_overview: z.string().nullable().optional(),
    database_overview: z.string().nullable().optional(),
    api_microservices_info: z.string().nullable().optional(),
  }).nullable().optional(),
});

const diagramSchema = z.object({
  project_id: z.string().uuid(),
  title: z.string().min(2).max(200),
  diagram_type: z.enum(['system', 'database_er', 'microservices', 'data_flow']).optional(),
  description: z.string().nullable().optional(),
  nodes_json: z.array(z.any()).optional(),
  edges_json: z.array(z.any()).optional(),
  mermaid_definition: z.string().nullable().optional(),
  image_url: z.string().nullable().optional(),
  display_order: z.number().int().optional(),
  is_published: z.boolean().optional(),
});

// Categories
router.get('/project-categories', optionalAdmin, asyncHandler(async (req, res) => {
  const includeAll = Boolean(req.admin && req.query.includeAll === 'true');
  res.json({ success: true, data: await svc.listProjectCategories(includeAll) });
}));
router.post('/project-categories', requireAdmin, validate(categorySchema), asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await svc.createProjectCategory(req.body, req.admin.fullName) });
}));
router.patch('/project-categories/reorder', requireAdmin, validate(reorderSchema), asyncHandler(async (req, res) => {
  await svc.reorder('project_categories', req.body.items);
  res.json({ success: true, message: 'Project categories reordered.' });
}));
router.put('/project-categories/:id', requireAdmin, validate(categorySchema.partial()), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.updateProjectCategory(req.params.id, req.body, req.admin.fullName) });
}));
router.delete('/project-categories/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteProjectCategory(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Project category deleted.' });
}));

// Projects
router.get('/projects', optionalAdmin, asyncHandler(async (req, res) => {
  const includeAll = Boolean(req.admin && req.query.includeAll === 'true');
  res.json({
    success: true,
    data: await svc.listProjects({
      includeAll,
      categoryId: req.query.categoryId,
      categorySlug: req.query.categorySlug,
      featured: req.query.featured,
      status: req.query.status,
      search: req.query.search,
      sort: req.query.sort,
    }),
  });
}));

router.patch('/projects/reorder', requireAdmin, validate(reorderSchema), asyncHandler(async (req, res) => {
  await svc.reorder('projects', req.body.items);
  res.json({ success: true, message: 'Projects reordered.' });
}));

router.get('/projects/:slugOrId', optionalAdmin, asyncHandler(async (req, res) => {
  const includeUnpublished = Boolean(req.admin && req.query.preview === 'true');
  const trackView = !req.admin && req.query.trackView !== 'false';
  res.json({
    success: true,
    data: await svc.getProject(req.params.slugOrId, { includeUnpublished, trackView }),
  });
}));

router.post('/projects', requireAdmin, validate(projectSchema), asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await svc.createProject(req.body, req.admin.fullName) });
}));

router.put('/projects/:id', requireAdmin, validate(projectSchema.partial()), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.updateProject(req.params.id, req.body, req.admin.fullName) });
}));

router.patch('/projects/:id/status', requireAdmin, asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.patchProjectStatus(req.params.id, req.body, req.admin.fullName) });
}));

router.delete('/projects/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteProject(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Project deleted.' });
}));

// Architecture Diagrams
router.get('/architecture-diagrams', optionalAdmin, asyncHandler(async (req, res) => {
  const includeAll = Boolean(req.admin && req.query.includeAll === 'true');
  res.json({
    success: true,
    data: await svc.listDiagrams({ includeAll, projectId: req.query.projectId }),
  });
}));
router.post('/architecture-diagrams', requireAdmin, validate(diagramSchema), asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await svc.createDiagram(req.body, req.admin.fullName) });
}));
router.put('/architecture-diagrams/:id', requireAdmin, validate(diagramSchema.partial()), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.updateDiagram(req.params.id, req.body, req.admin.fullName) });
}));
router.delete('/architecture-diagrams/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteDiagram(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Architecture diagram deleted.' });
}));

module.exports = router;
