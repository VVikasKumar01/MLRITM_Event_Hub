// Backend/routes/events.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { Event, EVENT_CATEGORIES } = require('../models/Event');
const Registration = require('../models/Registration');
const authMiddleware = require('../middleware/auth');
const { hasValidAdminToken } = authMiddleware;
const { isValidRedirectUrl } = require('../utils/safeRedirect');
const { escapeRegex, sendSafeServerError } = require('../utils/sanitize');

const ALLOWED_IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const ALLOWED_IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

const ALLOWED_EVENT_FIELDS = [
  'title', 'eventName', 'slug', 'category', 'organizer', 'mode', 'venue',
  'eventDate', 'registrationDeadline', 'participationType', 'minTeamSize',
  'maxTeamSize', 'originalRegistrationUrl', 'officialWebsite', 'eligibility',
  'shortDescription', 'fullDescription', 'rules', 'poster', 'image',
  'prize', 'coordinator', 'contact', 'status', 'featured', 'maxSeats',
  'department', 'emoji', 'eventType'
];

function pickEventFields(source = {}) {
  const clean = {};
  for (const key of ALLOWED_EVENT_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      clean[key] = source[key];
    }
  }
  return clean;
}

function isSafePosterValue(val) {
  if (!val || typeof val !== 'string') return true;
  const trimmed = val.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/uploads/')) return !trimmed.includes('..');
  return isValidRedirectUrl(trimmed);
}

// Multer storage for posters (strict raster image allowlist; blocks SVG/HTML)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_IMAGE_EXT.has(ext) ? ext : '.png';
    cb(null, `poster-${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ALLOWED_IMAGE_MIME.has(file.mimetype) && ALLOWED_IMAGE_EXT.has(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only PNG, JPG, JPEG, WEBP, or GIF image files are allowed for event posters'));
    }
  }
});

// GET /api/events/categories — list all official categories
router.get('/categories', (req, res) => {
  res.json({
    success: true,
    data: EVENT_CATEGORIES
  });
});

// GET /api/events/closing-soon — events closing registration soon
router.get('/closing-soon', async (req, res) => {
  try {
    const events = await Event.find({ status: 'Published' })
      .sort({ registrationDeadline: 1, createdAt: -1 })
      .limit(6)
      .lean();
    res.json({ success: true, data: events });
  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to load closing soon events');
  }
});

// GET /api/events/featured — featured and top events
router.get('/featured', async (req, res) => {
  try {
    let events = await Event.find({ status: 'Published', featured: true }).limit(6).lean();
    if (!events.length) {
      events = await Event.find({ status: 'Published' }).sort({ createdAt: -1 }).limit(6).lean();
    }
    res.json({ success: true, data: events });
  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to load featured events');
  }
});

// GET /api/events — filtered, searched, sorted, paginated event listing
router.get('/', async (req, res) => {
  try {
    const isAdmin = hasValidAdminToken(req);
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const dept = typeof req.query.dept === 'string' ? req.query.dept.trim() : '';
    const mode = typeof req.query.mode === 'string' ? req.query.mode.trim() : '';
    const participationType = typeof req.query.participationType === 'string' ? req.query.participationType.trim() : '';
    const requestedStatus = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'newest';

    const filter = {};

    // Only cryptographically verified admins may view Draft/Closed events
    if (isAdmin && requestedStatus) {
      filter.status = requestedStatus;
    } else if (!isAdmin) {
      filter.status = 'Published';
    }

    if (category && category !== 'ALL' && category !== 'All') {
      filter.category = category;
    }

    if (dept && dept !== 'ALL' && dept !== 'All') {
      filter.$or = [
        { department: dept },
        { category: dept }
      ];
    }

    if (mode && mode !== 'ALL' && mode !== 'All') {
      filter.mode = mode;
    }

    if (participationType && participationType !== 'ALL') {
      filter.participationType = participationType;
    }

    if (search) {
      const safePattern = escapeRegex(search);
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { title: { $regex: safePattern, $options: 'i' } },
          { eventName: { $regex: safePattern, $options: 'i' } },
          { shortDescription: { $regex: safePattern, $options: 'i' } },
          { organizer: { $regex: safePattern, $options: 'i' } },
          { venue: { $regex: safePattern, $options: 'i' } },
          { department: { $regex: safePattern, $options: 'i' } }
        ]
      });
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'deadline') sortObj = { registrationDeadline: 1 };
    else if (sort === 'date') sortObj = { eventDate: 1 };
    else if (sort === 'name') sortObj = { title: 1 };

    const pageNum = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    const [total, events] = await Promise.all([
      Event.countDocuments(filter),
      Event.find(filter).sort(sortObj).skip(skip).limit(limitNum).lean()
    ]);

    // Single aggregation query instead of N+1 countDocuments per event
    const eventIds = events.map(ev => ev._id);
    const counts = eventIds.length
      ? await Registration.aggregate([
          { $match: { eventId: { $in: eventIds }, registrationStatus: { $ne: 'Cancelled' } } },
          { $group: { _id: '$eventId', count: { $sum: 1 } } }
        ])
      : [];
    const countMap = new Map(counts.map(c => [String(c._id), c.count]));

    const enriched = events.map((ev) => {
      const count = countMap.get(String(ev._id)) || 0;
      return {
        ...ev,
        registrationCount: count,
        seatsLeft: ev.maxSeats > 0 ? Math.max(0, ev.maxSeats - count) : null,
        name: ev.title || ev.eventName,
        poster: ev.poster || ev.image
      };
    });

    res.json({
      success: true,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
      data: enriched
    });
  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to fetch events');
  }
});

// GET /api/events/:idOrSlug — get single event details
router.get('/:idOrSlug', async (req, res) => {
  try {
    const idOrSlug = String(req.params.idOrSlug || '').trim();
    const isAdmin = hasValidAdminToken(req);
    let event = null;

    if (/^[0-9a-fA-F]{24}$/.test(idOrSlug)) {
      event = await Event.findById(idOrSlug).lean();
    }
    if (!event) {
      event = await Event.findOne({ slug: idOrSlug }).lean();
    }

    if (!event || (!isAdmin && event.status !== 'Published')) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const regCount = await Registration.countDocuments({ eventId: event._id, registrationStatus: { $ne: 'Cancelled' } });
    res.json({
      success: true,
      data: {
        ...event,
        registrationCount: regCount,
        seatsLeft: event.maxSeats > 0 ? Math.max(0, event.maxSeats - regCount) : null,
        name: event.title || event.eventName,
        poster: event.poster || event.image
      }
    });
  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to fetch event details');
  }
});

// POST /api/events — create event (Admin only)
router.post('/', authMiddleware, (req, res, next) => {
  if (req.is('multipart/form-data')) {
    upload.single('poster')(req, res, next);
  } else {
    next();
  }
}, async (req, res) => {
  try {
    const body = pickEventFields(req.body);

    const title = typeof (body.title || body.eventName) === 'string'
      ? (body.title || body.eventName).trim()
      : '';
    if (!title) {
      return res.status(400).json({ success: false, message: 'Event title is required' });
    }
    body.title = title;
    body.eventName = title;

    if (!body.category) body.category = 'Technical Events';
    if (!body.shortDescription) {
      body.shortDescription = typeof body.fullDescription === 'string' && body.fullDescription.trim()
        ? body.fullDescription.trim().slice(0, 160)
        : title;
    }

    if (typeof body.rules === 'string') {
      body.rules = body.rules.split('\n').map(r => r.trim()).filter(Boolean);
    }

    if (req.file) {
      body.poster = `/uploads/${req.file.filename}`;
      body.image = body.poster;
    } else if (body.image && !body.poster) {
      body.poster = body.image;
    }

    if (!isSafePosterValue(body.poster)) {
      return res.status(400).json({ success: false, message: 'Invalid poster URL. Must start with http://, https://, or /uploads/' });
    }

    if (body.participationType === 'Team') {
      body.minTeamSize = Math.max(1, parseInt(body.minTeamSize, 10) || 2);
      body.maxTeamSize = Math.min(20, Math.max(body.minTeamSize, parseInt(body.maxTeamSize, 10) || 4));
    } else {
      body.participationType = 'Individual';
      body.minTeamSize = 1;
      body.maxTeamSize = 1;
    }

    if (body.originalRegistrationUrl && !isValidRedirectUrl(body.originalRegistrationUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid original registration URL. Must start with http:// or https://'
      });
    }

    if (body.officialWebsite && !isValidRedirectUrl(body.officialWebsite)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid official website URL. Must start with http:// or https://'
      });
    }

    const event = new Event(body);
    await event.save();

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: 'Invalid event data provided' });
    }
    return sendSafeServerError(res, err, 'Failed to create event', 400);
  }
});

// PUT /api/events/:id — update event (Admin only)
router.put('/:id', authMiddleware, (req, res, next) => {
  if (req.is('multipart/form-data')) {
    upload.single('poster')(req, res, next);
  } else {
    next();
  }
}, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid event ID' });
    }

    const body = pickEventFields(req.body);

    if (body.title) body.eventName = body.title;
    if (body.eventName && !body.title) body.title = body.eventName;

    if (typeof body.rules === 'string') {
      body.rules = body.rules.split('\n').map(r => r.trim()).filter(Boolean);
    }

    if (req.file) {
      body.poster = `/uploads/${req.file.filename}`;
      body.image = body.poster;
    }

    if (body.poster && !isSafePosterValue(body.poster)) {
      return res.status(400).json({ success: false, message: 'Invalid poster URL. Must start with http://, https://, or /uploads/' });
    }

    if (body.participationType === 'Team') {
      if (body.minTeamSize) body.minTeamSize = Math.max(1, parseInt(body.minTeamSize, 10) || 2);
      if (body.maxTeamSize) body.maxTeamSize = Math.min(20, parseInt(body.maxTeamSize, 10) || 4);
      if (body.minTeamSize && body.maxTeamSize && body.minTeamSize > body.maxTeamSize) {
        return res.status(400).json({ success: false, message: 'Minimum team size cannot exceed maximum team size' });
      }
    }

    if (body.originalRegistrationUrl && !isValidRedirectUrl(body.originalRegistrationUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid original registration URL. Must start with http:// or https://'
      });
    }

    if (body.officialWebsite && !isValidRedirectUrl(body.officialWebsite)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid official website URL. Must start with http:// or https://'
      });
    }

    const event = await Event.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true });
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    res.json({
      success: true,
      message: 'Event updated successfully',
      data: event
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: 'Invalid event update data' });
    }
    return sendSafeServerError(res, err, 'Failed to update event', 400);
  }
});

// DELETE /api/events/:id — delete event (Admin only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid event ID' });
    }

    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    await Registration.deleteMany({ eventId: req.params.id });

    res.json({ success: true, message: 'Event and associated registrations deleted successfully' });
  } catch (err) {
    return sendSafeServerError(res, err, 'Failed to delete event');
  }
});

module.exports = router;
