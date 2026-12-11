// Backend/middleware/auth.js
const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../utils/jwtConfig');

function verifyAdminToken(token) {
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
    if (!decoded || !['admin', 'superadmin'].includes(decoded.role)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function getBearerToken(req) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.slice(7).trim() || null;
}

function authMiddleware(req, res, next) {
  const token = getBearerToken(req);

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied: No authorization token provided'
    });
  }

  const decoded = verifyAdminToken(token);
  if (!decoded) {
    return res.status(403).json({
      success: false,
      message: 'Access denied: Invalid or expired session token'
    });
  }

  req.admin = decoded;
  next();
}

function hasValidAdminToken(req) {
  return Boolean(verifyAdminToken(getBearerToken(req)));
}

module.exports = authMiddleware;
module.exports.hasValidAdminToken = hasValidAdminToken;

