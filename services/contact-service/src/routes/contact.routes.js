const express = require('express');
const { z } = require('zod');
const { asyncHandler, requireAdmin, validate } = require('@portfolio/shared');
const svc = require('../services/contact.service');

const router = express.Router();

const createInquirySchema = z.object({
  name: z.string().min(2, 'Please enter your name').max(150),
  email: z.string().email('Please enter a valid email address').max(255),
  subject: z.string().min(2, 'Please enter a subject').max(255),
  message: z.string().min(10, 'Message must be at least 10 characters').max(5000),
});

const updateInquirySchema = z.object({
  status: z.enum(['unread', 'read', 'replied', 'archived']).optional(),
  admin_notes: z.string().nullable().optional(),
});

router.post('/inquiries', validate(createInquirySchema), asyncHandler(async (req, res) => {
  const data = await svc.createInquiry(req.body, {
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
  });
  res.status(201).json({
    success: true,
    data,
    message: 'Thank you for reaching out! Your message has been received.',
  });
}));

router.get('/inquiries', requireAdmin, asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await svc.listInquiries({ status: req.query.status, search: req.query.search }),
  });
}));

router.patch('/inquiries/:id', requireAdmin, validate(updateInquirySchema), asyncHandler(async (req, res) => {
  const data = await svc.updateInquiry(req.params.id, req.body, req.admin.fullName);
  res.json({ success: true, data });
}));

router.delete('/inquiries/:id', requireAdmin, asyncHandler(async (req, res) => {
  await svc.deleteInquiry(req.params.id, req.admin.fullName);
  res.json({ success: true, message: 'Inquiry deleted.' });
}));

module.exports = router;
