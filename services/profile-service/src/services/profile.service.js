const {
  query,
  withTransaction,
  cacheGet,
  cacheSet,
  invalidatePortfolioCache,
  publishEvent,
  HttpError,
} = require('@portfolio/shared');

async function getProfile() {
  const cached = await cacheGet('portfolio:profile');
  if (cached) return cached;

  const { rows } = await query('SELECT * FROM personal_profiles LIMIT 1');
  const profile = rows[0] || null;
  if (profile) await cacheSet('portfolio:profile', profile, 120);
  return profile;
}

async function upsertProfile(data, actor) {
  const existing = await query('SELECT id FROM personal_profiles LIMIT 1');
  let result;
  if (existing.rows.length === 0) {
    result = await query(
      `INSERT INTO personal_profiles (
        full_name, professional_title, subtitle, short_intro, summary,
        profile_image_url, email, phone, location, availability_status,
        availability_badge, years_experience_label
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [
        data.full_name,
        data.professional_title,
        data.subtitle || null,
        data.short_intro,
        data.summary,
        data.profile_image_url || null,
        data.email || null,
        data.phone || null,
        data.location || null,
        data.availability_status || 'Open to Opportunities',
        data.availability_badge ?? true,
        data.years_experience_label || null,
      ]
    );
  } else {
    result = await query(
      `UPDATE personal_profiles
       SET full_name = $1, professional_title = $2, subtitle = $3, short_intro = $4,
           summary = $5, profile_image_url = $6, email = $7, phone = $8, location = $9,
           availability_status = $10, availability_badge = $11, years_experience_label = $12,
           updated_at = NOW()
       WHERE id = $13 RETURNING *`,
      [
        data.full_name,
        data.professional_title,
        data.subtitle || null,
        data.short_intro,
        data.summary,
        data.profile_image_url || null,
        data.email || null,
        data.phone || null,
        data.location || null,
        data.availability_status || 'Open to Opportunities',
        data.availability_badge ?? true,
        data.years_experience_label || null,
        existing.rows[0].id,
      ]
    );
  }
  await invalidatePortfolioCache();
  await publishEvent('profile.updated', {
    serviceName: 'profile-service',
    entityType: 'personal_profile',
    entityId: result.rows[0].id,
    action: 'update',
    summary: `Updated personal profile for ${result.rows[0].full_name}`,
    actor,
  });
  return result.rows[0];
}

async function listInterests(includeAll = false) {
  const sql = includeAll
    ? 'SELECT * FROM professional_interests ORDER BY display_order ASC, created_at ASC'
    : 'SELECT * FROM professional_interests WHERE is_published = TRUE ORDER BY display_order ASC, created_at ASC';
  const { rows } = await query(sql);
  return rows;
}

async function createInterest(data, actor) {
  const { rows } = await query(
    `INSERT INTO professional_interests (label, description, icon_name, display_order, is_published)
     VALUES ($1,$2,$3,$4,$5) RETURNING *`,
    [data.label, data.description || null, data.icon_name || 'Cpu', data.display_order ?? 0, data.is_published ?? true]
  );
  await invalidatePortfolioCache();
  await publishEvent('interest.created', {
    serviceName: 'profile-service',
    entityType: 'professional_interest',
    entityId: rows[0].id,
    action: 'create',
    summary: `Added professional interest: ${rows[0].label}`,
    actor,
  });
  return rows[0];
}

async function updateInterest(id, data, actor) {
  const { rows } = await query(
    `UPDATE professional_interests
     SET label = COALESCE($1, label),
         description = COALESCE($2, description),
         icon_name = COALESCE($3, icon_name),
         display_order = COALESCE($4, display_order),
         is_published = COALESCE($5, is_published),
         updated_at = NOW()
     WHERE id = $6 RETURNING *`,
    [data.label, data.description, data.icon_name, data.display_order, data.is_published, id]
  );
  if (rows.length === 0) throw new HttpError(404, 'Interest not found.');
  await invalidatePortfolioCache();
  await publishEvent('interest.updated', {
    serviceName: 'profile-service',
    entityType: 'professional_interest',
    entityId: id,
    action: 'update',
    summary: `Updated professional interest: ${rows[0].label}`,
    actor,
  });
  return rows[0];
}

async function deleteInterest(id, actor) {
  const { rows } = await query('DELETE FROM professional_interests WHERE id = $1 RETURNING label', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Interest not found.');
  await invalidatePortfolioCache();
  await publishEvent('interest.deleted', {
    serviceName: 'profile-service',
    entityType: 'professional_interest',
    entityId: id,
    action: 'delete',
    summary: `Deleted professional interest: ${rows[0].label}`,
    actor,
  });
}

async function reorderTable(tableName, items) {
  await withTransaction(async (client) => {
    for (const item of items) {
      await client.query(`UPDATE ${tableName} SET display_order = $1, updated_at = NOW() WHERE id = $2`, [
        item.display_order,
        item.id,
      ]);
    }
  });
  await invalidatePortfolioCache();
}

async function getAbout() {
  const cached = await cacheGet('portfolio:about');
  if (cached) return cached;
  const { rows } = await query('SELECT * FROM about_details LIMIT 1');
  const about = rows[0] || null;
  if (about) await cacheSet('portfolio:about', about, 120);
  return about;
}

async function upsertAbout(data, actor) {
  const existing = await query('SELECT id FROM about_details LIMIT 1');
  let result;
  if (existing.rows.length === 0) {
    result = await query(
      `INSERT INTO about_details (
        headline, journey, background, areas_of_expertise,
        engineering_interests, development_philosophy, career_goals, show_verified_stats
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [
        data.headline,
        data.journey || null,
        data.background || null,
        data.areas_of_expertise || null,
        data.engineering_interests || null,
        data.development_philosophy || null,
        data.career_goals || null,
        data.show_verified_stats ?? true,
      ]
    );
  } else {
    result = await query(
      `UPDATE about_details
       SET headline = $1, journey = $2, background = $3, areas_of_expertise = $4,
           engineering_interests = $5, development_philosophy = $6, career_goals = $7,
           show_verified_stats = $8, updated_at = NOW()
       WHERE id = $9 RETURNING *`,
      [
        data.headline,
        data.journey || null,
        data.background || null,
        data.areas_of_expertise || null,
        data.engineering_interests || null,
        data.development_philosophy || null,
        data.career_goals || null,
        data.show_verified_stats ?? true,
        existing.rows[0].id,
      ]
    );
  }
  await invalidatePortfolioCache();
  await publishEvent('about.updated', {
    serviceName: 'profile-service',
    entityType: 'about_details',
    entityId: result.rows[0].id,
    action: 'update',
    summary: 'Updated About Me narrative',
    actor,
  });
  return result.rows[0];
}

async function listEducation(includeAll = false) {
  const sql = includeAll
    ? 'SELECT * FROM education ORDER BY display_order ASC, start_date DESC NULLS LAST'
    : 'SELECT * FROM education WHERE is_published = TRUE ORDER BY display_order ASC, start_date DESC NULLS LAST';
  const { rows } = await query(sql);
  return rows;
}

async function createEducation(data, actor) {
  const { rows } = await query(
    `INSERT INTO education (
      institution, degree, field_of_study, start_date, end_date,
      is_current, grade_or_gpa, location, description, display_order, is_published
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
    [
      data.institution,
      data.degree,
      data.field_of_study || null,
      data.start_date || null,
      data.is_current ? null : data.end_date || null,
      data.is_current ?? false,
      data.grade_or_gpa || null,
      data.location || null,
      data.description || null,
      data.display_order ?? 0,
      data.is_published ?? true,
    ]
  );
  await invalidatePortfolioCache();
  await publishEvent('education.created', {
    serviceName: 'profile-service',
    entityType: 'education',
    entityId: rows[0].id,
    action: 'create',
    summary: `Added education record: ${rows[0].degree} at ${rows[0].institution}`,
    actor,
  });
  return rows[0];
}

async function updateEducation(id, data, actor) {
  const { rows } = await query(
    `UPDATE education
     SET institution = COALESCE($1, institution),
         degree = COALESCE($2, degree),
         field_of_study = $3,
         start_date = $4,
         end_date = $5,
         is_current = COALESCE($6, is_current),
         grade_or_gpa = $7,
         location = $8,
         description = $9,
         display_order = COALESCE($10, display_order),
         is_published = COALESCE($11, is_published),
         updated_at = NOW()
     WHERE id = $12 RETURNING *`,
    [
      data.institution,
      data.degree,
      data.field_of_study ?? null,
      data.start_date || null,
      data.is_current ? null : data.end_date || null,
      data.is_current,
      data.grade_or_gpa ?? null,
      data.location ?? null,
      data.description ?? null,
      data.display_order,
      data.is_published,
      id,
    ]
  );
  if (rows.length === 0) throw new HttpError(404, 'Education record not found.');
  await invalidatePortfolioCache();
  await publishEvent('education.updated', {
    serviceName: 'profile-service',
    entityType: 'education',
    entityId: id,
    action: 'update',
    summary: `Updated education: ${rows[0].institution}`,
    actor,
  });
  return rows[0];
}

async function deleteEducation(id, actor) {
  const { rows } = await query('DELETE FROM education WHERE id = $1 RETURNING institution', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Education record not found.');
  await invalidatePortfolioCache();
  await publishEvent('education.deleted', {
    serviceName: 'profile-service',
    entityType: 'education',
    entityId: id,
    action: 'delete',
    summary: `Deleted education: ${rows[0].institution}`,
    actor,
  });
}

async function listSocialLinks(includeAll = false) {
  const sql = includeAll
    ? 'SELECT * FROM social_links ORDER BY display_order ASC, created_at ASC'
    : 'SELECT * FROM social_links WHERE is_published = TRUE ORDER BY display_order ASC, created_at ASC';
  const { rows } = await query(sql);
  return rows;
}

async function createSocialLink(data, actor) {
  const { rows } = await query(
    `INSERT INTO social_links (platform, label, url, icon_name, display_order, is_published)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [data.platform, data.label, data.url, data.icon_name || 'Link', data.display_order ?? 0, data.is_published ?? true]
  );
  await invalidatePortfolioCache();
  await publishEvent('social_link.created', {
    serviceName: 'profile-service',
    entityType: 'social_link',
    entityId: rows[0].id,
    action: 'create',
    summary: `Added social link: ${rows[0].platform}`,
    actor,
  });
  return rows[0];
}

async function updateSocialLink(id, data, actor) {
  const { rows } = await query(
    `UPDATE social_links
     SET platform = COALESCE($1, platform),
         label = COALESCE($2, label),
         url = COALESCE($3, url),
         icon_name = COALESCE($4, icon_name),
         display_order = COALESCE($5, display_order),
         is_published = COALESCE($6, is_published),
         updated_at = NOW()
     WHERE id = $7 RETURNING *`,
    [data.platform, data.label, data.url, data.icon_name, data.display_order, data.is_published, id]
  );
  if (rows.length === 0) throw new HttpError(404, 'Social link not found.');
  await invalidatePortfolioCache();
  await publishEvent('social_link.updated', {
    serviceName: 'profile-service',
    entityType: 'social_link',
    entityId: id,
    action: 'update',
    summary: `Updated social link: ${rows[0].platform}`,
    actor,
  });
  return rows[0];
}

async function deleteSocialLink(id, actor) {
  const { rows } = await query('DELETE FROM social_links WHERE id = $1 RETURNING platform', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Social link not found.');
  await invalidatePortfolioCache();
  await publishEvent('social_link.deleted', {
    serviceName: 'profile-service',
    entityType: 'social_link',
    entityId: id,
    action: 'delete',
    summary: `Deleted social link: ${rows[0].platform}`,
    actor,
  });
}

async function listResumes() {
  const { rows } = await query('SELECT * FROM resumes ORDER BY is_active DESC, created_at DESC');
  return rows;
}

async function getActiveResume() {
  const { rows } = await query('SELECT * FROM resumes WHERE is_active = TRUE ORDER BY updated_at DESC LIMIT 1');
  return rows[0] || null;
}

async function createResume(data, actor) {
  const created = await withTransaction(async (client) => {
    if (data.is_active) {
      await client.query('UPDATE resumes SET is_active = FALSE');
    }
    const { rows } = await client.query(
      `INSERT INTO resumes (title, version, file_url, file_name, file_size_bytes, is_active, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [
        data.title,
        data.version || '1.0',
        data.file_url,
        data.file_name,
        data.file_size_bytes || 0,
        data.is_active ?? false,
        data.notes || null,
      ]
    );
    return rows[0];
  });
  await invalidatePortfolioCache();
  await publishEvent('resume.created', {
    serviceName: 'profile-service',
    entityType: 'resume',
    entityId: created.id,
    action: 'create',
    summary: `Added resume ${created.title} (v${created.version})`,
    actor,
  });
  return created;
}

async function updateResume(id, data, actor) {
  const updated = await withTransaction(async (client) => {
    if (data.is_active === true) {
      await client.query('UPDATE resumes SET is_active = FALSE WHERE id <> $1', [id]);
    }
    const { rows } = await client.query(
      `UPDATE resumes
       SET title = COALESCE($1, title),
           version = COALESCE($2, version),
           file_url = COALESCE($3, file_url),
           file_name = COALESCE($4, file_name),
           file_size_bytes = COALESCE($5, file_size_bytes),
           is_active = COALESCE($6, is_active),
           notes = COALESCE($7, notes),
           updated_at = NOW()
       WHERE id = $8 RETURNING *`,
      [data.title, data.version, data.file_url, data.file_name, data.file_size_bytes, data.is_active, data.notes, id]
    );
    if (rows.length === 0) throw new HttpError(404, 'Resume not found.');
    return rows[0];
  });
  await invalidatePortfolioCache();
  await publishEvent('resume.updated', {
    serviceName: 'profile-service',
    entityType: 'resume',
    entityId: id,
    action: 'update',
    summary: `Updated resume ${updated.title}`,
    actor,
  });
  return updated;
}

async function deleteResume(id, actor) {
  const { rows } = await query('DELETE FROM resumes WHERE id = $1 RETURNING title', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Resume not found.');
  await invalidatePortfolioCache();
  await publishEvent('resume.deleted', {
    serviceName: 'profile-service',
    entityType: 'resume',
    entityId: id,
    action: 'delete',
    summary: `Deleted resume ${rows[0].title}`,
    actor,
  });
}

async function trackResumeDownload(id) {
  const { rows } = await query(
    'UPDATE resumes SET download_count = download_count + 1, updated_at = NOW() WHERE id = $1 RETURNING *',
    [id]
  );
  if (rows.length === 0) throw new HttpError(404, 'Resume not found.');
  await invalidatePortfolioCache();
  return rows[0];
}

module.exports = {
  getProfile,
  upsertProfile,
  listInterests,
  createInterest,
  updateInterest,
  deleteInterest,
  reorderTable,
  getAbout,
  upsertAbout,
  listEducation,
  createEducation,
  updateEducation,
  deleteEducation,
  listSocialLinks,
  createSocialLink,
  updateSocialLink,
  deleteSocialLink,
  listResumes,
  getActiveResume,
  createResume,
  updateResume,
  deleteResume,
  trackResumeDownload,
};
