const mongoose = require('mongoose');
const env = require('../config/env');
const connectDB = require('../config/db');
const { disconnectDB } = require('../config/db');
const { verifySmtpConnection, sendTestNotificationEmail } = require('../services/emailService');
const { verifyWhatsAppConnection, sendTestWhatsAppNotification } = require('../services/whatsappService');

const shouldSendLive = process.argv.includes('--send');

const runDiagnostics = async () => {
  console.log('=== IRONIX TECHNOLOGY — Notification & Integration Diagnostics ===');

  let mongoOk = false;
  try {
    await connectDB(env.mongoUri);
    await mongoose.connection.db.admin().ping();
    mongoOk = true;
    console.log('[MongoDB] OK — Connected and ping succeeded.');
  } catch (err) {
    console.error('[MongoDB] FAILED —', err.message);
  }

  const smtpCheck = await verifySmtpConnection();
  console.log('[SMTP]', JSON.stringify(smtpCheck));

  const whatsappCheck = await verifyWhatsAppConnection();
  console.log('[WhatsApp Cloud API]', JSON.stringify(whatsappCheck));

  if (shouldSendLive) {
    console.log('\n--- Running Live Test Dispatch (--send) ---');
    const [emailRes, waRes] = await Promise.all([
      sendTestNotificationEmail(),
      sendTestWhatsAppNotification(),
    ]);
    console.log('[Test Email]', JSON.stringify(emailRes));
    console.log('[Test WhatsApp]', JSON.stringify(waRes));
  } else {
    console.log('\nTip: Pass "--send" (npm run test:notifications -- --send) to dispatch live test alerts.');
  }

  await disconnectDB();

  const allReady = mongoOk && smtpCheck.connected && whatsappCheck.authenticated;
  if (!allReady) {
    process.exitCode = 1;
  }
};

runDiagnostics().catch(async (err) => {
  console.error('[Diagnostics] Fatal error:', err.message);
  await disconnectDB();
  process.exit(1);
});
