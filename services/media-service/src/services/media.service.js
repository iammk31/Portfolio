const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const cloudinary = require('cloudinary').v2;
const { query, publishEvent, HttpError } = require('@portfolio/shared');

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
}

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

async function storeFileBuffer(file, category) {
  const ext = path.extname(file.originalname || '').toLowerCase() || '';
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;

  if (isCloudinaryConfigured()) {
    const isPdf = file.mimetype === 'application/pdf';
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `mohit-portfolio/${category || 'other'}`,
          resource_type: isPdf ? 'raw' : 'image',
          public_id: path.basename(uniqueName, ext),
        },
        (err, res) => (err ? reject(err) : resolve(res))
      );
      stream.end(file.buffer);
    });
    return {
      filename: uniqueName,
      url: result.secure_url,
      public_id: result.public_id,
      storage_provider: 'cloudinary',
      width: result.width || null,
      height: result.height || null,
    };
  }

  const filePath = path.join(UPLOAD_DIR, uniqueName);
  fs.writeFileSync(filePath, file.buffer);
  const baseUrl = (process.env.MEDIA_PUBLIC_BASE_URL || '').replace(/\/$/, '');
  return {
    filename: uniqueName,
    url: `${baseUrl}/uploads/${uniqueName}`,
    public_id: uniqueName,
    storage_provider: 'local',
    width: null,
    height: null,
  };
}

async function removeStoredFile(asset) {
  if (!asset) return;
  if (asset.storage_provider === 'cloudinary' && asset.public_id && isCloudinaryConfigured()) {
    try {
      const resourceType = asset.mime_type === 'application/pdf' ? 'raw' : 'image';
      await cloudinary.uploader.destroy(asset.public_id, { resource_type: resourceType });
    } catch {
      // Non-fatal cleanup
    }
    return;
  }
  if (asset.storage_provider === 'local' && asset.filename) {
    const filePath = path.join(UPLOAD_DIR, asset.filename);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch {
        // Non-fatal
      }
    }
  }
}

async function listMedia({ category, search } = {}) {
  const conditions = [];
  const params = [];
  if (category && category !== 'all') {
    params.push(category);
    conditions.push(`category = $${params.length}`);
  }
  if (search) {
    params.push(`%${search.trim()}%`);
    conditions.push(`(original_name ILIKE $${params.length} OR COALESCE(alt_text,'') ILIKE $${params.length} OR COALESCE(description,'') ILIKE $${params.length})`);
  }
  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await query(`SELECT * FROM media_assets ${where} ORDER BY created_at DESC`, params);
  return rows;
}

async function uploadMedia(file, meta, actor) {
  if (!file) throw new HttpError(400, 'No file uploaded.');
  const category = meta.category || 'other';
  const stored = await storeFileBuffer(file, category);

  const { rows } = await query(
    `INSERT INTO media_assets (
      filename, original_name, url, public_id, storage_provider,
      mime_type, size_bytes, category, alt_text, description, width, height
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
    [
      stored.filename,
      file.originalname,
      stored.url,
      stored.public_id,
      stored.storage_provider,
      file.mimetype,
      file.size,
      category,
      meta.alt_text || file.originalname,
      meta.description || null,
      stored.width,
      stored.height,
    ]
  );

  await publishEvent('media.uploaded', {
    serviceName: 'media-service',
    entityType: 'media_asset',
    entityId: rows[0].id,
    action: 'create',
    summary: `Uploaded media: ${rows[0].original_name} (${category})`,
    actor,
  });

  return rows[0];
}

async function updateMediaMeta(id, data, actor) {
  const { rows } = await query(
    `UPDATE media_assets
     SET category = COALESCE($1, category),
         alt_text = $2,
         description = $3,
         updated_at = NOW()
     WHERE id = $4 RETURNING *`,
    [data.category, data.alt_text ?? null, data.description ?? null, id]
  );
  if (rows.length === 0) throw new HttpError(404, 'Media asset not found.');
  await publishEvent('media.updated', {
    serviceName: 'media-service',
    entityType: 'media_asset',
    entityId: id,
    action: 'update',
    summary: `Updated media metadata: ${rows[0].original_name}`,
    actor,
  });
  return rows[0];
}

async function replaceMedia(id, file, actor) {
  if (!file) throw new HttpError(400, 'Replacement file is required.');
  const existing = await query('SELECT * FROM media_assets WHERE id = $1', [id]);
  if (existing.rows.length === 0) throw new HttpError(404, 'Media asset not found.');
  const oldAsset = existing.rows[0];

  const stored = await storeFileBuffer(file, oldAsset.category);
  const { rows } = await query(
    `UPDATE media_assets
     SET filename = $1, original_name = $2, url = $3, public_id = $4,
         storage_provider = $5, mime_type = $6, size_bytes = $7,
         width = $8, height = $9, updated_at = NOW()
     WHERE id = $10 RETURNING *`,
    [
      stored.filename,
      file.originalname,
      stored.url,
      stored.public_id,
      stored.storage_provider,
      file.mimetype,
      file.size,
      stored.width,
      stored.height,
      id,
    ]
  );

  await removeStoredFile(oldAsset);
  await publishEvent('media.replaced', {
    serviceName: 'media-service',
    entityType: 'media_asset',
    entityId: id,
    action: 'update',
    summary: `Replaced media file: ${rows[0].original_name}`,
    actor,
  });
  return rows[0];
}

async function deleteMedia(id, actor) {
  const { rows } = await query('DELETE FROM media_assets WHERE id = $1 RETURNING *', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Media asset not found.');
  await removeStoredFile(rows[0]);
  await publishEvent('media.deleted', {
    serviceName: 'media-service',
    entityType: 'media_asset',
    entityId: id,
    action: 'delete',
    summary: `Deleted media asset: ${rows[0].original_name}`,
    actor,
  });
}

module.exports = {
  UPLOAD_DIR,
  listMedia,
  uploadMedia,
  updateMediaMeta,
  replaceMedia,
  deleteMedia,
};
