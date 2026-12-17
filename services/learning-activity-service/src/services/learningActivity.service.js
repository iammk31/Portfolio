const {
  query,
  withTransaction,
  invalidatePortfolioCache,
  publishEvent,
  HttpError,
} = require('@portfolio/shared');

// Currently Working On
async function listCurrentActivities(includeAll = false) {
  const sql = includeAll
    ? 'SELECT * FROM current_activities ORDER BY is_active DESC, display_order ASC, latest_update_date DESC'
    : 'SELECT * FROM current_activities WHERE is_published = TRUE ORDER BY is_active DESC, display_order ASC, latest_update_date DESC';
  const { rows } = await query(sql);
  return rows;
}

async function createCurrentActivity(data, actor) {
  const created = await withTransaction(async (client) => {
    if (data.is_active) {
      await client.query('UPDATE current_activities SET is_active = FALSE');
    }
    const { rows } = await client.query(
      `INSERT INTO current_activities (
        project_name, activity_title, description, features_being_implemented,
        technologies, current_challenges, progress_percentage, progress_status,
        latest_update_date, is_active, is_published, display_order
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,COALESCE($9::date, CURRENT_DATE),$10,$11,$12) RETURNING *`,
      [
        data.project_name,
        data.activity_title,
        data.description || null,
        data.features_being_implemented || [],
        data.technologies || [],
        data.current_challenges || [],
        data.progress_percentage ?? 0,
        data.progress_status || 'In Progress',
        data.latest_update_date || null,
        data.is_active ?? false,
        data.is_published ?? true,
        data.display_order ?? 0,
      ]
    );
    return rows[0];
  });
  await invalidatePortfolioCache();
  await publishEvent('currently_working.created', {
    serviceName: 'learning-activity-service',
    entityType: 'current_activity',
    entityId: created.id,
    action: 'create',
    summary: `Added current work update: ${created.activity_title}`,
    actor,
  });
  return created;
}

async function updateCurrentActivity(id, data, actor) {
  const updated = await withTransaction(async (client) => {
    if (data.is_active === true) {
      await client.query('UPDATE current_activities SET is_active = FALSE WHERE id <> $1', [id]);
    }
    const { rows } = await client.query(
      `UPDATE current_activities
       SET project_name = COALESCE($1, project_name),
           activity_title = COALESCE($2, activity_title),
           description = $3,
           features_being_implemented = COALESCE($4, features_being_implemented),
           technologies = COALESCE($5, technologies),
           current_challenges = COALESCE($6, current_challenges),
           progress_percentage = COALESCE($7, progress_percentage),
           progress_status = COALESCE($8, progress_status),
           latest_update_date = COALESCE($9::date, latest_update_date),
           is_active = COALESCE($10, is_active),
           is_published = COALESCE($11, is_published),
           display_order = COALESCE($12, display_order),
           updated_at = NOW()
       WHERE id = $13 RETURNING *`,
      [
        data.project_name,
        data.activity_title,
        data.description ?? null,
        data.features_being_implemented,
        data.technologies,
        data.current_challenges,
        data.progress_percentage,
        data.progress_status,
        data.latest_update_date || null,
        data.is_active,
        data.is_published,
        data.display_order,
        id,
      ]
    );
    if (rows.length === 0) throw new HttpError(404, 'Current activity update not found.');
    return rows[0];
  });
  await invalidatePortfolioCache();
  await publishEvent('currently_working.updated', {
    serviceName: 'learning-activity-service',
    entityType: 'current_activity',
    entityId: id,
    action: 'update',
    summary: `Updated current work: ${updated.activity_title}`,
    actor,
  });
  return updated;
}

async function deleteCurrentActivity(id, actor) {
  const { rows } = await query('DELETE FROM current_activities WHERE id = $1 RETURNING activity_title', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Current activity update not found.');
  await invalidatePortfolioCache();
  await publishEvent('currently_working.deleted', {
    serviceName: 'learning-activity-service',
    entityType: 'current_activity',
    entityId: id,
    action: 'delete',
    summary: `Deleted current work update: ${rows[0].activity_title}`,
    actor,
  });
}

// Learning Journey
async function listLearningTopics(includeAll = false) {
  const sql = includeAll
    ? 'SELECT * FROM learning_topics ORDER BY display_order ASC, created_at ASC'
    : 'SELECT * FROM learning_topics WHERE is_published = TRUE ORDER BY display_order ASC, created_at ASC';
  const { rows } = await query(sql);
  return rows;
}

async function createLearningTopic(data, actor) {
  const { rows } = await query(
    `INSERT INTO learning_topics (
      topic_name, description, learning_status, progress_percentage,
      start_date, completion_date, related_resources, icon_name, display_order, is_published
    ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10) RETURNING *`,
    [
      data.topic_name,
      data.description || null,
      data.learning_status || 'exploring',
      data.progress_percentage ?? 0,
      data.start_date || null,
      data.completion_date || null,
      JSON.stringify(data.related_resources || []),
      data.icon_name || 'BookOpen',
      data.display_order ?? 0,
      data.is_published ?? true,
    ]
  );
  await invalidatePortfolioCache();
  await publishEvent('learning.created', {
    serviceName: 'learning-activity-service',
    entityType: 'learning_topic',
    entityId: rows[0].id,
    action: 'create',
    summary: `Added learning topic: ${rows[0].topic_name}`,
    actor,
  });
  return rows[0];
}

async function updateLearningTopic(id, data, actor) {
  const { rows } = await query(
    `UPDATE learning_topics
     SET topic_name = COALESCE($1, topic_name),
         description = $2,
         learning_status = COALESCE($3, learning_status),
         progress_percentage = COALESCE($4, progress_percentage),
         start_date = $5,
         completion_date = $6,
         related_resources = COALESCE($7::jsonb, related_resources),
         icon_name = COALESCE($8, icon_name),
         display_order = COALESCE($9, display_order),
         is_published = COALESCE($10, is_published),
         updated_at = NOW()
     WHERE id = $11 RETURNING *`,
    [
      data.topic_name,
      data.description ?? null,
      data.learning_status,
      data.progress_percentage,
      data.start_date || null,
      data.completion_date || null,
      data.related_resources ? JSON.stringify(data.related_resources) : null,
      data.icon_name,
      data.display_order,
      data.is_published,
      id,
    ]
  );
  if (rows.length === 0) throw new HttpError(404, 'Learning topic not found.');
  await invalidatePortfolioCache();
  await publishEvent('learning.updated', {
    serviceName: 'learning-activity-service',
    entityType: 'learning_topic',
    entityId: id,
    action: 'update',
    summary: `Updated learning topic: ${rows[0].topic_name}`,
    actor,
  });
  return rows[0];
}

async function deleteLearningTopic(id, actor) {
  const { rows } = await query('DELETE FROM learning_topics WHERE id = $1 RETURNING topic_name', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Learning topic not found.');
  await invalidatePortfolioCache();
  await publishEvent('learning.deleted', {
    serviceName: 'learning-activity-service',
    entityType: 'learning_topic',
    entityId: id,
    action: 'delete',
    summary: `Deleted learning topic: ${rows[0].topic_name}`,
    actor,
  });
}

// Development Timeline
async function listTimeline(includeAll = false) {
  const sql = includeAll
    ? 'SELECT * FROM development_timeline ORDER BY display_order ASC, event_date DESC NULLS LAST'
    : 'SELECT * FROM development_timeline WHERE is_published = TRUE ORDER BY display_order ASC, event_date DESC NULLS LAST';
  const { rows } = await query(sql);
  return rows;
}

async function createTimelineItem(data, actor) {
  const { rows } = await query(
    `INSERT INTO development_timeline (
      title, milestone_type, event_date, date_label, organization,
      description, tags, display_order, is_published
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [
      data.title,
      data.milestone_type || 'growth',
      data.event_date || null,
      data.date_label || null,
      data.organization || null,
      data.description || null,
      data.tags || [],
      data.display_order ?? 0,
      data.is_published ?? true,
    ]
  );
  await invalidatePortfolioCache();
  await publishEvent('timeline.created', {
    serviceName: 'learning-activity-service',
    entityType: 'development_timeline',
    entityId: rows[0].id,
    action: 'create',
    summary: `Added development milestone: ${rows[0].title}`,
    actor,
  });
  return rows[0];
}

async function updateTimelineItem(id, data, actor) {
  const { rows } = await query(
    `UPDATE development_timeline
     SET title = COALESCE($1, title),
         milestone_type = COALESCE($2, milestone_type),
         event_date = $3,
         date_label = $4,
         organization = $5,
         description = $6,
         tags = COALESCE($7, tags),
         display_order = COALESCE($8, display_order),
         is_published = COALESCE($9, is_published),
         updated_at = NOW()
     WHERE id = $10 RETURNING *`,
    [
      data.title,
      data.milestone_type,
      data.event_date || null,
      data.date_label ?? null,
      data.organization ?? null,
      data.description ?? null,
      data.tags,
      data.display_order,
      data.is_published,
      id,
    ]
  );
  if (rows.length === 0) throw new HttpError(404, 'Timeline milestone not found.');
  await invalidatePortfolioCache();
  await publishEvent('timeline.updated', {
    serviceName: 'learning-activity-service',
    entityType: 'development_timeline',
    entityId: id,
    action: 'update',
    summary: `Updated development milestone: ${rows[0].title}`,
    actor,
  });
  return rows[0];
}

async function deleteTimelineItem(id, actor) {
  const { rows } = await query('DELETE FROM development_timeline WHERE id = $1 RETURNING title', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Timeline milestone not found.');
  await invalidatePortfolioCache();
  await publishEvent('timeline.deleted', {
    serviceName: 'learning-activity-service',
    entityType: 'development_timeline',
    entityId: id,
    action: 'delete',
    summary: `Deleted development milestone: ${rows[0].title}`,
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

// Activity Logs
async function recordActivity(event) {
  await query(
    `INSERT INTO activity_logs (service_name, entity_type, entity_id, action, summary, actor, metadata)
     VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb)`,
    [
      event.serviceName || 'system',
      event.entityType || 'unknown',
      event.entityId ? String(event.entityId) : null,
      event.action || 'event',
      event.summary || event.event || 'System event recorded',
      event.actor || 'Admin',
      JSON.stringify(event.metadata || {}),
    ]
  );
}

async function listActivityLogs(limit = 30) {
  const safeLimit = Math.min(Math.max(Number(limit) || 30, 1), 200);
  const { rows } = await query(
    'SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT $1',
    [safeLimit]
  );
  return rows;
}

module.exports = {
  listCurrentActivities,
  createCurrentActivity,
  updateCurrentActivity,
  deleteCurrentActivity,
  listLearningTopics,
  createLearningTopic,
  updateLearningTopic,
  deleteLearningTopic,
  listTimeline,
  createTimelineItem,
  updateTimelineItem,
  deleteTimelineItem,
  reorder,
  recordActivity,
  listActivityLogs,
};
