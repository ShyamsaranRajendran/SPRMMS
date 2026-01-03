# 🎯 SPRMMS - Getting Started in 3 Steps

## Step 1: Update IP Address (30 seconds)

Right-click on `UPDATE_IP.ps1` → "Run with PowerShell"

This will:

- ✅ Detect your computer's IP address
- ✅ Automatically update the mobile app configuration
- ✅ No manual editing needed!

## Step 2: Start Backend (1 minute)

Right-click on `backend\start.ps1` → "Run with PowerShell"

When prompted "Reset database?" → Type `y` and press Enter

Wait for:

```
✅ MongoDB is ready!
🌱 Database seeded successfully!
🚀 Server running on port 5000
```

**Keep this window open!**

## Step 3: Start Mobile App (2 minutes)

Right-click on `mobile\start.ps1` → "Run with PowerShell"

Select option `1` to run on Android

Wait for app to install and launch!

---

## 🎉 That's It!

The app will open on your phone/emulator.

### Try These Test Logins:

**Click "Admin" button**

- Explore dashboard, create groups, add users, view reports

**Click "Reviewer" button**

- View assigned groups, enter marks for students

**Click "Student" button**

- View your marks and comments

**Click "Supervisor" button**

- Monitor supervised groups

---

## 🆘 Troubleshooting

### App shows "Network Error"

→ Run `UPDATE_IP.ps1` again

### Backend won't start

→ Run `net start MongoDB` in PowerShell

### Phone not detected

→ Enable USB Debugging in phone settings
→ Or use Android Emulator from Android Studio

---

## 📱 Quick Commands

### Restart Backend:

```powershell
cd backend
npm run dev
```

### Restart Mobile App:

```powershell
cd mobile
npm run android
```

### Reset Database:

```powershell
cd backend
npm run seed
```

---

## ✨ Features to Try

### As Admin:

1. Dashboard → See all statistics
2. Groups → Add a new group
3. Users → Add a reviewer
4. Reports → View analytics charts

### As Reviewer:

1. My Groups → Click a group
2. Click "New Review" → Create Review 2
3. Enter Marks → Fill out the form
4. Auto-calculates total!

### As Student:

1. View your group info
2. See marks from all reviews
3. Read reviewer comments

---

## 🎊 Enjoy Your App!

All features are working:

- ✅ Authentication
- ✅ Role-based dashboards
- ✅ Mark entry with validation
- ✅ Auto-calculation
- ✅ Reports & analytics
- ✅ Audit logging

**Questions?** Check `README.md` for full documentation.

---

**Made for Kongu Engineering College 🎓**
