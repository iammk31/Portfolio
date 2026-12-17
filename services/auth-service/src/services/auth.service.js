const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query, publishEvent, HttpError } = require('@portfolio/shared');

const JWT_SECRET = () => process.env.JWT_SECRET || 'dev_jwt_secret_change_me';
const JWT_REFRESH_SECRET = () => process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret_change_me';

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function signTokens(admin) {
  const payload = {
    sub: admin.id,
    email: admin.email,
    username: admin.username,
    fullName: admin.full_name,
    role: 'ADMIN',
  };

  const accessToken = jwt.sign(payload, JWT_SECRET(), {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '1d',
  });

  const refreshToken = jwt.sign({ sub: admin.id, role: 'ADMIN', type: 'refresh' }, JWT_REFRESH_SECRET(), {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  });

  return { accessToken, refreshToken };
}

async function loginAdmin({ identifier, password }) {
  const { rows } = await query(
    `SELECT id, email, username, full_name, password_hash, role, last_login_at
     FROM admin_accounts
     WHERE LOWER(email) = LOWER($1) OR LOWER(username) = LOWER($1)
     LIMIT 1`,
    [identifier.trim()]
  );

  if (rows.length === 0) {
    throw new HttpError(401, 'Invalid Admin credentials.');
  }

  const admin = rows[0];
  if (admin.role !== 'ADMIN') {
    throw new HttpError(403, 'Unauthorized account role.');
  }

  const valid = await bcrypt.compare(password, admin.password_hash);
  if (!valid) {
    throw new HttpError(401, 'Invalid Admin credentials.');
  }

  const { accessToken, refreshToken } = signTokens(admin);
  const refreshHash = hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await query(
    `INSERT INTO refresh_tokens (admin_id, token_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [admin.id, refreshHash, expiresAt]
  );

  await query('UPDATE admin_accounts SET last_login_at = NOW(), updated_at = NOW() WHERE id = $1', [admin.id]);

  await publishEvent('admin.login', {
    serviceName: 'auth-service',
    entityType: 'admin_account',
    entityId: admin.id,
    action: 'login',
    summary: `Admin ${admin.username} signed in`,
    actor: admin.full_name,
  });

  return {
    accessToken,
    refreshToken,
    admin: {
      id: admin.id,
      email: admin.email,
      username: admin.username,
      fullName: admin.full_name,
      role: admin.role,
      lastLoginAt: new Date().toISOString(),
    },
  };
}

async function refreshSession(refreshToken) {
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET());
  } catch {
    throw new HttpError(401, 'Invalid or expired refresh token.');
  }

  const tokenHash = hashToken(refreshToken);
  const { rows } = await query(
    `SELECT rt.id, rt.admin_id, rt.expires_at, rt.revoked_at,
            a.email, a.username, a.full_name, a.role
     FROM refresh_tokens rt
     JOIN admin_accounts a ON a.id = rt.admin_id
     WHERE rt.token_hash = $1
     LIMIT 1`,
    [tokenHash]
  );

  if (rows.length === 0 || rows[0].revoked_at || new Date(rows[0].expires_at) < new Date()) {
    throw new HttpError(401, 'Refresh token is revoked or expired.');
  }

  const record = rows[0];
  await query('UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = $1', [record.id]);

  const { accessToken, refreshToken: newRefreshToken } = signTokens({
    id: record.admin_id,
    email: record.email,
    username: record.username,
    full_name: record.full_name,
  });

  await query(
    `INSERT INTO refresh_tokens (admin_id, token_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [record.admin_id, hashToken(newRefreshToken), new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)]
  );

  return { accessToken, refreshToken: newRefreshToken };
}

async function logoutAdmin(refreshToken) {
  if (!refreshToken) return;
  await query('UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1', [hashToken(refreshToken)]);
}

async function getAdminProfile(adminId) {
  const { rows } = await query(
    `SELECT id, email, username, full_name, role, last_login_at, created_at, updated_at
     FROM admin_accounts WHERE id = $1`,
    [adminId]
  );
  if (rows.length === 0) throw new HttpError(404, 'Admin account not found.');
  const a = rows[0];
  return {
    id: a.id,
    email: a.email,
    username: a.username,
    fullName: a.full_name,
    role: a.role,
    lastLoginAt: a.last_login_at,
    createdAt: a.created_at,
    updatedAt: a.updated_at,
  };
}

async function updateAdminAccount(adminId, data) {
  const { rows } = await query('SELECT * FROM admin_accounts WHERE id = $1', [adminId]);
  if (rows.length === 0) throw new HttpError(404, 'Admin account not found.');
  const current = rows[0];

  let nextPasswordHash = current.password_hash;
  if (data.newPassword) {
    if (!data.currentPassword) {
      throw new HttpError(400, 'Current password is required to set a new password.');
    }
    const matches = await bcrypt.compare(data.currentPassword, current.password_hash);
    if (!matches) {
      throw new HttpError(400, 'Current password is incorrect.');
    }
    nextPasswordHash = await bcrypt.hash(data.newPassword, 12);
  }

  const updated = await query(
    `UPDATE admin_accounts
     SET email = $1, username = $2, full_name = $3, password_hash = $4, updated_at = NOW()
     WHERE id = $5
     RETURNING id, email, username, full_name, role, last_login_at, updated_at`,
    [
      data.email || current.email,
      data.username || current.username,
      data.fullName || current.full_name,
      nextPasswordHash,
      adminId,
    ]
  );

  await publishEvent('admin.updated', {
    serviceName: 'auth-service',
    entityType: 'admin_account',
    entityId: adminId,
    action: 'update',
    summary: 'Admin account details updated',
    actor: updated.rows[0].full_name,
  });

  const a = updated.rows[0];
  return {
    id: a.id,
    email: a.email,
    username: a.username,
    fullName: a.full_name,
    role: a.role,
    lastLoginAt: a.last_login_at,
    updatedAt: a.updated_at,
  };
}

module.exports = {
  loginAdmin,
  refreshSession,
  logoutAdmin,
  getAdminProfile,
  updateAdminAccount,
};
