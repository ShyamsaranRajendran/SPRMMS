# 🚀 QUICK START - PRODUCTION DEPLOYMENT

This guide provides the fastest path to production deployment.

## ⚡ Fast Track (5 Steps)

### 1️⃣ Configure Backend Environment (2 minutes)

Open `backend/.env.production` and update:

```env
JWT_SECRET=<GENERATE_UNIQUE_64_CHAR_STRING>  # MUST CHANGE!
```

Generate JWT_SECRET:

```powershell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 64 | ForEach-Object {[char]$_})
```

### 2️⃣ Configure Frontend API URL (1 minute)

Open `SPRMMSMobileExpo/src/config/env.production.js` and update:

```javascript
API_BASE_URL: 'http://YOUR_SERVER_IP:7000/api',  // Replace YOUR_SERVER_IP
```

### 3️⃣ Deploy Backend (3 minutes)

```powershell
.\DEPLOY_BACKEND.ps1
```

Verify it's running:

```powershell
pm2 status
pm2 logs sprmms-backend
```

Test API:

```powershell
curl http://localhost:7000/
```

### 4️⃣ Build APK (5-10 minutes)

```powershell
cd SPRMMSMobileExpo
.\BUILD_PRODUCTION_APK.ps1
```

Output: `SPRMMS-Mobile-Production.apk`

### 5️⃣ Test & Distribute (10 minutes)

Install on device:

```powershell
adb install SPRMMS-Mobile-Production.apk
```

Test:

- ✅ Login works (admin@sprmms.com / admin123)
- ✅ Create group/review
- ✅ Enter marks
- ✅ Generate PDF report

**Done! 🎉**

---

## 📋 Pre-Deployment Checklist

Before starting:

- [ ] Node.js v16+ installed
- [ ] PM2 installed: `npm install -g pm2`
- [ ] Android SDK configured (for APK build)
- [ ] MongoDB Atlas IP whitelist updated
- [ ] Server ports 7000, 80, 443 open

---

## 🔧 Troubleshooting

**Backend won't start:**

```powershell
pm2 logs sprmms-backend --lines 100
pm2 restart sprmms-backend
```

**APK build fails:**

```powershell
cd SPRMMSMobileExpo\android
.\gradlew clean
cd ..
.\BUILD_PRODUCTION_APK.ps1
```

**Can't connect to backend:**

- Verify backend is running: `pm2 status`
- Check firewall allows port 7000
- Verify API_BASE_URL in env.production.js

**Login fails:**

```powershell
cd backend
node seedAll.js  # Re-seed database
```

---

## 📖 Detailed Guides

For comprehensive guides, see:

- **Full Deployment**: [PRODUCTION_DEPLOYMENT_GUIDE.md](PRODUCTION_DEPLOYMENT_GUIDE.md)
- **Security**: [SECURITY_ENHANCEMENTS.md](SECURITY_ENHANCEMENTS.md)
- **Checklist**: [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md)

---

## 🎯 Key Commands

| Task           | Command                                           |
| -------------- | ------------------------------------------------- |
| Deploy backend | `.\DEPLOY_BACKEND.ps1`                            |
| Build APK      | `cd SPRMMSMobileExpo; .\BUILD_PRODUCTION_APK.ps1` |
| Check status   | `pm2 status`                                      |
| View logs      | `pm2 logs sprmms-backend`                         |
| Restart        | `pm2 restart sprmms-backend`                      |
| Stop           | `pm2 stop sprmms-backend`                         |

---

## 🔐 Security Reminder

⚠️ **CRITICAL**: Change JWT_SECRET in `.env.production` before deployment!

Default credentials (change after first login):

- Admin: `admin@sprmms.com` / `admin123`

---

## 📞 Need Help?

1. Check logs: `pm2 logs sprmms-backend`
2. Review [PRODUCTION_DEPLOYMENT_GUIDE.md](PRODUCTION_DEPLOYMENT_GUIDE.md)
3. Run tests: `cd backend; npm test`

---

**Total Time: ~20-30 minutes** ⏱️
