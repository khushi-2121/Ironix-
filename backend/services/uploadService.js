const crypto = require('crypto');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const uploadResume = async (file) => {
  if (!file) {
    throw new ApiError(400, 'Please attach a PDF, DOC, or DOCX resume file.');
  }

  if (!isCloudinaryConfigured) {
    if (env.nodeEnv === 'production') {
      throw new ApiError(503, 'Resume storage is not configured. Please contact the site administrator.');
    }
    return { resumeUrl: `/uploads/resumes/${file.filename}` };
  }

  try {
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'ironix/resumes',
          public_id: `resume_${crypto.randomBytes(16).toString('hex')}`,
          resource_type: 'raw',
          type: 'authenticated',
          overwrite: false,
        },
        (error, uploadedFile) => {
          if (error) {
            reject(error);
            return;
          }
          resolve(uploadedFile);
        }
      );
      uploadStream.end(file.buffer);
    });

    const resumeUrl = cloudinary.url(result.public_id, {
      resource_type: 'raw',
      type: 'authenticated',
      sign_url: true,
      secure: true,
    });
    return { resumeUrl };
  } catch (error) {
    console.error('[Cloudinary] Resume upload failed:', error.message);
    throw new ApiError(502, 'Resume upload failed. Please try again.');
  }
};

module.exports = { uploadResume };