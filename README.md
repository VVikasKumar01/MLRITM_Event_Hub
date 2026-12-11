# College Events Hub & Valorous 2K26 Platform

> **Centralized College Event Discovery, Registration & Management Gateway**  
> Built for Marri Laxman Reddy Institute of Technology and Management (MLRITM), Hyderabad.

---

## 🌟 Platform Overview

College Events Hub transforms the traditional single-fest site into an institutional, multi-category event registration engine. Students can explore both internal campus and external collegiate hackathons, conferences, technical paper presentations, cultural competitions, and sports tournaments.

### Core Workflow
1. **Discover:** Filter events by category, mode (Online / Offline / Hybrid), participation type (Individual / Team), or deadlines.
2. **Review Details:** Inspect complete rules, guidelines, eligibility, team limits, and organizer credentials on dedicated event detail views.
3. **Register:** Dynamic registration form auto-adapts to individual or team requirements. Real-time roll number auto-detection resolves the student's department branch (`A05` → CSE, `A66` → CSM, `A01` → Civil, etc.).
4. **Institutional Save:** Data is validated and securely stored in MongoDB with a unique reference ID (`CEH-2026-XXXXXX`).
5. **Safe Redirection:** If an external registration form is configured (e.g. Google Form or national hackathon portal), the student is presented with a clear advisory and redirected seamlessly to finish their organizer submission.
6. **Confirmation:** Email notifications containing registration receipts, team member rosters, and external form links are dispatched automatically via Nodemailer.

---

## 🚀 Key Modules & Architecture

```
valorous_2k26-main/
├── index.html                 # Main Landing Page (Featured, Categories, Deadlines)
├── events.html                # Centralized Discovery, Multi-filtering & Dynamic Modal
├── event-details.html         # Dedicated Event Profile & Registration View
├── admin.html                 # Enterprise Admin Dashboard, Analytics & CSV Export
├── Backend/
│   ├── server.js              # Modular Express App Entrypoint
│   ├── models/
│   │   ├── Event.js           # Multi-category Event Schema with Team bounds
│   │   ├── Registration.js    # Team & Individual Registration Schema
│   │   ├── Admin.js           # Admin Schema with Bcrypt Password Security
│   │   └── Setting.js         # Configurable Platform & Branch Mappings
│   ├── routes/
│   │   ├── events.js          # Event Discovery, Search, CRUD
│   │   ├── registrations.js   # Student Registration, Validation & CSV Export
│   │   ├── admin.js           # Admin Auth (Bcrypt/JWT) & Analytics
│   │   └── settings.js        # Dynamic Branch Mapping API
│   ├── middleware/
│   │   ├── auth.js            # JWT Bearer Token Verification
│   │   └── rateLimiter.js     # Rate Limiting for Submissions & Login
│   ├── utils/
│   │   ├── branchDetector.js  # Roll Number to Branch Parser
│   │   ├── safeRedirect.js    # Safe URL Protocol Validator
│   │   ├── csvExporter.js     # Excel-compatible CSV Generator (UTF-8 BOM)
│   │   └── emailService.js    # HTML Confirmation Email Dispatcher
│   ├── create-admin.js        # CLI Admin Password Provisioning Script
│   ├── seed-events.js         # Comprehensive 10-Category Event Seeder
│   └── package.json           # Dependencies
```

---

## 🛠️ Technology Stack

* **Frontend:** HTML5, CSS3 (Modern Glassmorphic Dark Design, #0A0B0F, Electric Cyan & Purple), Vanilla JavaScript.
* **Backend:** Node.js & Express.js (Modular MVC pattern).
* **Database:** MongoDB with Mongoose ODM.
* **Security:** Bcrypt.js password hashing, JWT authentication, express-rate-limit, safe URL redirection validation.
* **Notifications:** Nodemailer (Gmail SMTP).

---

## ⚙️ Quick Start Guide

### 1. Prerequisites
* Node.js v18+ installed
* MongoDB connection URI (MongoDB Atlas or local `mongodb://localhost:27017`)

### 2. Configure Environment (`Backend/.env`)
```env
JWT_SECRET=valorous2k26_super_secret_jwt_key_change_me
MONGO_URI="mongodb+srv://<user>:<password>@cluster0.mongodb.net/valorous2k26?retryWrites=true&w=majority"
PORT=5000

# Optional: Email confirmation credentials
GMAIL_USER=your_email@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
```

### 3. Install Dependencies
```powershell
cd Backend
npm install
```

### 4. Seed Admin Account & Sample Events
```powershell
# Create or update an encrypted admin account:
node create-admin.js admin admin123

# (Optional) Seed rich sample events across all 10 categories:
node seed-events.js
```

### 5. Launch the Platform
```powershell
node server.js
```
Open **`http://localhost:5000`** in your browser.

---

## 🏷️ Branch Auto-Detection Mapping

The platform automatically infers the student's branch from their university roll number based on institutional codes:

| Roll Code | Department Branch |
| :---: | :---: |
| `A05` | Computer Science & Engineering (CSE) |
| `A66` | CS — Artificial Intelligence & Machine Learning (CSM) |
| `A67` | CS — Data Science (CSD) |
| `A62` | CS — Cloud Computing (CSC) |
| `A12` | Information Technology (IT) |
| `A04` | Electronics & Communication Engineering (ECE) |
| `A02` | Electrical & Electronics Engineering (EEE) |
| `A03` | Mechanical Engineering (MECH) |
| `A01` | Civil Engineering |

*Administrators can modify or extend these mappings directly from the Admin Dashboard (`admin.html` → Branch Mapping).*

---

## 🔒 Security Measures

1. **Bcrypt Password Encryption:** Admin passwords are automatically hashed with salted bcrypt rounds.
2. **Safe URL Redirection:** External URLs are sanitized to permit only `http:` and `https:` protocols, preventing open-redirect and protocol hijacking.
3. **Duplicate Prevention:** The backend checks roll numbers and email addresses to prevent intra-team duplication and duplicate submissions for the same event.
4. **Submission Rate Limiting:** Built-in IP rate limiter throttles excessive POST requests.
5. **Strict Admin Routes:** All event mutation, registration viewing, and data export endpoints are protected by JWT middleware.

---

## 🌐 Production Deployment

* **Render / Railway:** Start command: `node Backend/server.js`. The backend automatically serves the frontend root.
* **Vercel:** Static files served from repository root; API routes proxy to Express backend.

