const express = require('express');
const { z } = require('zod');
const { asyncHandler, requireAdmin, validate } = require('@portfolio/shared');
const authService = require('../services/auth.service');

const router = express.Router();

const loginSchema = z.object({
  identifier: z.string().min(2, 'Email or username is required'),
  password: z.string().min(4, 'Password is required'),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(10, 'Refresh token is required'),
});

const updateAccountSchema = z.object({
  email: z.string().email().optional(),
  username: z.string().min(3).max(60).optional(),
  fullName: z.string().min(2).max(120).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').optional(),
});

router.post(
  '/login',
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const result = await authService.loginAdmin(req.body);
    res.json({ success: true, data: result });
  })
);

router.post(
  '/refresh',
  validate(refreshSchema),
  asyncHandler(async (req, res) => {
    const result = await authService.refreshSession(req.body.refreshToken);
    res.json({ success: true, data: result });
  })
);

router.post(
  '/logout',
  asyncHandler(async (req, res) => {
    await authService.logoutAdmin(req.body?.refreshToken);
    res.json({ success: true, message: 'Signed out successfully.' });
  })
);

router.get(
  '/me',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const admin = await authService.getAdminProfile(req.admin.sub);
    res.json({ success: true, data: admin });
  })
);

router.patch(
  '/account',
  requireAdmin,
  validate(updateAccountSchema),
  asyncHandler(async (req, res) => {
    const admin = await authService.updateAdminAccount(req.admin.sub, req.body);
    res.json({ success: true, data: admin, message: 'Admin account updated.' });
  })
);

module.exports = router;
