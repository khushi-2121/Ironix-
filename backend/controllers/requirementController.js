const crypto = require('crypto');
const StaffingRequirement = require('../models/StaffingRequirement');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { sendStaffingRequirementEmail, isSmtpConfigured } = require('../services/emailService');
const {
  sendStaffingRequirementWhatsApp,
  isWhatsAppConfigured,
} = require('../services/whatsappService');

const DUPLICATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

const generateReferenceCode = () => {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `REQ-${year}-${suffix}`;
};

const computeSubmissionHash = (payload) => {
  const normalized = [
    String(payload.workEmail || '').trim().toLowerCase(),
    String(payload.company || '').trim().toLowerCase(),
    String(payload.jobTitle || '').trim().toLowerCase(),
    String(payload.numberOfOpenings || 1),
    String(payload.workLocation || '').trim().toLowerCase(),
    String(payload.jobDescription || '').replace(/\s+/g, ' ').trim().toLowerCase(),
  ].join('|');

  return crypto.createHash('sha256').update(normalized).digest('hex');
};

/**
 * Dispatches Email (Nodemailer) and WhatsApp (Meta Cloud API) while preventing duplicates:
 * - Email is skipped if already marked 'sent'.
 * - WhatsApp is skipped if marked 'sent' and not flagged 'failed' by a delivery webhook.
 */
const dispatchNotificationsAndPersist = async (requirement) => {
  const existingEmail = requirement.notifications?.email || {};
  const existingWhatsApp = requirement.notifications?.mobile || {};

  const emailAlreadySent = existingEmail.status === 'sent';
  const whatsappAlreadySent =
    existingWhatsApp.status === 'sent' && existingWhatsApp.deliveryState !== 'failed';

  const [emailResult, whatsappResult] = await Promise.all([
    emailAlreadySent
      ? Promise.resolve({
          sent: true,
          configured: true,
          skippedDuplicate: true,
          recipient: existingEmail.recipient || 'info.ironixtechnology@gmail.com',
          attempts: existingEmail.attempts || 1,
          messageId: existingEmail.messageId || '',
        })
      : sendStaffingRequirementEmail(requirement),
    whatsappAlreadySent
      ? Promise.resolve({
          sent: true,
          configured: true,
          skippedDuplicate: true,
          channel: 'whatsapp',
          deliveryState: existingWhatsApp.deliveryState || 'accepted',
          recipient: existingWhatsApp.recipient || '+916351871271',
          templateName: existingWhatsApp.templateName || '',
          attempts: existingWhatsApp.attempts || 1,
          messageId: existingWhatsApp.messageId || '',
        })
      : sendStaffingRequirementWhatsApp(requirement),
  ]);

  const now = new Date();
  requirement.notifications = {
    email: emailAlreadySent
      ? existingEmail
      : {
          status: emailResult.sent
            ? 'sent'
            : emailResult.configured
            ? 'failed'
            : 'not_configured',
          recipient: emailResult.recipient || 'info.ironixtechnology@gmail.com',
          channel: 'smtp',
          deliveryState: emailResult.sent ? 'sent' : 'failed',
          attempts: (existingEmail.attempts || 0) + (emailResult.attempts || 0),
          messageId: emailResult.messageId || '',
          error: emailResult.error || '',
          lastAttemptAt: now,
        },
    mobile: whatsappAlreadySent
      ? existingWhatsApp
      : {
          status: whatsappResult.sent
            ? 'sent'
            : whatsappResult.configured
            ? 'failed'
            : 'not_configured',
          recipient: whatsappResult.recipient || '+916351871271',
          channel: 'whatsapp',
          deliveryState: whatsappResult.sent
            ? whatsappResult.deliveryState || 'accepted'
            : whatsappResult.configured
            ? 'failed'
            : 'pending',
          templateName: whatsappResult.templateName || '',
          attempts: (existingWhatsApp.attempts || 0) + (whatsappResult.attempts || 0),
          messageId: whatsappResult.messageId || '',
          error: whatsappResult.error || '',
          lastAttemptAt: now,
        },
  };

  await requirement.save();

  return {
    emailResult,
    whatsappResult,
    emailStatus: requirement.notifications.email.status,
    whatsappStatus: requirement.notifications.mobile.status,
  };
};

const buildWorkflowSummaryMessage = (referenceCode, emailStatus, whatsappStatus) => {
  const emailSent = emailStatus === 'sent';
  const waSent = whatsappStatus === 'sent';

  if (emailSent && waSent) {
    return `Staffing requirement ${referenceCode} was saved to MongoDB and notifications were dispatched to both email and WhatsApp.`;
  }
  if (emailSent && !waSent) {
    return `Staffing requirement ${referenceCode} was saved and email was sent, but the WhatsApp notification could not be delivered.`;
  }
  if (!emailSent && waSent) {
    return `Staffing requirement ${referenceCode} was saved and WhatsApp message was accepted by Meta Cloud API, but the email notification could not be delivered.`;
  }
  return `Staffing requirement ${referenceCode} was saved to MongoDB, but neither email nor WhatsApp notifications could be delivered.`;
};

const formatNotificationResponse = (requirement) => {
  const email = requirement.notifications?.email || {};
  const wa = requirement.notifications?.mobile || {};

  const whatsappChannelPayload = {
    status: wa.status || 'pending',
    deliveryState: wa.deliveryState || 'pending',
    configured: wa.status !== 'not_configured' && isWhatsAppConfigured(),
    channel: 'whatsapp',
    recipient: wa.recipient || '+916351871271',
    templateName: wa.templateName || '',
    messageId: wa.messageId || '',
    attempts: wa.attempts || 0,
    webhookUpdatedAt: wa.webhookUpdatedAt || null,
    ...(wa.status === 'sent' && wa.deliveryState !== 'failed' ? {} : { error: wa.error || '' }),
  };

  return {
    email: {
      status: email.status || 'pending',
      configured: email.status !== 'not_configured' && isSmtpConfigured(),
      recipient: email.recipient || 'info.ironixtechnology@gmail.com',
      attempts: email.attempts || 0,
      ...(email.status === 'sent' ? {} : { error: email.error || '' }),
    },
    whatsapp: whatsappChannelPayload,
    mobile: whatsappChannelPayload,
  };
};

exports.createRequirement = asyncHandler(async (req, res) => {
  // Honeypot anti-spam trap: bots often populate hidden fields
  if (req.body.website || req.body.companyFax) {
    throw new ApiError(400, 'Submission rejected by spam protection.');
  }

  const {
    name,
    company,
    workEmail,
    phone,
    jobTitle,
    numberOfOpenings,
    employmentType,
    requiredSkills,
    workLocation,
    targetStartDate,
    budgetOrRate = '',
    jobDescription,
    additionalNotes = '',
    idempotencyKey,
  } = req.body;

  // Prevent accidental duplicate submissions via idempotency key
  if (idempotencyKey) {
    const existingByKey = await StaffingRequirement.findOne({ idempotencyKey });
    if (existingByKey) {
      return res.status(409).json({
        success: false,
        duplicate: true,
        message: `This staffing requirement was already submitted (Reference: ${existingByKey.referenceCode}).`,
        referenceCode: existingByKey.referenceCode,
      });
    }
  }

  // Prevent identical duplicate submissions within 10-minute window
  const submissionHash = computeSubmissionHash({
    workEmail,
    company,
    jobTitle,
    numberOfOpenings,
    workLocation,
    jobDescription,
  });

  const duplicateSince = new Date(Date.now() - DUPLICATE_WINDOW_MS);
  const recentDuplicate = await StaffingRequirement.findOne({
    submissionHash,
    createdAt: { $gte: duplicateSince },
  });

  if (recentDuplicate) {
    return res.status(409).json({
      success: false,
      duplicate: true,
      message: `A matching staffing requirement was already received recently (Reference: ${recentDuplicate.referenceCode}). Our team will follow up shortly.`,
      referenceCode: recentDuplicate.referenceCode,
    });
  }

  const retryToken = crypto.randomBytes(24).toString('hex');

  const requirement = await StaffingRequirement.create({
    referenceCode: generateReferenceCode(),
    name,
    company,
    workEmail,
    phone,
    jobTitle,
    numberOfOpenings: Number(numberOfOpenings),
    employmentType,
    requiredSkills,
    workLocation,
    targetStartDate,
    budgetOrRate,
    jobDescription,
    additionalNotes,
    submissionHash,
    retryToken,
    ...(idempotencyKey ? { idempotencyKey: String(idempotencyKey).slice(0, 128) } : {}),
    sourceIp: req.ip || '',
  });

  const { emailStatus, whatsappStatus } = await dispatchNotificationsAndPersist(requirement);
  const workflowCompleted = emailStatus === 'sent' && whatsappStatus === 'sent';

  res.status(201).json({
    success: workflowCompleted,
    saved: true,
    workflowCompleted,
    retryToken,
    message: buildWorkflowSummaryMessage(requirement.referenceCode, emailStatus, whatsappStatus),
    requirement: {
      id: requirement._id,
      referenceCode: requirement.referenceCode,
      name: requirement.name,
      company: requirement.company,
      jobTitle: requirement.jobTitle,
      numberOfOpenings: requirement.numberOfOpenings,
      employmentType: requirement.employmentType,
      workLocation: requirement.workLocation,
      targetStartDate: requirement.targetStartDate,
      status: requirement.status,
      createdAt: requirement.createdAt,
    },
    notifications: formatNotificationResponse(requirement),
  });
});

exports.getRequirementNotificationStatus = asyncHandler(async (req, res) => {
  const { referenceCode } = req.params;
  const retryToken = req.query.token || req.get('X-Retry-Token');

  if (!retryToken) {
    throw new ApiError(400, 'Retry token is required.');
  }

  const requirement = await StaffingRequirement.findOne({ referenceCode }).select('+retryToken');
  if (!requirement) {
    throw new ApiError(404, 'Staffing requirement not found.');
  }

  if (!requirement.retryToken || requirement.retryToken !== retryToken) {
    throw new ApiError(403, 'Invalid authorization token.');
  }

  const notifications = formatNotificationResponse(requirement);
  const workflowCompleted =
    notifications.email.status === 'sent' &&
    notifications.whatsapp.status === 'sent' &&
    notifications.whatsapp.deliveryState !== 'failed';

  res.json({
    success: workflowCompleted,
    saved: true,
    workflowCompleted,
    message: buildWorkflowSummaryMessage(
      requirement.referenceCode,
      notifications.email.status,
      notifications.whatsapp.status
    ),
    requirement: {
      id: requirement._id,
      referenceCode: requirement.referenceCode,
      name: requirement.name,
      company: requirement.company,
      jobTitle: requirement.jobTitle,
      numberOfOpenings: requirement.numberOfOpenings,
      employmentType: requirement.employmentType,
      workLocation: requirement.workLocation,
      targetStartDate: requirement.targetStartDate,
      status: requirement.status,
      createdAt: requirement.createdAt,
    },
    notifications,
  });
});

exports.retryRequirementByToken = asyncHandler(async (req, res) => {
  const { referenceCode, retryToken } = req.body;
  if (!referenceCode || !retryToken) {
    throw new ApiError(400, 'Reference code and retry token are required.');
  }

  const requirement = await StaffingRequirement.findOne({ referenceCode }).select('+retryToken');
  if (!requirement) {
    throw new ApiError(404, 'Staffing requirement not found.');
  }

  if (!requirement.retryToken || requirement.retryToken !== retryToken) {
    throw new ApiError(403, 'Invalid retry authorization token.');
  }

  const { emailStatus, whatsappStatus } = await dispatchNotificationsAndPersist(requirement);
  const workflowCompleted = emailStatus === 'sent' && whatsappStatus === 'sent';

  res.json({
    success: workflowCompleted,
    saved: true,
    workflowCompleted,
    message: buildWorkflowSummaryMessage(requirement.referenceCode, emailStatus, whatsappStatus),
    requirement: {
      id: requirement._id,
      referenceCode: requirement.referenceCode,
      name: requirement.name,
      company: requirement.company,
      jobTitle: requirement.jobTitle,
      numberOfOpenings: requirement.numberOfOpenings,
      employmentType: requirement.employmentType,
      workLocation: requirement.workLocation,
      targetStartDate: requirement.targetStartDate,
      status: requirement.status,
      createdAt: requirement.createdAt,
    },
    notifications: formatNotificationResponse(requirement),
  });
});

exports.getAllRequirements = asyncHandler(async (_req, res) => {
  const requirements = await StaffingRequirement.find().sort({ createdAt: -1 });
  res.json({ success: true, requirements });
});

exports.updateRequirementStatus = asyncHandler(async (req, res) => {
  const { status, adminNotes } = req.body;
  const requirement = await StaffingRequirement.findByIdAndUpdate(
    req.params.id,
    {
      ...(status ? { status } : {}),
      ...(adminNotes !== undefined ? { adminNotes } : {}),
    },
    { new: true, runValidators: true }
  );

  if (!requirement) {
    throw new ApiError(404, 'Staffing requirement not found.');
  }

  res.json({ success: true, message: 'Staffing requirement updated.', requirement });
});

exports.retryRequirementNotifications = asyncHandler(async (req, res) => {
  const requirement = await StaffingRequirement.findById(req.params.id);
  if (!requirement) {
    throw new ApiError(404, 'Staffing requirement not found.');
  }

  const { emailStatus, whatsappStatus } = await dispatchNotificationsAndPersist(requirement);
  const workflowCompleted = emailStatus === 'sent' && whatsappStatus === 'sent';

  res.json({
    success: workflowCompleted,
    workflowCompleted,
    message: buildWorkflowSummaryMessage(requirement.referenceCode, emailStatus, whatsappStatus),
    requirement,
  });
});
