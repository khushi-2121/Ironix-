const ContactInquiry = require('../models/ContactInquiry');
const asyncHandler = require('../utils/asyncHandler');
const { sendNotificationEmail } = require('../services/emailService');

exports.submitContactInquiry = asyncHandler(async (req, res) => {
  const inquiry = await ContactInquiry.create(req.body);

  await sendNotificationEmail({
    subject: `New Contact Inquiry: ${inquiry.subject}`,
    text: `From: ${inquiry.name} (${inquiry.email})\nType: ${inquiry.inquiryType}\nMessage: ${inquiry.message}`,
    html: `<h3>Contact Inquiry</h3><p><strong>Name:</strong> ${inquiry.name}</p><p><strong>Email:</strong> ${inquiry.email}</p><p><strong>Company:</strong> ${inquiry.company || 'N/A'}</p><p><strong>Subject:</strong> ${inquiry.subject}</p><p><strong>Message:</strong> ${inquiry.message}</p>`,
  });

  res.status(201).json({
    success: true,
    message: 'Your inquiry has been received. An IRONIX TECHNOLOGY specialist will contact you shortly.',
    inquiry,
  });
});
