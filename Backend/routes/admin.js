// Backend/routes/admin.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const { Event } = require('../models/Event');
const Registration = require('../models/Registration');
const authMiddleware = require('../middleware/auth');
const { loginLimiter, passwordChangeLimiter } = require('../middleware/rateLimiter');
const { getJwtSecret } = require('../utils/jwtConfig');
const { sendSafeServerError } = require('../utils/sanitize');

// POST /api/admin/login — secure admin login with bcrypt verification
router.post('/login', loginLimiter, async (req, res) => {
  try {
    const rawUser = req.body?.username;
    const rawPass = req.body?.password;

    if (typeof rawUser !== 'string' || typeof rawPass !== 'string' || !rawUser.trim() || !rawPass) {
      return res.status(400).json({ success: false, message: 'Username and password are required' });
    }

    const admin = await Admin.findOne({ username: rawUser.toLowerCase().trim() });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isBcrypt = /^\$2[aby]\$/.test(admin.password || '');
    if (!isBcrypt) {
      console.warn(`⚠️ Login blocked for admin "${admin.username}": password is not bcrypt-hashed. Re-provision using Backend/create-admin.js.`);
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(rawPass, admin.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: admin._id, username: admin.username, role: admin.role || 'admin' },
      getJwtSecret(),
      { algorithm: 'HS256', expiresIn: '12h' }
    );

    res.json({
      success: true,
      message: 'Authentication successful',
      token,
      admin: {
        username: admin.username,
        role: admin.role || 'admin'
      }
    });

  } catch (err) {
    return sendSafeServerError(res, err, 'Server error during authentication');
  }
});

// GET /api/admin/analytics — comprehensive platform metrics & distributions
router.get('/analytics', authMiddleware, async (req, res) => {
  try {
    const [
      totalEvents,
      activeEvents,
      completedEvents,
      draftEvents,
      totalRegistrations,
      allRegistrations,
      allEvents
    ] = await Promise.all([
      Event.countDocuments(),
      Event.countDocuments({ status: 'Published' }),
      Event.countDocuments({ status: 'Completed' }),
      Event.countDocuments({ status: 'Draft' }),
      Registration.countDocuments({ registrationStatus: { $ne: 'Cancelled' } }),
      Registration.find({}, 'totalMembers members participationType college eventId registrationStatus withdrawalRequest createdAt').lean(),
      Event.find({}, 'title eventName category department status').lean()
    ]);

    // Headcount of total participating students (active non-cancelled entries)
    let totalStudentsHeadcount = 0;
    let totalTeams = 0;
    let totalIndividual = 0;
    let pendingWithdrawalsCount = 0;
    let cancelledRegistrationsCount = 0;
    const branchCounts = {};
    const yearCounts = {};
    const collegeSet = new Set();
    const eventRegMap = {};

    allRegistrations.forEach(reg => {
      if (reg.withdrawalRequest && reg.withdrawalRequest.status === 'Pending') {
        pendingWithdrawalsCount++;
      }
      if (reg.registrationStatus === 'Cancelled') {
        cancelledRegistrationsCount++;
        return;
      }

      const isTeam = reg.participationType === 'Team';
      if (isTeam) totalTeams++;
      else totalIndividual++;

      if (reg.college) collegeSet.add(reg.college.trim());

      const count = reg.totalMembers || (reg.members ? reg.members.length : 1);
      totalStudentsHeadcount += count;

      // Event tally
      const evId = reg.eventId ? String(reg.eventId) : 'unknown';
      eventRegMap[evId] = (eventRegMap[evId] || 0) + count;

      // Member-level tallies for branch & year
      if (Array.isArray(reg.members)) {
        reg.members.forEach(m => {
          const b = (m.branch || 'Other').toUpperCase();
          branchCounts[b] = (branchCounts[b] || 0) + 1;

          const y = m.year || 'Unknown';
          yearCounts[y] = (yearCounts[y] || 0) + 1;
        });
      }
    });

    // Event-wise statistics
    const eventStats = allEvents.map(ev => ({
      id: ev._id,
      title: ev.title || ev.eventName,
      category: ev.category,
      department: ev.department,
      status: ev.status,
      studentCount: eventRegMap[String(ev._id)] || 0
    })).sort((a, b) => b.studentCount - a.studentCount);

    // Category breakdown
    const categoryCounts = {};
    allEvents.forEach(ev => {
      const cat = ev.category || 'Other Events';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    res.json({
      success: true,
      data: {
        totalEvents,
        activeEvents,
        completedEvents,
        draftEvents,
        totalRegistrations,
        totalStudentsHeadcount,
        totalTeams,
        totalIndividual,
        pendingWithdrawalsCount,
        cancelledRegistrationsCount,
        uniqueCollegesCount: collegeSet.size,
        branchDistribution: branchCounts,
        yearDistribution: yearCounts,
        categoryDistribution: categoryCounts,
        eventStats: eventStats.slice(0, 10) // top 10 events
      }
    });

  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to compute analytics');
  }
});

// POST /api/admin/change-password — update admin password
router.post('/change-password', authMiddleware, passwordChangeLimiter, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || !currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Both current and new passwords are required' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters long' });
    }

    const admin = await Admin.findById(req.admin.id);
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }

    const isMatch = await bcrypt.compare(currentPassword, admin.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Incorrect current password' });
    }

    const salt = await bcrypt.genSalt(10);
    admin.password = await bcrypt.hash(newPassword, salt);
    await admin.save();

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to update password');
  }
});

module.exports = router;

