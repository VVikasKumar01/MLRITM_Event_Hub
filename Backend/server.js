// Backend/server.js — Centralized College Event Registration & Management Platform
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const dns = require('dns');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { getJwtSecret } = require('./utils/jwtConfig');
const { apiLimiter } = require('./middleware/rateLimiter');
const { sendSafeServerError } = require('./utils/sanitize');

const IS_PROD = process.env.NODE_ENV === 'production';
const PORT = parseInt(process.env.PORT, 10) || 5000;
const MONGO_URI = process.env.MONGO_URI || (!IS_PROD ? 'mongodb://localhost:27017/valorous2k26' : '');

// Fail fast in production if critical environment configuration is missing
if (!MONGO_URI) {
  console.error('❌ FATAL: MONGO_URI environment variable is missing.');
  process.exit(1);
}
getJwtSecret(); // Validates JWT_SECRET early at startup

// ─── DNS CONFIGURATION FOR MONGODB ATLAS SRV ───
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  console.warn('⚠️ Could not set custom DNS servers:', e.message);
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// ─── SECURITY HEADERS (CSP, HSTS, Framing, MIME Sniffing) ───
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' https: data:",
      "connect-src 'self' https://*.onrender.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'"
    ].join('; ')
  );
  if (IS_PROD || req.secure || req.headers['x-forwarded-proto'] === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// ─── RESTRICTED CORS ALLOWLIST (Supports exact origins & https://* wildcard patterns) ───
const configuredOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map(s => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);
const defaultOrigins = [
  ...(!IS_PROD ? [`http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`] : []),
  'https://mlritm-event-hub.onrender.com',
  'https://mlritm-event-hub.vercel.app',
  'https://mlritm-event-hub-*.vercel.app'
];
const originPatterns = (configuredOrigins.length ? configuredOrigins : defaultOrigins).map(entry => {
  if (entry.startsWith('https://') && entry.includes('*')) {
    const escaped = entry
      .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
      .replace(/\*/g, '[a-z0-9-]+');
    return new RegExp(`^${escaped}$`, 'i');
  }
  return entry;
});

function isOriginAllowed(origin) {
  return originPatterns.some(p => (p instanceof RegExp ? p.test(origin) : p === origin));
}

app.use(cors({
  origin(origin, callback) {
    // Allow same-origin / non-browser requests (no Origin header) and allowlisted origins
    if (!origin || isOriginAllowed(origin)) {
      return callback(null, true);
    }
    return callback(Object.assign(new Error('CORS origin not allowed'), { status: 403 }));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// ─── BODY PARSERS & RATE LIMITER ───
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use('/api/', apiLimiter);

// Serve uploaded event posters safely (disable directory listing & dotfiles)
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  dotfiles: 'ignore',
  index: false
}));

// ─── DATABASE CONNECTION ───
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected successfully to database'))
  .catch(err => console.error('❌ MongoDB connection error:', err.message));

// ─── MOUNT MODULAR API ROUTES ───
const eventsRouter = require('./routes/events');
const registrationsRouter = require('./routes/registrations');
const adminRouter = require('./routes/admin');
const settingsRouter = require('./routes/settings');

app.use('/api/events', eventsRouter);
app.use('/api/registrations', registrationsRouter);
app.use('/api/register', registrationsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/settings', settingsRouter);

// Health check endpoint (minimal info; never leaks internals)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    platform: 'College Events Hub',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'connecting/disconnected'
  });
});

// ─── EXPLICIT PUBLIC FRONTEND STATIC ALLOWLIST ───
// Never serve the project root directory ('..') directly so Backend/, .env, .git/, and scripts remain unreachable.
const ROOT_DIR = path.join(__dirname, '..');
const PUBLIC_HTML_PAGES = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/events.html', 'events.html'],
  ['/event-details.html', 'event-details.html'],
  ['/withdraw.html', 'withdraw.html'],
  ['/admin.html', 'admin.html']
]);

app.use('/assets', express.static(path.join(ROOT_DIR, 'assets'), {
  dotfiles: 'ignore',
  index: false
}));

for (const [routePath, filename] of PUBLIC_HTML_PAGES.entries()) {
  app.get(routePath, (req, res) => res.sendFile(path.join(ROOT_DIR, filename)));
}

// Block API misses and unknown file probes cleanly instead of exposing files
app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ success: false, message: 'API endpoint not found' });
  }
  return res.status(404).sendFile(path.join(ROOT_DIR, 'index.html'));
});

// Global error handling middleware (sanitized message + correlation ID)
app.use((err, req, res, next) => {
  if (err && err.status === 403) {
    return res.status(403).json({ success: false, message: err.message });
  }
  if (err && err.message && err.message.includes('image files are allowed')) {
    return res.status(400).json({ success: false, message: err.message });
  }
  return sendSafeServerError(res, err, 'An unexpected server error occurred', err.status || 500);
});

// ─── SERVER START & GRACEFUL SHUTDOWN ───
const server = app.listen(PORT, () => {
  console.log(`🚀 College Events Hub backend running on http://localhost:${PORT}`);
  if (!process.env.GMAIL_USER) {
    console.log('ℹ️  Add GMAIL_USER and GMAIL_APP_PASSWORD to .env to enable email confirmations');
  } else {
    console.log('📧 Email confirmation service enabled');
  }
});

function shutdown(signal) {
  console.log(`\n${signal} received: closing HTTP server & database connection...`);
  server.close(() => {
    mongoose.connection.close(false).then(() => {
      console.log('Server and MongoDB connection closed cleanly.');
      process.exit(0);
    }).catch(() => process.exit(1));
  });
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = app;
