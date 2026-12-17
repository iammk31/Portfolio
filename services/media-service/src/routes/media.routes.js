const express = require('express');
const multer = require('multer');
const { z } = require('zod');
const { asyncHandler, requireAdmin, validate, HttpError } = require('@portfolio/shared');
const svc = require('../services/media.service');

const router = express.Router();

const ALLOWED_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'application/pdf',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      return cb(new HttpError(400, `Unsupported file type: ${file.mimetype}`));
    }
    return cb(null, true);
  },
});

const updateMetaSchema = z.object({
  category: z
    .enum(['profile', 'project_logo', 'project_thumbnail', 'screenshot', 'certificate', 'resume', 'diagram', 'other'])
    .optional(),
  alt_text: z.string().max(255).nullable().optional(),
  description: z.string().nullable().optional(),
});

router.get('/media', requireAdmin, asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await svc.listMedia({ category: req.query.category, search: req.query.search }),
  });
}));

router.post('/media/upload', requireAdmin, upload.single('file'), asyncHandler(async (req, res) => {
  const asset = await svc.uploadMedia(req.file, req.body, req.admin.fullName);
  res.status(201).json({ success: true, data: asset });
}));

router.put('/media/:id', requireAdmin, validate(updateMetaSchema), asyncHandler(async (req, res) => {
  const asset = await svc.updateMediaMeta(req.params.id, req.body, req.admin.fullName);
  res.json({ success: true, data: asset });
}));

router.post('/media/:id/replace', requireAdmin, upload.single('file'), asyncHandler(async (req, res) => {
  const asset = await svc.replaceMedia(req.params.id, req.file, req.admin.fullName);
  res.json({ success: true, data: asset });
}));

router.delete('/media/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteMedia(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Media asset deleted.' });
}));

module.exports = router;
