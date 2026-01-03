# 📂 Complete File Directory

## 🎯 Quick Navigation

**Want to start?** → Run `UPDATE_IP.ps1` then `START.ps1`

**Need help?** → Read `GET_STARTED.md`

**API not working?** → Check `mobile/src/services/api.js` line 5

---

## 📁 Root Directory

```
d:\Mobile\Review\
│
├── 📄 INDEX.md                    ← Main overview (START HERE)
├── 📄 README.md                   ← Full documentation
├── 📄 GET_STARTED.md             ← 3-step setup guide ⭐
├── 📄 QUICKSTART.md              ← Fast terminal setup
├── 📄 PROJECT_COMPLETE.md        ← Project summary & credentials
├── 📄 CHECKLIST.md               ← All 120+ features listed
├── 📄 STRUCTURE.md               ← Technical architecture
├── 📄 DIRECTORY.md               ← This file
│
├── 🔧 UPDATE_IP.ps1              ← Auto-configure API URL (RUN FIRST!)
├── 🚀 START.ps1                  ← One-click launcher
│
├── 📂 backend/                   ← Node.js + Express Backend
│   ├── 📂 models/               ← Mongoose Models (5 files)
│   │   ├── User.js             ← Users with roles
│   │   ├── StudentGroup.js     ← Project groups
│   │   ├── Review.js           ← Review sessions
│   │   ├── Mark.js             ← Marks with auto-calc
│   │   └── AuditLog.js         ← Activity tracking
│   │
│   ├── 📂 routes/              ← API Routes (5 files)
│   │   ├── authRoutes.js       ← Login & auth
│   │   ├── adminRoutes.js      ← Admin operations
│   │   ├── reviewerRoutes.js   ← Reviewer operations
│   │   ├── studentRoutes.js    ← Student operations
│   │   └── supervisorRoutes.js ← Supervisor operations
│   │
│   ├── 📂 middleware/
│   │   └── auth.js             ← JWT auth & authorization
│   │
│   ├── 📄 server.js            ← Express server setup
│   ├── 📄 seedData.js          ← Dummy data generator
│   ├── 📄 package.json         ← Dependencies
│   ├── 📄 .env                 ← Config (MongoDB, JWT secret, Port)
│   ├── 📄 .gitignore
│   └── 🚀 start.ps1            ← Backend launcher
│
└── 📂 mobile/                   ← React Native Mobile App
    ├── 📂 src/
    │   ├── 📂 screens/         ← UI Screens (13 components)
    │   │   │
    │   │   ├── 📄 LoginScreen.js           ← Login with test buttons
    │   │   │
    │   │   ├── 📂 admin/                   ← Admin Screens (6 files)
    │   │   │   ├── AdminDashboard.js       ← Stats dashboard
    │   │   │   ├── ManageGroups.js         ← View all groups
    │   │   │   ├── AddGroup.js             ← Create new group
    │   │   │   ├── ManageUsers.js          ← View users by role
    │   │   │   ├── AddUser.js              ← Create new user
    │   │   │   └── Reports.js              ← Analytics & charts
    │   │   │
    │   │   ├── 📂 reviewer/                ← Reviewer Screens (3 files)
    │   │   │   ├── ReviewerDashboard.js    ← Assigned groups
    │   │   │   ├── GroupDetails.js         ← Group info
    │   │   │   └── MarkEntry.js            ← Mark entry form ⭐
    │   │   │
    │   │   ├── 📂 student/                 ← Student Screens (2 files)
    │   │   │   ├── StudentDashboard.js     ← View marks
    │   │   │   └── ViewMarks.js            ← Detailed view
    │   │   │
    │   │   └── 📂 supervisor/              ← Supervisor Screens (1 file)
    │   │       └── SupervisorDashboard.js  ← Supervised groups
    │   │
    │   ├── 📂 navigation/
    │   │   └── AppNavigator.js    ← Navigation setup (tabs & stacks)
    │   │
    │   ├── 📂 context/
    │   │   └── AuthContext.js     ← Global auth state
    │   │
    │   └── 📂 services/
    │       └── api.js             ← API functions ⚠️ UPDATE IP HERE
    │
    ├── 📄 App.js                  ← Root component
    ├── 📄 index.js                ← Entry point
    ├── 📄 app.json                ← App config
    ├── 📄 package.json            ← Dependencies
    ├── 📄 babel.config.js         ← Babel config
    ├── 📄 react-native.config.js  ← RN config
    ├── 📄 .gitignore
    └── 🚀 start.ps1               ← Mobile launcher
```

---

## 🎯 Key Files to Know

### Must Configure

| File                         | What to do                 | Priority    |
| ---------------------------- | -------------------------- | ----------- |
| `mobile/src/services/api.js` | Update line 5 with your IP | 🔴 CRITICAL |

**Easy way:** Just run `UPDATE_IP.ps1` - it does it automatically!

### Must Run (In Order)

| File                | Purpose              | When   |
| ------------------- | -------------------- | ------ |
| `UPDATE_IP.ps1`     | Configure API URL    | FIRST  |
| `backend/start.ps1` | Start backend server | SECOND |
| `mobile/start.ps1`  | Start mobile app     | THIRD  |

**Or use:** `START.ps1` to run all at once!

### Must Read

| File                  | Purpose            | Who              |
| --------------------- | ------------------ | ---------------- |
| `GET_STARTED.md`      | Quick 3-step setup | Everyone         |
| `QUICKSTART.md`       | Detailed setup     | Developers       |
| `PROJECT_COMPLETE.md` | Test credentials   | Testers          |
| `CHECKLIST.md`        | Features list      | Project managers |

---

## 📊 File Count Summary

| Category          | Count | Description                        |
| ----------------- | ----- | ---------------------------------- |
| **Backend Files** | 14    | Server, models, routes, middleware |
| **Mobile Files**  | 26    | Screens, navigation, services      |
| **Documentation** | 8     | Guides, READMEs, checklists        |
| **Scripts**       | 4     | PowerShell launchers               |
| **Total Files**   | 52    | Complete project                   |

---

## 🗂️ Files by Purpose

### 🚀 Startup Files (Run These)

```
UPDATE_IP.ps1              ← Run FIRST (configures IP)
START.ps1                  ← Master launcher
backend/start.ps1          ← Backend only
mobile/start.ps1           ← Mobile only
```

### 📖 Documentation (Read These)

```
INDEX.md                   ← Overview
GET_STARTED.md            ← Beginner guide ⭐
QUICKSTART.md             ← Setup guide
README.md                 ← Full docs
PROJECT_COMPLETE.md       ← Summary
CHECKLIST.md              ← Features
STRUCTURE.md              ← Architecture
DIRECTORY.md              ← This file
```

### 🔧 Configuration (Check These)

```
backend/.env              ← Backend config
mobile/src/services/api.js ← API URL (line 5) ⚠️
backend/package.json      ← Backend dependencies
mobile/package.json       ← Mobile dependencies
```

### 🗄️ Backend Core (Backend Logic)

```
backend/server.js         ← Main server
backend/seedData.js       ← Creates dummy data
backend/models/*.js       ← Database schemas
backend/routes/*.js       ← API endpoints
backend/middleware/auth.js ← Security
```

### 📱 Mobile Core (App Logic)

```
mobile/App.js             ← Root component
mobile/index.js           ← Entry point
src/navigation/AppNavigator.js ← Navigation
src/context/AuthContext.js     ← Auth state
src/services/api.js            ← API calls
src/screens/**/*.js            ← UI screens
```

---

## 🎯 Where to Find Things

### Looking for test credentials?

→ `PROJECT_COMPLETE.md` or `GET_STARTED.md`

### Need to change API URL?

→ `mobile/src/services/api.js` line 5
→ Or just run `UPDATE_IP.ps1`

### Want to reset database?

→ Run `cd backend && npm run seed`

### Want to add a new user?

→ Login as Admin → Users tab → Add User

### Want to see all features?

→ `CHECKLIST.md` (120+ items)

### Need API documentation?

→ `STRUCTURE.md` or `README.md`

### App not connecting to backend?

→ Check `mobile/src/services/api.js` line 5
→ Ensure backend is running
→ Run `UPDATE_IP.ps1` again

---

## 🔍 Quick File Finder

| I want to...          | Go to this file...                         |
| --------------------- | ------------------------------------------ |
| Start the app         | `START.ps1` or `GET_STARTED.md`            |
| Change database       | `backend/.env`                             |
| Add a new screen      | `mobile/src/screens/`                      |
| Modify marks criteria | `backend/models/Mark.js`                   |
| Change mark limits    | `mobile/src/screens/reviewer/MarkEntry.js` |
| Add new API route     | `backend/routes/`                          |
| Change login logic    | `backend/routes/authRoutes.js`             |
| Modify navigation     | `mobile/src/navigation/AppNavigator.js`    |
| Add test data         | `backend/seedData.js`                      |
| Change UI theme       | Use React Native Paper theme               |

---

## 📏 Line Count (Approximate)

```
Backend:         ~1,500 lines
Mobile:          ~2,000 lines
Documentation:   ~1,500 lines
Scripts:         ~300 lines
----------------------
Total:           ~5,300 lines
```

---

## 🎨 Screen Files Map

```
LoginScreen.js                  → Initial login

Admin Flow:
  AdminDashboard.js             → Main admin view
  ├── ManageGroups.js           → List groups
  │   └── AddGroup.js           → Create group
  ├── ManageUsers.js            → List users
  │   └── AddUser.js            → Create user
  └── Reports.js                → Analytics

Reviewer Flow:
  ReviewerDashboard.js          → List assigned groups
  └── GroupDetails.js           → Group info + reviews
      └── MarkEntry.js          → Enter marks ⭐

Student Flow:
  StudentDashboard.js           → View all marks
  └── ViewMarks.js              → Detailed view

Supervisor Flow:
  SupervisorDashboard.js        → List supervised groups
  └── GroupDetails.js           → (shared with reviewer)
      └── MarkEntry.js          → (shared with reviewer)
```

---

## 🔄 Data Flow

```
User Login
  ↓
LoginScreen.js
  ↓
api.js → /api/auth/login
  ↓
authRoutes.js (backend)
  ↓
JWT Token returned
  ↓
Saved in AsyncStorage
  ↓
Navigate to role-based dashboard
  ↓
[Admin/Reviewer/Student/Supervisor Dashboard]
```

---

## 💾 Database Files

Location: MongoDB (local)
Database name: `sprmms`

Collections:

- `users` - All user accounts
- `studentgroups` - Project groups
- `reviews` - Review sessions
- `marks` - Submitted marks
- `auditlogs` - Activity history

To view: Use MongoDB Compass or Mongo shell

---

## 🎯 Most Important Files (Top 10)

1. `GET_STARTED.md` - **Start here!**
2. `UPDATE_IP.ps1` - Configure IP
3. `START.ps1` - Launch everything
4. `mobile/src/services/api.js` - API configuration
5. `backend/server.js` - Backend entry
6. `backend/seedData.js` - Test data
7. `mobile/App.js` - Mobile entry
8. `mobile/src/navigation/AppNavigator.js` - Navigation
9. `PROJECT_COMPLETE.md` - Credentials
10. `CHECKLIST.md` - All features

---

## 🎉 You're All Set!

Now you know where everything is!

**To start:** Run `UPDATE_IP.ps1` → `START.ps1` → Done! 🚀

---

Need more info? Check the other documentation files! 📚
