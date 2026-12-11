// Backend/models/Registration.js
const mongoose = require('mongoose');

const MemberSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  rollNumber: {
    type: String,
    required: true,
    trim: true,
    uppercase: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  contactNumber: {
    type: String,
    required: true,
    trim: true
  },
  personalEmail: {
    type: String,
    trim: true,
    default: ''
  },
  year: {
    type: String,
    required: true,
    enum: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'PG / MBA']
  },
  branch: {
    type: String,
    required: true,
    trim: true
  },
  section: {
    type: String,
    required: true,
    trim: true,
    uppercase: true
  },
  isTeamLeader: {
    type: Boolean,
    default: false
  }
}, { _id: false });

const RegistrationSchema = new mongoose.Schema({
  registrationId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  eventTitle: {
    type: String,
    default: ''
  },
  participationType: {
    type: String,
    enum: ['Individual', 'Team'],
    required: true,
    default: 'Individual'
  },
  teamName: {
    type: String,
    trim: true,
    default: ''
  },
  teamLeader: {
    type: MemberSchema,
    default: null
  },
  members: {
    type: [MemberSchema],
    required: true,
    validate: [v => Array.isArray(v) && v.length > 0, 'At least one member is required']
  },
  totalMembers: {
    type: Number,
    required: true,
    default: 1
  },
  college: {
    type: String,
    default: 'MLRITM',
    trim: true
  },
  registrationStatus: {
    type: String,
    enum: ['Confirmed', 'Pending', 'Cancelled'],
    default: 'Confirmed'
  },
  externalRedirectStatus: {
    type: String,
    enum: ['Redirected', 'Direct', 'Skipped'],
    default: 'Direct'
  },
  originalRegistrationUrl: {
    type: String,
    default: ''
  },
  withdrawalRequest: {
    status: {
      type: String,
      enum: ['None', 'Pending', 'Completed', 'Rejected'],
      default: 'None'
    },
    reason: { type: String, trim: true, default: '' },
    requestedByEmail: { type: String, trim: true, lowercase: true, default: '' },
    requestedAt: { type: Date, default: null },
    adminNote: { type: String, trim: true, default: '' },
    processedBy: { type: String, trim: true, default: '' },
    processedAt: { type: Date, default: null }
  },
  // Backward compatibility convenience fields (mirrors Member 1 / Leader)
  name: { type: String },
  email: { type: String },
  phone: { type: String },
  department: { type: String },
  year: { type: String },
  eventName: { type: String }
}, {
  timestamps: true
});

// Pre-save to sync convenience fields
RegistrationSchema.pre('save', function (next) {
  if (this.members && this.members.length > 0) {
    const leader = this.members.find(m => m.isTeamLeader) || this.members[0];
    this.name = leader.fullName;
    this.email = leader.email;
    this.phone = leader.contactNumber;
    this.department = leader.branch;
    this.year = leader.year;
    this.teamLeader = leader;
    this.totalMembers = this.members.length;
  }
  if (!this.eventName && this.eventTitle) {
    this.eventName = this.eventTitle;
  }
  next();
});

RegistrationSchema.index({ eventId: 1, createdAt: -1 });
RegistrationSchema.index({ eventId: 1, 'members.rollNumber': 1 });
RegistrationSchema.index({ eventId: 1, 'members.email': 1 });
RegistrationSchema.index({ 'withdrawalRequest.status': 1, createdAt: -1 });

module.exports = mongoose.model('Registration', RegistrationSchema);

