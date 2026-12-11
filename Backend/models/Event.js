// Backend/models/Event.js
const mongoose = require('mongoose');

const EVENT_CATEGORIES = [
  'Technical Events',
  'Hackathons',
  'Coding Competitions',
  'Workshops',
  'Cultural Events',
  'Sports Events',
  'Seminars and Conferences',
  'Project Competitions',
  'External College Events',
  'Other Events'
];

const EventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: EVENT_CATEGORIES,
    default: 'Technical Events'
  },
  organizer: {
    type: String,
    required: true,
    default: 'College Events Hub',
    trim: true
  },
  mode: {
    type: String,
    enum: ['Offline', 'Online', 'Hybrid'],
    default: 'Offline'
  },
  venue: {
    type: String,
    default: 'Campus Venue',
    trim: true
  },
  eventDate: {
    type: String,
    required: true
  },
  registrationDeadline: {
    type: String,
    required: true
  },
  participationType: {
    type: String,
    enum: ['Individual', 'Team'],
    default: 'Individual'
  },
  minTeamSize: {
    type: Number,
    default: 1,
    min: 1
  },
  maxTeamSize: {
    type: Number,
    default: 1,
    min: 1
  },
  originalRegistrationUrl: {
    type: String,
    default: '',
    trim: true
  },
  officialWebsite: {
    type: String,
    default: '',
    trim: true
  },
  eligibility: {
    type: String,
    default: 'Open to all college students'
  },
  shortDescription: {
    type: String,
    required: true
  },
  fullDescription: {
    type: String,
    default: ''
  },
  rules: {
    type: [String],
    default: []
  },
  poster: {
    type: String,
    default: ''
  },
  prize: {
    type: String,
    default: ''
  },
  coordinator: {
    type: String,
    default: ''
  },
  contact: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Draft', 'Published', 'Completed', 'Closed'],
    default: 'Published'
  },
  featured: {
    type: Boolean,
    default: false
  },
  maxSeats: {
    type: Number,
    default: 0
  },
  // Backward compatibility aliases for existing Valorous fest data
  department: {
    type: String,
    default: 'General'
  },
  eventName: {
    type: String
  },
  image: {
    type: String
  },
  emoji: {
    type: String,
    default: '⚡'
  },
  eventType: {
    type: String,
    default: 'Technical'
  }
}, {
  timestamps: true
});

// Pre-save to synchronize title/eventName and slug
EventSchema.pre('save', function (next) {
  if (!this.title && this.eventName) {
    this.title = this.eventName;
  }
  if (!this.eventName && this.title) {
    this.eventName = this.title;
  }
  if (!this.poster && this.image) {
    this.poster = this.image;
  }
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') + '-' + Date.now().toString(36).slice(-4);
  }
  next();
});

EventSchema.index({ status: 1, category: 1 });
EventSchema.index({ status: 1, featured: 1 });
EventSchema.index({ status: 1, registrationDeadline: 1 });

module.exports = {
  Event: mongoose.model('Event', EventSchema),
  EVENT_CATEGORIES
};

