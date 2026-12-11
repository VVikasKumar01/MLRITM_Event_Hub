// Backend/utils/safeRedirect.js

/**
 * Validates whether an external URL is safe for browser redirection
 * Prevents javascript:, data:, and malformed protocols
 * @param {string} urlString 
 * @returns {boolean}
 */
function isValidRedirectUrl(urlString) {
  if (!urlString || typeof urlString !== 'string') return false;
  const trimmed = urlString.trim();
  if (!trimmed) return false;

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

module.exports = {
  isValidRedirectUrl
};

