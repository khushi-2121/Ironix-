const CompanySettings = require('../models/CompanySettings');
const asyncHandler = require('../utils/asyncHandler');

exports.getSettings = asyncHandler(async (_req, res) => {
  let settings = await CompanySettings.findOne({ key: 'primary' });
  if (!settings) {
    settings = await CompanySettings.create({ key: 'primary' });
  }
  res.json({ success: true, settings });
});

exports.updateSettings = asyncHandler(async (req, res) => {
  const settings = await CompanySettings.findOneAndUpdate(
    { key: 'primary' },
    { ...req.body, key: 'primary' },
    { new: true, upsert: true, runValidators: true }
  );
  res.json({
    success: true,
    message: 'Company contact settings updated.',
    settings,
  });
});
