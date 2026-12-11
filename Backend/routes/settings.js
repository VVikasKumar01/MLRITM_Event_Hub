// Backend/routes/settings.js
const express = require('express');
const router = express.Router();
const Setting = require('../models/Setting');
const authMiddleware = require('../middleware/auth');
const { DEFAULT_BRANCH_MAPPING } = require('../utils/branchDetector');
const { sendSafeServerError } = require('../utils/sanitize');

// GET /api/settings/branch-mapping — get current active branch mapping
router.get('/branch-mapping', async (req, res) => {
  try {
    const setting = await Setting.findOne({ key: 'branch_mapping' }).lean();
    const mapping = setting && setting.value ? { ...DEFAULT_BRANCH_MAPPING, ...setting.value } : DEFAULT_BRANCH_MAPPING;
    res.json({
      success: true,
      data: mapping
    });
  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to load branch mapping');
  }
});

// POST /api/settings/branch-mapping — Admin update branch mapping
router.post('/branch-mapping', authMiddleware, async (req, res) => {
  try {
    const { mapping } = req.body || {};
    if (!mapping || typeof mapping !== 'object' || Array.isArray(mapping)) {
      return res.status(400).json({ success: false, message: 'Invalid mapping payload' });
    }

    const sanitizedMapping = {};
    for (const [k, v] of Object.entries(mapping)) {
      const cleanKey = String(k || '').trim().toUpperCase().slice(0, 12);
      const cleanVal = String(v || '').trim().slice(0, 60);
      if (cleanKey && cleanVal && !cleanKey.startsWith('$') && !cleanKey.includes('.')) {
        sanitizedMapping[cleanKey] = cleanVal;
      }
    }

    const updated = await Setting.findOneAndUpdate(
      { key: 'branch_mapping' },
      { key: 'branch_mapping', value: sanitizedMapping, description: 'Roll number code to department branch mapping' },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      message: 'Branch mapping updated successfully',
      data: { ...DEFAULT_BRANCH_MAPPING, ...updated.value }
    });
  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to save branch mapping');
  }
});

// GET /api/settings/platform — platform metadata & branding
router.get('/platform', async (req, res) => {
  try {
    const setting = await Setting.findOne({ key: 'platform_config' }).lean();
    const config = setting && setting.value ? setting.value : {
      platformName: 'College Events Hub',
      festTagline: 'Valorous 2K26 TechFest & Centralized Event Platform',
      collegeName: 'Marri Laxman Reddy Institute of Technology and Management (MLRITM)',
      supportEmail: 'events@mlritm.ac.in'
    };
    res.json({ success: true, data: config });
  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to load platform settings');
  }
});

// POST /api/settings/platform — Admin update platform config
router.post('/platform', authMiddleware, async (req, res) => {
  try {
    const { config } = req.body || {};
    if (!config || typeof config !== 'object' || Array.isArray(config)) {
      return res.status(400).json({ success: false, message: 'Invalid platform configuration payload' });
    }

    const sanitizedConfig = {
      platformName: String(config.platformName || 'College Events Hub').trim().slice(0, 100),
      festTagline: String(config.festTagline || '').trim().slice(0, 160),
      collegeName: String(config.collegeName || '').trim().slice(0, 160),
      supportEmail: String(config.supportEmail || 'events@mlritm.ac.in').trim().slice(0, 160)
    };

    const updated = await Setting.findOneAndUpdate(
      { key: 'platform_config' },
      { key: 'platform_config', value: sanitizedConfig, description: 'Platform branding and settings' },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      message: 'Platform configuration updated',
      data: updated.value
    });
  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to update platform configuration');
  }
});

module.exports = router;
