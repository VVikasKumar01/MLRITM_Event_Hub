// Backend/utils/sanitize.js
const crypto = require('crypto');

/**
 * Escapes HTML special characters to prevent HTML/XSS injection.
 */
function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Escapes RegExp metacharacters to prevent ReDoS / regex injection in MongoDB $regex queries.
 */
function escapeRegex(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Masks email addresses in server logs to avoid persisting raw PII.
 */
function maskEmail(email) {
  if (!email || typeof email !== 'string') return '[redacted]';
  const parts = email.trim().split('@');
  if (parts.length !== 2) return '[redacted]';
  const local = parts[0];
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${parts[1]}`;
}

/**
 * Logs full error with a correlation ID server-side and returns a safe client payload.
 */
function sendSafeServerError(res, err, publicMessage = 'An unexpected server error occurred', statusCode = 500) {
  const correlationId = crypto.randomUUID ? crypto.randomUUID().slice(0, 8) : crypto.randomBytes(4).toString('hex');
  console.error(`[err:${correlationId}]`, err);
  return res.status(statusCode).json({
    success: false,
    message: `${publicMessage} (Ref: ${correlationId})`,
    correlationId
  });
}

module.exports = {
  escapeHtml,
  escapeRegex,
  maskEmail,
  sendSafeServerError
};
