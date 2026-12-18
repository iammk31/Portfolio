const nodemailer = require('nodemailer');
const { query, publishEvent, HttpError } = require('@portfolio/shared');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function buildInquiryEmail(inquiry) {
  const name = escapeHtml(inquiry.name);
  const email = escapeHtml(inquiry.email);
  const subject = escapeHtml(inquiry.subject);
  const message = escapeHtml(inquiry.message).replace(/\r?\n/g, '<br>');
  const inquiryId = escapeHtml(inquiry.id ? `#${String(inquiry.id).padStart(4, '0')}` : 'New');
  const receivedAt = escapeHtml(inquiry.createdAt
    ? new Date(inquiry.createdAt).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Kolkata',
      })
    : new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Kolkata',
      }));

  const html = `
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>New Portfolio Inquiry</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f1f5f9;padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
          <tr>
            <td style="background:linear-gradient(135deg,#2563eb,#7c3aed);padding:28px 32px;">
              <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#dbeafe;">Portfolio Contact</p>
              <h1 style="margin:0;font-size:24px;line-height:32px;color:#ffffff;">New inquiry received</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:24px;">
                <tr>
                  <td style="font-size:13px;color:#64748b;padding:0 0 5px;">INQUIRY</td>
                  <td align="right" style="font-size:13px;color:#64748b;padding:0 0 5px;">${inquiryId}</td>
                </tr>
                <tr>
                  <td colspan="2" style="font-size:20px;line-height:28px;font-weight:700;color:#0f172a;">${subject}</td>
                </tr>
              </table>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;margin-bottom:24px;">
                <tr>
                  <td width="88" valign="top" style="padding:12px 12px 12px 0;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:700;color:#475569;">From</td>
                  <td style="padding:12px 0;border-bottom:1px solid #e2e8f0;font-size:14px;color:#0f172a;">${name}</td>
                </tr>
                <tr>
                  <td width="88" valign="top" style="padding:12px 12px 12px 0;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:700;color:#475569;">Email</td>
                  <td style="padding:12px 0;border-bottom:1px solid #e2e8f0;font-size:14px;">
                    <a href="mailto:${email}" style="color:#2563eb;text-decoration:none;">${email}</a>
                  </td>
                </tr>
                <tr>
                  <td width="88" valign="top" style="padding:12px 12px 12px 0;font-size:13px;font-weight:700;color:#475569;">Received</td>
                  <td style="padding:12px 0;font-size:14px;color:#0f172a;">${receivedAt} IST</td>
                </tr>
              </table>

              <p style="margin:0 0 10px;font-size:13px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:0.7px;">Message</p>
              <div style="background:#f8fafc;border-left:4px solid #3b82f6;border-radius:8px;padding:18px 20px;font-size:15px;line-height:24px;color:#334155;">${message}</div>

              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:28px;">
                <tr>
                  <td style="border-radius:8px;background:#2563eb;">
                    <a href="mailto:${email}?subject=${encodeURIComponent(`Re: ${inquiry.subject}`).replace(/%20/g, '+')}" style="display:inline-block;padding:12px 18px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">Reply to ${name}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 32px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;line-height:18px;color:#64748b;">
              This message was submitted through your portfolio contact form.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    'NEW PORTFOLIO INQUIRY',
    '',
    `Inquiry: ${inquiryId}`,
    `Subject: ${inquiry.subject}`,
    `From: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    `Received: ${receivedAt} IST`,
    '',
    'Message:',
    inquiry.message,
  ].join('\n');

  return { html, text };
}

async function sendInquiryNotification(inquiry) {
  const {
    RESEND_API_KEY,
    SMTP_HOST,
    SMTP_PORT,
    SMTP_SECURE,
    SMTP_USER,
    SMTP_PASS,
    SMTP_FROM_EMAIL,
    SMTP_FROM_NAME,
    ADMIN_EMAIL,
  } = process.env;

  const fromAddress = SMTP_FROM_EMAIL || SMTP_USER || 'onboarding@resend.dev';
  const fromName = SMTP_FROM_NAME || 'Mohit Kumar Portfolio';
  const recipient = ADMIN_EMAIL || SMTP_FROM_EMAIL || SMTP_USER;
  const safeSubject = String(inquiry.subject).replace(/[\r\n]+/g, ' ').trim();
  const emailTemplate = buildInquiryEmail(inquiry);

  // Prefer HTTPS email API when configured (Render Free tier blocks outbound SMTP ports 25/465/587)
  if (RESEND_API_KEY && recipient) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: `${fromName} <${fromAddress}>`,
          to: [recipient],
          reply_to: inquiry.email,
          subject: `[Portfolio Inquiry] ${safeSubject}`,
          html: emailTemplate.html,
          text: emailTemplate.text,
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        console.warn(`[contact-service] Resend API failed (${res.status}):`, body);
      }
      return;
    } catch (err) {
      console.warn('[contact-service] Resend API error:', err.message);
    }
  }

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return;

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || 587),
      secure: String(SMTP_SECURE).toLowerCase() === 'true',
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });

    await transporter.sendMail({
      from: `"${fromName}" <${fromAddress}>`,
      to: recipient,
      replyTo: inquiry.email,
      subject: `[Portfolio Inquiry] ${safeSubject}`,
      text: emailTemplate.text,
      html: emailTemplate.html,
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

  // Fire-and-forget event + email notification so blocked outbound SMTP (e.g. Render free tier) never causes a 502 timeout
  publishEvent('contact.created', {
    serviceName: 'contact-service',
    entityType: 'contact_inquiry',
    entityId: rows[0].id,
    action: 'create',
    summary: `New contact inquiry from ${rows[0].name}: "${rows[0].subject}"`,
    actor: rows[0].name,
  }).catch(() => {});

  sendInquiryNotification({
    name: data.name.trim(),
    email: data.email.trim(),
    subject: data.subject.trim(),
    message: data.message.trim(),
    id: rows[0].id,
    createdAt: rows[0].created_at,
  }).catch((err) => {
    console.warn('[contact-service] Background notification error:', err.message);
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
