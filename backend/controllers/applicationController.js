const Application = require('../models/Application');
const nodemailer = require('nodemailer');

// 1. Configure the Real Email Transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_APP_PASSWORD
  }
});

// 2. Real Email Sending Function
const sendRealEmail = async (toEmail, subject, body) => {
  try {
    const mailOptions = {
      from: process.env.MAIL_USER,
      to: toEmail,
      subject: subject,
      text: body
    };
    
    await transporter.sendMail(mailOptions);
    console.log(`✅ REAL EMAIL DELIVERED TO: ${toEmail}`);
  } catch (error) {
    console.log(`❌ Failed to send email to ${toEmail}. Check your App Password.`);
    console.log(error.message);
  }
};

const getApplications = async (req, res) => {
  try {
    // SORT FIX: { _id: -1 } forces MongoDB to send the newest applications first!
    const applications = await Application.find().sort({ _id: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createApplication = async (req, res) => {
  try {
    const newApp = new Application(req.body);
    const savedApp = await newApp.save();
    
    sendRealEmail(
      savedApp.studentEmail, 
      `Application Received: ${savedApp.jobTitle}`, 
      `Hi ${savedApp.studentName},\n\nWe have successfully received your application for the ${savedApp.jobTitle} position at ${savedApp.companyName}.\n\nYou can track your live status by logging into the Candidate Portal.\n\nBest regards,\nThe Talent Acquisition Team`
    );

    res.status(201).json(savedApp);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateApplication = async (req, res) => {
  try {
    const oldApp = await Application.findById(req.params.id);
    const updatedApp = await Application.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    // Send email to STUDENT if recruiter changed the status
    if (req.body.status && req.body.status !== oldApp.status) {
      let subject = `Status Update: ${updatedApp.jobTitle}`;
      let body = `Hi ${updatedApp.studentName},\n\nYour application status for ${updatedApp.jobTitle} at ${updatedApp.companyName} has been updated to: [ ${req.body.status.toUpperCase()} ].\n`;
      
      if (req.body.status === 'Shortlisted') {
        subject = `Interview Invitation: ${updatedApp.jobTitle}`;
        body = `Hi ${updatedApp.studentName},\n\nCongratulations! You have been shortlisted for the ${updatedApp.jobTitle} role.\n\nYour interview is scheduled for: ${req.body.interviewDate}.\nMeeting Link: ${req.body.meetLink}\n\nPlease log in to the Candidate Portal immediately to Accept, Reschedule, or Decline this slot.\n\nBest regards,\nThe Hiring Team`;
      } else if (req.body.status === 'Rejected' || req.body.status === 'Not Selected') {
        subject = `Update regarding your application: ${updatedApp.jobTitle}`;
        body = `Hi ${updatedApp.studentName},\n\nThank you for applying to ${updatedApp.companyName}. We have updated your status to Not Selected.\n\nFeedback from the hiring team: ${req.body.rejectionReason}\n\nWe wish you the best in your future endeavors.`;
      } else if (req.body.status === 'Selected') {
        subject = `🎉 Offer / Selected: ${updatedApp.jobTitle}!`;
        body = `Hi ${updatedApp.studentName},\n\nAmazing news! You have been selected for the ${updatedApp.jobTitle} position at ${updatedApp.companyName}!\n\nWe will be in touch shortly with your offer details and next steps.\n\nCongratulations!`;
      } else if (req.body.status === 'Hold') {
         body += `\nYour application is currently under review by our team. We will update you shortly.`;
      }

      if (!req.body.studentInterviewResponse) {
         sendRealEmail(updatedApp.studentEmail, subject, body);
      }
    }

    // Send email to RECRUITER if student responds to an interview
    if (req.body.studentInterviewResponse) {
      // You can send this to yourself to test it!
      const recruiterEmail = process.env.RECRUITER_EMAIL;
      
      sendRealEmail(
        recruiterEmail, 
        `Candidate Action: ${updatedApp.studentName}`, 
        `Hello Recruiter,\n\nCandidate ${updatedApp.studentName} has marked their interview for ${updatedApp.jobTitle} as: [ ${req.body.studentInterviewResponse.toUpperCase()} ].\n\n${req.body.rescheduleNote ? 'Note from Candidate: ' + req.body.rescheduleNote : 'No additional notes provided.'}\n\nPlease check the dashboard to proceed.`
      );
    }

    res.json(updatedApp);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteApplication = async (req, res) => {
  try {
    await Application.findByIdAndDelete(req.params.id);
    res.json({ message: 'Application deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication
};