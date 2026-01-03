# 🚀 Quick Start Guide - SPRMMS

## ⚡ Fast Setup (5 minutes)

### Step 1: Install Backend Dependencies & Start Server

Open PowerShell/Terminal:

```powershell
cd d:\Mobile\Review\backend
npm install
npm run seed
npm run dev
```

✅ Backend should now be running on `http://localhost:5000`

### Step 2: Get Your Computer's IP Address

In PowerShell, run:

```powershell
ipconfig
```

Look for "IPv4 Address" (e.g., `192.168.1.100`)

### Step 3: Update Mobile App API URL

Open: `d:\Mobile\Review\mobile\src\services\api.js`

Change line 5:

```javascript
const API_URL = "http://192.168.1.100:5000/api"; // Replace with YOUR IP
```

### Step 4: Install Mobile Dependencies

Open a NEW PowerShell window:

```powershell
cd d:\Mobile\Review\mobile
npm install
```

### Step 5: Run the Mobile App

**Option A - Android (Recommended):**

1. Connect Android phone via USB (enable USB Debugging)
   OR
   Start Android Emulator from Android Studio

2. Run:

```powershell
npm run android
```

**Option B - iOS (Mac only):**

```bash
cd ios
pod install
cd ..
npm run ios
```

## ✅ Testing the App

### Test Login Credentials:

**Admin:**

- Email: `admin@kongu.edu`
- Password: `admin123`

**Reviewer:**

- Email: `reviewer1@kongu.edu`
- Password: `reviewer123`

**Student:**

- Email: `arun@student.kongu.edu`
- Password: `student123`

**Supervisor:**

- Email: `supervisor1@kongu.edu`
- Password: `supervisor123`

## 🎯 Quick Test Flow

1. **Login as Admin** → View dashboard stats
2. Click "Groups" tab → See 2 dummy groups (GRP001, GRP002)
3. Click "Users" tab → See all users
4. Click "Reports" tab → See analytics

5. **Logout → Login as Reviewer** → See assigned groups
6. Click a group → Create "Review 2"
7. Click "Enter Marks" → Select student
8. Enter marks for all criteria (auto-calculates total)
9. Add comments → Submit

10. **Logout → Login as Student** → See all your marks
11. View marks by review with reviewer breakdown

## 🔧 Troubleshooting

### "Network Error" or "Connection Failed"

1. Check backend is running (should show "Server running on port 5000")
2. Verify MongoDB is running:
   ```powershell
   net start MongoDB
   ```
3. Update API URL with correct IP
4. Ensure phone and computer are on **same WiFi network**
5. Temporarily disable Windows Firewall

### MongoDB Not Starting

```powershell
# Windows - Start as service
net start MongoDB

# If not installed as service, run:
mongod --dbpath="C:\data\db"
```

### Port 5000 Already in Use

Change port in `backend/.env`:

```
PORT=5001
```

And update mobile API URL accordingly.

### React Native Build Errors

```powershell
cd mobile
# Clear cache
npm start -- --reset-cache

# Clean Android build
cd android
./gradlew clean
cd ..
```

## 📱 App Features Overview

### ✨ Admin Dashboard

- View statistics (total groups, students, reviewers)
- Create student groups with multiple students
- Add reviewers, supervisors, students
- Generate reports with charts
- View audit logs

### ✨ Reviewer Dashboard

- View assigned groups
- Create reviews (Review I, II, III)
- Enter marks (5 criteria, auto-total)
- Add comments
- Update previously entered marks

### ✨ Student Dashboard

- View group and project details
- See all marks from all reviews
- Marks breakdown by criteria
- Read reviewer comments
- Calculate average scores

### ✨ Supervisor Dashboard

- View supervised groups
- Monitor all reviews
- Approve completed reviews
- Enter marks (same as reviewer)

## 🎓 Sample Data Included

**2 Groups:**

- GRP001: AI-Based Healthcare Diagnosis System (3 students)
- GRP002: Smart Traffic Management using IoT (3 students)

**Users:**

- 1 Admin
- 2 Reviewers
- 2 Supervisors
- 6 Students

**Pre-filled Marks:**

- Review I completed for both groups
- Multiple reviewer marks available
- Review II in progress for GRP001

## 🔐 Security Features

✅ JWT-based authentication
✅ Role-based access control
✅ Password hashing
✅ Protected API routes
✅ Audit logging
✅ Input validation

## 📞 Need Help?

Common commands:

```powershell
# Backend
cd backend
npm run dev          # Start server
npm run seed         # Reset database with dummy data

# Mobile
cd mobile
npm start            # Start Metro bundler
npm run android      # Run on Android
npm run ios          # Run on iOS (Mac only)
```

## 🎉 You're Ready!

Open the app, click one of the test credential buttons on login screen, and start exploring!

---

**Pro Tip:** Use the "Test Credentials" buttons on the login screen for quick access!
