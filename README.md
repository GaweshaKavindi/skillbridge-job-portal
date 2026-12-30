
# SkillBridge Lanka — Job and Internship Portal

Academic group project | SLIIT | 2026

## Overview

A recruitment portal designed to connect applicants with job and internship opportunities, supporting job postings, applications and interview coordination.

## My Contribution

Epic 4 — Application Tracking, Interview Scheduling and Notifications.

My assigned scope covered:

- Application status management
- Interview scheduling
- Candidate responses
- Interview rescheduling
- Email notifications
- Application workflow documentation

## System Design

- [Application Tracking and Interview Sequence Diagram](design-artifacts/application-tracking-sequence.png)

## Source Code

### Backend

- [Application Controller](backend/controllers/applicationController.js)
- [Application Model](backend/models/Application.js)
- [Application Routes](backend/routes/applicationRoutes.js)
- [Database Configuration](backend/config/db.js)
- [Server](backend/server.js)

### Frontend

- [Application Interface](source/frontend/App.js)
- [Styles](source/frontend/App.css)

## Technologies

- React
- Node.js
- Express.js
- MongoDB
- Nodemailer

## Project Structure

Selected source files and design documentation for the application tracking and interview scheduling component. Email configuration uses environment variables.

The component depends on the wider group application for full integration.
