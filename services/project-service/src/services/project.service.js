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

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function listProjectCategories(includeAll = false) {
  const sql = includeAll
    ? `SELECT pc.*, COUNT(p.id)::int AS project_count
       FROM project_categories pc
       LEFT JOIN projects p ON p.category_id = pc.id
       GROUP BY pc.id ORDER BY pc.display_order ASC, pc.name ASC`
    : `SELECT pc.*, COUNT(p.id) FILTER (WHERE p.is_published = TRUE)::int AS project_count
       FROM project_categories pc
       LEFT JOIN projects p ON p.category_id = pc.id
       WHERE pc.is_published = TRUE
       GROUP BY pc.id ORDER BY pc.display_order ASC, pc.name ASC`;
  const { rows } = await query(sql);
  return rows;
}

async function createProjectCategory(data, actor) {
  const slug = data.slug || slugify(data.name);
  const { rows } = await query(
    `INSERT INTO project_categories (name, slug, description, color_accent, display_order, is_published)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [data.name, slug, data.description || null, data.color_accent || '#3b82f6', data.display_order ?? 0, data.is_published ?? true]
  );
  await invalidatePortfolioCache();
  await publishEvent('project_category.created', {
    serviceName: 'project-service',
    entityType: 'project_category',
    entityId: rows[0].id,
    action: 'create',
    summary: `Created project category: ${rows[0].name}`,
    actor,
  });
  return rows[0];
}

async function updateProjectCategory(id, data, actor) {
  const slug = data.name && !data.slug ? slugify(data.name) : data.slug;
  const { rows } = await query(
    `UPDATE project_categories
     SET name = COALESCE($1, name),
         slug = COALESCE($2, slug),
         description = $3,
         color_accent = COALESCE($4, color_accent),
         display_order = COALESCE($5, display_order),
         is_published = COALESCE($6, is_published),
         updated_at = NOW()
     WHERE id = $7 RETURNING *`,
    [data.name, slug, data.description ?? null, data.color_accent, data.display_order, data.is_published, id]
  );
  if (rows.length === 0) throw new HttpError(404, 'Project category not found.');
  await invalidatePortfolioCache();
  await publishEvent('project_category.updated', {
    serviceName: 'project-service',
    entityType: 'project_category',
    entityId: id,
    action: 'update',
    summary: `Updated project category: ${rows[0].name}`,
    actor,
  });
  return rows[0];
}

async function deleteProjectCategory(id, actor) {
  const { rows } = await query('DELETE FROM project_categories WHERE id = $1 RETURNING name', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Project category not found.');
  await invalidatePortfolioCache();
  await publishEvent('project_category.deleted', {
    serviceName: 'project-service',
    entityType: 'project_category',
    entityId: id,
    action: 'delete',
    summary: `Deleted project category: ${rows[0].name}`,
    actor,
  });
}

async function hydrateProjects(projects, includeAllDiagrams = false) {
  if (projects.length === 0) return [];
  const ids = projects.map((p) => p.id);

  const [techRes, mediaRes, linksRes, csRes, diagRes] = await Promise.all([
    query('SELECT * FROM project_technologies WHERE project_id = ANY($1::uuid[]) ORDER BY display_order ASC, name ASC', [ids]),
    query('SELECT * FROM project_media WHERE project_id = ANY($1::uuid[]) ORDER BY display_order ASC, created_at ASC', [ids]),
    query('SELECT * FROM project_links WHERE project_id = ANY($1::uuid[]) ORDER BY display_order ASC', [ids]),
    query('SELECT * FROM project_case_studies WHERE project_id = ANY($1::uuid[])', [ids]),
    query(
      includeAllDiagrams
        ? 'SELECT * FROM architecture_diagrams WHERE project_id = ANY($1::uuid[]) ORDER BY display_order ASC'
        : 'SELECT * FROM architecture_diagrams WHERE project_id = ANY($1::uuid[]) AND is_published = TRUE ORDER BY display_order ASC',
      [ids]
    ),
  ]);

  const groupBy = (rows) =>
    rows.reduce((acc, row) => {
      if (!acc[row.project_id]) acc[row.project_id] = [];
      acc[row.project_id].push(row);
      return acc;
    }, {});

  const techMap = groupBy(techRes.rows);
  const mediaMap = groupBy(mediaRes.rows);
  const linksMap = groupBy(linksRes.rows);
  const diagMap = groupBy(diagRes.rows);
  const csMap = csRes.rows.reduce((acc, row) => {
    acc[row.project_id] = row;
    return acc;
  }, {});

  return projects.map((p) => ({
    ...p,
    technologies: techMap[p.id] || [],
    media: mediaMap[p.id] || [],
    links: linksMap[p.id] || [],
    case_study: csMap[p.id] || null,
    architecture_diagrams: diagMap[p.id] || [],
  }));
}

async function listProjects({ includeAll = false, categoryId, categorySlug, featured, status, search, sort } = {}) {
  const isDefaultPublic = !includeAll && !categoryId && !categorySlug && !featured && !status && !search && !sort;
  if (isDefaultPublic) {
    const cached = await cacheGet('portfolio:projects:all');
    if (cached) return cached;
  }

  const conditions = [];
  const params = [];

  if (!includeAll) {
    conditions.push('p.is_published = TRUE');
  }
  if (categoryId) {
    params.push(categoryId);
    conditions.push(`p.category_id = $${params.length}`);
  }
  if (categorySlug) {
    params.push(categorySlug);
    conditions.push(`pc.slug = $${params.length}`);
  }
  if (featured === 'true' || featured === true) {
    conditions.push('p.is_featured = TRUE');
  }
  if (status) {
    params.push(status);
    conditions.push(`p.status = $${params.length}`);
  }
  if (search) {
    params.push(`%${search.trim()}%`);
    conditions.push(`(p.name ILIKE $${params.length} OR p.tagline ILIKE $${params.length} OR p.short_description ILIKE $${params.length})`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  let orderBy = 'ORDER BY p.display_order ASC, p.created_at DESC';
  if (sort === 'newest') orderBy = 'ORDER BY p.created_at DESC';
  if (sort === 'views') orderBy = 'ORDER BY p.view_count DESC, p.display_order ASC';
  if (sort === 'name') orderBy = 'ORDER BY p.name ASC';

  const { rows } = await query(
    `SELECT p.*, pc.name AS category_name, pc.slug AS category_slug, pc.color_accent AS category_color
     FROM projects p
     LEFT JOIN project_categories pc ON pc.id = p.category_id
     ${where}
     ${orderBy}`,
    params
  );

  const hydrated = await hydrateProjects(rows, includeAll);
  if (isDefaultPublic) await cacheSet('portfolio:projects:all', hydrated, 120);
  return hydrated;
}

async function getProject(slugOrId, { includeUnpublished = false, trackView = false } = {}) {
  const isUuid = UUID_REGEX.test(slugOrId);
  const condition = isUuid ? 'p.id = $1' : 'p.slug = $1';
  const pubFilter = includeUnpublished ? '' : 'AND p.is_published = TRUE';

  const { rows } = await query(
    `SELECT p.*, pc.name AS category_name, pc.slug AS category_slug, pc.color_accent AS category_color
     FROM projects p
     LEFT JOIN project_categories pc ON pc.id = p.category_id
     WHERE ${condition} ${pubFilter}
     LIMIT 1`,
    [slugOrId]
  );

  if (rows.length === 0) throw new HttpError(404, 'Project not found.');

  if (trackView) {
    await query('UPDATE projects SET view_count = view_count + 1 WHERE id = $1', [rows[0].id]);
    rows[0].view_count += 1;
  }

  const hydrated = await hydrateProjects(rows, includeUnpublished);
  return hydrated[0];
}

async function upsertProjectRelations(client, projectId, data) {
  if (Array.isArray(data.technologies)) {
    await client.query('DELETE FROM project_technologies WHERE project_id = $1', [projectId]);
    for (let i = 0; i < data.technologies.length; i++) {
      const t = data.technologies[i];
      await client.query(
        `INSERT INTO project_technologies (project_id, name, layer, icon_name, display_order)
         VALUES ($1,$2,$3,$4,$5)`,
        [projectId, t.name, t.layer || 'backend', t.icon_name || null, t.display_order ?? i + 1]
      );
    }
  }

  if (Array.isArray(data.media)) {
    await client.query('DELETE FROM project_media WHERE project_id = $1', [projectId]);
    for (let i = 0; i < data.media.length; i++) {
      const m = data.media[i];
      await client.query(
        `INSERT INTO project_media (project_id, media_url, title, alt_text, caption, media_type, display_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [projectId, m.media_url, m.title || null, m.alt_text || null, m.caption || null, m.media_type || 'screenshot', m.display_order ?? i + 1]
      );
    }
  }

  if (Array.isArray(data.links)) {
    await client.query('DELETE FROM project_links WHERE project_id = $1', [projectId]);
    for (let i = 0; i < data.links.length; i++) {
      const l = data.links[i];
      await client.query(
        `INSERT INTO project_links (project_id, label, link_type, url, display_order)
         VALUES ($1,$2,$3,$4,$5)`,
        [projectId, l.label, l.link_type || 'other', l.url, l.display_order ?? i + 1]
      );
    }
  }

  if (data.case_study) {
    const cs = data.case_study;
    await client.query(
      `INSERT INTO project_case_studies (
        project_id, overview, objectives, my_role, my_contribution,
        responsibilities, features_implemented, technical_challenges,
        solutions_implemented, key_learnings, architecture_overview,
        database_overview, api_microservices_info, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,NOW())
      ON CONFLICT (project_id) DO UPDATE SET
        overview = EXCLUDED.overview,
        objectives = EXCLUDED.objectives,
        my_role = EXCLUDED.my_role,
        my_contribution = EXCLUDED.my_contribution,
        responsibilities = EXCLUDED.responsibilities,
        features_implemented = EXCLUDED.features_implemented,
        technical_challenges = EXCLUDED.technical_challenges,
        solutions_implemented = EXCLUDED.solutions_implemented,
        key_learnings = EXCLUDED.key_learnings,
        architecture_overview = EXCLUDED.architecture_overview,
        database_overview = EXCLUDED.database_overview,
        api_microservices_info = EXCLUDED.api_microservices_info,
        updated_at = NOW()`,
      [
        projectId,
        cs.overview || null,
        cs.objectives || null,
        cs.my_role || null,
        cs.my_contribution || null,
        cs.responsibilities || [],
        cs.features_implemented || [],
        cs.technical_challenges || [],
        cs.solutions_implemented || [],
        cs.key_learnings || [],
        cs.architecture_overview || null,
        cs.database_overview || null,
        cs.api_microservices_info || null,
      ]
    );
  }
}

async function createProject(data, actor) {
  const baseSlug = slugify(data.slug || data.name);
  const dup = await query('SELECT id FROM projects WHERE slug = $1', [baseSlug]);
  const slug = dup.rows.length > 0 ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

  const created = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO projects (
        category_id, name, slug, tagline, short_description, detailed_description,
        logo_url, thumbnail_url, start_date, completion_date, status,
        is_featured, is_published, display_order
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`,
      [
        data.category_id || null,
        data.name,
        slug,
        data.tagline,
        data.short_description,
        data.detailed_description || null,
        data.logo_url || null,
        data.thumbnail_url || null,
        data.start_date || null,
        data.completion_date || null,
        data.status || 'completed',
        data.is_featured ?? false,
        data.is_published ?? true,
        data.display_order ?? 0,
      ]
    );
    await upsertProjectRelations(client, rows[0].id, data);
    return rows[0];
  });

  await invalidatePortfolioCache();
  await publishEvent('project.created', {
    serviceName: 'project-service',
    entityType: 'project',
    entityId: created.id,
    action: 'create',
    summary: `Created project: ${created.name}`,
    actor,
  });

  return getProject(created.id, { includeUnpublished: true });
}

async function updateProject(id, data, actor) {
  await withTransaction(async (client) => {
    const { rows } = await client.query(
      `UPDATE projects
       SET category_id = CASE WHEN $1::boolean THEN $2 ELSE category_id END,
           name = COALESCE($3, name),
           slug = COALESCE($4, slug),
           tagline = COALESCE($5, tagline),
           short_description = COALESCE($6, short_description),
           detailed_description = $7,
           logo_url = $8,
           thumbnail_url = $9,
           start_date = $10,
           completion_date = $11,
           status = COALESCE($12, status),
           is_featured = COALESCE($13, is_featured),
           is_published = COALESCE($14, is_published),
           display_order = COALESCE($15, display_order),
           updated_at = NOW()
       WHERE id = $16 RETURNING *`,
      [
        data.category_id !== undefined,
        data.category_id || null,
        data.name,
        data.slug ? slugify(data.slug) : null,
        data.tagline,
        data.short_description,
        data.detailed_description ?? null,
        data.logo_url ?? null,
        data.thumbnail_url ?? null,
        data.start_date || null,
        data.completion_date || null,
        data.status,
        data.is_featured,
        data.is_published,
        data.display_order,
        id,
      ]
    );
    if (rows.length === 0) throw new HttpError(404, 'Project not found.');
    await upsertProjectRelations(client, id, data);
  });

  await invalidatePortfolioCache();
  const updated = await getProject(id, { includeUnpublished: true });
  await publishEvent('project.updated', {
    serviceName: 'project-service',
    entityType: 'project',
    entityId: id,
    action: 'update',
    summary: `Updated project: ${updated.name}`,
    actor,
  });
  return updated;
}

async function patchProjectStatus(id, patch, actor) {
  const { rows } = await query(
    `UPDATE projects
     SET is_published = COALESCE($1, is_published),
         is_featured = COALESCE($2, is_featured),
         updated_at = NOW()
     WHERE id = $3 RETURNING *`,
    [patch.is_published, patch.is_featured, id]
  );
  if (rows.length === 0) throw new HttpError(404, 'Project not found.');
  await invalidatePortfolioCache();
  await publishEvent('project.updated', {
    serviceName: 'project-service',
    entityType: 'project',
    entityId: id,
    action: 'update',
    summary: `Updated visibility/featured flags for project: ${rows[0].name}`,
    actor,
  });
  return rows[0];
}

async function deleteProject(id, actor) {
  const { rows } = await query('DELETE FROM projects WHERE id = $1 RETURNING name', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Project not found.');
  await invalidatePortfolioCache();
  await publishEvent('project.deleted', {
    serviceName: 'project-service',
    entityType: 'project',
    entityId: id,
    action: 'delete',
    summary: `Deleted project: ${rows[0].name}`,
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

// Architecture Diagrams
async function listDiagrams({ includeAll = false, projectId } = {}) {
  const conditions = [];
  const params = [];
  if (!includeAll) conditions.push('d.is_published = TRUE');
  if (projectId) {
    params.push(projectId);
    conditions.push(`d.project_id = $${params.length}`);
  }
  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await query(
    `SELECT d.*, p.name AS project_name, p.slug AS project_slug
     FROM architecture_diagrams d
     JOIN projects p ON p.id = d.project_id
     ${where}
     ORDER BY d.display_order ASC, d.created_at DESC`,
    params
  );
  return rows;
}

async function createDiagram(data, actor) {
  const { rows } = await query(
    `INSERT INTO architecture_diagrams (
      project_id, title, diagram_type, description, nodes_json, edges_json,
      mermaid_definition, image_url, display_order, is_published
    ) VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7,$8,$9,$10) RETURNING *`,
    [
      data.project_id,
      data.title,
      data.diagram_type || 'system',
      data.description || null,
      JSON.stringify(data.nodes_json || []),
      JSON.stringify(data.edges_json || []),
      data.mermaid_definition || null,
      data.image_url || null,
      data.display_order ?? 0,
      data.is_published ?? true,
    ]
  );
  await invalidatePortfolioCache();
  await publishEvent('architecture_diagram.created', {
    serviceName: 'project-service',
    entityType: 'architecture_diagram',
    entityId: rows[0].id,
    action: 'create',
    summary: `Added architecture diagram: ${rows[0].title}`,
    actor,
  });
  return rows[0];
}

async function updateDiagram(id, data, actor) {
  const { rows } = await query(
    `UPDATE architecture_diagrams
     SET project_id = COALESCE($1, project_id),
         title = COALESCE($2, title),
         diagram_type = COALESCE($3, diagram_type),
         description = $4,
         nodes_json = COALESCE($5::jsonb, nodes_json),
         edges_json = COALESCE($6::jsonb, edges_json),
         mermaid_definition = $7,
         image_url = $8,
         display_order = COALESCE($9, display_order),
         is_published = COALESCE($10, is_published),
         updated_at = NOW()
     WHERE id = $11 RETURNING *`,
    [
      data.project_id,
      data.title,
      data.diagram_type,
      data.description ?? null,
      data.nodes_json ? JSON.stringify(data.nodes_json) : null,
      data.edges_json ? JSON.stringify(data.edges_json) : null,
      data.mermaid_definition ?? null,
      data.image_url ?? null,
      data.display_order,
      data.is_published,
      id,
    ]
  );
  if (rows.length === 0) throw new HttpError(404, 'Architecture diagram not found.');
  await invalidatePortfolioCache();
  await publishEvent('architecture_diagram.updated', {
    serviceName: 'project-service',
    entityType: 'architecture_diagram',
    entityId: id,
    action: 'update',
    summary: `Updated architecture diagram: ${rows[0].title}`,
    actor,
  });
  return rows[0];
}

async function deleteDiagram(id, actor) {
  const { rows } = await query('DELETE FROM architecture_diagrams WHERE id = $1 RETURNING title', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Architecture diagram not found.');
  await invalidatePortfolioCache();
  await publishEvent('architecture_diagram.deleted', {
    serviceName: 'project-service',
    entityType: 'architecture_diagram',
    entityId: id,
    action: 'delete',
    summary: `Deleted architecture diagram: ${rows[0].title}`,
    actor,
  });
}

module.exports = {
  listProjectCategories,
  createProjectCategory,
  updateProjectCategory,
  deleteProjectCategory,
  listProjects,
  getProject,
  createProject,
  updateProject,
  patchProjectStatus,
  deleteProject,
  reorder,
  listDiagrams,
  createDiagram,
  updateDiagram,
  deleteDiagram,
};
