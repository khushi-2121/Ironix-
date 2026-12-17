const env = require('../config/env');

const isPlaceholder = (value) => {
  if (!value) return true;
  const trimmed = String(value).trim().toLowerCase();
  return !trimmed || trimmed.startsWith('your_') || trimmed.includes('placeholder');
};

const normalizeRecipientDigits = (phone) => {
  const digits = String(phone || '916351871271').replace(/\D/g, '');
  return digits || '916351871271';
};

const formatDisplayPhone = (digits) => `+${normalizeRecipientDigits(digits)}`;

const isValidRecipientDigits = (digits) => /^[1-9]\d{9,14}$/.test(digits);

const getMissingWhatsAppFields = () => {
  const missing = [];
  if (isPlaceholder(env.whatsapp.accessToken)) missing.push('WHATSAPP_ACCESS_TOKEN');
  if (isPlaceholder(env.whatsapp.phoneNumberId)) missing.push('WHATSAPP_PHONE_NUMBER_ID');
  if (isPlaceholder(env.whatsapp.businessAccountId)) missing.push('WHATSAPP_BUSINESS_ACCOUNT_ID');
  if (isPlaceholder(env.whatsapp.recipientNumber)) missing.push('WHATSAPP_RECIPIENT_NUMBER');
  if (isPlaceholder(env.whatsapp.templateName) && !env.whatsapp.allowTextFallback) {
    missing.push('WHATSAPP_TEMPLATE_NAME');
  }
  return missing;
};

const isWhatsAppConfigured = () => {
  return (
    !isPlaceholder(env.whatsapp.accessToken) &&
    !isPlaceholder(env.whatsapp.phoneNumberId) &&
    !isPlaceholder(env.whatsapp.recipientNumber) &&
    (!isPlaceholder(env.whatsapp.templateName) || env.whatsapp.allowTextFallback)
  );
};

const isWhatsAppTemplateConfigured = () => !isPlaceholder(env.whatsapp.templateName);

const sanitizeTemplateParam = (val, maxLen = 900) => {
  const cleaned = String(val || 'Not specified')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (!cleaned) return 'Not specified';
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, Math.max(0, maxLen - 3))}...`;
};

/**
 * Exact message format for WhatsApp notifications (used in 24h session text mode
 * and as structured source for template parameters).
 */
const buildWhatsAppMessageText = (requirement) => {
  return [
    'NEW STAFFING REQUIREMENT RECEIVED',
    '',
    `Requirement ID: ${requirement.referenceCode}`,
    '',
    'Hiring Manager Details:',
    `- Name: ${requirement.name}`,
    `- Company: ${requirement.company}`,
    `- Email: ${requirement.workEmail}`,
    `- Phone: ${requirement.phone}`,
    '',
    'Job Details:',
    `- Job Title: ${requirement.jobTitle}`,
    `- Number of Openings: ${requirement.numberOfOpenings}`,
    `- Employment Type: ${requirement.employmentType}`,
    `- Required Skills: ${requirement.requiredSkills}`,
    `- Work Location / Time Zone: ${requirement.workLocation}`,
    `- Target Start Date: ${requirement.targetStartDate}`,
    `- Budget / Rate: ${requirement.budgetOrRate || 'Not specified'}`,
    '',
    'Job Description:',
    requirement.jobDescription,
    '',
    'Additional Notes:',
    requirement.additionalNotes || 'None provided',
    '',
    'Status: Saved Successfully in MongoDB.',
    '',
    'Please review this new staffing requirement.',
  ].join('\n');
};

const buildTemplateParameters = (requirement) => {
  return [
    sanitizeTemplateParam(requirement.referenceCode, 64),
    sanitizeTemplateParam(requirement.name, 120),
    sanitizeTemplateParam(requirement.company, 160),
    sanitizeTemplateParam(requirement.workEmail, 160),
    sanitizeTemplateParam(requirement.phone, 40),
    sanitizeTemplateParam(requirement.jobTitle, 160),
    sanitizeTemplateParam(String(requirement.numberOfOpenings), 16),
    sanitizeTemplateParam(requirement.employmentType, 80),
    sanitizeTemplateParam(requirement.requiredSkills, 500),
    sanitizeTemplateParam(requirement.workLocation, 160),
    sanitizeTemplateParam(requirement.targetStartDate, 40),
    sanitizeTemplateParam(requirement.budgetOrRate || 'Not specified', 160),
    sanitizeTemplateParam(requirement.jobDescription, 900),
    sanitizeTemplateParam(requirement.additionalNotes || 'None provided', 500),
  ].map((text) => ({ type: 'text', text }));
};

const buildMessagePayload = (requirement, recipientDigits, options = {}) => {
  const templateName = options.templateName || env.whatsapp.templateName;

  if (templateName && !options.forceText) {
    const isSandboxHello = templateName.toLowerCase() === 'hello_world';
    const components = isSandboxHello
      ? []
      : [
          {
            type: 'body',
            parameters: buildTemplateParameters(requirement),
          },
        ];

    return {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: recipientDigits,
      type: 'template',
      template: {
        name: templateName,
        language: {
          code: env.whatsapp.templateLanguage || 'en_US',
        },
        ...(components.length > 0 ? { components } : {}),
      },
    };
  }

  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: recipientDigits,
    type: 'text',
    text: {
      preview_url: false,
      body: options.customText || buildWhatsAppMessageText(requirement),
    },
  };
};

const graphRequest = async (url, options = {}) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${env.whatsapp.accessToken}`,
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, data };
  } finally {
    clearTimeout(timeout);
  }
};

const parseMetaError = (status, data) => {
  const metaErr = data?.error || {};
  const code = metaErr.code;
  const subcode = metaErr.error_subcode;
  const message = metaErr.error_user_msg || metaErr.message || `Meta Graph API HTTP ${status}`;
  return { code, subcode, message };
};

const isPermanentMetaError = (status, parsedErr) => {
  const code = parsedErr?.code;
  // 190: Invalid/expired OAuth token; 10/200: Permissions; 131030: Recipient not allowed;
  // 131026: Message undeliverable / no WhatsApp; 131047: Outside 24h window; 132000/132001/132018: Template error
  const permanentCodes = new Set([10, 100, 190, 200, 131026, 131030, 131047, 131051, 132000, 132001, 132012, 132018]);
  return status === 401 || status === 403 || (status === 400 && permanentCodes.has(code)) || permanentCodes.has(code);
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const verifyWhatsAppConnection = async () => {
  const recipientDigits = normalizeRecipientDigits(env.whatsapp.recipientNumber);
  const recipientDisplay = formatDisplayPhone(recipientDigits);
  const missing = getMissingWhatsAppFields();

  if (missing.length > 0) {
    return {
      configured: false,
      authenticated: false,
      senderVerified: false,
      templateConfigured: isWhatsAppTemplateConfigured(),
      templateApproved: false,
      apiVersion: env.whatsapp.apiVersion,
      recipient: recipientDisplay,
      recipientValidE164: isValidRecipientDigits(recipientDigits),
      missing,
      error: `Missing Meta WhatsApp Business Cloud API variables: ${missing.join(', ')}`,
    };
  }

  if (!isValidRecipientDigits(recipientDigits)) {
    return {
      configured: true,
      authenticated: false,
      senderVerified: false,
      templateConfigured: isWhatsAppTemplateConfigured(),
      templateApproved: false,
      apiVersion: env.whatsapp.apiVersion,
      recipient: recipientDisplay,
      recipientValidE164: false,
      error: `Invalid WHATSAPP_RECIPIENT_NUMBER format: ${recipientDisplay}`,
    };
  }

  const base = `https://graph.facebook.com/${env.whatsapp.apiVersion}`;
  try {
    const phoneRes = await graphRequest(
      `${base}/${encodeURIComponent(env.whatsapp.phoneNumberId)}?fields=id,display_phone_number,verified_name,quality_rating`
    );

    if (!phoneRes.ok) {
      const parsed = parseMetaError(phoneRes.status, phoneRes.data);
      return {
        configured: true,
        authenticated: false,
        senderVerified: false,
        templateConfigured: isWhatsAppTemplateConfigured(),
        templateApproved: false,
        apiVersion: env.whatsapp.apiVersion,
        recipient: recipientDisplay,
        recipientValidE164: true,
        error: `Meta API verification failed (${parsed.code || phoneRes.status}): ${parsed.message}`,
      };
    }

    let templateStatus = 'NOT_CONFIGURED';
    let templateApproved = false;

    if (env.whatsapp.templateName && env.whatsapp.businessAccountId) {
      const tplRes = await graphRequest(
        `${base}/${encodeURIComponent(env.whatsapp.businessAccountId)}/message_templates?name=${encodeURIComponent(env.whatsapp.templateName)}`
      );
      if (tplRes.ok && Array.isArray(tplRes.data?.data)) {
        const match = tplRes.data.data.find(
          (t) =>
            t.name === env.whatsapp.templateName &&
            (!env.whatsapp.templateLanguage || t.language === env.whatsapp.templateLanguage)
        ) || tplRes.data.data[0];

        if (match) {
          templateStatus = match.status || 'UNKNOWN';
          templateApproved = templateStatus === 'APPROVED';
        } else {
          templateStatus = 'NOT_FOUND';
        }
      } else if (!tplRes.ok) {
        const parsedTplErr = parseMetaError(tplRes.status, tplRes.data);
        templateStatus = `ERROR: ${parsedTplErr.message}`;
      }
    }

    return {
      configured: true,
      authenticated: true,
      senderVerified: Boolean(phoneRes.data?.id),
      senderDisplayNumber: phoneRes.data?.display_phone_number || '',
      senderVerifiedName: phoneRes.data?.verified_name || '',
      qualityRating: phoneRes.data?.quality_rating || '',
      templateConfigured: isWhatsAppTemplateConfigured(),
      templateName: env.whatsapp.templateName || '',
      templateStatus,
      templateApproved,
      apiVersion: env.whatsapp.apiVersion,
      recipient: recipientDisplay,
      recipientValidE164: true,
    };
  } catch (err) {
    return {
      configured: true,
      authenticated: false,
      senderVerified: false,
      templateConfigured: isWhatsAppTemplateConfigured(),
      templateApproved: false,
      apiVersion: env.whatsapp.apiVersion,
      recipient: recipientDisplay,
      recipientValidE164: true,
      error: err.message || 'Could not reach Meta WhatsApp Graph API.',
    };
  }
};

const sendStaffingRequirementWhatsApp = async (requirement, options = {}) => {
  const recipientDigits = normalizeRecipientDigits(env.whatsapp.recipientNumber);
  const recipientDisplay = formatDisplayPhone(recipientDigits);
  const missing = getMissingWhatsAppFields();

  if (missing.length > 0) {
    console.info(`[WhatsAppService] Not configured (${missing.join(', ')}). Skipped WhatsApp alert.`);
    return {
      sent: false,
      configured: false,
      channel: 'whatsapp',
      deliveryState: 'pending',
      recipient: recipientDisplay,
      templateName: env.whatsapp.templateName || '',
      attempts: 0,
      messageId: '',
      error: `WhatsApp Cloud API not configured (${missing.join(', ')}).`,
    };
  }

  if (!isValidRecipientDigits(recipientDigits)) {
    return {
      sent: false,
      configured: true,
      channel: 'whatsapp',
      deliveryState: 'failed',
      recipient: recipientDisplay,
      templateName: env.whatsapp.templateName || '',
      attempts: 0,
      messageId: '',
      error: `Invalid WhatsApp recipient number: ${recipientDisplay}`,
    };
  }

  const endpoint = `https://graph.facebook.com/${env.whatsapp.apiVersion}/${encodeURIComponent(
    env.whatsapp.phoneNumberId
  )}/messages`;
  const payload = buildMessagePayload(requirement, recipientDigits, options);
  const maxAttempts = options.maxAttempts || 3;

  let lastError = '';
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const res = await graphRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (res.ok && res.data?.messages?.[0]?.id) {
        const messageId = res.data.messages[0].id;
        return {
          sent: true,
          configured: true,
          channel: 'whatsapp',
          deliveryState: 'accepted',
          recipient: recipientDisplay,
          templateName: payload.type === 'template' ? payload.template.name : 'session_text',
          attempts: attempt,
          messageId,
          error: '',
        };
      }

      const parsed = parseMetaError(res.status, res.data);
      lastError = parsed.code ? `Meta Error ${parsed.code}: ${parsed.message}` : parsed.message;
      console.error(`[WhatsAppService] Attempt ${attempt}/${maxAttempts} failed:`, lastError);

      if (isPermanentMetaError(res.status, parsed)) {
        return {
          sent: false,
          configured: true,
          channel: 'whatsapp',
          deliveryState: 'failed',
          recipient: recipientDisplay,
          templateName: payload.type === 'template' ? payload.template.name : 'session_text',
          attempts: attempt,
          messageId: '',
          error: lastError,
        };
      }
    } catch (err) {
      lastError = err.name === 'AbortError' ? 'Meta Graph API request timed out' : err.message;
      console.error(`[WhatsAppService] Attempt ${attempt}/${maxAttempts} error:`, lastError);
    }

    if (attempt < maxAttempts) {
      await delay(600 * attempt);
    }
  }

  return {
    sent: false,
    configured: true,
    channel: 'whatsapp',
    deliveryState: 'failed',
    recipient: recipientDisplay,
    templateName: payload.type === 'template' ? payload.template.name : 'session_text',
    attempts: maxAttempts,
    messageId: '',
    error: lastError,
  };
};

const sendTestWhatsAppNotification = async () => {
  const sampleRequirement = {
    referenceCode: 'TEST-VERIFY',
    name: 'System Verification',
    company: 'IRONIX TECHNOLOGY',
    workEmail: 'info.ironixtechnology@gmail.com',
    phone: '+91 6351871271',
    jobTitle: 'Senior Cloud Engineer (Test Alert)',
    numberOfOpenings: 1,
    employmentType: 'Contract Staffing',
    requiredSkills: 'AWS, Kubernetes, React, Node.js',
    workLocation: 'Remote (US EST)',
    targetStartDate: new Date().toISOString().slice(0, 10),
    budgetOrRate: '$90/hr',
    jobDescription: 'Live Meta WhatsApp Business Cloud API diagnostic test message.',
    additionalNotes: 'Sent from IRONIX TECHNOLOGY notification diagnostics.',
  };

  return sendStaffingRequirementWhatsApp(sampleRequirement, { maxAttempts: 1 });
};

module.exports = {
  sendStaffingRequirementWhatsApp,
  sendTestWhatsAppNotification,
  verifyWhatsAppConnection,
  buildWhatsAppMessageText,
  getMissingWhatsAppFields,
  isWhatsAppConfigured,
  isWhatsAppTemplateConfigured,
};
