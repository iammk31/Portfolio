const {
  query,
  withTransaction,
  cacheGet,
  cacheSet,
  invalidatePortfolioCache,
  publishEvent,
  slugify,
  HttpError,
} = require('@portfolio/shared');

async function listSkillCategories(includeAll = false) {
  const sql = includeAll
    ? `SELECT sc.*, COUNT(s.id)::int AS skill_count
       FROM skill_categories sc
       LEFT JOIN skills s ON s.category_id = sc.id
       GROUP BY sc.id ORDER BY sc.display_order ASC, sc.name ASC`
    : `SELECT sc.*, COUNT(s.id) FILTER (WHERE s.is_published = TRUE)::int AS skill_count
       FROM skill_categories sc
       LEFT JOIN skills s ON s.category_id = sc.id
       WHERE sc.is_published = TRUE
       GROUP BY sc.id ORDER BY sc.display_order ASC, sc.name ASC`;
  const { rows } = await query(sql);
  return rows;
}

async function createSkillCategory(data, actor) {
  const slug = data.slug || slugify(data.name);
  const { rows } = await query(
    `INSERT INTO skill_categories (name, slug, description, icon_name, display_order, is_published)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [data.name, slug, data.description || null, data.icon_name || 'Layers', data.display_order ?? 0, data.is_published ?? true]
  );
  await invalidatePortfolioCache();
  await publishEvent('skill_category.created', {
    serviceName: 'skills-experience-service',
    entityType: 'skill_category',
    entityId: rows[0].id,
    action: 'create',
    summary: `Created skill category: ${rows[0].name}`,
    actor,
  });
  return rows[0];
}

async function updateSkillCategory(id, data, actor) {
  const slug = data.name && !data.slug ? slugify(data.name) : data.slug;
  const { rows } = await query(
    `UPDATE skill_categories
     SET name = COALESCE($1, name),
         slug = COALESCE($2, slug),
         description = COALESCE($3, description),
         icon_name = COALESCE($4, icon_name),
         display_order = COALESCE($5, display_order),
         is_published = COALESCE($6, is_published),
         updated_at = NOW()
     WHERE id = $7 RETURNING *`,
    [data.name, slug, data.description, data.icon_name, data.display_order, data.is_published, id]
  );
  if (rows.length === 0) throw new HttpError(404, 'Skill category not found.');
  await invalidatePortfolioCache();
  await publishEvent('skill_category.updated', {
    serviceName: 'skills-experience-service',
    entityType: 'skill_category',
    entityId: id,
    action: 'update',
    summary: `Updated skill category: ${rows[0].name}`,
    actor,
  });
  return rows[0];
}

async function deleteSkillCategory(id, actor) {
  const { rows } = await query('DELETE FROM skill_categories WHERE id = $1 RETURNING name', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Skill category not found.');
  await invalidatePortfolioCache();
  await publishEvent('skill_category.deleted', {
    serviceName: 'skills-experience-service',
    entityType: 'skill_category',
    entityId: id,
    action: 'delete',
    summary: `Deleted skill category: ${rows[0].name}`,
    actor,
  });
}

async function listSkills({ includeAll = false, categoryId, status, search } = {}) {
  const cacheKey = !includeAll && !categoryId && !status && !search ? 'portfolio:skills' : null;
  if (cacheKey) {
    const cached = await cacheGet(cacheKey);
    if (cached) return cached;
  }

  const conditions = [];
  const params = [];

  if (!includeAll) {
    conditions.push('s.is_published = TRUE');
  }
  if (categoryId) {
    params.push(categoryId);
    conditions.push(`s.category_id = $${params.length}`);
  }
  if (status) {
    params.push(status);
    conditions.push(`s.status = $${params.length}`);
  }
  if (search) {
    params.push(`%${search.trim()}%`);
    conditions.push(`(s.name ILIKE $${params.length} OR COALESCE(s.description,'') ILIKE $${params.length})`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await query(
    `SELECT s.*, sc.name AS category_name, sc.slug AS category_slug
     FROM skills s
     LEFT JOIN skill_categories sc ON sc.id = s.category_id
     ${where}
     ORDER BY s.display_order ASC, s.name ASC`,
    params
  );

  if (cacheKey) await cacheSet(cacheKey, rows, 120);
  return rows;
}

async function createSkill(data, actor) {
  const baseSlug = slugify(data.slug || data.name);
  const existing = await query('SELECT id FROM skills WHERE slug = $1', [baseSlug]);
  const slug = existing.rows.length > 0 ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

  const { rows } = await query(
    `INSERT INTO skills (
      category_id, name, slug, icon_name, icon_url, proficiency_level,
      experience_years, status, description, is_featured, display_order, is_published
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
    [
      data.category_id || null,
      data.name,
      slug,
      data.icon_name || 'Code2',
      data.icon_url || null,
      data.proficiency_level ?? null,
      data.experience_years ?? null,
      data.status || 'proficient',
      data.description || null,
      data.is_featured ?? false,
      data.display_order ?? 0,
      data.is_published ?? true,
    ]
  );
  await invalidatePortfolioCache();
  await publishEvent('skill.created', {
    serviceName: 'skills-experience-service',
    entityType: 'skill',
    entityId: rows[0].id,
    action: 'create',
    summary: `Added skill: ${rows[0].name}`,
    actor,
  });
  return rows[0];
}

async function updateSkill(id, data, actor) {
  const { rows } = await query(
    `UPDATE skills
     SET category_id = CASE WHEN $1::boolean THEN $2 ELSE category_id END,
         name = COALESCE($3, name),
         icon_name = COALESCE($4, icon_name),
         icon_url = $5,
         proficiency_level = $6,
         experience_years = $7,
         status = COALESCE($8, status),
         description = $9,
         is_featured = COALESCE($10, is_featured),
         display_order = COALESCE($11, display_order),
         is_published = COALESCE($12, is_published),
         updated_at = NOW()
     WHERE id = $13 RETURNING *`,
    [
      data.category_id !== undefined,
      data.category_id || null,
      data.name,
      data.icon_name,
      data.icon_url ?? null,
      data.proficiency_level ?? null,
      data.experience_years ?? null,
      data.status,
      data.description ?? null,
      data.is_featured,
      data.display_order,
      data.is_published,
      id,
    ]
  );
  if (rows.length === 0) throw new HttpError(404, 'Skill not found.');
  await invalidatePortfolioCache();
  await publishEvent('skill.updated', {
    serviceName: 'skills-experience-service',
    entityType: 'skill',
    entityId: id,
    action: 'update',
    summary: `Updated skill: ${rows[0].name}`,
    actor,
  });
  return rows[0];
}

async function deleteSkill(id, actor) {
  const { rows } = await query('DELETE FROM skills WHERE id = $1 RETURNING name', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Skill not found.');
  await invalidatePortfolioCache();
  await publishEvent('skill.deleted', {
    serviceName: 'skills-experience-service',
    entityType: 'skill',
    entityId: id,
    action: 'delete',
    summary: `Deleted skill: ${rows[0].name}`,
    actor,
  });
}

async function listExperiences(includeAll = false) {
  const sql = includeAll
    ? 'SELECT * FROM experiences ORDER BY display_order ASC, start_date DESC'
    : 'SELECT * FROM experiences WHERE is_published = TRUE ORDER BY display_order ASC, start_date DESC';
  const { rows } = await query(sql);
  return rows;
}

async function createExperience(data, actor) {
  const { rows } = await query(
    `INSERT INTO experiences (
      company_name, job_title, employment_type, location, start_date, end_date,
      is_current, description, responsibilities, technologies, achievements,
      company_url, display_order, is_published
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`,
    [
      data.company_name,
      data.job_title,
      data.employment_type || 'Full-time',
      data.location || null,
      data.start_date,
      data.is_current ? null : data.end_date || null,
      data.is_current ?? false,
      data.description || null,
      data.responsibilities || [],
      data.technologies || [],
      data.achievements || [],
      data.company_url || null,
      data.display_order ?? 0,
      data.is_published ?? true,
    ]
  );
  await invalidatePortfolioCache();
  await publishEvent('experience.created', {
    serviceName: 'skills-experience-service',
    entityType: 'experience',
    entityId: rows[0].id,
    action: 'create',
    summary: `Added experience: ${rows[0].job_title} at ${rows[0].company_name}`,
    actor,
  });
  return rows[0];
}

async function updateExperience(id, data, actor) {
  const { rows } = await query(
    `UPDATE experiences
     SET company_name = COALESCE($1, company_name),
         job_title = COALESCE($2, job_title),
         employment_type = COALESCE($3, employment_type),
         location = $4,
         start_date = COALESCE($5, start_date),
         end_date = $6,
         is_current = COALESCE($7, is_current),
         description = $8,
         responsibilities = COALESCE($9, responsibilities),
         technologies = COALESCE($10, technologies),
         achievements = COALESCE($11, achievements),
         company_url = $12,
         display_order = COALESCE($13, display_order),
         is_published = COALESCE($14, is_published),
         updated_at = NOW()
     WHERE id = $15 RETURNING *`,
    [
      data.company_name,
      data.job_title,
      data.employment_type,
      data.location ?? null,
      data.start_date,
      data.is_current ? null : data.end_date || null,
      data.is_current,
      data.description ?? null,
      data.responsibilities,
      data.technologies,
      data.achievements,
      data.company_url ?? null,
      data.display_order,
      data.is_published,
      id,
    ]
  );
  if (rows.length === 0) throw new HttpError(404, 'Experience record not found.');
  await invalidatePortfolioCache();
  await publishEvent('experience.updated', {
    serviceName: 'skills-experience-service',
    entityType: 'experience',
    entityId: id,
    action: 'update',
    summary: `Updated experience: ${rows[0].job_title} at ${rows[0].company_name}`,
    actor,
  });
  return rows[0];
}

async function deleteExperience(id, actor) {
  const { rows } = await query('DELETE FROM experiences WHERE id = $1 RETURNING company_name, job_title', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Experience record not found.');
  await invalidatePortfolioCache();
  await publishEvent('experience.deleted', {
    serviceName: 'skills-experience-service',
    entityType: 'experience',
    entityId: id,
    action: 'delete',
    summary: `Deleted experience: ${rows[0].job_title} at ${rows[0].company_name}`,
    actor,
  });
}

async function listCertifications(includeAll = false) {
  const sql = includeAll
    ? 'SELECT * FROM certifications ORDER BY display_order ASC, issue_date DESC NULLS LAST'
    : 'SELECT * FROM certifications WHERE is_published = TRUE ORDER BY display_order ASC, issue_date DESC NULLS LAST';
  const { rows } = await query(sql);
  return rows;
}

async function createCertification(data, actor) {
  const { rows } = await query(
    `INSERT INTO certifications (
      name, issuing_organization, issue_date, expiry_date, credential_id,
      credential_url, certificate_image_url, description, display_order, is_published
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
    [
      data.name,
      data.issuing_organization,
      data.issue_date || null,
      data.expiry_date || null,
      data.credential_id || null,
      data.credential_url || null,
      data.certificate_image_url || null,
      data.description || null,
      data.display_order ?? 0,
      data.is_published ?? true,
    ]
  );
  await invalidatePortfolioCache();
  await publishEvent('certification.created', {
    serviceName: 'skills-experience-service',
    entityType: 'certification',
    entityId: rows[0].id,
    action: 'create',
    summary: `Added certification: ${rows[0].name}`,
    actor,
  });
  return rows[0];
}

async function updateCertification(id, data, actor) {
  const { rows } = await query(
    `UPDATE certifications
     SET name = COALESCE($1, name),
         issuing_organization = COALESCE($2, issuing_organization),
         issue_date = $3,
         expiry_date = $4,
         credential_id = $5,
         credential_url = $6,
         certificate_image_url = $7,
         description = $8,
         display_order = COALESCE($9, display_order),
         is_published = COALESCE($10, is_published),
         updated_at = NOW()
     WHERE id = $11 RETURNING *`,
    [
      data.name,
      data.issuing_organization,
      data.issue_date || null,
      data.expiry_date || null,
      data.credential_id ?? null,
      data.credential_url ?? null,
      data.certificate_image_url ?? null,
      data.description ?? null,
      data.display_order,
      data.is_published,
      id,
    ]
  );
  if (rows.length === 0) throw new HttpError(404, 'Certification not found.');
  await invalidatePortfolioCache();
  await publishEvent('certification.updated', {
    serviceName: 'skills-experience-service',
    entityType: 'certification',
    entityId: id,
    action: 'update',
    summary: `Updated certification: ${rows[0].name}`,
    actor,
  });
  return rows[0];
}

async function deleteCertification(id, actor) {
  const { rows } = await query('DELETE FROM certifications WHERE id = $1 RETURNING name', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Certification not found.');
  await invalidatePortfolioCache();
  await publishEvent('certification.deleted', {
    serviceName: 'skills-experience-service',
    entityType: 'certification',
    entityId: id,
    action: 'delete',
    summary: `Deleted certification: ${rows[0].name}`,
    actor,
  });
}

async function listAchievements(includeAll = false) {
  const sql = includeAll
    ? 'SELECT * FROM achievements ORDER BY display_order ASC, achieved_date DESC NULLS LAST'
    : 'SELECT * FROM achievements WHERE is_published = TRUE ORDER BY display_order ASC, achieved_date DESC NULLS LAST';
  const { rows } = await query(sql);
  return rows;
}

async function createAchievement(data, actor) {
  const { rows } = await query(
    `INSERT INTO achievements (
      title, category, issuer_or_context, achieved_date, description,
      reference_url, badge_image_url, display_order, is_published
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [
      data.title,
      data.category || null,
      data.issuer_or_context || null,
      data.achieved_date || null,
      data.description || null,
      data.reference_url || null,
      data.badge_image_url || null,
      data.display_order ?? 0,
      data.is_published ?? true,
    ]
  );
  await invalidatePortfolioCache();
  await publishEvent('achievement.created', {
    serviceName: 'skills-experience-service',
    entityType: 'achievement',
    entityId: rows[0].id,
    action: 'create',
    summary: `Added achievement: ${rows[0].title}`,
    actor,
  });
  return rows[0];
}

async function updateAchievement(id, data, actor) {
  const { rows } = await query(
    `UPDATE achievements
     SET title = COALESCE($1, title),
         category = $2,
         issuer_or_context = $3,
         achieved_date = $4,
         description = $5,
         reference_url = $6,
         badge_image_url = $7,
         display_order = COALESCE($8, display_order),
         is_published = COALESCE($9, is_published),
         updated_at = NOW()
     WHERE id = $10 RETURNING *`,
    [
      data.title,
      data.category ?? null,
      data.issuer_or_context ?? null,
      data.achieved_date || null,
      data.description ?? null,
      data.reference_url ?? null,
      data.badge_image_url ?? null,
      data.display_order,
      data.is_published,
      id,
    ]
  );
  if (rows.length === 0) throw new HttpError(404, 'Achievement not found.');
  await invalidatePortfolioCache();
  await publishEvent('achievement.updated', {
    serviceName: 'skills-experience-service',
    entityType: 'achievement',
    entityId: id,
    action: 'update',
    summary: `Updated achievement: ${rows[0].title}`,
    actor,
  });
  return rows[0];
}

async function deleteAchievement(id, actor) {
  const { rows } = await query('DELETE FROM achievements WHERE id = $1 RETURNING title', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Achievement not found.');
  await invalidatePortfolioCache();
  await publishEvent('achievement.deleted', {
    serviceName: 'skills-experience-service',
    entityType: 'achievement',
    entityId: id,
    action: 'delete',
    summary: `Deleted achievement: ${rows[0].title}`,
    actor,
  });
}

async function reorder(tableName, items) {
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

module.exports = {
  listSkillCategories,
  createSkillCategory,
  updateSkillCategory,
  deleteSkillCategory,
  listSkills,
  createSkill,
  updateSkill,
  deleteSkill,
  listExperiences,
  createExperience,
  updateExperience,
  deleteExperience,
  listCertifications,
  createCertification,
  updateCertification,
  deleteCertification,
  listAchievements,
  createAchievement,
  updateAchievement,
  deleteAchievement,
  reorder,
};
