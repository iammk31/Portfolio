const {
  query,
  withTransaction,
  cacheGet,
  cacheSet,
  invalidatePortfolioCache,
  publishEvent,
  HttpError,
} = require('@portfolio/shared');

async function trackEvent(data) {
  await query(
    `INSERT INTO analytics_events (event_type, path, project_slug, referrer, device_type, session_id)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [
      data.event_type,
      data.path,
      data.project_slug || null,
      data.referrer || null,
      data.device_type || 'desktop',
      data.session_id || null,
    ]
  );
}

async function getAnalyticsSummary(days = 14) {
  const safeDays = Math.min(Math.max(Number(days) || 14, 1), 90);

  const [totalsRes, dailyRes, topProjectsRes, deviceRes] = await Promise.all([
    query(`
      SELECT
        COUNT(*) FILTER (WHERE event_type = 'page_view')::int AS total_page_views,
        COUNT(*) FILTER (WHERE event_type = 'project_view')::int AS total_project_views,
        COUNT(*) FILTER (WHERE event_type = 'resume_download')::int AS total_resume_downloads,
        COUNT(DISTINCT session_id) FILTER (WHERE session_id IS NOT NULL)::int AS unique_visitors
      FROM analytics_events
    `),
    query(`
      SELECT
        TO_CHAR(d::date, 'YYYY-MM-DD') AS date,
        COALESCE(COUNT(ae.id) FILTER (WHERE ae.event_type = 'page_view'), 0)::int AS page_views,
        COALESCE(COUNT(ae.id) FILTER (WHERE ae.event_type = 'project_view'), 0)::int AS project_views
      FROM generate_series(CURRENT_DATE - ($1::int - 1), CURRENT_DATE, '1 day'::interval) d
      LEFT JOIN analytics_events ae ON ae.created_at::date = d::date
      GROUP BY d::date
      ORDER BY d::date ASC
    `, [safeDays]),
    query(`
      SELECT name, slug, view_count
      FROM projects
      WHERE is_published = TRUE
      ORDER BY view_count DESC, display_order ASC
      LIMIT 6
    `),
    query(`
      SELECT COALESCE(device_type, 'desktop') AS device, COUNT(*)::int AS count
      FROM analytics_events
      GROUP BY COALESCE(device_type, 'desktop')
    `),
  ]);

  return {
    totals: totalsRes.rows[0],
    dailySeries: dailyRes.rows,
    topProjects: topProjectsRes.rows,
    deviceBreakdown: deviceRes.rows,
  };
}

// Website Sections
async function listSections() {
  const { rows } = await query('SELECT * FROM website_sections ORDER BY display_order ASC, section_key ASC');
  return rows;
}

async function updateSection(id, data, actor) {
  const { rows } = await query(
    `UPDATE website_sections
     SET title = COALESCE($1, title),
         subtitle = $2,
         description = $3,
         is_enabled = COALESCE($4, is_enabled),
         display_order = COALESCE($5, display_order),
         updated_at = NOW()
     WHERE id = $6 RETURNING *`,
    [data.title, data.subtitle ?? null, data.description ?? null, data.is_enabled, data.display_order, id]
  );
  if (rows.length === 0) throw new HttpError(404, 'Website section not found.');
  await invalidatePortfolioCache();
  await publishEvent('section.updated', {
    serviceName: 'analytics-settings-service',
    entityType: 'website_section',
    entityId: id,
    action: 'update',
    summary: `Updated section "${rows[0].title}" (enabled: ${rows[0].is_enabled})`,
    actor,
  });
  return rows[0];
}

async function reorderSections(items) {
  await withTransaction(async (client) => {
    for (const item of items) {
      await client.query('UPDATE website_sections SET display_order = $1, updated_at = NOW() WHERE id = $2', [
        item.display_order,
        item.id,
      ]);
    }
  });
  await invalidatePortfolioCache();
}

// Navigation Items
async function listNavigation(includeAll = false) {
  const sql = includeAll
    ? 'SELECT * FROM navigation_items ORDER BY location ASC, display_order ASC'
    : 'SELECT * FROM navigation_items WHERE is_enabled = TRUE ORDER BY location ASC, display_order ASC';
  const { rows } = await query(sql);
  return rows;
}

async function createNavigationItem(data, actor) {
  const { rows } = await query(
    `INSERT INTO navigation_items (label, href, location, is_external, is_enabled, display_order)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [data.label, data.href, data.location || 'header', data.is_external ?? false, data.is_enabled ?? true, data.display_order ?? 0]
  );
  await invalidatePortfolioCache();
  await publishEvent('navigation.created', {
    serviceName: 'analytics-settings-service',
    entityType: 'navigation_item',
    entityId: rows[0].id,
    action: 'create',
    summary: `Added navigation link: ${rows[0].label}`,
    actor,
  });
  return rows[0];
}

async function updateNavigationItem(id, data, actor) {
  const { rows } = await query(
    `UPDATE navigation_items
     SET label = COALESCE($1, label),
         href = COALESCE($2, href),
         location = COALESCE($3, location),
         is_external = COALESCE($4, is_external),
         is_enabled = COALESCE($5, is_enabled),
         display_order = COALESCE($6, display_order),
         updated_at = NOW()
     WHERE id = $7 RETURNING *`,
    [data.label, data.href, data.location, data.is_external, data.is_enabled, data.display_order, id]
  );
  if (rows.length === 0) throw new HttpError(404, 'Navigation item not found.');
  await invalidatePortfolioCache();
  await publishEvent('navigation.updated', {
    serviceName: 'analytics-settings-service',
    entityType: 'navigation_item',
    entityId: id,
    action: 'update',
    summary: `Updated navigation link: ${rows[0].label}`,
    actor,
  });
  return rows[0];
}

async function deleteNavigationItem(id, actor) {
  const { rows } = await query('DELETE FROM navigation_items WHERE id = $1 RETURNING label', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Navigation item not found.');
  await invalidatePortfolioCache();
  await publishEvent('navigation.deleted', {
    serviceName: 'analytics-settings-service',
    entityType: 'navigation_item',
    entityId: id,
    action: 'delete',
    summary: `Deleted navigation link: ${rows[0].label}`,
    actor,
  });
}

async function reorderNavigation(items) {
  await withTransaction(async (client) => {
    for (const item of items) {
      await client.query('UPDATE navigation_items SET display_order = $1, updated_at = NOW() WHERE id = $2', [
        item.display_order,
        item.id,
      ]);
    }
  });
  await invalidatePortfolioCache();
}

// SEO Metadata
async function listSeo() {
  const { rows } = await query('SELECT * FROM seo_metadata ORDER BY page_key ASC');
  return rows;
}

async function upsertSeo(pageKey, data, actor) {
  const { rows } = await query(
    `INSERT INTO seo_metadata (page_key, meta_title, meta_description, meta_keywords, og_image_url, canonical_url, robots, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,NOW())
     ON CONFLICT (page_key) DO UPDATE SET
       meta_title = EXCLUDED.meta_title,
       meta_description = EXCLUDED.meta_description,
       meta_keywords = EXCLUDED.meta_keywords,
       og_image_url = EXCLUDED.og_image_url,
       canonical_url = EXCLUDED.canonical_url,
       robots = EXCLUDED.robots,
       updated_at = NOW()
     RETURNING *`,
    [
      pageKey,
      data.meta_title,
      data.meta_description,
      data.meta_keywords || null,
      data.og_image_url || null,
      data.canonical_url || null,
      data.robots || 'index, follow',
    ]
  );
  await invalidatePortfolioCache();
  await publishEvent('seo.updated', {
    serviceName: 'analytics-settings-service',
    entityType: 'seo_metadata',
    entityId: rows[0].id,
    action: 'update',
    summary: `Updated SEO metadata for page: ${pageKey}`,
    actor,
  });
  return rows[0];
}

// Site Settings & Appearance
async function getSettings() {
  const cached = await cacheGet('portfolio:settings');
  if (cached) return cached;
  const { rows } = await query('SELECT * FROM site_settings LIMIT 1');
  const settings = rows[0] || null;
  if (settings) await cacheSet('portfolio:settings', settings, 120);
  return settings;
}

async function updateSettings(data, actor) {
  const existing = await query('SELECT id FROM site_settings LIMIT 1');
  let res;
  if (existing.rows.length === 0) {
    res = await query(
      `INSERT INTO site_settings (
        site_title, site_tagline, primary_email, footer_text, copyright_text,
        maintenance_mode, theme_mode, accent_primary, accent_secondary,
        glass_opacity, enable_animations, enable_custom_cursor
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [
        data.site_title || 'Mohit Kumar — Full Stack Developer',
        data.site_tagline || null,
        data.primary_email || null,
        data.footer_text || null,
        data.copyright_text || null,
        data.maintenance_mode ?? false,
        data.theme_mode || 'dark',
        data.accent_primary || '#3b82f6',
        data.accent_secondary || '#8b5cf6',
        data.glass_opacity ?? 0.65,
        data.enable_animations ?? true,
        data.enable_custom_cursor ?? true,
      ]
    );
  } else {
    res = await query(
      `UPDATE site_settings
       SET site_title = COALESCE($1, site_title),
           site_tagline = $2,
           primary_email = $3,
           footer_text = $4,
           copyright_text = $5,
           maintenance_mode = COALESCE($6, maintenance_mode),
           theme_mode = COALESCE($7, theme_mode),
           accent_primary = COALESCE($8, accent_primary),
           accent_secondary = COALESCE($9, accent_secondary),
           glass_opacity = COALESCE($10, glass_opacity),
           enable_animations = COALESCE($11, enable_animations),
           enable_custom_cursor = COALESCE($12, enable_custom_cursor),
           updated_at = NOW()
       WHERE id = $13 RETURNING *`,
      [
        data.site_title,
        data.site_tagline ?? null,
        data.primary_email ?? null,
        data.footer_text ?? null,
        data.copyright_text ?? null,
        data.maintenance_mode,
        data.theme_mode,
        data.accent_primary,
        data.accent_secondary,
        data.glass_opacity,
        data.enable_animations,
        data.enable_custom_cursor,
        existing.rows[0].id,
      ]
    );
  }
  await invalidatePortfolioCache();
  await publishEvent('settings.updated', {
    serviceName: 'analytics-settings-service',
    entityType: 'site_settings',
    entityId: res.rows[0].id,
    action: 'update',
    summary: 'Updated website settings / appearance',
    actor,
  });
  return res.rows[0];
}

module.exports = {
  trackEvent,
  getAnalyticsSummary,
  listSections,
  updateSection,
  reorderSections,
  listNavigation,
  createNavigationItem,
  updateNavigationItem,
  deleteNavigationItem,
  reorderNavigation,
  listSeo,
  upsertSeo,
  getSettings,
  updateSettings,
};
