// Backend/routes/registrations.js
const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const mongoose = require('mongoose');
const { Event } = require('../models/Event');
const Registration = require('../models/Registration');
const authMiddleware = require('../middleware/auth');
const { registrationLimiter, withdrawalLimiter } = require('../middleware/rateLimiter');
const { isValidRedirectUrl } = require('../utils/safeRedirect');
const { generateRegistrationsCsv } = require('../utils/csvExporter');
const { sendRegistrationConfirmationEmail, sendWithdrawalCompletedEmail } = require('../utils/emailService');
const { escapeRegex, sendSafeServerError } = require('../utils/sanitize');

function generateRegistrationId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 6; i++) {
    rand += chars.charAt(crypto.randomInt(0, chars.length));
  }
  return `CEH-2026-${rand}`;
}

// POST /api/register — submit individual or team registration
router.post('/', registrationLimiter, async (req, res) => {
  try {
    const {
      eventId,
      participationType = 'Individual',
      teamName = '',
      members = [],
      college = 'MLRITM',
      privacyConsent
    } = req.body || {};

    if (!eventId || !mongoose.isValidObjectId(eventId)) {
      return res.status(400).json({ success: false, message: 'A valid Event ID is required' });
    }

    if (privacyConsent !== true) {
      return res.status(400).json({
        success: false,
        message: 'Student data accuracy confirmation and storage consent is required'
      });
    }

    // 1. Fetch Event and verify eligibility
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'The requested event does not exist' });
    }

    if (event.status !== 'Published') {
      return res.status(400).json({
        success: false,
        message: `Registrations are currently closed for this event (Status: ${event.status})`
      });
    }

    // Check registration deadline if present and valid date string
    if (event.registrationDeadline) {
      const deadlineDate = new Date(event.registrationDeadline);
      if (!isNaN(deadlineDate.getTime()) && new Date() > deadlineDate) {
        return res.status(400).json({
          success: false,
          message: `Registration deadline has passed on ${event.registrationDeadline}. No new entries can be accepted.`
        });
      }
    }

    // Check seat capacity (exclude cancelled registrations)
    if (event.maxSeats > 0) {
      const existingCount = await Registration.countDocuments({
        eventId: event._id,
        registrationStatus: { $ne: 'Cancelled' }
      });
      if (existingCount >= event.maxSeats) {
        return res.status(400).json({
          success: false,
          message: 'All registration slots for this event have been filled'
        });
      }
    }

    // 2. Validate & normalize members
    let effectiveMembers = Array.isArray(members) && members.length > 0 ? [...members] : [];
    if (effectiveMembers.length === 0 && (req.body.name || req.body.fullName)) {
      effectiveMembers = [{
        fullName: req.body.name || req.body.fullName,
        rollNumber: req.body.rollNumber || '',
        email: req.body.email,
        contactNumber: req.body.phone || req.body.contactNumber || '',
        year: req.body.year || '1st Year',
        branch: req.body.department || req.body.branch || '',
        section: req.body.section || 'A',
        isTeamLeader: true
      }];
    }

    if (effectiveMembers.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one participant details required' });
    }

    const effectiveType = event.participationType === 'Team' ? 'Team' : 'Individual';

    if (effectiveType === 'Team') {
      const min = event.minTeamSize || 2;
      const max = event.maxTeamSize || 10;
      if (effectiveMembers.length < min || effectiveMembers.length > max) {
        return res.status(400).json({
          success: false,
          message: `Team size violation: This event requires between ${min} and ${max} members (Provided: ${effectiveMembers.length})`
        });
      }
      if (typeof teamName !== 'string' || !teamName.trim()) {
        return res.status(400).json({ success: false, message: 'Team Name is required for team registrations' });
      }
    } else if (effectiveMembers.length !== 1) {
      return res.status(400).json({ success: false, message: 'Individual events accept exactly one participant' });
    }

    const cleanTeamName = effectiveType === 'Team' ? String(teamName).trim().slice(0, 80) : '';
    const cleanCollege = typeof college === 'string' && college.trim() ? college.trim().slice(0, 120) : 'MLRITM';

    // Clean, validate individual member fields & check for duplicates
    const sanitizedMembers = [];
    const rollSet = new Set();
    const emailSet = new Set();

    for (let i = 0; i < effectiveMembers.length; i++) {
      const m = effectiveMembers[i] || {};
      const fullName = String(m.fullName || m.name || '').trim().slice(0, 120);
      const rollNumber = String(m.rollNumber || '').trim().toUpperCase();
      const email = String(m.email || '').trim().toLowerCase().slice(0, 160);
      const contactNumber = String(m.contactNumber || m.phone || '').trim().slice(0, 20);
      const year = String(m.year || '').trim().slice(0, 20);
      const branch = String(m.branch || m.department || '').trim().slice(0, 60);
      const section = String(m.section || 'A').trim().toUpperCase().slice(0, 10);
      const isTeamLeader = i === 0 || Boolean(m.isTeamLeader);

      if (!fullName || !rollNumber || !email || !contactNumber || !year || !branch) {
        return res.status(400).json({
          success: false,
          message: `Missing required fields for Member ${i + 1} (${fullName || 'Incomplete member'})`
        });
      }

      if (!/^[A-Z0-9]{6,12}$/i.test(rollNumber)) {
        return res.status(400).json({
          success: false,
          message: `Invalid roll number format for Member ${i + 1}`
        });
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({
          success: false,
          message: `Invalid email address for Member ${i + 1}`
        });
      }

      const digitsOnly = contactNumber.replace(/\D/g, '');
      if (digitsOnly.length < 10 || digitsOnly.length > 15) {
        return res.status(400).json({
          success: false,
          message: `Invalid mobile number for Member ${i + 1}. Must be 10-15 digits.`
        });
      }

      if (rollSet.has(rollNumber)) {
        return res.status(400).json({
          success: false,
          message: `Duplicate roll number within the same team: "${rollNumber}". Each member must be unique.`
        });
      }
      rollSet.add(rollNumber);

      if (emailSet.has(email)) {
        return res.status(400).json({
          success: false,
          message: `Duplicate email within the same team: "${email}"`
        });
      }
      emailSet.add(email);

      sanitizedMembers.push({
        fullName,
        rollNumber,
        email,
        contactNumber,
        personalEmail: String(m.personalEmail || '').trim().slice(0, 160),
        year,
        branch,
        section,
        isTeamLeader
      });
    }

    // 3. Prevent duplicate registrations for the same event
    const memberRolls = sanitizedMembers.map(m => m.rollNumber);
    const memberEmails = sanitizedMembers.map(m => m.email);

    const existingRegistration = await Registration.findOne({
      eventId: event._id,
      registrationStatus: { $ne: 'Cancelled' },
      $or: [
        { 'members.rollNumber': { $in: memberRolls } },
        { 'members.email': { $in: memberEmails } },
        { email: { $in: memberEmails } }
      ]
    }).lean();

    if (existingRegistration) {
      return res.status(409).json({
        success: false,
        message: 'One or more students in this submission are already registered for this event. Duplicate registration is not permitted.'
      });
    }

    // 4. Generate Unique Registration ID & Save
    let registrationId = generateRegistrationId();
    while (await Registration.exists({ registrationId })) {
      registrationId = generateRegistrationId();
    }

    const leader = sanitizedMembers.find(m => m.isTeamLeader) || sanitizedMembers[0];
    const hasValidRedirect = isValidRedirectUrl(event.originalRegistrationUrl);

    const registration = new Registration({
      registrationId,
      eventId: event._id,
      eventTitle: event.title || event.eventName,
      participationType: effectiveType,
      teamName: cleanTeamName,
      teamLeader: leader,
      members: sanitizedMembers,
      totalMembers: sanitizedMembers.length,
      college: cleanCollege,
      registrationStatus: 'Confirmed',
      externalRedirectStatus: hasValidRedirect ? 'Redirected' : 'Direct',
      originalRegistrationUrl: hasValidRedirect ? event.originalRegistrationUrl : '',
      name: leader.fullName,
      email: leader.email,
      phone: leader.contactNumber,
      department: leader.branch,
      year: leader.year,
      eventName: event.title || event.eventName
    });

    await registration.save();

    // 5. Trigger confirmation email asynchronously
    sendRegistrationConfirmationEmail({
      to: leader.email,
      recipientName: leader.fullName,
      registrationId,
      eventTitle: event.title || event.eventName,
      participationType: registration.participationType,
      teamName: registration.teamName,
      members: sanitizedMembers,
      eventDate: event.eventDate,
      venue: event.venue,
      originalRegistrationUrl: hasValidRedirect ? event.originalRegistrationUrl : ''
    }).catch(err => console.error('Email dispatch error:', err.message));

    // 6. Return response with redirect info
    res.status(201).json({
      success: true,
      message: 'Registration successfully recorded!',
      data: {
        registrationId,
        eventTitle: event.title || event.eventName,
        participationType: registration.participationType,
        teamName: registration.teamName,
        totalMembers: registration.totalMembers,
        leaderName: leader.fullName,
        shouldRedirect: hasValidRedirect,
        redirectUrl: hasValidRedirect ? event.originalRegistrationUrl : null,
        instructions: hasValidRedirect
          ? 'Your college registration has been saved in our system. You will now be redirected to the event organizer’s official form to complete any additional requirements.'
          : 'Your registration is complete. Check your email for confirmation details.'
      }
    });

  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: 'Invalid registration data provided' });
    }
    return sendSafeServerError(res, err, 'Unable to process registration at this time');
  }
});

// POST /api/registrations/lookup — Student lookup using Registration ID + Registered Email
router.post('/lookup', withdrawalLimiter, async (req, res) => {
  try {
    const rawId = typeof req.body?.registrationId === 'string' ? req.body.registrationId.trim().toUpperCase() : '';
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';

    if (!rawId || !rawEmail) {
      return res.status(400).json({ success: false, message: 'Registration ID and registered email are required' });
    }

    const reg = await Registration.findOne({
      registrationId: rawId,
      $or: [
        { email: rawEmail },
        { 'members.email': rawEmail }
      ]
    }).lean();

    if (!reg) {
      return res.status(404).json({
        success: false,
        message: 'No matching registration found for that Reference ID and email combination'
      });
    }

    const wr = reg.withdrawalRequest || {};
    res.json({
      success: true,
      data: {
        registrationId: reg.registrationId,
        eventTitle: reg.eventTitle || reg.eventName,
        participationType: reg.participationType,
        teamName: reg.teamName || '',
        totalMembers: reg.totalMembers || (reg.members ? reg.members.length : 1),
        registrationStatus: reg.registrationStatus || 'Confirmed',
        withdrawalStatus: wr.status || 'None',
        withdrawalReason: wr.reason || '',
        requestedAt: wr.requestedAt || null,
        processedAt: wr.processedAt || null,
        adminNote: wr.adminNote || '',
        createdAt: reg.createdAt
      }
    });
  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to look up registration');
  }
});

// POST /api/registrations/withdraw-request — Student submits cancellation/withdrawal reason to admin dashboard
router.post('/withdraw-request', withdrawalLimiter, async (req, res) => {
  try {
    const rawId = typeof req.body?.registrationId === 'string' ? req.body.registrationId.trim().toUpperCase() : '';
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const rawReason = typeof req.body?.reason === 'string' ? req.body.reason.trim().slice(0, 500) : '';

    if (!rawId || !rawEmail) {
      return res.status(400).json({ success: false, message: 'Registration ID and registered email are required' });
    }
    if (rawReason.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a clear reason for withdrawal (at least 10 characters)'
      });
    }

    const reg = await Registration.findOne({
      registrationId: rawId,
      $or: [
        { email: rawEmail },
        { 'members.email': rawEmail }
      ]
    });

    if (!reg) {
      return res.status(404).json({
        success: false,
        message: 'No matching registration found for that Reference ID and email combination'
      });
    }

    if (reg.registrationStatus === 'Cancelled' || (reg.withdrawalRequest && reg.withdrawalRequest.status === 'Completed')) {
      return res.status(400).json({
        success: false,
        message: 'This registration has already been withdrawn and cancelled'
      });
    }

    if (reg.withdrawalRequest && reg.withdrawalRequest.status === 'Pending') {
      return res.status(409).json({
        success: false,
        message: 'A withdrawal request is already pending admin review for this registration'
      });
    }

    reg.withdrawalRequest = {
      status: 'Pending',
      reason: rawReason,
      requestedByEmail: rawEmail,
      requestedAt: new Date(),
      adminNote: '',
      processedBy: '',
      processedAt: null
    };

    await reg.save();

    res.json({
      success: true,
      message: 'Withdrawal request submitted. Once the administrator reviews your reason in the dashboard, the withdrawal will be completed.',
      data: {
        registrationId: reg.registrationId,
        eventTitle: reg.eventTitle || reg.eventName,
        registrationStatus: reg.registrationStatus,
        withdrawalStatus: reg.withdrawalRequest.status,
        withdrawalReason: reg.withdrawalRequest.reason,
        requestedAt: reg.withdrawalRequest.requestedAt
      }
    });
  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to submit withdrawal request');
  }
});

// GET /api/registrations — Admin list with multi-filter and search
router.get('/', authMiddleware, async (req, res) => {
  try {
    const eventId = typeof req.query.eventId === 'string' ? req.query.eventId.trim() : '';
    const branch = typeof req.query.branch === 'string' ? req.query.branch.trim() : '';
    const year = typeof req.query.year === 'string' ? req.query.year.trim() : '';
    const section = typeof req.query.section === 'string' ? req.query.section.trim() : '';
    const participationType = typeof req.query.participationType === 'string' ? req.query.participationType.trim() : '';
    const withdrawalStatus = typeof req.query.withdrawalStatus === 'string' ? req.query.withdrawalStatus.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';

    const filter = {};

    if (eventId) {
      if (!mongoose.isValidObjectId(eventId)) {
        return res.status(400).json({ success: false, message: 'Invalid eventId filter' });
      }
      filter.eventId = eventId;
    }
    if (participationType) filter.participationType = participationType;
    if (withdrawalStatus) filter['withdrawalRequest.status'] = withdrawalStatus;

    if (branch) {
      filter.$or = [
        { 'members.branch': branch },
        { department: branch }
      ];
    }
    if (year) filter['members.year'] = year;
    if (section) filter['members.section'] = section.toUpperCase();

    if (search) {
      const safePattern = escapeRegex(search);
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { registrationId: { $regex: safePattern, $options: 'i' } },
          { teamName: { $regex: safePattern, $options: 'i' } },
          { eventTitle: { $regex: safePattern, $options: 'i' } },
          { 'members.fullName': { $regex: safePattern, $options: 'i' } },
          { 'members.rollNumber': { $regex: safePattern, $options: 'i' } },
          { 'members.email': { $regex: safePattern, $options: 'i' } },
          { name: { $regex: safePattern, $options: 'i' } },
          { email: { $regex: safePattern, $options: 'i' } }
        ]
      });
    }

    const pageNum = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 100));
    const skip = (pageNum - 1) * limitNum;

    const [total, registrations] = await Promise.all([
      Registration.countDocuments(filter),
      Registration.find(filter)
        .populate('eventId', 'title eventName category eventDate venue')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean()
    ]);

    let totalStudentsHeadcount = 0;
    registrations.forEach(r => {
      totalStudentsHeadcount += (r.totalMembers || (r.members ? r.members.length : 1));
    });

    res.json({
      success: true,
      total,
      totalStudentsHeadcount,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
      data: registrations
    });
  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to retrieve registrations');
  }
});

// GET /api/registrations/export — Export registrations to Excel-compatible CSV
router.get('/export', authMiddleware, async (req, res) => {
  try {
    const eventId = typeof req.query.eventId === 'string' ? req.query.eventId.trim() : '';
    const branch = typeof req.query.branch === 'string' ? req.query.branch.trim() : '';
    const year = typeof req.query.year === 'string' ? req.query.year.trim() : '';

    const filter = {};
    if (eventId) {
      if (!mongoose.isValidObjectId(eventId)) {
        return res.status(400).json({ success: false, message: 'Invalid eventId filter' });
      }
      filter.eventId = eventId;
    }
    if (branch) filter['members.branch'] = branch;
    if (year) filter['members.year'] = year;

    const registrations = await Registration.find(filter)
      .populate('eventId', 'title eventName category')
      .sort({ createdAt: -1 })
      .lean();

    const csvData = generateRegistrationsCsv(registrations);
    const safeEventSlug = eventId ? eventId.replace(/[^a-zA-Z0-9_-]/g, '') : 'all';
    const filename = `registrations-${eventId ? 'event-' + safeEventSlug : 'all'}-${Date.now()}.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.status(200).send(csvData);
  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to generate CSV export');
  }
});

// POST /api/registrations/:id/complete-withdrawal — Admin completes withdrawal after receiving student's reason
router.post('/:id/complete-withdrawal', authMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid registration ID' });
    }

    const reg = await Registration.findById(req.params.id);
    if (!reg) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    const adminNote = typeof req.body?.adminNote === 'string' ? req.body.adminNote.trim().slice(0, 300) : '';
    const deleteRecord = req.body?.deleteRecord === true;
    const reason = (reg.withdrawalRequest && reg.withdrawalRequest.reason) || 'Requested by student';
    const recipientEmail = (reg.withdrawalRequest && reg.withdrawalRequest.requestedByEmail) || reg.email;
    const recipientName = reg.name || (reg.members && reg.members[0] && reg.members[0].fullName) || 'Participant';

    if (deleteRecord) {
      const snapshot = {
        registrationId: reg.registrationId,
        eventTitle: reg.eventTitle || reg.eventName
      };
      await Registration.findByIdAndDelete(reg._id);
      if (recipientEmail) {
        sendWithdrawalCompletedEmail({
          to: recipientEmail,
          recipientName,
          registrationId: snapshot.registrationId,
          eventTitle: snapshot.eventTitle,
          reason,
          adminNote
        }).catch(err => console.error('Withdrawal email dispatch error:', err.message));
      }
      return res.json({
        success: true,
        message: 'Withdrawal completed and registration record permanently deleted',
        data: { deleted: true, registrationId: snapshot.registrationId }
      });
    }

    reg.registrationStatus = 'Cancelled';
    reg.withdrawalRequest = {
      status: 'Completed',
      reason,
      requestedByEmail: recipientEmail || '',
      requestedAt: (reg.withdrawalRequest && reg.withdrawalRequest.requestedAt) || new Date(),
      adminNote,
      processedBy: req.admin.username || 'admin',
      processedAt: new Date()
    };

    await reg.save();

    if (recipientEmail) {
      sendWithdrawalCompletedEmail({
        to: recipientEmail,
        recipientName,
        registrationId: reg.registrationId,
        eventTitle: reg.eventTitle || reg.eventName,
        reason,
        adminNote
      }).catch(err => console.error('Withdrawal email dispatch error:', err.message));
    }

    res.json({
      success: true,
      message: 'Withdrawal completed — registration cancelled and seat released',
      data: reg
    });
  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to complete withdrawal');
  }
});

// DELETE /api/registrations/:id — Admin permanently deletes a registration record
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid registration ID' });
    }
    const deleted = await Registration.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }
    res.json({
      success: true,
      message: `Registration ${deleted.registrationId} permanently deleted`
    });
  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to delete registration');
  }
});

// GET /api/registrations/:id — Single registration detail with full member list
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid registration ID' });
    }
    const reg = await Registration.findById(req.params.id).populate('eventId').lean();
    if (!reg) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }
    res.json({ success: true, data: reg });
  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to fetch registration');
  }
});

module.exports = router;
