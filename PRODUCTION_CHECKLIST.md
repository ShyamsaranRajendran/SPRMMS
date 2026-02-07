# 🚀 PRODUCTION DEPLOYMENT CHECKLIST

Use this checklist to ensure your production deployment is complete and secure.

---

## 📋 PRE-DEPLOYMENT

### Backend Configuration

- [ ] **JWT_SECRET changed** in `.env.production` to unique 64+ character string
- [ ] **MongoDB URI verified** in `.env.production`
- [ ] **PORT configured** (default: 7000)
- [ ] **NODE_ENV** set to `production`
- [ ] **All required packages installed**: `npm install`
- [ ] **Test suite passing**: `npm test` (32 tests should pass)

### Frontend Configuration

- [ ] **Production API URL set** in `src/config/env.production.js`
- [ ] **API URL uses HTTPS** (if SSL certificate available)
- [ ] **DEV_MODE set to false** in env.production.js
- [ ] **ENABLE_LOGGING set to false** in env.production.js

### Code Quality

- [ ] **Debug logs removed** from production code
- [ ] **No console.log statements** with sensitive data
- [ ] **No hardcoded credentials** in source code
- [ ] **Error messages sanitized** (no sensitive info exposed)
- [ ] **Comments and TODOs reviewed**

---

## 🖥️ SERVER SETUP

### Server Requirements

- [ ] **Node.js v16+** installed: `node --version`
- [ ] **PM2 installed globally**: `npm install -g pm2`
- [ ] **Git installed** (if using git deployment)
- [ ] **Firewall configured**:
  - [ ] Port 7000 open for API (or only for Nginx)
  - [ ] Port 80 open (for HTTP)
  - [ ] Port 443 open (for HTTPS)
  - [ ] Port 22 open (for SSH)
- [ ] **Server has adequate resources**:
  - [ ] Minimum 1 GB RAM
  - [ ] Minimum 10 GB disk space
  - [ ] Stable internet connection

### MongoDB Atlas

- [ ] **IP Whitelist configured** (production server IP added)
- [ ] **Database user created** with appropriate permissions
- [ ] **Connection string tested** from production server
- [ ] **Automated backups enabled**
- [ ] **Monitoring configured**

---

## 🔒 SECURITY

### Authentication & Authorization

- [ ] **JWT_SECRET changed from default**
- [ ] **JWT expiration configured** appropriately
- [ ] **Password hashing verified** (bcrypt with 10+ rounds)
- [ ] **Default admin password changed** after first login

### Network Security

- [ ] **HTTPS/SSL configured** (recommended)
- [ ] **SSL certificate valid** and not expired
- [ ] **CORS configured** for production domain(s) only
- [ ] **Rate limiting enabled** on API endpoints
- [ ] **Helmet security headers** added

### Database Security

- [ ] **MongoDB Atlas IP whitelist** restricted to known IPs
- [ ] **Database encryption enabled** at rest
- [ ] **Strong database password** used
- [ ] **Database user has minimum required permissions**

### Additional Security

- [ ] **Sensitive files excluded** from version control (.env, keys)
- [ ] **Error handling** doesn't expose sensitive details
- [ ] **Audit logging** enabled for critical actions
- [ ] **File upload validation** configured (if applicable)
- [ ] **Input validation** implemented on API endpoints

---

## 🚀 BACKEND DEPLOYMENT

### Deploy Backend

- [ ] **Server accessed** via SSH
- [ ] **Code deployed** to server
- [ ] **Dependencies installed**: `npm install --production=false`
- [ ] **Environment file configured**: `.env.production` → `.env`
- [ ] **Database seeded** (if fresh deployment): `node seedAll.js`
- [ ] **PM2 started**: `pm2 start ecosystem.config.js --env production`
- [ ] **PM2 saved**: `pm2 save`
- [ ] **PM2 startup configured**: `pm2 startup`

### Verify Backend

- [ ] **Server running**: `pm2 status`
- [ ] **No errors in logs**: `pm2 logs sprmms-backend`
- [ ] **Health check endpoint works**: `curl http://localhost:7000/`
- [ ] **API endpoints respond**: Test login, get users, etc.
- [ ] **MongoDB connection established** (check logs)

---

## 📱 FRONTEND DEPLOYMENT

### Build APK

- [ ] **Production API URL verified** in `env.production.js`
- [ ] **Dependencies installed**: `cd SPRMMSMobileExpo && npm install`
- [ ] **Android SDK configured**
- [ ] **Build script run**: `.\BUILD_PRODUCTION_APK.ps1`
- [ ] **APK generated successfully**: `SPRMMS-Mobile-Production.apk`
- [ ] **APK size reasonable** (typically 20-50 MB)

### Test APK

- [ ] **APK installed on test device**: `adb install SPRMMS-Mobile-Production.apk`
- [ ] **App launches without crashes**
- [ ] **Login works** with production backend
- [ ] **All main features tested**:
  - [ ] Admin: Create groups, users, reviews
  - [ ] Reviewer: View groups, enter marks, add comments
  - [ ] Supervisor: Same as reviewer
  - [ ] Student: View marks
  - [ ] Admin: Generate PDF reports
- [ ] **Network requests go to production API** (verify in logs)
- [ ] **Error handling works** (test with bad credentials, network off)

### Distribute APK

- [ ] **APK digitally signed** (Android handles this in release build)
- [ ] **Distribution method chosen**:
  - [ ] Direct file sharing
  - [ ] Internal server hosting
  - [ ] Google Play Store
  - [ ] Enterprise MDM
- [ ] **Installation instructions prepared** for users

---

## 📊 MONITORING & LOGGING

### Logging Setup

- [ ] **PM2 logs configured**: Check `ecosystem.config.js`
- [ ] **Log rotation configured** (to prevent disk fill)
- [ ] **Error logs monitored**: `pm2 logs sprmms-backend --err`
- [ ] **Access logs enabled** (if using Nginx/Apache)

### Monitoring Tools

- [ ] **PM2 monitoring**: `pm2 monit`
- [ ] **MongoDB Atlas monitoring** configured
- [ ] **Server resource monitoring** set up (CPU, RAM, disk)
- [ ] **Uptime monitoring** configured (optional: UptimeRobot, Pingdom)

### Alerts

- [ ] **Error alerts configured** for critical failures
- [ ] **Server down alerts** configured
- [ ] **Database connection alerts** configured
- [ ] **Disk space alerts** configured

---

## 🧪 POST-DEPLOYMENT TESTING

### Functional Testing

- [ ] **Admin can login** with correct credentials
- [ ] **Supervisors can login** with correct credentials
- [ ] **Students can login** with correct credentials
- [ ] **User creation works** (admin function)
- [ ] **Group creation works** (admin function)
- [ ] **Review creation works** (admin function)
- [ ] **Mark entry works** (reviewer/supervisor function)
- [ ] **Comments saved** correctly
- [ ] **PDF report generation works**
- [ ] **Report includes all reviewers' marks**
- [ ] **Comments appear in PDF** reports

### Performance Testing

- [ ] **Response times acceptable** (< 2 seconds for most requests)
- [ ] **Server handles concurrent users** (test with 5-10 users)
- [ ] **Memory usage stable** (check `pm2 monit`)
- [ ] **No memory leaks** (monitor over 24-48 hours)
- [ ] **Database queries optimized** (check slow query logs)

### Load Testing (Optional)

- [ ] **API load tested** with tools like Apache Bench or Artillery
- [ ] **Server doesn't crash** under load
- [ ] **Response times remain acceptable** under load

---

## 📚 DOCUMENTATION

### User Documentation

- [ ] **User manual created** (optional)
- [ ] **Login credentials provided** to initial users
- [ ] **Feature guide created** for each role
- [ ] **Troubleshooting guide** prepared

### Technical Documentation

- [ ] **API endpoints documented**
- [ ] **Database schema documented**
- [ ] **Deployment process documented**
- [ ] **Backup/recovery procedures documented**
- [ ] **Emergency contact list created**

---

## 🎉 GO LIVE

### Final Checks

- [ ] **All checklist items above completed**
- [ ] **Stakeholders informed** of go-live date/time
- [ ] **Support team ready** to handle issues
- [ ] **Rollback plan prepared** (if issues occur)

### Launch

- [ ] **APK distributed** to users
- [ ] **Users notified** of app availability
- [ ] **Initial user training** conducted (if needed)
- [ ] **Monitoring dashboard open** to watch for issues

### Post-Launch

- [ ] **Monitor logs** for first 24 hours
- [ ] **User feedback collected**
- [ ] **Critical bugs addressed** immediately
- [ ] **Performance metrics reviewed**
- [ ] **Backup verified** working correctly

---

## 🔄 ONGOING MAINTENANCE

### Daily

- [ ] **Check PM2 status**: `pm2 status`
- [ ] **Review error logs**: `pm2 logs sprmms-backend --err --lines 50`
- [ ] **Monitor server resources**

### Weekly

- [ ] **Full log review**
- [ ] **Database backup verification**
- [ ] **Security updates check**: `npm audit`
- [ ] **Performance metrics review**

### Monthly

- [ ] **Update dependencies**: `npm update`
- [ ] **Security audit**: `npm audit fix`
- [ ] **Database cleanup** (old logs, temp data)
- [ ] **Backup restoration test**
- [ ] **User feedback review**
- [ ] **Feature requests prioritization**

---

## 🆘 EMERGENCY CONTACTS

| Role            | Name       | Contact    |
| --------------- | ---------- | ---------- |
| System Admin    | **\_\_\_** | **\_\_\_** |
| Database Admin  | **\_\_\_** | **\_\_\_** |
| Developer       | **\_\_\_** | **\_\_\_** |
| Project Manager | **\_\_\_** | **\_\_\_** |

---

## 📞 SUPPORT RESOURCES

- **PM2 Documentation**: https://pm2.keymetrics.io/docs/
- **MongoDB Atlas Support**: https://www.mongodb.com/cloud/atlas/support
- **Node.js Documentation**: https://nodejs.org/docs/
- **React Native Documentation**: https://reactnative.dev/docs/
- **Production Deployment Guide**: See `PRODUCTION_DEPLOYMENT_GUIDE.md`
- **Security Enhancements**: See `SECURITY_ENHANCEMENTS.md`

---

## ✅ SIGN-OFF

### Deployment Completed By:

- **Name**: ************\_************
- **Date**: ************\_************
- **Signature**: ************\_************

### Verified By:

- **Name**: ************\_************
- **Date**: ************\_************
- **Signature**: ************\_************

### Notes:

```
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________
```

---

**🎊 Congratulations on your production deployment!**

Remember to regularly update this checklist based on your experience and changing requirements.
