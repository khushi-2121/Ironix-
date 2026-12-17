const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const env = require('./config/env');
const sanitizeRequest = require('./middleware/sanitize');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { isSmtpConfigured } = require('./services/emailService');
const { isWhatsAppConfigured, isWhatsAppTemplateConfigured } = require('./services/whatsappService');

const authRoutes = require('./routes/authRoutes');
const jobRoutes = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const candidateRoutes = require('./routes/candidateRoutes');
const employerRoutes = require('./routes/employerRoutes');
const contactRoutes = require('./routes/contactRoutes');
const hiringRoutes = require('./routes/hiringRoutes');
const requirementRoutes = require('./routes/requirementRoutes');
const webhookRoutes = require('./routes/webhookRoutes');
const adminRoutes = require('./routes/adminRoutes');
const settingsRoutes = require('./routes/settingsRoutes');

const app = express();

if (env.nodeEnv === 'production') {
  app.set('trust proxy', 1);
}

app.use(
  helmet({
    hsts: Boolean(process.env.RENDER_EXTERNAL_URL),
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        frameSrc: ["'self'", 'https://maps.google.com', 'https://www.google.com'],
        connectSrc: ["'self'", env.clientUrl].filter(Boolean),
        upgradeInsecureRequests: null,
      },
    },
  })
);

const allowedOrigins = [
  env.clientUrl,
  process.env.RENDER_EXTERNAL_URL,
  `http://localhost:${env.port}`,
  `http://127.0.0.1:${env.port}`,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
].filter(Boolean);

if (env.nodeEnv !== 'test') {
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
}

app.use(
  cors((req, callback) => {
    const origin = req.header('Origin');
    if (!origin || env.nodeEnv !== 'production' || allowedOrigins.includes(origin)) {
      return callback(null, { origin: true, credentials: true });
    }

    try {
      const originHost = new URL(origin).host;
      if (originHost && originHost === req.get('host')) {
        return callback(null, { origin: true, credentials: true });
      }
    } catch (_err) {
      // Invalid Origin header
    }

    return callback(new Error('Origin not allowed by CORS policy'), { origin: false });
  })
);

app.use(compression());
app.use(
  express.json({
    limit: '1mb',
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(sanitizeRequest);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again shortly.' },
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please wait a few minutes.' },
});

app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter);
app.use('/uploads', express.static(path.resolve(__dirname, 'uploads')));

app.get('/api/health', async (_req, res) => {
  const readyState = mongoose.connection.readyState;
  const stateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  let dbConnected = readyState === 1;
  if (dbConnected && mongoose.connection.db) {
    try {
      await mongoose.connection.db.admin().ping();
    } catch (_err) {
      dbConnected = false;
    }
  }

  res.status(dbConnected ? 200 : 503).json({
    success: dbConnected,
    service: 'IRONIX TECHNOLOGY API',
    status: dbConnected ? 'operational' : 'degraded',
    environment: env.nodeEnv,
    database: {
      connected: dbConnected,
      state: stateMap[readyState] || 'unknown',
    },
    notifications: {
      emailConfigured: isSmtpConfigured(),
      whatsappConfigured: isWhatsAppConfigured(),
      whatsappTemplateConfigured: isWhatsAppTemplateConfigured(),
    },
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/candidates', candidateRoutes);
app.use('/api/employers', employerRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/hiring-requests', hiringRoutes);
app.use('/api/requirements', requirementRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api', notFoundHandler);

const frontendDistDir = path.resolve(__dirname, '../frontend/dist');
const frontendIndexFile = path.join(frontendDistDir, 'index.html');

if (env.nodeEnv === 'production' && fs.existsSync(frontendIndexFile)) {
  app.use(express.static(frontendDistDir, { maxAge: '7d', index: false }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    return res.sendFile(frontendIndexFile);
  });
} else {
  app.use(notFoundHandler);
}

app.use(errorHandler);

module.exports = app;
