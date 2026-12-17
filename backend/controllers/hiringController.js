const HiringRequest = require('../models/HiringRequest');
const asyncHandler = require('../utils/asyncHandler');
const { sendNotificationEmail } = require('../services/emailService');

exports.submitHiringRequest = asyncHandler(async (req, res) => {
  const payload = {
    ...req.body,
    ...(req.user ? { employerUser: req.user._id } : {}),
  };

  const hiringRequest = await HiringRequest.create(payload);

  await sendNotificationEmail({
    subject: `New Hire Talent Request: ${hiringRequest.jobPosition} — ${hiringRequest.companyName}`,
    text: `Company: ${hiringRequest.companyName}\nContact: ${hiringRequest.contactPerson} (${hiringRequest.businessEmail})\nPosition: ${hiringRequest.jobPosition}\nResources: ${hiringRequest.numberOfResources}\nSkills: ${hiringRequest.requiredSkills}`,
    html: `<h3>Hire Talent Request</h3><p><strong>Company:</strong> ${hiringRequest.companyName}</p><p><strong>Contact:</strong> ${hiringRequest.contactPerson} (${hiringRequest.businessEmail})</p><p><strong>Position:</strong> ${hiringRequest.jobPosition}</p><p><strong>Resources:</strong> ${hiringRequest.numberOfResources}</p><p><strong>Type:</strong> ${hiringRequest.employmentType}</p><p><strong>Skills:</strong> ${hiringRequest.requiredSkills}</p>`,
  });

  res.status(201).json({
    success: true,
    message: 'Your hiring request has been submitted. Our staffing architects will respond within one business day.',
    hiringRequest,
  });
});
