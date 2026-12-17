const mongoose = require('mongoose');
const asyncHandler = require('../utils/asyncHandler');
const { verifySmtpConnection, sendTestNotificationEmail } = require('../services/emailService');
const { verifyWhatsAppConnection, sendTestWhatsAppNotification } = require('../services/whatsappService');

const checkDatabaseStatus = async () => {
  const readyState = mongoose.connection.readyState;
  let connected = readyState === 1;
  let error = '';

  if (connected && mongoose.connection.db) {
    try {
      await mongoose.connection.db.admin().ping();
    } catch (err) {
      connected = false;
      error = err.message || 'MongoDB ping failed';
    }
  } else if (!connected) {
    error = 'MongoDB is not connected';
  }

  return {
    connected,
    status: connected ? 'Connected' : 'Failed',
    readyState,
    ...(error ? { error } : {}),
  };
};

exports.verifyIntegrations = asyncHandler(async (_req, res) => {
  const [database, smtp, whatsapp] = await Promise.all([
    checkDatabaseStatus(),
    verifySmtpConnection(),
    verifyWhatsAppConnection(),
  ]);

  const smtpStatus = !smtp.configured
    ? 'Not Configured'
    : smtp.connected
    ? 'Configured'
    : 'Connection Failed';

  const whatsappStatus = !whatsapp.configured
    ? 'Not Configured'
    : whatsapp.authenticated
    ? 'Configured'
    : 'Authentication Failed';

  const allReady = Boolean(database.connected && smtp.connected && whatsapp.authenticated);

  res.status(200).json({
    success: allReady,
    allReady,
    summary: {
      mongodb: database.status,
      smtp: smtpStatus,
      whatsapp: whatsappStatus,
    },
    integrations: {
      database,
      smtp: { ...smtp, status: smtpStatus },
      whatsapp: { ...whatsapp, status: whatsappStatus },
    },
    timestamp: new Date().toISOString(),
  });
});

exports.sendTestNotifications = asyncHandler(async (req, res) => {
  const channel = req.body?.channel || 'all';
  const results = {};

  if (channel === 'email' || channel === 'all') {
    const emailRes = await sendTestNotificationEmail();
    results.email = {
      ...emailRes,
      status: emailRes.sent ? 'Sent' : emailRes.configured ? 'Failed' : 'Not Configured',
    };
  }

  if (channel === 'whatsapp' || channel === 'mobile' || channel === 'all') {
    const waRes = await sendTestWhatsAppNotification();
    results.whatsapp = {
      ...waRes,
      status: waRes.sent ? 'Sent' : waRes.configured ? 'Failed' : 'Not Configured',
    };
  }

  const allSent = Object.values(results).every((r) => Boolean(r?.sent));

  res.status(allSent ? 200 : 207).json({
    success: allSent,
    results,
    timestamp: new Date().toISOString(),
  });
});
