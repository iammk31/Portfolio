const express = require('express');
const { z } = require('zod');
const { asyncHandler, requireAdmin, optionalAdmin, validate } = require('@portfolio/shared');
const svc = require('../services/skillsExperience.service');

const router = express.Router();

const reorderSchema = z.object({
  items: z.array(z.object({ id: z.string().uuid(), display_order: z.number().int() })),
});

const categorySchema = z.object({
  name: z.string().min(2).max(150),
  slug: z.string().max(160).optional(),
  description: z.string().nullable().optional(),
  icon_name: z.string().max(80).optional(),
  display_order: z.number().int().optional(),
  is_published: z.boolean().optional(),
});

const skillSchema = z.object({
  category_id: z.string().uuid().nullable().optional(),
  name: z.string().min(1).max(120),
  slug: z.string().max(140).optional(),
  icon_name: z.string().max(80).optional(),
  icon_url: z.string().nullable().optional(),
  proficiency_level: z.number().int().min(1).max(100).nullable().optional(),
  experience_years: z.number().nonnegative().nullable().optional(),
  status: z.enum(['core', 'proficient', 'learning', 'exploring']).optional(),
  description: z.string().nullable().optional(),
  is_featured: z.boolean().optional(),
  display_order: z.number().int().optional(),
  is_published: z.boolean().optional(),
});

const experienceSchema = z.object({
  company_name: z.string().min(1).max(200),
  job_title: z.string().min(1).max(200),
  employment_type: z.string().max(80).optional(),
  location: z.string().max(150).nullable().optional(),
  start_date: z.string().min(4),
  end_date: z.string().nullable().optional(),
  is_current: z.boolean().optional(),
  description: z.string().nullable().optional(),
  responsibilities: z.array(z.string()).optional(),
  technologies: z.array(z.string()).optional(),
  achievements: z.array(z.string()).optional(),
  company_url: z.string().nullable().optional(),
  display_order: z.number().int().optional(),
  is_published: z.boolean().optional(),
});

const certSchema = z.object({
  name: z.string().min(2).max(255),
  issuing_organization: z.string().min(2).max(200),
  issue_date: z.string().nullable().optional(),
  expiry_date: z.string().nullable().optional(),
  credential_id: z.string().max(150).nullable().optional(),
  credential_url: z.string().nullable().optional(),
  certificate_image_url: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  display_order: z.number().int().optional(),
  is_published: z.boolean().optional(),
});

const achievementSchema = z.object({
  title: z.string().min(2).max(255),
  category: z.string().max(100).nullable().optional(),
  issuer_or_context: z.string().max(200).nullable().optional(),
  achieved_date: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  reference_url: z.string().nullable().optional(),
  badge_image_url: z.string().nullable().optional(),
  display_order: z.number().int().optional(),
  is_published: z.boolean().optional(),
});

// Skill Categories
router.get('/skill-categories', optionalAdmin, asyncHandler(async (req, res) => {
  const includeAll = Boolean(req.admin && req.query.includeAll === 'true');
  res.json({ success: true, data: await svc.listSkillCategories(includeAll) });
}));
router.post('/skill-categories', requireAdmin, validate(categorySchema), asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await svc.createSkillCategory(req.body, req.admin.fullName) });
}));
router.patch('/skill-categories/reorder', requireAdmin, validate(reorderSchema), asyncHandler(async (req, res) => {
  await svc.reorder('skill_categories', req.body.items);
  res.json({ success: true, message: 'Skill categories reordered.' });
}));
router.put('/skill-categories/:id', requireAdmin, validate(categorySchema.partial()), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.updateSkillCategory(req.params.id, req.body, req.admin.fullName) });
}));
router.delete('/skill-categories/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteSkillCategory(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Skill category deleted.' });
}));

// Skills
router.get('/skills', optionalAdmin, asyncHandler(async (req, res) => {
  const includeAll = Boolean(req.admin && req.query.includeAll === 'true');
  res.json({
    success: true,
    data: await svc.listSkills({
      includeAll,
      categoryId: req.query.categoryId,
      status: req.query.status,
      search: req.query.search,
    }),
  });
}));
router.post('/skills', requireAdmin, validate(skillSchema), asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await svc.createSkill(req.body, req.admin.fullName) });
}));
router.patch('/skills/reorder', requireAdmin, validate(reorderSchema), asyncHandler(async (req, res) => {
  await svc.reorder('skills', req.body.items);
  res.json({ success: true, message: 'Skills reordered.' });
}));
router.put('/skills/:id', requireAdmin, validate(skillSchema.partial()), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.updateSkill(req.params.id, req.body, req.admin.fullName) });
}));
router.delete('/skills/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteSkill(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Skill deleted.' });
}));

// Experiences
router.get('/experiences', optionalAdmin, asyncHandler(async (req, res) => {
  const includeAll = Boolean(req.admin && req.query.includeAll === 'true');
  res.json({ success: true, data: await svc.listExperiences(includeAll) });
}));
router.post('/experiences', requireAdmin, validate(experienceSchema), asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await svc.createExperience(req.body, req.admin.fullName) });
}));
router.patch('/experiences/reorder', requireAdmin, validate(reorderSchema), asyncHandler(async (req, res) => {
  await svc.reorder('experiences', req.body.items);
  res.json({ success: true, message: 'Experiences reordered.' });
}));
router.put('/experiences/:id', requireAdmin, validate(experienceSchema.partial()), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.updateExperience(req.params.id, req.body, req.admin.fullName) });
}));
router.delete('/experiences/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteExperience(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Experience deleted.' });
}));

// Certifications
router.get('/certifications', optionalAdmin, asyncHandler(async (req, res) => {
  const includeAll = Boolean(req.admin && req.query.includeAll === 'true');
  res.json({ success: true, data: await svc.listCertifications(includeAll) });
}));
router.post('/certifications', requireAdmin, validate(certSchema), asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await svc.createCertification(req.body, req.admin.fullName) });
}));
router.patch('/certifications/reorder', requireAdmin, validate(reorderSchema), asyncHandler(async (req, res) => {
  await svc.reorder('certifications', req.body.items);
  res.json({ success: true, message: 'Certifications reordered.' });
}));
router.put('/certifications/:id', requireAdmin, validate(certSchema.partial()), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.updateCertification(req.params.id, req.body, req.admin.fullName) });
}));
router.delete('/certifications/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteCertification(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Certification deleted.' });
}));

// Achievements
router.get('/achievements', optionalAdmin, asyncHandler(async (req, res) => {
  const includeAll = Boolean(req.admin && req.query.includeAll === 'true');
  res.json({ success: true, data: await svc.listAchievements(includeAll) });
}));
router.post('/achievements', requireAdmin, validate(achievementSchema), asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await svc.createAchievement(req.body, req.admin.fullName) });
}));
router.patch('/achievements/reorder', requireAdmin, validate(reorderSchema), asyncHandler(async (req, res) => {
  await svc.reorder('achievements', req.body.items);
  res.json({ success: true, message: 'Achievements reordered.' });
}));
router.put('/achievements/:id', requireAdmin, validate(achievementSchema.partial()), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.updateAchievement(req.params.id, req.body, req.admin.fullName) });
}));
router.delete('/achievements/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteAchievement(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Achievement deleted.' });
}));

module.exports = router;
