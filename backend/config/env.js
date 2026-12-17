const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

/**
 * Load an env file without letting empty values overwrite real credentials,
 * and without ever overwriting non-empty platform environment variables (e.g. Render).
 */
const loadEnvFileSafely = (filePath) => {
  if (!fs.existsSync(filePath)) return;
  const parsed = dotenv.parse(fs.readFileSync(filePath));
  for (const [key, val] of Object.entries(parsed)) {
    const existing = process.env[key];
    if ((existing === undefined || existing === '') && val !== '') {
      process.env[key] = val;
    }
  }
};

loadEnvFileSafely(path.resolve(__dirname, '../../.env'));
loadEnvFileSafely(path.resolve(__dirname, '../.env'));

const portNumber = Number(process.env.PORT) || 5000;
const smtpPort = Number(process.env.SMTP_PORT) || 587;
const smtpSecure =
  process.env.SMTP_SECURE !== undefined && process.env.SMTP_SECURE !== ''
    ? String(process.env.SMTP_SECURE).toLowerCase() === 'true'
    : smtpPort === 465;

const rawSmtpHost = (process.env.SMTP_HOST || '').trim();
const rawSmtpUser = (process.env.SMTP_USER || '').trim();
const rawSmtpPass = (process.env.SMTP_PASS || '').trim();
const isGmailHost =
  rawSmtpHost.toLowerCase().includes('gmail.com') ||
  rawSmtpHost.toLowerCase().includes('googlemail.com');

// Gmail App Passwords are displayed in 4-char groups with spaces; strip spaces for Gmail SMTP
const normalizedSmtpPass = isGmailHost ? rawSmtpPass.replace(/\s+/g, '') : rawSmtpPass;

const rawEmailFrom = (process.env.EMAIL_FROM || '').trim();
const resolvedEmailFrom =
  rawEmailFrom && !(isGmailHost && rawEmailFrom.toLowerCase().endsWith('.example.com'))
    ? rawEmailFrom
    : rawSmtpUser || 'noreply@ironixtechnology.com';

const rawRecipient = (process.env.WHATSAPP_RECIPIENT_NUMBER || process.env.NOTIFICATION_PHONE || '916351871271')
  .replace(/[^\d]/g, '') || '916351871271';

const env = {
  port: portNumber,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri:
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://127.0.0.1:27017/ironix_technology',
  jwtSecret:
    process.env.JWT_SECRET ||
    'ironix_technology_dev_jwt_secret_key_change_in_production_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  cloudinary: {
    cloudName: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
    apiKey: (process.env.CLOUDINARY_API_KEY || '').trim(),
    apiSecret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
  },
  smtp: {
    host: rawSmtpHost,
    port: smtpPort,
    secure: smtpSecure,
    user: rawSmtpUser,
    pass: normalizedSmtpPass,
    from: resolvedEmailFrom,
    adminNotificationEmail:
      (process.env.NOTIFICATION_EMAIL || '').trim() ||
      (process.env.ADMIN_NOTIFICATION_EMAIL || '').trim() ||
      'info.ironixtechnology@gmail.com',
  },
  whatsapp: {
    accessToken: (process.env.WHATSAPP_ACCESS_TOKEN || '').trim(),
    phoneNumberId: (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim(),
    businessAccountId: (process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || '').trim(),
    recipientNumber: rawRecipient,
    apiVersion: (process.env.WHATSAPP_API_VERSION || '').trim() || 'v21.0',
    templateName: (process.env.WHATSAPP_TEMPLATE_NAME || '').trim(),
    templateLanguage: (process.env.WHATSAPP_TEMPLATE_LANGUAGE || '').trim() || 'en_US',
    allowTextFallback: String(process.env.WHATSAPP_ALLOW_TEXT_FALLBACK || 'false').toLowerCase() === 'true',
    webhookVerifyToken: (process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || '').trim(),
    appSecret: (process.env.WHATSAPP_APP_SECRET || '').trim(),
  },
};

module.exports = env;
