const nodemailer = require('nodemailer');
const { query, publishEvent, HttpError } = require('@portfolio/shared');

async function sendInquiryNotification(inquiry) {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM_EMAIL, SMTP_FROM_NAME, ADMIN_EMAIL } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return;

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || 587),
      secure: String(SMTP_SECURE).toLowerCase() === 'true',
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });

    const fromAddress = SMTP_FROM_EMAIL || SMTP_USER;
    const fromName = SMTP_FROM_NAME || 'Mohit Kumar Portfolio';
    const recipient = ADMIN_EMAIL || SMTP_FROM_EMAIL || SMTP_USER;

    await transporter.sendMail({
      from: `"${fromName}" <${fromAddress}>`,
      to: recipient,
      replyTo: inquiry.email,
      subject: `[Portfolio Inquiry] ${inquiry.subject}`,
      text: `New inquiry from ${inquiry.name} (${inquiry.email}):\n\n${inquiry.message}`,
      html: `<p><strong>From:</strong> ${inquiry.name} (${inquiry.email})</p><p><strong>Subject:</strong> ${inquiry.subject}</p><hr/><p>${String(inquiry.message).replace(/\n/g, '<br/>')}</p>`,
    });
  } catch (err) {
    console.warn('[contact-service] SMTP notification failed:', err.message);
  }
}

async function createInquiry(data, meta) {
  const { rows } = await query(
    `INSERT INTO contact_inquiries (name, email, subject, message, status, ip_address, user_agent)
     VALUES ($1,$2,$3,$4,'unread',$5,$6) RETURNING id, name, email, subject, status, created_at`,
    [
      data.name.trim(),
      data.email.trim(),
      data.subject.trim(),
      data.message.trim(),
      meta.ipAddress || null,
      meta.userAgent || null,
    ]
  );

  await publishEvent('contact.created', {
    serviceName: 'contact-service',
    entityType: 'contact_inquiry',
    entityId: rows[0].id,
    action: 'create',
    summary: `New contact inquiry from ${rows[0].name}: "${rows[0].subject}"`,
    actor: rows[0].name,
  });

  sendInquiryNotification({
    name: data.name.trim(),
    email: data.email.trim(),
    subject: data.subject.trim(),
    message: data.message.trim(),
  });

  return rows[0];
}

async function listInquiries({ status, search } = {}) {
  const conditions = [];
  const params = [];
  if (status && status !== 'all') {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }
  if (search) {
    params.push(`%${search.trim()}%`);
    conditions.push(`(name ILIKE $${params.length} OR email ILIKE $${params.length} OR subject ILIKE $${params.length} OR message ILIKE $${params.length})`);
  }
  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await query(
    `SELECT * FROM contact_inquiries ${where} ORDER BY created_at DESC`,
    params
  );
  return rows;
}

async function updateInquiry(id, data, actor) {
  const { rows } = await query(
    `UPDATE contact_inquiries
     SET status = COALESCE($1, status),
         admin_notes = COALESCE($2, admin_notes),
         updated_at = NOW()
     WHERE id = $3 RETURNING *`,
    [data.status, data.admin_notes, id]
  );
  if (rows.length === 0) throw new HttpError(404, 'Contact inquiry not found.');

  await publishEvent('contact.updated', {
    serviceName: 'contact-service',
    entityType: 'contact_inquiry',
    entityId: id,
    action: 'update',
    summary: `Marked inquiry "${rows[0].subject}" as ${rows[0].status}`,
    actor,
  });
  return rows[0];
}

async function deleteInquiry(id, actor) {
  const { rows } = await query('DELETE FROM contact_inquiries WHERE id = $1 RETURNING subject', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Contact inquiry not found.');
  await publishEvent('contact.deleted', {
    serviceName: 'contact-service',
    entityType: 'contact_inquiry',
    entityId: id,
    action: 'delete',
    summary: `Deleted contact inquiry "${rows[0].subject}"`,
    actor,
  });
}

module.exports = {
  createInquiry,
  listInquiries,
  updateInquiry,
  deleteInquiry,
};
