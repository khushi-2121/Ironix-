const twilio = require('twilio');
const env = require('../config/env');

let twilioClient = null;

const isPlaceholder = (value) => {
  if (!value) return true;
  const trimmed = String(value).trim();
  return (
    !trimmed ||
    trimmed.startsWith('your_') ||
    trimmed.includes('placeholder') ||
    trimmed === 'ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'
  );
};

const getMissingTwilioFields = () => {
  const missing = [];
  if (isPlaceholder(env.twilio.accountSid)) missing.push('TWILIO_ACCOUNT_SID');
  if (isPlaceholder(env.twilio.authToken)) missing.push('TWILIO_AUTH_TOKEN');
  if (isPlaceholder(env.twilio.phoneNumber) && isPlaceholder(env.twilio.whatsappNumber)) {
    missing.push('TWILIO_PHONE_NUMBER or TWILIO_WHATSAPP_NUMBER');
  }
  return missing;
};

const isSmsConfigured = () => {
  return (
    !isPlaceholder(env.twilio.accountSid) &&
    !isPlaceholder(env.twilio.authToken) &&
    !isPlaceholder(env.twilio.phoneNumber)
  );
};

const isWhatsAppConfigured = () => {
  return (
    !isPlaceholder(env.twilio.accountSid) &&
    !isPlaceholder(env.twilio.authToken) &&
    !isPlaceholder(env.twilio.whatsappNumber)
  );
};

const isMobileNotificationConfigured = () => {
  return isSmsConfigured() || isWhatsAppConfigured();
};

const getTwilioClient = () => {
  if (!isMobileNotificationConfigured()) return null;
  if (!twilioClient) {
    twilioClient = twilio(env.twilio.accountSid.trim(), env.twilio.authToken.trim());
  }
  return twilioClient;
};

const normalizePhoneE164 = (phone) => {
  const cleaned = String(phone || '+916351871271').replace(/[^\d+]/g, '');
  if (!cleaned) return '+916351871271';
  return cleaned.startsWith('+') ? cleaned : `+${cleaned}`;
};

const normalizeWhatsAppAddress = (val) => {
  const raw = String(val || '').trim();
  if (!raw) return '';
  if (raw.toLowerCase().startsWith('whatsapp:')) {
    return `whatsapp:${normalizePhoneE164(raw.slice(9))}`;
  }
  return `whatsapp:${normalizePhoneE164(raw)}`;
};

const isValidE164 = (phone) => /^\+[1-9]\d{7,14}$/.test(phone);

const verifyTwilioConnection = async () => {
  const recipient = normalizePhoneE164(env.twilio.notificationPhone || '+916351871271');
  const missing = getMissingTwilioFields();

  if (missing.length > 0) {
    return {
      configured: false,
      authenticated: false,
      smsConfigured: isSmsConfigured(),
      whatsappConfigured: isWhatsAppConfigured(),
      recipient,
      recipientValidE164: isValidE164(recipient),
      missing,
      error: `Missing or placeholder Twilio variables: ${missing.join(', ')}`,
    };
  }

  if (!env.twilio.accountSid.startsWith('AC')) {
    return {
      configured: true,
      authenticated: false,
      smsConfigured: isSmsConfigured(),
      whatsappConfigured: isWhatsAppConfigured(),
      recipient,
      recipientValidE164: isValidE164(recipient),
      error: 'TWILIO_ACCOUNT_SID must start with "AC".',
    };
  }

  try {
    const client = getTwilioClient();
    const account = await client.api.v2010.accounts(env.twilio.accountSid.trim()).fetch();

    let senderPhoneVerified = null;
    if (isSmsConfigured()) {
      const fromE164 = normalizePhoneE164(env.twilio.phoneNumber);
      const numbers = await client.incomingPhoneNumbers.list({ phoneNumber: fromE164, limit: 1 });
      senderPhoneVerified = numbers.length > 0;
    }

    return {
      configured: true,
      authenticated: true,
      accountStatus: account.status || 'active',
      accountType: account.type || 'unknown',
      smsConfigured: isSmsConfigured(),
      whatsappConfigured: isWhatsAppConfigured(),
      senderPhoneVerified,
      recipient,
      recipientValidE164: isValidE164(recipient),
    };
  } catch (err) {
    return {
      configured: true,
      authenticated: false,
      smsConfigured: isSmsConfigured(),
      whatsappConfigured: isWhatsAppConfigured(),
      recipient,
      recipientValidE164: isValidE164(recipient),
      error: err.message || 'Twilio authentication check failed.',
    };
  }
};

const truncate = (str, maxLen) => {
  const s = String(str || '').replace(/\s+/g, ' ').trim();
  if (s.length <= maxLen) return s;
  return `${s.slice(0, Math.max(0, maxLen - 3))}...`;
};

const buildRequirementMessage = (requirement) => {
  const budgetText = requirement.budgetOrRate ? ` | Rate: ${truncate(requirement.budgetOrRate, 40)}` : '';
  const descSnippet = truncate(requirement.jobDescription, 140);

  return [
    `IRONIX Staffing Alert [${requirement.referenceCode}]`,
    `Manager: ${requirement.name} (${requirement.company})`,
    `Role: ${requirement.jobTitle} | Openings: ${requirement.numberOfOpenings} | ${requirement.employmentType}`,
    `Skills: ${truncate(requirement.requiredSkills, 120)}`,
    `Location/TZ: ${requirement.workLocation} | Start: ${requirement.targetStartDate}${budgetText}`,
    `Email: ${requirement.workEmail} | Phone: ${requirement.phone}`,
    `Summary: ${descSnippet}`,
  ].join('\n');
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const sendWithRetry = async (client, payload, maxAttempts = 3) => {
  let lastError = '';
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const msg = await client.messages.create(payload);
      return { sent: true, attempts: attempt, sid: msg.sid || '' };
    } catch (err) {
      lastError = err.message || 'Twilio delivery failure';
      console.error(`[SmsService] Attempt ${attempt}/${maxAttempts} failed:`, lastError);
      // Do not retry authentication or invalid sender/recipient errors
      if (err.status === 401 || err.status === 400 || err.code === 20003 || err.code === 21211 || err.code === 21608) {
        return { sent: false, attempts: attempt, error: lastError };
      }
      if (attempt < maxAttempts) {
        await delay(500 * attempt);
      }
    }
  }
  return { sent: false, attempts: maxAttempts, error: lastError };
};

const sendStaffingRequirementMobileNotification = async (requirement, options = {}) => {
  const recipient = normalizePhoneE164(env.twilio.notificationPhone || '+916351871271');
  const missing = getMissingTwilioFields();
  const client = getTwilioClient();

  if (!client || missing.length > 0) {
    console.info(`[SmsService] Twilio not configured (${missing.join(', ')}). Mobile notification skipped.`);
    return {
      sent: false,
      configured: false,
      channel: 'none',
      recipient,
      attempts: 0,
      error: `Twilio SMS/WhatsApp credentials are not configured (${missing.join(', ')}).`,
    };
  }

  if (!isValidE164(recipient)) {
    return {
      sent: false,
      configured: true,
      channel: 'none',
      recipient,
      attempts: 0,
      error: `Invalid NOTIFICATION_PHONE E.164 format: ${recipient}`,
    };
  }

  const body = options.customBody || buildRequirementMessage(requirement);
  const maxAttempts = options.maxAttempts || 3;
  const results = [];
  const channelsAttempted = [];

  if (isSmsConfigured()) {
    channelsAttempted.push('sms');
    const smsRes = await sendWithRetry(
      client,
      {
        from: normalizePhoneE164(env.twilio.phoneNumber),
        to: recipient,
        body,
      },
      maxAttempts
    );
    results.push({ channel: 'sms', ...smsRes });
  }

  if (isWhatsAppConfigured()) {
    channelsAttempted.push('whatsapp');
    const waRes = await sendWithRetry(
      client,
      {
        from: normalizeWhatsAppAddress(env.twilio.whatsappNumber),
        to: normalizeWhatsAppAddress(recipient),
        body,
      },
      maxAttempts
    );
    results.push({ channel: 'whatsapp', ...waRes });
  }

  const sentResults = results.filter((r) => r.sent);
  const failedResults = results.filter((r) => !r.sent);
  const totalAttempts = results.reduce((acc, r) => acc + r.attempts, 0);
  const deliveredChannels = sentResults.map((r) => r.channel);

  return {
    sent: sentResults.length > 0,
    configured: true,
    channel: deliveredChannels.length > 0 ? deliveredChannels.join('+') : channelsAttempted.join('+'),
    deliveredChannels,
    recipient,
    attempts: totalAttempts,
    sid: sentResults.map((r) => r.sid).filter(Boolean).join(','),
    error: failedResults.length > 0 ? failedResults.map((r) => `${r.channel}: ${r.error}`).join('; ') : '',
  };
};

const sendTestMobileNotification = async () => {
  return sendStaffingRequirementMobileNotification(
    { referenceCode: 'TEST-VERIFY' },
    {
      customBody: `IRONIX TECHNOLOGY — Live Twilio notification test at ${new Date().toUTCString()}.`,
      maxAttempts: 1,
    }
  );
};

module.exports = {
  sendStaffingRequirementMobileNotification,
  sendTestMobileNotification,
  verifyTwilioConnection,
  getMissingTwilioFields,
  isSmsConfigured,
  isWhatsAppConfigured,
  isMobileNotificationConfigured,
};
