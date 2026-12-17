const express = require('express');
const { z } = require('zod');
const { asyncHandler, requireAdmin, optionalAdmin, validate } = require('@portfolio/shared');
const svc = require('../services/learningActivity.service');

const router = express.Router();

const reorderSchema = z.object({
  items: z.array(z.object({ id: z.string().uuid(), display_order: z.number().int() })),
});

const currentWorkSchema = z.object({
  project_name: z.string().min(2).max(200),
  activity_title: z.string().min(2).max(255),
  description: z.string().nullable().optional(),
  features_being_implemented: z.array(z.string()).optional(),
  technologies: z.array(z.string()).optional(),
  current_challenges: z.array(z.string()).optional(),
  progress_percentage: z.number().int().min(0).max(100).optional(),
  progress_status: z.string().max(80).optional(),
  latest_update_date: z.string().nullable().optional(),
  is_active: z.boolean().optional(),
  is_published: z.boolean().optional(),
  display_order: z.number().int().optional(),
});

const learningSchema = z.object({
  topic_name: z.string().min(2).max(200),
  description: z.string().nullable().optional(),
  learning_status: z.enum(['exploring', 'in_progress', 'practicing', 'completed']).optional(),
  progress_percentage: z.number().int().min(0).max(100).optional(),
  start_date: z.string().nullable().optional(),
  completion_date: z.string().nullable().optional(),
  related_resources: z.array(z.object({ title: z.string(), url: z.string() })).optional(),
  icon_name: z.string().max(80).optional(),
  display_order: z.number().int().optional(),
  is_published: z.boolean().optional(),
});

const timelineSchema = z.object({
  title: z.string().min(2).max(220),
  milestone_type: z.enum(['career', 'project', 'technology', 'achievement', 'growth', 'education']).optional(),
  event_date: z.string().nullable().optional(),
  date_label: z.string().max(80).nullable().optional(),
  organization: z.string().max(180).nullable().optional(),
  description: z.string().nullable().optional(),
  tags: z.array(z.string()).optional(),
  display_order: z.number().int().optional(),
  is_published: z.boolean().optional(),
});

// Currently Working On
router.get('/currently-working', optionalAdmin, asyncHandler(async (req, res) => {
  const includeAll = Boolean(req.admin && req.query.includeAll === 'true');
  res.json({ success: true, data: await svc.listCurrentActivities(includeAll) });
}));
router.post('/currently-working', requireAdmin, validate(currentWorkSchema), asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await svc.createCurrentActivity(req.body, req.admin.fullName) });
}));
router.patch('/currently-working/reorder', requireAdmin, validate(reorderSchema), asyncHandler(async (req, res) => {
  await svc.reorder('current_activities', req.body.items);
  res.json({ success: true, message: 'Current work updates reordered.' });
}));
router.put('/currently-working/:id', requireAdmin, validate(currentWorkSchema.partial()), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.updateCurrentActivity(req.params.id, req.body, req.admin.fullName) });
}));
router.delete('/currently-working/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteCurrentActivity(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Current work update deleted.' });
}));

// Learning Topics
router.get('/learning', optionalAdmin, asyncHandler(async (req, res) => {
  const includeAll = Boolean(req.admin && req.query.includeAll === 'true');
  res.json({ success: true, data: await svc.listLearningTopics(includeAll) });
}));
router.post('/learning', requireAdmin, validate(learningSchema), asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await svc.createLearningTopic(req.body, req.admin.fullName) });
}));
router.patch('/learning/reorder', requireAdmin, validate(reorderSchema), asyncHandler(async (req, res) => {
  await svc.reorder('learning_topics', req.body.items);
  res.json({ success: true, message: 'Learning topics reordered.' });
}));
router.put('/learning/:id', requireAdmin, validate(learningSchema.partial()), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.updateLearningTopic(req.params.id, req.body, req.admin.fullName) });
}));
router.delete('/learning/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteLearningTopic(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Learning topic deleted.' });
}));

// Development Timeline
router.get('/timeline', optionalAdmin, asyncHandler(async (req, res) => {
  const includeAll = Boolean(req.admin && req.query.includeAll === 'true');
  res.json({ success: true, data: await svc.listTimeline(includeAll) });
}));
router.post('/timeline', requireAdmin, validate(timelineSchema), asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await svc.createTimelineItem(req.body, req.admin.fullName) });
}));
router.patch('/timeline/reorder', requireAdmin, validate(reorderSchema), asyncHandler(async (req, res) => {
  await svc.reorder('development_timeline', req.body.items);
  res.json({ success: true, message: 'Timeline reordered.' });
}));
router.put('/timeline/:id', requireAdmin, validate(timelineSchema.partial()), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.updateTimelineItem(req.params.id, req.body, req.admin.fullName) });
}));
router.delete('/timeline/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteTimelineItem(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Timeline item deleted.' });
}));

// Activity Logs
router.get('/activities', requireAdmin, asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.listActivityLogs(req.query.limit) });
}));

module.exports = router;
