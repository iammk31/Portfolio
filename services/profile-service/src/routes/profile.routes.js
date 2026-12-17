const express = require('express');
const { z } = require('zod');
const { asyncHandler, requireAdmin, optionalAdmin, validate } = require('@portfolio/shared');
const svc = require('../services/profile.service');

const router = express.Router();

const reorderSchema = z.object({
  items: z.array(z.object({ id: z.string().uuid(), display_order: z.number().int() })),
});

const profileSchema = z.object({
  full_name: z.string().min(2).max(150),
  professional_title: z.string().min(2).max(255),
  subtitle: z.string().max(255).nullable().optional(),
  short_intro: z.string().min(5),
  summary: z.string().min(5),
  profile_image_url: z.string().nullable().optional(),
  email: z.string().email().nullable().optional().or(z.literal('')),
  phone: z.string().max(60).nullable().optional(),
  location: z.string().max(150).nullable().optional(),
  availability_status: z.string().max(120).nullable().optional(),
  availability_badge: z.boolean().optional(),
  years_experience_label: z.string().max(80).nullable().optional(),
});

const interestSchema = z.object({
  label: z.string().min(2).max(120),
  description: z.string().nullable().optional(),
  icon_name: z.string().max(80).optional(),
  display_order: z.number().int().optional(),
  is_published: z.boolean().optional(),
});

const aboutSchema = z.object({
  headline: z.string().min(2).max(255),
  journey: z.string().nullable().optional(),
  background: z.string().nullable().optional(),
  areas_of_expertise: z.string().nullable().optional(),
  engineering_interests: z.string().nullable().optional(),
  development_philosophy: z.string().nullable().optional(),
  career_goals: z.string().nullable().optional(),
  show_verified_stats: z.boolean().optional(),
});

const educationSchema = z.object({
  institution: z.string().min(2).max(255),
  degree: z.string().min(2).max(200),
  field_of_study: z.string().max(200).nullable().optional(),
  start_date: z.string().nullable().optional(),
  end_date: z.string().nullable().optional(),
  is_current: z.boolean().optional(),
  grade_or_gpa: z.string().max(80).nullable().optional(),
  location: z.string().max(150).nullable().optional(),
  description: z.string().nullable().optional(),
  display_order: z.number().int().optional(),
  is_published: z.boolean().optional(),
});

const socialSchema = z.object({
  platform: z.string().min(1).max(80),
  label: z.string().min(1).max(120),
  url: z.string().min(1),
  icon_name: z.string().max(80).optional(),
  display_order: z.number().int().optional(),
  is_published: z.boolean().optional(),
});

const resumeSchema = z.object({
  title: z.string().min(2).max(180),
  version: z.string().max(50).optional(),
  file_url: z.string().min(1),
  file_name: z.string().min(1).max(255),
  file_size_bytes: z.number().int().nonnegative().optional(),
  is_active: z.boolean().optional(),
  notes: z.string().nullable().optional(),
});

// Profile
router.get('/profile', asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.getProfile() });
}));

router.put('/profile', requireAdmin, validate(profileSchema), asyncHandler(async (req, res) => {
  const data = await svc.upsertProfile(req.body, req.admin.fullName);
  res.json({ success: true, data, message: 'Profile updated.' });
}));

// Interests
router.get('/profile/interests', optionalAdmin, asyncHandler(async (req, res) => {
  const includeAll = Boolean(req.admin && req.query.includeAll === 'true');
  res.json({ success: true, data: await svc.listInterests(includeAll) });
}));

router.post('/profile/interests', requireAdmin, validate(interestSchema), asyncHandler(async (req, res) => {
  const data = await svc.createInterest(req.body, req.admin.fullName);
  res.status(201).json({ success: true, data });
}));

router.patch('/profile/interests/reorder', requireAdmin, validate(reorderSchema), asyncHandler(async (req, res) => {
  await svc.reorderTable('professional_interests', req.body.items);
  res.json({ success: true, message: 'Interests reordered.' });
}));

router.put('/profile/interests/:id', requireAdmin, validate(interestSchema.partial()), asyncHandler(async (req, res) => {
  const data = await svc.updateInterest(req.params.id, req.body, req.admin.fullName);
  res.json({ success: true, data });
}));

router.delete('/profile/interests/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteInterest(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Interest deleted.' });
}));

// About
router.get('/about', asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.getAbout() });
}));

router.put('/about', requireAdmin, validate(aboutSchema), asyncHandler(async (req, res) => {
  const data = await svc.upsertAbout(req.body, req.admin.fullName);
  res.json({ success: true, data, message: 'About details updated.' });
}));

// Education
router.get('/education', optionalAdmin, asyncHandler(async (req, res) => {
  const includeAll = Boolean(req.admin && req.query.includeAll === 'true');
  res.json({ success: true, data: await svc.listEducation(includeAll) });
}));

router.post('/education', requireAdmin, validate(educationSchema), asyncHandler(async (req, res) => {
  const data = await svc.createEducation(req.body, req.admin.fullName);
  res.status(201).json({ success: true, data });
}));

router.patch('/education/reorder', requireAdmin, validate(reorderSchema), asyncHandler(async (req, res) => {
  await svc.reorderTable('education', req.body.items);
  res.json({ success: true, message: 'Education reordered.' });
}));

router.put('/education/:id', requireAdmin, validate(educationSchema.partial()), asyncHandler(async (req, res) => {
  const data = await svc.updateEducation(req.params.id, req.body, req.admin.fullName);
  res.json({ success: true, data });
}));

router.delete('/education/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteEducation(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Education record deleted.' });
}));

// Social Links
router.get('/social-links', optionalAdmin, asyncHandler(async (req, res) => {
  const includeAll = Boolean(req.admin && req.query.includeAll === 'true');
  res.json({ success: true, data: await svc.listSocialLinks(includeAll) });
}));

router.post('/social-links', requireAdmin, validate(socialSchema), asyncHandler(async (req, res) => {
  const data = await svc.createSocialLink(req.body, req.admin.fullName);
  res.status(201).json({ success: true, data });
}));

router.patch('/social-links/reorder', requireAdmin, validate(reorderSchema), asyncHandler(async (req, res) => {
  await svc.reorderTable('social_links', req.body.items);
  res.json({ success: true, message: 'Social links reordered.' });
}));

router.put('/social-links/:id', requireAdmin, validate(socialSchema.partial()), asyncHandler(async (req, res) => {
  const data = await svc.updateSocialLink(req.params.id, req.body, req.admin.fullName);
  res.json({ success: true, data });
}));

router.delete('/social-links/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteSocialLink(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Social link deleted.' });
}));

// Resumes
router.get('/resumes/active', asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.getActiveResume() });
}));

router.post('/resumes/:id/download', asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.trackResumeDownload(req.params.id) });
}));

router.get('/resumes', requireAdmin, asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.listResumes() });
}));

router.post('/resumes', requireAdmin, validate(resumeSchema), asyncHandler(async (req, res) => {
  const data = await svc.createResume(req.body, req.admin.fullName);
  res.status(201).json({ success: true, data });
}));

router.put('/resumes/:id', requireAdmin, validate(resumeSchema.partial()), asyncHandler(async (req, res) => {
  const data = await svc.updateResume(req.params.id, req.body, req.admin.fullName);
  res.json({ success: true, data });
}));

router.delete('/resumes/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteResume(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Resume deleted.' });
}));

module.exports = router;
