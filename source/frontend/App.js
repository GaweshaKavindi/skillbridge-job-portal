import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [role, setRole] = useState(null); 
  const [studentEmail, setStudentEmail] = useState('');
  const [applications, setApplications] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const [formError, setFormError] = useState('');

  const recruiterCompany = "TechNova Solutions";

  const [selectedVacancy, setSelectedVacancy] = useState(null);
  const [viewingApp, setViewingApp] = useState(null);
  const [schedulingApp, setSchedulingApp] = useState(null);
  const [rejectingApp, setRejectingApp] = useState(null);
  const [activePage, setActivePage] = useState('Tracking');
  const [activeTab, setActiveTab] = useState('All');
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [meetLink, setMeetLink] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  const [studentActiveTab, setStudentActiveTab] = useState('MyApplications');
  const [applyName, setApplyName] = useState('');
  const [applyingTo, setApplyingTo] = useState(null); 
  const [isConfirmingApply, setIsConfirmingApply] = useState(false); 
  
  const [selectedStudentCompany, setSelectedStudentCompany] = useState(null);
  const [selectedStudentJob, setSelectedStudentJob] = useState('All');

  const [studentReschedulingApp, setStudentReschedulingApp] = useState(null);
  const [rescheduleMode, setRescheduleMode] = useState('slots'); 
  const [studentChosenDate, setStudentChosenDate] = useState('');
  const [studentChosenTime, setStudentChosenTime] = useState('');
  const [unavailableReason, setUnavailableReason] = useState('');
  const [unavailableUntil, setUnavailableUntil] = useState('');

  const availableVacancies = [
    { id: 1, company: 'TechNova Solutions', title: 'Software Engineer Intern', department: 'Engineering' },
    { id: 2, company: 'TechNova Solutions', title: 'QA Engineer Intern', department: 'Quality Assurance' },
    { id: 3, company: 'GlobalFinance', title: 'Business Analyst Intern', department: 'Finance' },
    { id: 4, company: 'CreativePulse', title: 'UI/UX Designer Intern', department: 'Product Design' }
  ];

  const technovaVacancies = availableVacancies.filter(v => v.company === recruiterCompany);

  const fetchApplications = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/applications');
      const data = await response.json();
      setApplications(data);
    } catch (error) { console.error(error); }
  };

  useEffect(() => {
    fetchApplications();
    const interval = setInterval(() => { fetchApplications(); }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdate = async (id, newStatus, extraData = {}) => {
    let updateData = {};
    if (newStatus) updateData.status = newStatus;
    updateData = { ...updateData, ...extraData };

    if ((newStatus === 'Hold' || newStatus === 'Post-Interview Hold') && !extraData.lastHoldReview) {
      updateData.holdStartDate = new Date().toISOString();
      updateData.lastHoldReview = new Date().toISOString();
    }

    try {
      await fetch(`http://localhost:5000/api/applications/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      });
      setSchedulingApp(null); setRejectingApp(null); setScheduleDate(''); setScheduleTime(''); setMeetLink(''); setRejectReason('');
      setFormError('');
      fetchApplications();
    } catch (error) { console.error(error); }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to permanently delete this application?")) {
      try {
        await fetch(`http://localhost:5000/api/applications/${id}`, { method: 'DELETE' });
        setViewingApp(null); fetchApplications();
      } catch (error) { console.error(error); }
    }
  };

  const handleInitialApplySubmit = (e) => {
    e.preventDefault();
    if (!applyName.trim()) {
      return setFormError("Please enter your full name to proceed.");
    }
    setFormError('');
    setIsConfirmingApply(true); 
  };

  const handleStudentApply = async () => {
    try {
      await fetch('http://localhost:5000/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: applyName,
          studentEmail: studentEmail,
          jobTitle: applyingTo.title,
          companyName: applyingTo.company
        })
      });
      setApplyName(''); setApplyingTo(null); setIsConfirmingApply(false);
      setStudentActiveTab('MyApplications');
      setSelectedStudentCompany(applyingTo.company); 
      setSelectedStudentJob('All');
      setFormError('');
      fetchApplications(); 
    } catch (error) { console.error(error); }
  };

  const handleStudentInterviewResponse = (id, responseType) => {
    if (responseType === 'Accepted' && !window.confirm("Are you sure you want to ACCEPT this interview slot?")) return;
    if (responseType === 'Declined' && !window.confirm("WARNING: Are you sure you want to DECLINE this interview? This action cannot be undone.")) return;
    
    handleUpdate(id, null, { studentInterviewResponse: responseType });
  };

  const submitStudentReschedule = () => {
    let note = "";
    if (rescheduleMode === 'slots') {
      if (!studentChosenDate) return setFormError("Please select a date.");
      if (!studentChosenTime) return setFormError("Please select a valid time slot.");
      note = `Candidate requested to reschedule to: ${studentChosenDate} at ${studentChosenTime}`;
    } else {
      if (!unavailableReason.trim()) return setFormError("Please provide a fair reason for your unavailability.");
      if (!unavailableUntil) return setFormError("Please select the date you will be available again.");
      note = `None of the upcoming slots work. Reason: ${unavailableReason}. Available again starting: ${unavailableUntil}`;
    }
    
    if (!window.confirm("Are you sure you want to send this reschedule request to the recruiter?")) return;

    handleUpdate(studentReschedulingApp._id, null, { studentInterviewResponse: 'Reschedule Requested', rescheduleNote: note });
    setStudentReschedulingApp(null);
    setStudentChosenDate(''); setStudentChosenTime(''); setUnavailableReason(''); setUnavailableUntil('');
    setFormError('');
  };

  const getNextThreeWorkingDays = () => {
    let days = []; let d = new Date();
    while (days.length < 3) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0) days.push(d.toISOString().split('T')[0]);
    }
    return days;
  };

  const hasInterviewPassed = (interviewDateStr) => {
    if (!interviewDateStr) return false;
    try {
      const [datePart, timePart] = interviewDateStr.split(' at ');
      return new Date() > new Date(`${datePart} ${timePart}`);
    } catch (e) { return false; }
  };

  const handleDateChange = (e) => {
    const selected = new Date(e.target.value);
    if (selected.getDay() === 0) { 
      setFormError("Interviews cannot be scheduled on Sundays. Please choose another date."); 
      setScheduleDate(''); 
    } else { 
      setScheduleDate(e.target.value); 
      setScheduleTime(''); 
      setFormError(''); 
    }
  };

  const allSlots = ["08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"];
  
  const getAvailableSlots = (dateString = scheduleDate) => {
    if (!dateString) return [];
    const bookedTimes = applications.filter(app => app.status === 'Shortlisted' && app.interviewDate && app.interviewDate.startsWith(dateString)).map(app => app.interviewDate.split(' at ')[1]);
    return allSlots.map(time => ({ time, isBooked: bookedTimes.includes(time) }));
  };

  const confirmSchedule = (id) => {
    if (!scheduleDate) return setFormError("Please select an interview date.");
    if (!scheduleTime) return setFormError("Please select an available time slot.");
    if (!meetLink.trim()) return setFormError("Please provide a valid meeting link.");

    if (!window.confirm("Are you sure you want to schedule this interview and notify the candidate?")) return;

    handleUpdate(id, 'Shortlisted', { interviewDate: `${scheduleDate} at ${scheduleTime}`, meetLink, studentInterviewResponse: 'Pending', rescheduleNote: '' });
  };

  const confirmReject = (id, targetStatus) => {
    if (!rejectReason) return setFormError("Please select a valid reason from the dropdown menu.");
    if (!window.confirm(`Are you sure you want to mark this candidate as ${targetStatus}?`)) return;
    
    handleUpdate(id, targetStatus, { rejectionReason: rejectReason });
  };

  const handleHoldMore = (id, currentStatus) => { 
    if (!window.confirm("Are you sure you want to extend the hold period for this candidate?")) return;
    handleUpdate(id, currentStatus, { lastHoldReview: new Date().toISOString() }); 
  };

  const getDaysPassed = (dateString) => {
    if (!dateString) return 0;
    return Math.floor(Math.abs(new Date() - new Date(dateString)) / (1000 * 60 * 60 * 24));
  };

  const getAppliedDate = (id) => {
    if (!id) return 'Recently';
    try {
      const timestamp = id.toString().substring(0, 8);
      const date = new Date(parseInt(timestamp, 16) * 1000);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (e) {
      return 'Recently';
    }
  };

  if (!role) {
    return (
      <div className={`login-wrapper ${darkMode ? 'dark-mode' : ''}`}>
        <div className="login-card">
          <h1>Welcome to Recruit Portal</h1>
          
          
          <div className="login-divider">
            <span>For the Recruiter Portal</span>
          </div>


          <button 
            className="recruiter-login-btn full-width" 
            onClick={() => { setRole('recruiter'); setSelectedVacancy(null); }}
          >
            Recruiter Login 
          </button>

          <div className="login-divider">
            <span>For the Student Portal</span>
          </div>

          <div className="student-login-group">
            <input 
              type="email" 
              className="login-input full-width" 
              placeholder="Enter your student email..." 
              value={studentEmail} 
              onChange={(e) => setStudentEmail(e.target.value)} 
            />
            
            <button 
              className="student-login-btn full-width" 
              disabled={!studentEmail} 
              onClick={() => setRole('student')}
            >
              Enter Student Portal
            </button>
          </div>

          <div className="login-card-footer">
            <button className="theme-toggle-inline" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? '☀️ Switch to Light Mode' : '🌙 Switch to Dark Mode'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (role === 'student') {
    const myApps = applications.filter(app => app.studentEmail === studentEmail);
    const notifications = myApps.filter(app => (app.status === 'Shortlisted' && app.studentInterviewResponse === 'Pending') || app.status === 'Selected').length;
    const upcomingDays = getNextThreeWorkingDays();

    const uniqueCompanies = Array.from(new Set(myApps.map(app => app.companyName || 'Unknown Company')));

    return (
      <div className={`app-layout ${darkMode ? 'dark-mode' : ''}`}>
        <aside className="sidebar student-sidebar">
          <div className="sidebar-brand">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <h2>CandidatePortal</h2>
          </div>
          <nav className="sidebar-nav">
            <div className="nav-section-title">Menu</div>
            <button className={`nav-item ${studentActiveTab === 'MyApplications' ? 'active' : ''}`} onClick={() => { setStudentActiveTab('MyApplications'); setSelectedStudentCompany(null); }}>
              <span>My Applications</span>
              {notifications > 0 && <span className="sidebar-badge">{notifications}</span>}
            </button>
            <button className={`nav-item ${studentActiveTab === 'Apply' ? 'active' : ''}`} onClick={() => { setStudentActiveTab('Apply'); setSelectedStudentCompany(null); }}>
              <span>Job Board</span>
            </button>
          </nav>
          <div className="sidebar-footer">
            <button className="theme-toggle-btn" onClick={() => setDarkMode(!darkMode)}>{darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}</button>
            <div className="user-profile-card">
              <div className="avatar-placeholder student-avatar">{studentEmail.charAt(0).toUpperCase()}</div>
              <div className="user-details-truncate"><p className="user-name">{studentEmail}</p><p className="user-role">Candidate</p></div>
              <button className="logout-icon-btn" onClick={() => { setRole(null); setStudentEmail(''); setSelectedStudentCompany(null); setFormError(''); }} title="Logout">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              </button>
            </div>
          </div>
        </aside>

        <main className="main-content">
          
          {studentActiveTab === 'Apply' && (
            <>
              <header className="top-header">
                <div>
                  <h1>Live Job Board</h1>
                  <p>Discover opportunities and apply.</p>
                </div>
              </header>
              <div className="vacancy-grid">
                {availableVacancies.map(job => (
                  <div key={job.id} className="vacancy-card">
                    <div className="vacancy-company-row">
                      <div className="company-icon-wrap" style={{ color: 'var(--brand-secondary)' }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
                      </div>
                      <h3 style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{job.company}</h3>
                    </div>
                    <div className="vacancy-details">
                      <p className="vacancy-title-large">{job.title}</p>
                      <span className="vacancy-dept-badge">{job.department}</span>
                    </div>
                    <button className="btn shortlist full-width" onClick={() => { setApplyingTo(job); setFormError(''); setIsConfirmingApply(false); }}>Apply Now</button>
                  </div>
                ))}
              </div>
            </>
          )}

          {studentActiveTab === 'MyApplications' && selectedStudentCompany === null && (
            <>
              <header className="top-header">
                <div>
                  <h1>My Applications</h1>
                  <p>Select a company to view your active applications and statuses.</p>
                </div>
              </header>
              
              {uniqueCompanies.length === 0 ? (
                <div className="empty-state">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>
                  <p className="empty-message">You haven't applied to any jobs yet.</p>
                </div>
              ) : (
                <div className="vacancy-grid">
                  {uniqueCompanies.map(company => {
                    const appsForCompany = myApps.filter(a => (a.companyName || 'Unknown Company') === company);
                    const pendingActions = appsForCompany.filter(a => a.status === 'Shortlisted' && a.studentInterviewResponse === 'Pending').length;
                    
                    return (
                      <div key={company} className="vacancy-card" style={{ cursor: 'pointer' }} onClick={() => { setSelectedStudentCompany(company); setSelectedStudentJob('All'); }}>
                        <div className="vacancy-company-row">
                          <div className="company-icon-wrap" style={{ color: 'var(--brand-secondary)' }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
                          </div>
                          <h3 style={{ color: 'var(--text-primary)', fontWeight: '700', fontSize: '18px' }}>{company}</h3>
                        </div>
                        
                        <div className="vacancy-details">
                          <p className="vacancy-title-large" style={{ fontSize: '18px', color: 'var(--text-secondary)' }}>Candidate Workspace</p>
                          <span className="vacancy-dept-badge">{appsForCompany.length} Application{appsForCompany.length !== 1 ? 's' : ''}</span>
                        </div>

                        {pendingActions > 0 && (
                          <div className="alert-badge warning" style={{ marginBottom: '16px' }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                            Action Required: Interview!
                          </div>
                        )}
                        
                        <button className="btn shortlist full-width" style={{ marginTop: 'auto' }}>
                          Open Workspace &rarr;
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </>
          )}

          {studentActiveTab === 'MyApplications' && selectedStudentCompany !== null && (
            <div className="pipeline-view">
              <header className="top-header compact">
                <div>
                  <button className="back-link-btn" onClick={() => { setSelectedStudentCompany(null); setSelectedStudentJob('All'); }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                    Back to Companies
                  </button>
                  <h1>{selectedStudentCompany}</h1>
                  <p>Your active applications for this organization.</p>
                </div>
              </header>

              {(() => {
                const appsForThisCompany = myApps.filter(a => (a.companyName || 'Unknown Company') === selectedStudentCompany);
                const uniqueJobsInCompany = Array.from(new Set(appsForThisCompany.map(app => app.jobTitle)));
                
                const displayedApps = selectedStudentJob === 'All' 
                  ? appsForThisCompany 
                  : appsForThisCompany.filter(app => app.jobTitle === selectedStudentJob);

                return (
                  <>
                    <div className="tabs">
                      <button 
                        className={`tab ${selectedStudentJob === 'All' ? 'active' : ''}`} 
                        onClick={() => setSelectedStudentJob('All')}
                      >
                        All Roles
                      </button>
                      {uniqueJobsInCompany.map(job => (
                        <button 
                          key={job} 
                          className={`tab ${selectedStudentJob === job ? 'active' : ''}`} 
                          onClick={() => setSelectedStudentJob(job)}
                        >
                          {job}
                        </button>
                      ))}
                    </div>

                    <div className="card-container">
                      {displayedApps.length === 0 ? (
                        <div className="empty-state">
                          <p className="empty-message">No applications found.</p>
                        </div>
                      ) : (
                        displayedApps.map(app => {
                          let displayStatus = app.status;
                          if (app.status === 'Shortlisted' && hasInterviewPassed(app.interviewDate)) {
                            displayStatus = 'Interviewed';
                          }

                          return (
                            <div key={app._id} className={`application-card status-card-${displayStatus.toLowerCase().replace(/\s+/g, '-')}`}>
                              
                              {app.status === 'Selected' && <div className="alert-badge success"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> CONGRATULATIONS! You have been selected!</div>}
                              {app.status === 'Shortlisted' && app.studentInterviewResponse === 'Pending' && <div className="alert-badge warning"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg> ACTION REQUIRED: Interview invitation pending.</div>}

                              <div className="card-top-row" style={{marginBottom: 0, alignItems: 'center'}}>
                                
                                <div style={{ display: 'flex', gap: '40px', alignItems: 'center' }}>
                                  {selectedStudentJob === 'All' && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                      <span className="grid-label" style={{fontSize: '11px', color: 'var(--brand-primary)'}}>Position Applied</span>
                                      <h2 style={{fontSize: '18px', margin: 0, color: 'var(--text-primary)'}}>{app.jobTitle}</h2>
                                    </div>
                                  )}
                                  
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <span className="grid-label" style={{fontSize: '11px', color: 'var(--brand-primary)'}}>Applied On</span>
                                    <h2 style={{fontSize: '15px', margin: 0, color: 'var(--text-secondary)'}}>{getAppliedDate(app._id)}</h2>
                                  </div>
                                </div>
                                
                                <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                                  <span className="grid-label" style={{fontSize: '11px', color: 'var(--text-secondary)'}}>Current Status</span>
                                  <span className={`status-badge status-${displayStatus.toLowerCase().replace(/\s+/g, '-')}`}>
                                    {displayStatus}
                                  </span>
                                </div>
                              </div>

                              {(app.rejectionReason || app.interviewDate) && <div className="divider-subtle" style={{marginTop: '15px'}} />}

                              {app.rejectionReason && (
                                <div className="info-box danger mt-15">
                                  <p className="info-box-title">Feedback from Recruiter:</p>
                                  <p>{app.rejectionReason}</p>
                                </div>
                              )}

                              {app.interviewDate && (
                                <div className="interview-box mt-15">
                                  <div className="interview-header">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                                    <span>Scheduled Interview</span>
                                  </div>
                                  <div className="interview-body">
                                    <p><strong>Date & Time:</strong> {app.interviewDate}</p>
                                    <p><strong>Meeting Link:</strong> <a href={app.meetLink} target="_blank" rel="noreferrer" className="text-link">Join Meeting Here</a></p>
                                    <p className="mt-10">
                                      <strong>Your Response:</strong> 
                                      <span className={`response-status ${(app.studentInterviewResponse === 'Accepted' || app.studentInterviewResponse === 'Reschedule Approved') ? 'text-success' : ''}`}> {app.studentInterviewResponse}</span>
                                    </p>
                                    
                                    {app.studentInterviewResponse === 'Pending' && (
                                      <div className="action-buttons mt-10">
                                        <button className="btn success" onClick={() => handleStudentInterviewResponse(app._id, 'Accepted')}>Accept</button>
                                        <button className="btn outline" onClick={() => { setStudentReschedulingApp(app); setFormError(''); }}>Reschedule</button>
                                        <button className="btn danger" onClick={() => handleStudentInterviewResponse(app._id, 'Declined')}>Decline</button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {applyingTo && (
            <div className="modal-backdrop" onClick={() => { setApplyingTo(null); setFormError(''); setIsConfirmingApply(false); }}>
              <div className="modal-card" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <h2>Apply: {applyingTo.title}</h2>
                  <button className="close-modal-btn" onClick={() => { setApplyingTo(null); setFormError(''); setIsConfirmingApply(false); }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                  </button>
                </div>
                
                {!isConfirmingApply ? (
                  <form onSubmit={handleInitialApplySubmit} className="modal-body">
                    <div className="form-group"><label>Company:</label><input disabled className="styled-input disabled" value={applyingTo.company} /></div>
                    <div className="form-group"><label>Contact Email:</label><input disabled className="styled-input disabled" value={studentEmail} /></div>
                    <div className="form-group"><label>Your Full Name:</label><input type="text" className="styled-input" placeholder="e.g. Kasun Silva" value={applyName} onChange={(e) => { setApplyName(e.target.value); setFormError(''); }} /></div>
                    
                    {formError && (
                      <div className="validation-error">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                        {formError}
                      </div>
                    )}

                    <div className="modal-actions"><button type="submit" className="btn shortlist full-width">Continue to Confirmation</button></div>
                  </form>
                ) : (
                  <div className="modal-body" style={{textAlign: 'center', padding: '40px 20px'}}>
                    <div style={{backgroundColor: '#e0f2fe', color: '#0284c7', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto'}}>
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    </div>
                    <h3 style={{fontSize: '20px', marginBottom: '10px', color: 'var(--text-primary)'}}>Ready to Apply?</h3>
                    <p style={{color: 'var(--text-secondary)', marginBottom: '30px', lineHeight: '1.6'}}>
                      You are about to submit your application as <strong>{applyName}</strong> for the <strong>{applyingTo.title}</strong> role at <strong>{applyingTo.company}</strong>.
                    </p>
                    <div style={{display: 'flex', gap: '12px', justifyContent: 'center'}}>
                      <button type="button" className="btn outline full-width" onClick={() => setIsConfirmingApply(false)}>Go Back</button>
                      <button type="button" className="btn shortlist full-width" onClick={handleStudentApply}>Yes, Submit Application</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {studentReschedulingApp && (
            <div className="modal-backdrop" onClick={() => { setStudentReschedulingApp(null); setFormError(''); }}>
              <div className="modal-card" onClick={e => e.stopPropagation()}>
                <div className="modal-header"><h2>Reschedule Interview</h2><button className="close-modal-btn" onClick={() => { setStudentReschedulingApp(null); setFormError(''); }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button></div>
                <div className="modal-body">
                  <p className="text-muted">Select an upcoming available slot, or let the recruiter know your availability.</p>
                  
                  <div className="segmented-control">
                    <button type="button" className={rescheduleMode === 'slots' ? 'active' : ''} onClick={() => { setRescheduleMode('slots'); setFormError(''); }}>Select Next 3 Days</button>
                    <button type="button" className={rescheduleMode === 'reason' ? 'active' : ''} onClick={() => { setRescheduleMode('reason'); setFormError(''); }}>None work</button>
                  </div>

                  {rescheduleMode === 'slots' ? (
                    <div className="form-group">
                      <label>Select a Date:</label>
                      <select className="styled-input" value={studentChosenDate} onChange={(e) => {setStudentChosenDate(e.target.value); setStudentChosenTime(''); setFormError(''); }}>
                        <option value="">-- Choose Date --</option>
                        {upcomingDays.map(day => <option key={day} value={day}>{day}</option>)}
                      </select>
                      {studentChosenDate && (
                        <div className="time-grid mt-10">
                          {getAvailableSlots(studentChosenDate).map(slot => (
                            <button 
                              type="button" 
                              key={slot.time} 
                              className={`time-slot ${slot.isBooked ? 'booked' : ''} ${studentChosenTime === slot.time ? 'selected' : ''}`} 
                              onClick={() => {
                                if (slot.isBooked) {
                                  setFormError("This time slot is already booked. Please choose another.");
                                } else {
                                  setStudentChosenTime(slot.time);
                                  setFormError('');
                                }
                              }}
                            >
                              {slot.time}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="form-group"><label>Fair Reason for Unavailability:</label><input type="text" className="styled-input" placeholder="e.g. University Exams" value={unavailableReason} onChange={(e) => { setUnavailableReason(e.target.value); setFormError(''); }} /></div>
                      <div className="form-group"><label>I will be available starting from:</label><input type="date" className="styled-input" value={unavailableUntil} onChange={(e) => { setUnavailableUntil(e.target.value); setFormError(''); }} min={upcomingDays[2]} /></div>
                    </>
                  )}
                  
                  {formError && (
                    <div className="validation-error">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                      {formError}
                    </div>
                  )}

                  <div className="modal-actions">
                    <button className="btn outline" onClick={() => { setStudentReschedulingApp(null); setFormError(''); }}>Cancel</button>
                    <button className="btn shortlist" onClick={submitStudentReschedule}>Send Request</button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    );
  }

  const companyApps = applications.filter(app => app.companyName === recruiterCompany || !app.companyName);
  const currentCategoryApps = selectedVacancy ? companyApps.filter(app => app.jobTitle === selectedVacancy) : companyApps;
  
  let filteredApplications = currentCategoryApps.filter(app => {
    const isInterviewPassed = app.status === 'Shortlisted' && hasInterviewPassed(app.interviewDate);
    const trackingStatuses = ['Applied', 'Hold', 'Shortlisted', 'Rejected'];
    const postStatuses = ['Interviewed', 'Post-Interview Hold', 'Selected', 'Not Selected'];
    if (isInterviewPassed) {
      if (activePage === 'PostInterview') { if (activeTab === 'All' || activeTab === 'Interviewed') return true; }
      return false;
    }
    if (activePage === 'Tracking') {
      if (activeTab === 'All') return trackingStatuses.includes(app.status);
      return app.status === activeTab;
    } else {
      if (activeTab === 'All') return postStatuses.includes(app.status);
      return app.status === activeTab;
    }
  });

  if (activeTab === 'Hold' || activeTab === 'Post-Interview Hold' || activeTab === 'All') {
    filteredApplications.sort((a, b) => {
      const aIsHold = a.status.includes('Hold');
      const bIsHold = b.status.includes('Hold');
      if (!aIsHold || !bIsHold) return 0;
      return getDaysPassed(b.holdStartDate) - getDaysPassed(a.holdStartDate);
    });
  }

  const activeAppDetails = applications.find(app => app._id === viewingApp);

  return (
    <div className={`app-layout ${darkMode ? 'dark-mode' : ''}`}>
      <aside className="sidebar recruiter-sidebar">
        <div className="sidebar-brand">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
          <div>
            <h2>RecruitPortal</h2>
            <p className="company-subtitle">{recruiterCompany}</p>
          </div>
        </div>
        
        <nav className="sidebar-nav">
          <div className="nav-section-title">Overview</div>
          <button className={`nav-item ${selectedVacancy === null ? 'active' : ''}`} onClick={() => { setSelectedVacancy(null); setViewingApp(null); }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
            <span>Vacancy Categories</span>
          </button>
          
          <div className="nav-section-title mt-10">Active Pipelines</div>
          {technovaVacancies.map(vac => {
            const count = companyApps.filter(a => a.jobTitle === vac.title).length;
            return (
              <button key={vac.id} className={`nav-item ${selectedVacancy === vac.title ? 'active' : ''}`} onClick={() => { setSelectedVacancy(vac.title); setViewingApp(null); setActiveTab('All'); }}>
                <span>{vac.title}</span>
                <span className="sidebar-badge-neutral">{count}</span>
              </button>
            );
          })}
        </nav>
        
        <div className="sidebar-footer">
          <button className="theme-toggle-btn" onClick={() => setDarkMode(!darkMode)}>{darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}</button>
          <div className="user-profile-card">
            <div className="avatar-placeholder">R</div>
            <div className="user-details-truncate"><p className="user-name">Recruiter</p><p className="user-role">{recruiterCompany}</p></div>
            <button className="logout-icon-btn" onClick={() => setRole(null)} title="Switch Role">
               <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        {selectedVacancy === null ? (
          <div>
            <header className="top-header">
              <div>
                <h1>Vacancy Hub</h1>
               
              </div>
            </header>
            <div className="category-grid">
              {technovaVacancies.map(vac => {
                const appsForThis = companyApps.filter(a => a.jobTitle === vac.title);
                return (
                  <div key={vac.id} className="category-card" onClick={() => { setSelectedVacancy(vac.title); setActiveTab('All'); }}>
                    <div className="category-header">
                      <span className="category-dept">{vac.department}</span>
                      <span className="category-total-badge">{appsForThis.length} Candidates</span>
                    </div>
                    <h2 className="category-title">{vac.title}</h2>
                    <div className="category-metrics">
                      <div className="metric-item"><span className="metric-val">{appsForThis.filter(a => a.status === 'Applied').length}</span><span className="metric-lbl">Applied</span></div>
                      <div className="metric-item"><span className="metric-val">{appsForThis.filter(a => a.status === 'Shortlisted').length}</span><span className="metric-lbl">Shortlisted</span></div>
                      <div className="metric-item"><span className="metric-val">{appsForThis.filter(a => a.status === 'Selected').length}</span><span className="metric-lbl">Selected</span></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="pipeline-view">
            <header className="top-header compact">
              <div>
                <button className="back-link-btn" onClick={() => setSelectedVacancy(null)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                  Back to Hub
                </button>
                <h1>{selectedVacancy}</h1>
                <p>Candidate Evaluation Pipeline</p>
              </div>
            </header>

            <div className="pill-nav-container">
              <button className={`pill-nav-btn process-btn ${activePage === 'Tracking' ? 'active' : ''}`} onClick={() => { setActivePage('Tracking'); setActiveTab('All'); }}>Application Process</button>
              <button className={`pill-nav-btn decision-btn ${activePage === 'PostInterview' ? 'active' : ''}`} onClick={() => { setActivePage('PostInterview'); setActiveTab('All'); }}>Post-Interview Decisions</button>
            </div>

            <div className="tabs">
              {activePage === 'Tracking' ? (
                <><button className={`tab ${activeTab === 'All' ? 'active' : ''}`} onClick={() => setActiveTab('All')}>All</button><button className={`tab ${activeTab === 'Applied' ? 'active' : ''}`} onClick={() => setActiveTab('Applied')}>Applied</button><button className={`tab ${activeTab === 'Hold' ? 'active' : ''}`} onClick={() => setActiveTab('Hold')}>Hold</button><button className={`tab ${activeTab === 'Shortlisted' ? 'active' : ''}`} onClick={() => setActiveTab('Shortlisted')}>Shortlisted</button><button className={`tab ${activeTab === 'Rejected' ? 'active' : ''}`} onClick={() => setActiveTab('Rejected')}>Rejected</button></>
              ) : (
                <><button className={`tab ${activeTab === 'All' ? 'active' : ''}`} onClick={() => setActiveTab('All')}>All</button><button className={`tab ${activeTab === 'Post-Interview Hold' ? 'active' : ''}`} onClick={() => setActiveTab('Post-Interview Hold')}>Hold</button><button className={`tab ${activeTab === 'Selected' ? 'active' : ''}`} onClick={() => setActiveTab('Selected')}>Selected</button><button className={`tab ${activeTab === 'Not Selected' ? 'active' : ''}`} onClick={() => setActiveTab('Not Selected')}>Not Selected</button></>
              )}
            </div>

            <div className="card-container">
              {filteredApplications.length === 0 ? (
                <div className="empty-state">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
                  <p className="empty-message">No candidates found in this stage.</p>
                </div>
              ) : (
                filteredApplications.map(app => {
                  const isInterviewPassed = app.status === 'Shortlisted' && hasInterviewPassed(app.interviewDate);
                  const displayStatus = isInterviewPassed ? 'Interviewed' : app.status;
                  const isHoldState = displayStatus === 'Hold' || displayStatus === 'Post-Interview Hold';
                  const isCritical = isHoldState && getDaysPassed(app.holdStartDate) >= 12;
                  const needsReview = isHoldState && getDaysPassed(app.lastHoldReview) >= 3 && !isCritical;
                  const needsReschedule = app.studentInterviewResponse === 'Reschedule Requested';

                  return (
                    <div key={app._id} className={`application-card status-card-${displayStatus.toLowerCase().replace(/\s+/g, '-')} ${isCritical || needsReschedule ? 'critical-border' : ''}`}>
                      {needsReschedule && <div className="alert-badge critical"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg> Reschedule Requested!</div>}
                      {isCritical && !needsReschedule && <div className="alert-badge critical">CRITICAL: 14-Day Limit Approaching</div>}
                      {needsReview && <div className="alert-badge warning">Reminder: Needs Review</div>}

                      <div className="data-column-grid">
                        <div className="grid-column">
                          <span className="grid-label">Candidate Name</span>
                          <span className="grid-value font-bold">{app.studentName}</span>
                        </div>
                        <div className="grid-column">
                          <span className="grid-label">Details</span>
                          <span className="grid-value text-muted" style={{fontSize: '13px'}}>
                            {app.jobTitle}<br/>{app.studentEmail}
                          </span>
                        </div>
                        <div className="grid-column">
                          <span className="grid-label">Current Status</span>
                          <div>
                            <span className={`status-badge status-${displayStatus.toLowerCase().replace(/\s+/g, '-')}`}>
                              {displayStatus}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="divider-subtle" />
                      
                      <div className="card-actions-row" style={{marginTop: 0, borderTop: 'none', paddingTop: 0}}>
                        <button className="btn outline full-width" onClick={() => { setViewingApp(app._id); setFormError(''); }}>Review Application</button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeAppDetails && (
          <div className="modal-backdrop" onClick={() => { setViewingApp(null); setSchedulingApp(null); setRejectingApp(null); setFormError(''); }}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <h2>{activeAppDetails.studentName}</h2>
                  <p className="modal-subtitle">{activeAppDetails.jobTitle} • <a href={`mailto:${activeAppDetails.studentEmail}`} className="text-link">{activeAppDetails.studentEmail}</a></p>
                </div>
                <button className="close-modal-btn" onClick={() => { setViewingApp(null); setSchedulingApp(null); setRejectingApp(null); setFormError(''); }}>
                   <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>

              <div className="modal-body">
                <div className="document-placeholder"><p>Applicant Form / Resume Document View</p></div>

                {activeAppDetails.interviewDate && (
                  <div className="interview-box mt-15">
                    <div className="interview-header">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                      <span>Scheduled Interview</span>
                    </div>
                    <div className="interview-body">
                      <p><strong>Date & Time:</strong> {activeAppDetails.interviewDate}</p>
                      <p><strong>Status:</strong> <span className={`response-status ${(activeAppDetails.studentInterviewResponse === 'Accepted' || activeAppDetails.studentInterviewResponse === 'Reschedule Approved') ? 'text-success' : ''}`}>{activeAppDetails.studentInterviewResponse}</span></p>
                      
                      {activeAppDetails.rescheduleNote && (
                        <div className="info-box danger mt-10">
                          <p className="info-box-title">Candidate Note:</p>
                          <p>{activeAppDetails.rescheduleNote}</p>
                          
                          {role === 'recruiter' && activePage === 'Tracking' && activeAppDetails.rescheduleNote.startsWith('Candidate requested to reschedule to:') && (
                            <button 
                              className="btn shortlist mt-10" 
                              onClick={() => {
                                if (!window.confirm("Are you sure you want to approve the candidate's newly requested time?")) return;
                                const newTime = activeAppDetails.rescheduleNote.replace('Candidate requested to reschedule to:', '').trim();
                                handleUpdate(activeAppDetails._id, 'Shortlisted', { 
                                  interviewDate: newTime, studentInterviewResponse: 'Reschedule Approved', rescheduleNote: '' 
                                });
                              }}
                            >
                              Approve Suggested Time
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeAppDetails.rejectionReason && (<div className="info-box danger mt-15"><p className="info-box-title">Feedback Given:</p><p>{activeAppDetails.rejectionReason}</p></div>)}

                {!schedulingApp && !rejectingApp && (
                  <div className="action-buttons modal-actions">
                    {activePage === 'Tracking' && !(activeAppDetails.status === 'Shortlisted' && hasInterviewPassed(activeAppDetails.interviewDate)) && (
                      <>
                        {(activeAppDetails.status === 'Applied' || activeAppDetails.status === 'Hold') && (
                          <>{activeAppDetails.status === 'Hold' ? <button className="btn hold" onClick={() => handleHoldMore(activeAppDetails._id, 'Hold')}>Hold More</button> : <button className="btn hold" onClick={() => { if(window.confirm("Are you sure you want to place this candidate on Hold?")) handleUpdate(activeAppDetails._id, 'Hold') }}>Hold</button>}<button className="btn danger" onClick={() => { setRejectingApp(activeAppDetails._id); setFormError(''); }}>Reject</button><button className="btn shortlist" onClick={() => { setSchedulingApp(activeAppDetails._id); setFormError(''); }}>Shortlist</button></>
                        )}
                        {activeAppDetails.status === 'Shortlisted' && activeAppDetails.studentInterviewResponse === 'Reschedule Requested' && (
                          <button className="btn hold" onClick={() => { setSchedulingApp(activeAppDetails._id); setFormError(''); }}>Send New Time</button>
                        )}
                        {(activeAppDetails.status === 'Shortlisted' || activeAppDetails.status === 'Rejected') && (
                          <button className="btn outline" onClick={() => handleDelete(activeAppDetails._id)}>Delete Record</button>
                        )}
                      </>
                    )}
                    {(activePage === 'PostInterview' || (activeAppDetails.status === 'Shortlisted' && hasInterviewPassed(activeAppDetails.interviewDate))) && (
                      <>
                        {(((activeAppDetails.status === 'Shortlisted' && hasInterviewPassed(activeAppDetails.interviewDate)) || activeAppDetails.status === 'Interviewed') || activeAppDetails.status === 'Post-Interview Hold') && (
                          <>{activeAppDetails.status === 'Post-Interview Hold' ? <button className="btn hold" onClick={() => handleHoldMore(activeAppDetails._id, 'Post-Interview Hold')}>Hold More</button> : <button className="btn hold" onClick={() => { if(window.confirm("Are you sure you want to place this candidate on Post-Interview Hold?")) handleUpdate(activeAppDetails._id, 'Post-Interview Hold') }}>Hold</button>}<button className="btn danger" onClick={() => { setRejectingApp(activeAppDetails._id); setFormError(''); }}>Not Selected</button><button className="btn success" onClick={() => { if(window.confirm("🎉 Are you sure you want to officially SELECT this candidate?")) handleUpdate(activeAppDetails._id, 'Selected') }}>Select Candidate</button></>
                        )}
                        {(activeAppDetails.status === 'Selected' || activeAppDetails.status === 'Not Selected') && (
                          <button className="btn outline" onClick={() => handleDelete(activeAppDetails._id)}>Delete Record</button>
                        )}
                      </>
                    )}
                  </div>
                )}

                {rejectingApp === activeAppDetails._id && (
                  <div className="form-container">
                    <h3 className="form-title">Reject / Not Select</h3>
                    <div className="form-group">
                      <select className="styled-input" value={rejectReason} onChange={(e) => { setRejectReason(e.target.value); setFormError(''); }}>
                        <option value="">-- Select a reason --</option>
                        <option value="Does not meet qualifications.">Does not meet qualifications.</option>
                        <option value="Selected another candidate.">Selected another candidate.</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {formError && (
                      <div className="validation-error">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                        {formError}
                      </div>
                    )}

                    <div className="action-buttons mt-15">
                      <button className="btn outline" onClick={() => { setRejectingApp(null); setFormError(''); }}>Cancel</button>
                      <button className="btn danger" onClick={() => confirmReject(activeAppDetails._id, activePage === 'PostInterview' || hasInterviewPassed(activeAppDetails.interviewDate) ? 'Not Selected' : 'Rejected')}>Confirm</button>
                    </div>
                  </div>
                )}

                {schedulingApp === activeAppDetails._id && (
                  <div className="form-container">
                    <h3 className="form-title">Schedule Interview Slot</h3>
                    <div className="form-group">
                      <input type="date" className="styled-input" value={scheduleDate} onChange={handleDateChange} min={new Date().toISOString().split('T')[0]} />
                    </div>
                    {scheduleDate && (
                      <div className="time-grid mt-10 mb-15">
                        {getAvailableSlots().map(slot => (
                          <button 
                            type="button" 
                            key={slot.time} 
                            className={`time-slot ${slot.isBooked ? 'booked' : ''} ${scheduleTime === slot.time ? 'selected' : ''}`} 
                            onClick={() => {
                              if (slot.isBooked) {
                                setFormError("This time slot is already booked. Please select a different time.");
                              } else {
                                setScheduleTime(slot.time);
                                setFormError('');
                              }
                            }}
                          >
                            {slot.time}
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="form-group">
                      <input type="url" className="styled-input" placeholder="Paste Meeting Link (e.g. Google Meet)" value={meetLink} onChange={(e) => { setMeetLink(e.target.value); setFormError(''); }} />
                    </div>

                    {formError && (
                      <div className="validation-error">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                        {formError}
                      </div>
                    )}

                    <div className="action-buttons mt-15">
                      <button className="btn outline" onClick={() => { setSchedulingApp(null); setFormError(''); }}>Cancel</button>
                      <button className="btn shortlist" onClick={() => confirmSchedule(activeAppDetails._id)}>Confirm & Send</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;