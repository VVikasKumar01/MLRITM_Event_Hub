// Backend/utils/jwtConfig.js
const crypto = require('crypto');

let cachedSecret = null;

/**
 * Returns the JWT signing secret cleanly without weak hardcoded defaults.
 * In production, missing or overly short JWT_SECRET throws immediately.
 */
function getJwtSecret() {
  if (cachedSecret) return cachedSecret;

  const envSecret = (process.env.JWT_SECRET || '').trim();
  if (envSecret.length >= 16) {
    cachedSecret = envSecret;
    return cachedSecret;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('FATAL: JWT_SECRET environment variable must be set (min 16 chars) in production.');
  }

  console.warn('⚠️ JWT_SECRET not set or <16 chars; using an ephemeral per-process secret for development.');
  cachedSecret = crypto.randomBytes(32).toString('hex');
  return cachedSecret;
}

module.exports = { getJwtSecret };
