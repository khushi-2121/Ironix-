const mongoose = require('mongoose');

const companySettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'primary',
      unique: true,
    },
    companyName: {
      type: String,
      default: 'IRONIX TECHNOLOGY',
    },
    businessEmail: {
      type: String,
      default: 'info.ironixtechnology@gmail.com',
    },
    phoneNumber: {
      type: String,
      default: '+1 (000) 000-0000 [Configurable Placeholder]',
    },
    officeAddressLine1: {
      type: String,
      default: '[Configurable US Corporate Office Street Address]',
    },
    officeAddressLine2: {
      type: String,
      default: '[Suite / Floor — Configurable via Admin Dashboard]',
    },
    cityStateZip: {
      type: String,
      default: '[City, State ZIP — United States]',
    },
    businessHours: {
      type: String,
      default: 'Monday – Friday, 8:30 AM – 6:00 PM EST',
    },
    mapQuery: {
      type: String,
      default: 'United States',
    },
    socialLinks: {
      linkedin: { type: String, default: 'https://www.linkedin.com' },
      twitter: { type: String, default: 'https://x.com' },
      github: { type: String, default: 'https://github.com' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CompanySettings', companySettingsSchema);
