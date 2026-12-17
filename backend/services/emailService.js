const nodemailer = require('nodemailer');
const env = require('../config/env');

let transporter = null;

const PLACEHOLDER_HOSTS = new Set(['smtp.example.com', 'your_smtp_host', 'example.com']);

const isPlaceholder = (val) => {
  const s = String(val || '').trim().toLowerCase();
  return !s || s.startsWith('your_') || s.includes('placeholder');
};

const getMissingSmtpFields = () => {
  const missing = [];
  const host = (env.smtp.host || '').trim().toLowerCase();
  if (!host || PLACEHOLDER_HOSTS.has(host) || isPlaceholder(host)) {
    missing.push('SMTP_HOST');
  }
  if (!env.smtp.user || isPlaceholder(env.smtp.user)) {
    missing.push('SMTP_USER');
  }
  if (!env.smtp.pass || isPlaceholder(env.smtp.pass)) {
    missing.push('SMTP_PASS');
  }
  return missing;
};

const isSmtpConfigured = () => {
  return getMissingSmtpFields().length === 0;
};

const getTransporter = () => {
  if (!isSmtpConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }
  return transporter;
};

const verifySmtpConnection = async () => {
  const missing = getMissingSmtpFields();
  const recipient = env.smtp.adminNotificationEmail || 'info.ironixtechnology@gmail.com';
  if (missing.length > 0) {
    return {
      configured: false,
      connected: false,
      recipient,
      missing,
      error: `Missing or placeholder SMTP variables: ${missing.join(', ')}`,
    };
  }

  try {
    const mailer = getTransporter();
    await mailer.verify();
    return {
      configured: true,
      connected: true,
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      recipient,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      recipient,
      error: err.message || 'SMTP verification failed.',
    };
  }
};

const escapeHtml = (value) => {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isPermanentSmtpError = (err) => {
  const code = err?.responseCode;
  // 535 Authentication failed, 530 Auth required, 550/553 Mailbox/Sender rejected
  return code === 535 || code === 530 || code === 534 || err?.code === 'EAUTH';
};

const sendNotificationEmail = async ({ to, subject, html, text, replyTo, maxAttempts = 3 }) => {
  const recipient = to || env.smtp.adminNotificationEmail || 'info.ironixtechnology@gmail.com';
  const missing = getMissingSmtpFields();
  const mailer = getTransporter();

  if (!mailer || missing.length > 0) {
    console.info(`[EmailService] SMTP not configured (${missing.join(', ')}). Skipped: "${subject}"`);
    return {
      sent: false,
      configured: false,
      recipient,
      attempts: 0,
      error: `SMTP credentials are not configured (${missing.join(', ')}).`,
    };
  }

  let lastError = '';
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const info = await mailer.sendMail({
        from: `"IRONIX TECHNOLOGY" <${env.smtp.from}>`,
        to: recipient,
        ...(replyTo ? { replyTo } : {}),
        subject,
        text,
        html,
      });

      return {
        sent: true,
        configured: true,
        recipient,
        attempts: attempt,
        messageId: info.messageId || '',
      };
    } catch (err) {
      lastError = err.message || 'Unknown SMTP delivery error';
      console.error(`[EmailService] Attempt ${attempt}/${maxAttempts} failed:`, lastError);
      if (isPermanentSmtpError(err)) {
        return {
          sent: false,
          configured: true,
          recipient,
          attempts: attempt,
          error: lastError,
        };
      }
      if (attempt < maxAttempts) {
        await delay(500 * attempt);
      }
    }
  }

  return {
    sent: false,
    configured: true,
    recipient,
    attempts: maxAttempts,
    error: lastError,
  };
};

const sendStaffingRequirementEmail = async (requirement) => {
  const subject = `New Staffing Requirement Received - ${requirement.jobTitle}`;
  const submittedAt = new Date(requirement.createdAt || Date.now()).toUTCString();

  const text = [
    `NEW STAFFING REQUIREMENT RECEIVED — ${requirement.referenceCode}`,
    `==========================================================`,
    `Hiring Manager Name : ${requirement.name}`,
    `Company             : ${requirement.company}`,
    `Work Email          : ${requirement.workEmail}`,
    `Phone               : ${requirement.phone}`,
    `Job Title           : ${requirement.jobTitle}`,
    `Number of Openings  : ${requirement.numberOfOpenings}`,
    `Employment Type     : ${requirement.employmentType}`,
    `Required Skills     : ${requirement.requiredSkills}`,
    `Work Location / TZ  : ${requirement.workLocation}`,
    `Target Start Date   : ${requirement.targetStartDate}`,
    `Budget or Rate      : ${requirement.budgetOrRate || 'Not specified'}`,
    `Submitted At (UTC)  : ${submittedAt}`,
    ``,
    `Job Description:`,
    requirement.jobDescription,
    ``,
    `Additional Notes:`,
    requirement.additionalNotes || 'None provided',
  ].join('\n');

  const rows = [
    ['Reference ID', requirement.referenceCode],
    ['Name', requirement.name],
    ['Company', requirement.company],
    ['Work Email', requirement.workEmail],
    ['Phone', requirement.phone],
    ['Job Title', requirement.jobTitle],
    ['Number of Openings', String(requirement.numberOfOpenings)],
    ['Employment Type', requirement.employmentType],
    ['Required Skills', requirement.requiredSkills],
    ['Work Location / Time Zone', requirement.workLocation],
    ['Target Start Date', requirement.targetStartDate],
    ['Budget or Rate', requirement.budgetOrRate || 'Not specified'],
    ['Submitted At (UTC)', submittedAt],
  ]
    .map(
      ([label, val]) => `
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #e2eef3;font-weight:600;color:#050C1E;width:210px;vertical-align:top;background:#f7fbfd;">${escapeHtml(label)}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #e2eef3;color:#35424E;vertical-align:top;">${escapeHtml(val)}</td>
        </tr>`
    )
    .join('');

  const html = `
    <div style="font-family:Inter,Segoe UI,Arial,sans-serif;max-width:680px;margin:0 auto;border:1px solid #BDDBE4;border-radius:14px;overflow:hidden;background:#ffffff;">
      <div style="background:#050C1E;padding:24px 28px;border-bottom:3px solid #0BA5CF;">
        <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#0BA5CF;font-weight:700;">IRONIX TECHNOLOGY — US IT STAFFING</p>
        <h1 style="margin:6px 0 0;font-size:20px;color:#FFFFFF;">New Staffing Requirement Received</h1>
        <p style="margin:4px 0 0;font-size:13px;color:#BDDBE4;">${escapeHtml(requirement.jobTitle)} &bull; Ref: ${escapeHtml(requirement.referenceCode)}</p>
      </div>
      <div style="padding:24px 28px;">
        <table style="width:100%;border-collapse:collapse;border:1px solid #e2eef3;border-radius:8px;overflow:hidden;font-size:14px;">
          ${rows}
        </table>
        <div style="margin-top:20px;padding:16px;border-radius:10px;background:#f7fbfd;border:1px solid #BDDBE4;">
          <h3 style="margin:0 0 8px;font-size:14px;color:#050C1E;">Job Description</h3>
          <p style="margin:0;font-size:14px;line-height:1.6;color:#35424E;white-space:pre-line;">${escapeHtml(requirement.jobDescription)}</p>
        </div>
        <div style="margin-top:14px;padding:16px;border-radius:10px;background:#f9fafb;border:1px solid #e2e8f0;">
          <h3 style="margin:0 0 8px;font-size:14px;color:#050C1E;">Additional Notes</h3>
          <p style="margin:0;font-size:14px;line-height:1.6;color:#35424E;white-space:pre-line;">${escapeHtml(requirement.additionalNotes || 'None provided')}</p>
        </div>
      </div>
      <div style="background:#f1f7fa;padding:14px 28px;font-size:12px;color:#35424E;border-top:1px solid #BDDBE4;">
        Persisted in MongoDB &bull; Reply directly to <a href="mailto:${escapeHtml(requirement.workEmail)}" style="color:#086495;">${escapeHtml(requirement.workEmail)}</a>
      </div>
    </div>
  `;

  return sendNotificationEmail({
    to: env.smtp.adminNotificationEmail || 'info.ironixtechnology@gmail.com',
    replyTo: requirement.workEmail,
    subject,
    text,
    html,
  });
};

const sendTestNotificationEmail = async () => {
  const recipient = env.smtp.adminNotificationEmail || 'info.ironixtechnology@gmail.com';
  return sendNotificationEmail({
    to: recipient,
    subject: 'IRONIX TECHNOLOGY — SMTP Notification Test',
    text: `This is a live SMTP verification test from IRONIX TECHNOLOGY sent at ${new Date().toUTCString()}.`,
    html: `<div style="font-family:Inter,Arial,sans-serif;padding:20px;border:1px solid #BDDBE4;border-radius:12px;"><h2 style="color:#050C1E;margin-top:0;">IRONIX TECHNOLOGY — SMTP Test</h2><p style="color:#35424E;">Your SMTP configuration is working and delivering emails to <strong>${escapeHtml(recipient)}</strong>.</p><p style="font-size:12px;color:#64748b;">Timestamp (UTC): ${escapeHtml(new Date().toUTCString())}</p></div>`,
    maxAttempts: 1,
  });
};

module.exports = {
  sendNotificationEmail,
  sendStaffingRequirementEmail,
  sendTestNotificationEmail,
  verifySmtpConnection,
  getMissingSmtpFields,
  isSmtpConfigured,
};
