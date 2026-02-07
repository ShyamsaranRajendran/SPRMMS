# PRODUCTION DEPLOYMENT GUIDE

This guide covers deploying the SPRMMS application to production for both backend and frontend.

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Backend Production Deployment](#backend-production-deployment)
3. [Frontend APK Build](#frontend-apk-build)
4. [Security Checklist](#security-checklist)
5. [Monitoring & Maintenance](#monitoring--maintenance)

---

## ✅ Prerequisites

### Required Software

- **Node.js** (v16 or higher)
- **PM2** (for backend process management): `npm install -g pm2`
- **Java JDK** (v17 or higher - for Android builds)
- **Android SDK** (if building from command line)

### Required Accounts/Services

- **MongoDB Atlas** account (already configured)
- **Production Server** (VPS/Cloud instance) with:
  - Ubuntu/Windows Server
  - Port 7000 open for API
  - Domain name (optional but recommended)
  - SSL certificate (for HTTPS)

---

## 🚀 Backend Production Deployment

### Step 1: Configure Production Environment

1. Open `backend/.env.production`
2. Update the following critical values:

```env
PORT=7000
MONGODB_URI=mongodb+srv://sarancode6:phwAi0IYGLd5aWQM@test-pro-db.bptyj9z.mongodb.net/sprmms
JWT_SECRET=CHANGE_THIS_TO_SUPER_SECURE_RANDOM_STRING_IN_PRODUCTION  # ⚠️ MUST CHANGE!
NODE_ENV=production
```

⚠️ **CRITICAL**: Generate a unique JWT_SECRET using:

```powershell
# PowerShell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 64 | ForEach-Object {[char]$_})
```

### Step 2: Deploy Backend to Server

#### Option A: Using PowerShell Script (Recommended)

```powershell
.\DEPLOY_BACKEND.ps1
```

#### Option B: Manual Deployment

```powershell
cd backend
npm install --production
$env:NODE_ENV="production"
pm2 start server.js --name sprmms-backend
pm2 save
pm2 startup  # Enable autostart on server reboot
```

### Step 3: Verify Backend is Running

```powershell
# Check PM2 status
pm2 status

# View logs
pm2 logs sprmms-backend

# Test API endpoint
curl http://localhost:7000/
```

Expected response:

```json
{ "message": "SPRMMS Backend API is running!" }
```

### Step 4: Configure Domain & SSL (Recommended)

If using a domain (e.g., api.yourcompany.com):

1. **Set up Nginx reverse proxy** (Linux):

```nginx
server {
    listen 80;
    server_name api.yourcompany.com;

    location / {
        proxy_pass http://localhost:7000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

2. **Install SSL with Let's Encrypt**:

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.yourcompany.com
```

---

## 📱 Frontend APK Build

### Step 1: Configure Production API URL

1. Open `SPRMMSMobileExpo/src/config/env.production.js`
2. Update API_BASE_URL:

```javascript
const ENV = {
  // Replace with your actual production backend URL
  API_BASE_URL: "https://api.yourcompany.com/api", // With domain + SSL
  // OR
  API_BASE_URL: "http://YOUR_SERVER_IP:7000/api", // With IP only

  API_TIMEOUT: 30000,
  DEV_MODE: false,
  ENABLE_LOGGING: false,
};
```

### Step 2: Build Production APK

```powershell
cd SPRMMSMobileExpo
.\BUILD_PRODUCTION_APK.ps1
```

The script will:

- ✅ Verify production configuration
- 📦 Install dependencies
- 🧹 Clean previous builds
- 🔨 Build release APK (5-10 minutes)
- 📱 Output: `SPRMMS-Mobile-Production.apk`

### Step 3: Test APK

Install on test device:

```powershell
adb devices  # List connected devices
adb install SPRMMS-Mobile-Production.apk
```

**Test checklist:**

- [ ] App launches without errors
- [ ] Login works with production backend
- [ ] Mark entry and retrieval works
- [ ] PDF report generation works
- [ ] All navigation flows work

### Step 4: Distribute APK

**Distribution options:**

1. **Direct file sharing** (email, file transfer)
2. **Internal server hosting**
3. **Google Play Store** (requires Play Store account)
4. **MDM solution** (for enterprise deployment)

---

## 🔒 Security Checklist

### Backend Security

- [ ] **JWT_SECRET changed** to unique random string (64+ characters)
- [ ] **MongoDB credentials** secured (not in public repos)
- [ ] **CORS configured** for production domain only
- [ ] **Rate limiting** enabled for API endpoints
- [ ] **HTTPS/SSL** configured for production domain
- [ ] **Firewall rules** configured (only ports 80, 443, 7000)
- [ ] **Environment variables** stored securely
- [ ] **Debug logs** removed from production code
- [ ] **Error messages** don't expose sensitive info

### Frontend Security

- [ ] **Production API URL** configured correctly
- [ ] **Dev mode logging** disabled in production
- [ ] **APK signed** with release keystore
- [ ] **No hardcoded credentials** in source code

---

## 📊 Monitoring & Maintenance

### Backend Monitoring

**View real-time logs:**

```powershell
pm2 logs sprmms-backend
```

**Monitor server resources:**

```powershell
pm2 monit
```

**View process info:**

```powershell
pm2 info sprmms-backend
```

### Common PM2 Commands

| Command                      | Description             |
| ---------------------------- | ----------------------- |
| `pm2 restart sprmms-backend` | Restart server          |
| `pm2 stop sprmms-backend`    | Stop server             |
| `pm2 start sprmms-backend`   | Start server            |
| `pm2 reload sprmms-backend`  | Zero-downtime reload    |
| `pm2 delete sprmms-backend`  | Remove from PM2         |
| `pm2 save`                   | Save current PM2 config |
| `pm2 resurrect`              | Restore saved config    |

### Database Maintenance

**Backup MongoDB Atlas:**

- MongoDB Atlas has automatic backups enabled
- Access via Atlas dashboard → Database → Backup
- Schedule regular backup downloads

**Monitor database size:**

```javascript
// Connect to MongoDB and run:
db.stats();
```

---

## 🔧 Troubleshooting

### Backend Issues

**Server won't start:**

```powershell
# Check PM2 logs
pm2 logs sprmms-backend --lines 100

# Check if port is in use
netstat -ano | findstr :7000

# Restart server
pm2 restart sprmms-backend
```

**MongoDB connection failed:**

- Verify MongoDB Atlas IP whitelist includes server IP
- Check MongoDB URI in .env.production
- Test connection: `mongosh "YOUR_MONGODB_URI"`

### Frontend Issues

**APK build fails:**

- Run `cd android; .\gradlew clean`
- Delete `android/build` folder
- Update Android SDK tools
- Check Java version: `java -version`

**App can't connect to backend:**

- Verify API_BASE_URL in env.production.js
- Check backend is running: `pm2 status`
- Test API endpoint from browser
- Check firewall allows port 7000

**Login fails with "Invalid credentials":**

- Verify backend database is seeded
- Run: `cd backend; node seedAll.js`
- Check MongoDB connection in backend logs

---

## 📞 Support

For issues:

1. Check logs: `pm2 logs sprmms-backend`
2. Verify environment configuration
3. Test backend API endpoints manually
4. Check test suite: `cd backend; npm test`

---

## 🎯 Quick Reference

**Backend Production URL Structure:**

```
http://YOUR_SERVER_IP:7000/api          # Without domain
https://api.yourcompany.com/api         # With domain + SSL
```

**Key Files:**

- `backend/.env.production` - Backend config
- `SPRMMSMobileExpo/src/config/env.production.js` - Frontend config
- `DEPLOY_BACKEND.ps1` - Backend deployment script
- `BUILD_PRODUCTION_APK.ps1` - APK build script

**Default Credentials (remember to change):**

- Admin: `admin@sprmms.com` / `admin123`
- Supervisor: `supervisor1@uni.edu` / `supervisor123`

---

**Last Updated:** Production deployment setup complete
**Version:** 1.0.0
