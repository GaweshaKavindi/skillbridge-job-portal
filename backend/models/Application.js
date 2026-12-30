const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  studentName: String,
  studentEmail: String,
  jobTitle: String,
  companyName: { type: String, default: 'TechNova Solutions' }, 
  status: { type: String, default: 'Applied' },
  rejectionReason: String,
  interviewDate: String,
  meetLink: String,
  holdStartDate: String,
  lastHoldReview: String,
  studentInterviewResponse: { type: String, default: 'Pending' }, 
  rescheduleNote: String
});

module.exports = mongoose.model('Application', applicationSchema);