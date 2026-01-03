# ✅ SPRMMS - Startup Checklist

## 🎯 Before You Start

### Prerequisites Check

- [ ] Node.js installed (v16+)
  - Check: `node --version` in PowerShell
  - Download: https://nodejs.org/
- [ ] MongoDB installed and running
  - Check: `net start MongoDB` in PowerShell
  - Download: https://www.mongodb.com/try/download/community
- [ ] Android Studio OR Android device with USB debugging
  - Emulator: Android Studio → AVD Manager
  - Physical: Settings → Developer Options → USB Debugging
- [ ] Computer and phone on same WiFi (if using physical device)

---

## 🚀 Startup Steps (Choose Your Path)

### ⚡ PATH 1: Automatic (Easiest - 2 minutes)

1. [ ] Right-click `UPDATE_IP.ps1` → Run with PowerShell

   - Selects your IP automatically
   - Updates mobile app config
   - Press any key when done

2. [ ] Right-click `START.ps1` → Run with PowerShell

   - Select option `3` (Start Both)
   - Backend starts in one window
   - Mobile starts in another window
   - When prompted, type `y` to seed database

3. [ ] Wait for app to install on device
   - First install takes 2-3 minutes
   - App opens automatically
   - Click test credential buttons to login!

✅ **Done!** You're ready to use the app.

---

### 🔧 PATH 2: Manual (More Control - 5 minutes)

#### Step 1: Update IP Configuration

```powershell
# Open PowerShell in Review folder
cd d:\Mobile\Review

# Run IP update script
.\UPDATE_IP.ps1
# Select your network IP (usually the first one)
```

#### Step 2: Start Backend Server

```powershell
# Open NEW PowerShell window
cd d:\Mobile\Review\backend

# Install dependencies (first time only)
npm install

# Seed database with dummy data
npm run seed

# Start server
npm run dev
```

Wait for:

```
✅ MongoDB Connected
🚀 Server running on port 5000
```

**Keep this window open!**

#### Step 3: Start Mobile App

```powershell
# Open ANOTHER NEW PowerShell window
cd d:\Mobile\Review\mobile

# Install dependencies (first time only)
npm install

# Run on Android
npm run android

# Or for iOS (Mac only)
npm run ios
```

Wait for app to build and launch (2-3 minutes first time)

✅ **Done!** App is now running.

---

## 🧪 Test the App

### 1. Login Screen Check

- [ ] App opens to login screen
- [ ] See "SPRMMS" title
- [ ] See email and password fields
- [ ] See 4 test credential buttons (Admin, Reviewer, Student, Supervisor)

### 2. Test Admin Login

- [ ] Click "Admin" button
- [ ] Fields auto-fill with admin@kongu.edu / admin123
- [ ] Click "Login" button
- [ ] Navigate to Admin Dashboard
- [ ] See 5 statistics cards
- [ ] See "Dashboard", "Groups", "Users", "Reports" tabs
- [ ] Click "Groups" tab → See 2 groups (GRP001, GRP002)
- [ ] Click "Users" tab → Toggle between Reviewers/Supervisors/Students
- [ ] Click "Reports" tab → See chart

### 3. Test Reviewer Login

- [ ] Logout → Click "Reviewer" button
- [ ] Login successful
- [ ] See "My Groups" screen
- [ ] See 2 assigned groups
- [ ] Click a group → See group details
- [ ] Click "New Review" FAB button
- [ ] Create Review 2
- [ ] Click "Enter Marks" button
- [ ] See mark entry form
- [ ] Enter marks: System Study = 18
- [ ] Enter marks: Dataset = 17
- [ ] Enter marks: Implementation = 25
- [ ] Enter marks: Presentation = 18
- [ ] Enter marks: Q&A = 8
- [ ] See total auto-calculate to 86/100
- [ ] Add comment: "Good work!"
- [ ] Click "Submit Marks"
- [ ] See success message

### 4. Test Student Login

- [ ] Logout → Click "Student" button
- [ ] Login successful
- [ ] See group information card
- [ ] See "My Marks" section
- [ ] See "Review 1" card with marks
- [ ] See 2 reviewer marks (Dr. Rajesh, Dr. Priya)
- [ ] See marks breakdown (System Study, Dataset, etc.)
- [ ] See comments from reviewers
- [ ] See average score chip

### 5. Test Supervisor Login

- [ ] Logout → Click "Supervisor" button
- [ ] Login successful
- [ ] See "Supervised Groups" screen
- [ ] See 1 supervised group
- [ ] Click group → See details
- [ ] Can enter marks (same as reviewer)

---

## 🐛 Troubleshooting Checklist

### Problem: "Network Error" in app

- [ ] Check backend is running (should show "Server running on port 5000")
- [ ] Check IP address in `mobile/src/services/api.js` line 5
- [ ] Run `UPDATE_IP.ps1` again
- [ ] Ensure phone and computer on same WiFi
- [ ] Temporarily disable Windows Firewall
- [ ] Restart backend server

### Problem: Backend won't start

- [ ] Check MongoDB is running: `net start MongoDB`
- [ ] If MongoDB not installed, install it
- [ ] Check port 5000 is free (not used by another app)
- [ ] Try different port in `backend/.env`: `PORT=5001`
- [ ] Delete `node_modules` and run `npm install` again

### Problem: "MongoDB connection failed"

- [ ] Start MongoDB service: `net start MongoDB`
- [ ] Check MongoDB is installed
- [ ] Check connection string in `backend/.env`
- [ ] Try: `MONGODB_URI=mongodb://127.0.0.1:27017/sprmms`

### Problem: Mobile app won't build

- [ ] Clear Metro cache: `npm start -- --reset-cache`
- [ ] Delete `node_modules`: `rm -r node_modules && npm install`
- [ ] Clear Android build:
  ```powershell
  cd android
  .\gradlew clean
  cd ..
  ```
- [ ] Restart Metro bundler

### Problem: Device not detected

- [ ] Enable USB Debugging in phone settings
- [ ] Install USB drivers for your phone brand
- [ ] Try: `adb devices` to see if device is detected
- [ ] Restart phone and computer
- [ ] Try different USB cable/port
- [ ] Use Android Emulator instead

### Problem: App crashes on launch

- [ ] Check React Native setup is complete
- [ ] Check all dependencies installed: `npm install`
- [ ] Check Android SDK is properly configured
- [ ] View crash logs: `adb logcat`
- [ ] Clear app data on device and reinstall

---

## 📋 Post-Setup Checklist

### Verify Everything Works

- [ ] Backend server running (port 5000)
- [ ] MongoDB connected and data seeded
- [ ] Mobile app installed on device
- [ ] Can login as all 4 roles
- [ ] Admin can view dashboard
- [ ] Admin can create groups
- [ ] Admin can add users
- [ ] Reviewer can see assigned groups
- [ ] Reviewer can enter marks
- [ ] Student can view marks
- [ ] Supervisor can view groups
- [ ] All navigation works
- [ ] Pull-to-refresh works
- [ ] Logout works

### Optional Enhancements

- [ ] Add more dummy data
- [ ] Create new groups
- [ ] Assign more reviewers
- [ ] Test with real data
- [ ] Customize UI colors
- [ ] Add more students
- [ ] Create Review II and III

---

## 🎓 What to Do Next

### For Testing:

1. [ ] Login as each role and explore
2. [ ] Create a new group as Admin
3. [ ] Add new users as Admin
4. [ ] Assign reviewers to the new group
5. [ ] Create Review I for the new group as Reviewer
6. [ ] Enter marks for all students
7. [ ] Login as student and check marks
8. [ ] Generate reports as Admin

### For Development:

1. [ ] Read `STRUCTURE.md` for architecture
2. [ ] Check `backend/routes/` for API endpoints
3. [ ] Check `mobile/src/screens/` for UI screens
4. [ ] Modify mark criteria if needed
5. [ ] Customize UI theme
6. [ ] Add new features

### For Deployment:

1. [ ] Change `.env` JWT_SECRET to strong secret
2. [ ] Update MongoDB URI for production
3. [ ] Build release APK: `cd android && ./gradlew assembleRelease`
4. [ ] Deploy backend to cloud (Heroku, AWS, etc.)
5. [ ] Update API_URL in mobile app to production URL

---

## 📞 Quick Reference

### Test Credentials

```
Admin:      admin@kongu.edu / admin123
Reviewer:   reviewer1@kongu.edu / reviewer123
Student:    arun@student.kongu.edu / student123
Supervisor: supervisor1@kongu.edu / supervisor123
```

### Important Commands

```powershell
# Backend
cd backend
npm install        # Install dependencies
npm run seed       # Reset database
npm run dev        # Start server

# Mobile
cd mobile
npm install        # Install dependencies
npm start          # Start Metro
npm run android    # Run on Android
npm run ios        # Run on iOS

# Database
net start MongoDB  # Start MongoDB (Windows)
mongosh           # Open MongoDB shell
```

### Important Files

```
mobile/src/services/api.js          # API URL (line 5)
backend/.env                        # Backend config
backend/seedData.js                 # Dummy data
mobile/src/navigation/AppNavigator.js  # Navigation
```

---

## ✅ Final Check

Before considering setup complete:

- [ ] Backend runs without errors
- [ ] MongoDB connected and seeded
- [ ] Mobile app launches
- [ ] Can login with test credentials
- [ ] All 4 roles work
- [ ] Can navigate between screens
- [ ] Can enter and view marks
- [ ] Charts display correctly
- [ ] No error messages

**If all checked, you're ready to use the app!** 🎉

---

## 🎊 Success!

You now have a fully functional Smart Project Review & Mark Management System!

### What You Can Do:

✅ Login as any role
✅ Create groups and users
✅ Assign reviewers
✅ Enter marks with auto-calculation
✅ View reports and analytics
✅ Track student progress
✅ Manage reviews digitally

### What's Next:

- Start using it for real reviews!
- Customize for your needs
- Add more features
- Deploy to production

---

**Need Help?** Check these files:

- `GET_STARTED.md` - Quick setup
- `README.md` - Full documentation
- `TROUBLESHOOTING.md` - Common issues
- `STRUCTURE.md` - Architecture

**Happy Reviewing!** 🎓📱✨
