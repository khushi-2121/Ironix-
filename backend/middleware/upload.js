const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');
const { isCloudinaryConfigured } = require('../config/cloudinary');

const resumeDir = path.resolve(__dirname, '../uploads/resumes');
const useMemoryStorage = env.nodeEnv === 'production' || isCloudinaryConfigured;
if (!useMemoryStorage) fs.mkdirSync(resumeDir, { recursive: true });

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.doc', '.docx']);
const ALLOWED_MIMETYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const diskStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, resumeDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `resume_${Date.now()}_${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, safeName);
  },
});

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIMETYPES.has(file.mimetype)) {
    return cb(
      new ApiError(400, 'Invalid resume file type. Only PDF, DOC, and DOCX files are allowed.')
    );
  }
  cb(null, true);
};

const uploadResume = multer({
  storage: useMemoryStorage ? multer.memoryStorage() : diskStorage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB limit
  },
});

module.exports = { uploadResume, resumeDir };
