const crypto = require('crypto');
const env = require('../config/env');
const StaffingRequirement = require('../models/StaffingRequirement');

const verifyWebhookSignature = (req) => {
  if (!env.whatsapp.appSecret) return true;
  const signature = req.get('X-Hub-Signature-256');
  if (!signature || !req.rawBody) return false;

  const expected =
    'sha256=' +
    crypto.createHmac('sha256', env.whatsapp.appSecret).update(req.rawBody).digest('hex');

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
};

exports.verifyWhatsAppWebhook = (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (!env.whatsapp.webhookVerifyToken) {
    return res.status(503).send('WHATSAPP_WEBHOOK_VERIFY_TOKEN is not configured.');
  }

  if (mode === 'subscribe' && token === env.whatsapp.webhookVerifyToken) {
    console.info('[WhatsAppWebhook] Verification challenge succeeded.');
    return res.status(200).send(String(challenge || ''));
  }

  console.warn('[WhatsAppWebhook] Verification challenge failed.');
  return res.status(403).send('Forbidden');
};

exports.handleWhatsAppWebhook = async (req, res) => {
  if (!verifyWebhookSignature(req)) {
    console.warn('[WhatsAppWebhook] Invalid X-Hub-Signature-256 header.');
    return res.status(401).json({ success: false, message: 'Invalid webhook signature.' });
  }

  const entries = Array.isArray(req.body?.entry) ? req.body.entry : [];
  let updatedCount = 0;

  for (const entry of entries) {
    const changes = Array.isArray(entry?.changes) ? entry.changes : [];
    for (const change of changes) {
      const statuses = Array.isArray(change?.value?.statuses) ? change.value.statuses : [];
      for (const statusItem of statuses) {
        const wamid = statusItem?.id;
        const rawStatus = String(statusItem?.status || '').toLowerCase();
        if (!wamid || !['sent', 'delivered', 'read', 'failed'].includes(rawStatus)) {
          continue;
        }

        const errDetail = Array.isArray(statusItem?.errors) && statusItem.errors.length > 0
          ? statusItem.errors
              .map((e) => `${e.code || 'ERR'}: ${e.title || e.message || 'Delivery failed'}`)
              .join('; ')
          : '';

        const updateFields = {
          'notifications.mobile.deliveryState': rawStatus,
          'notifications.mobile.status': rawStatus === 'failed' ? 'failed' : 'sent',
          'notifications.mobile.webhookUpdatedAt': statusItem.timestamp
            ? new Date(Number(statusItem.timestamp) * 1000)
            : new Date(),
        };

        if (rawStatus === 'failed' && errDetail) {
          updateFields['notifications.mobile.error'] = errDetail;
        } else if (rawStatus !== 'failed') {
          updateFields['notifications.mobile.error'] = '';
        }

        const result = await StaffingRequirement.updateOne(
          { 'notifications.mobile.messageId': wamid },
          { $set: updateFields }
        );
        if (result.modifiedCount > 0) {
          updatedCount += 1;
        }
      }
    }
  }

  return res.status(200).json({ success: true, received: true, updatedCount });
};
