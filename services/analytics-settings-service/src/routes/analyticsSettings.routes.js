const express = require('express');
const { z } = require('zod');
const { asyncHandler, requireAdmin, optionalAdmin, validate } = require('@portfolio/shared');
const svc = require('../services/analyticsSettings.service');

const router = express.Router();

const reorderSchema = z.object({
  items: z.array(z.object({ id: z.string().uuid(), display_order: z.number().int() })),
});

const trackSchema = z.object({
  event_type: z.enum(['page_view', 'project_view', 'resume_download', 'contact_submit', 'social_click']),
  path: z.string().min(1).max(255),
  project_slug: z.string().max(220).nullable().optional(),
  referrer: z.string().nullable().optional(),
  device_type: z.string().max(40).optional(),
  session_id: z.string().max(120).nullable().optional(),
});

const sectionSchema = z.object({
  title: z.string().min(1).max(180).optional(),
  subtitle: z.string().max(255).nullable().optional(),
  description: z.string().nullable().optional(),
  is_enabled: z.boolean().optional(),
  display_order: z.number().int().optional(),
});

const navSchema = z.object({
  label: z.string().min(1).max(100),
  href: z.string().min(1).max(255),
  location: z.enum(['header', 'footer']).optional(),
  is_external: z.boolean().optional(),
  is_enabled: z.boolean().optional(),
  display_order: z.number().int().optional(),
});

const seoSchema = z.object({
  meta_title: z.string().min(2).max(255),
  meta_description: z.string().min(2),
  meta_keywords: z.string().nullable().optional(),
  og_image_url: z.string().nullable().optional(),
  canonical_url: z.string().nullable().optional(),
  robots: z.string().max(100).optional(),
});

const settingsSchema = z.object({
  site_title: z.string().min(2).max(180).optional(),
  site_tagline: z.string().max(255).nullable().optional(),
  primary_email: z.string().nullable().optional(),
  footer_text: z.string().nullable().optional(),
  copyright_text: z.string().max(255).nullable().optional(),
  maintenance_mode: z.boolean().optional(),
  theme_mode: z.enum(['dark', 'midnight']).optional(),
  accent_primary: z.string().max(30).optional(),
  accent_secondary: z.string().max(30).optional(),
  glass_opacity: z.number().min(0.1).max(1).optional(),
  enable_animations: z.boolean().optional(),
  enable_custom_cursor: z.boolean().optional(),
});

// Analytics
router.post('/analytics/track', validate(trackSchema), asyncHandler(async (req, res) => {
  await svc.trackEvent(req.body);
  res.status(201).json({ success: true });
}));

router.get('/analytics/summary', requireAdmin, asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.getAnalyticsSummary(req.query.days) });
}));

// Sections
router.get('/sections', asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.listSections() });
}));
router.patch('/sections/reorder', requireAdmin, validate(reorderSchema), asyncHandler(async (req, res) => {
  await svc.reorderSections(req.body.items);
  res.json({ success: true, message: 'Sections reordered.' });
}));
router.put('/sections/:id', requireAdmin, validate(sectionSchema), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.updateSection(req.params.id, req.body, req.admin.fullName) });
}));

// Navigation
router.get('/navigation', optionalAdmin, asyncHandler(async (req, res) => {
  const includeAll = Boolean(req.admin && req.query.includeAll === 'true');
  res.json({ success: true, data: await svc.listNavigation(includeAll) });
}));
router.post('/navigation', requireAdmin, validate(navSchema), asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await svc.createNavigationItem(req.body, req.admin.fullName) });
}));
router.patch('/navigation/reorder', requireAdmin, validate(reorderSchema), asyncHandler(async (req, res) => {
  await svc.reorderNavigation(req.body.items);
  res.json({ success: true, message: 'Navigation reordered.' });
}));
router.put('/navigation/:id', requireAdmin, validate(navSchema.partial()), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.updateNavigationItem(req.params.id, req.body, req.admin.fullName) });
}));
router.delete('/navigation/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteNavigationItem(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Navigation item deleted.' });
}));

// SEO
router.get('/seo', asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.listSeo() });
}));
router.put('/seo/:pageKey', requireAdmin, validate(seoSchema), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.upsertSeo(req.params.pageKey, req.body, req.admin.fullName) });
}));

// Settings
router.get('/settings', asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.getSettings() });
}));
router.put('/settings', requireAdmin, validate(settingsSchema), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.updateSettings(req.body, req.admin.fullName) });
}));

module.exports = router;
