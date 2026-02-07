# Production Security Enhancements

# Recommended security improvements for production deployment

## ✅ JWT_SECRET Security

The JWT_SECRET in `.env.production` must be changed to a unique, random string.

**Generate a secure JWT_SECRET:**

### PowerShell:

```powershell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 64 | ForEach-Object {[char]$_})
```

### Linux/Mac:

```bash
openssl rand -base64 64
```

Update `.env.production`:

```env
JWT_SECRET=<your-generated-secret-here>
```

---

## 🔒 Additional Security Enhancements

### 1. Rate Limiting (Recommended)

Prevent brute force attacks by adding rate limiting:

```bash
npm install express-rate-limit
```

Add to `server.js`:

```javascript
const rateLimit = require("express-rate-limit");

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});

app.use("/api/", limiter);
```

### 2. Helmet Security Headers

Add security headers to protect against common vulnerabilities:

```bash
npm install helmet
```

Add to `server.js`:

```javascript
const helmet = require("helmet");
app.use(helmet());
```

### 3. CORS Configuration

Restrict CORS to your production domain only:

Update `server.js`:

```javascript
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      "https://yourdomain.com",
      "https://www.yourdomain.com",
      "https://api.yourdomain.com",
    ];

    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
};

app.use(cors(corsOptions));
```

### 4. Environment Variable Validation

Add validation on server startup:

Add to `server.js` (before mongoose.connect):

```javascript
// Validate critical environment variables
const requiredEnvVars = ["MONGODB_URI", "JWT_SECRET", "PORT"];
const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);

if (missingVars.length > 0) {
  console.error(
    "❌ Missing required environment variables:",
    missingVars.join(", "),
  );
  process.exit(1);
}

if (
  process.env.JWT_SECRET === "your_super_secret_jwt_key_change_in_production"
) {
  console.error(
    "❌ SECURITY WARNING: JWT_SECRET must be changed in production!",
  );
  process.exit(1);
}
```

### 5. MongoDB Security

**In MongoDB Atlas Dashboard:**

- ✅ Enable IP Whitelist (only allow production server IP + your admin IP)
- ✅ Use strong password for database user
- ✅ Enable database encryption at rest
- ✅ Set up automated backups
- ✅ Enable MongoDB auditing

**Connection string best practices:**

```javascript
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
});
```

### 6. Secure Password Storage

Already implemented with bcrypt, but verify:

- ✅ Salt rounds >= 10 (current: uses bcrypt defaults)
- ✅ Passwords never logged or exposed in API responses
- ✅ Password validation on user creation

### 7. Logging & Monitoring

**Production logging setup:**

```bash
npm install winston
```

Create `backend/utils/logger.js`:

```javascript
const winston = require("winston");

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json(),
  ),
  transports: [
    new winston.transports.File({ filename: "logs/error.log", level: "error" }),
    new winston.transports.File({ filename: "logs/combined.log" }),
  ],
});

if (process.env.NODE_ENV !== "production") {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple(),
    }),
  );
}

module.exports = logger;
```

### 8. API Request Validation

Add input validation middleware:

```bash
npm install express-validator
```

Example usage in routes:

```javascript
const { body, validationResult } = require("express-validator");

router.post(
  "/login",
  body("email").isEmail().normalizeEmail(),
  body("password").isLength({ min: 6 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    // ... rest of login logic
  },
);
```

### 9. HTTPS/SSL Configuration

**For production, always use HTTPS:**

**Option A: Using Nginx (Recommended)**

```nginx
server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/api.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:7000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

**Option B: Using Node.js HTTPS module**

```javascript
const https = require("https");
const fs = require("fs");

const options = {
  key: fs.readFileSync("path/to/private.key"),
  cert: fs.readFileSync("path/to/certificate.crt"),
};

https.createServer(options, app).listen(443);
```

### 10. Error Handling

Never expose sensitive error details in production:

```javascript
// Global error handler in server.js
app.use((err, req, res, next) => {
  console.error(err.stack);

  if (process.env.NODE_ENV === "production") {
    // Don't send detailed error in production
    res.status(err.status || 500).json({
      message: "Internal server error",
      error: {},
    });
  } else {
    // Send detailed error in development
    res.status(err.status || 500).json({
      message: err.message,
      error: err,
    });
  }
});
```

---

## 🔐 Security Checklist

Before going live, verify:

- [ ] JWT_SECRET is unique and secure (64+ characters)
- [ ] MongoDB credentials secured and not in public repos
- [ ] IP whitelist configured in MongoDB Atlas
- [ ] CORS restricted to production domains only
- [ ] Rate limiting enabled on API endpoints
- [ ] Helmet security headers added
- [ ] HTTPS/SSL configured
- [ ] Environment variables validated on startup
- [ ] Error messages don't expose sensitive info
- [ ] All console.log debug statements removed
- [ ] PM2 configured for auto-restart
- [ ] Logs directory created (backend/logs/)
- [ ] Firewall configured (only necessary ports open)
- [ ] Database backups configured
- [ ] Audit logging enabled for critical actions

---

## 🚨 Emergency Procedures

**If security breach suspected:**

1. **Immediately rotate JWT_SECRET:**

   ```powershell
   # Generate new secret
   $newSecret = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 64 | ForEach-Object {[char]$_})
   # Update .env.production
   # Restart server: pm2 restart sprmms-backend
   ```

2. **Review audit logs:**

   ```javascript
   // In MongoDB or via API
   db.auditlogs.find().sort({ timestamp: -1 }).limit(100);
   ```

3. **Block suspicious IPs** (in Nginx):

   ```nginx
   deny <suspicious-ip>;
   ```

4. **Reset database credentials** in MongoDB Atlas

5. **Notify users** if data exposure suspected

---

## 📚 Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [MongoDB Security Checklist](https://docs.mongodb.com/manual/administration/security-checklist/)

---

**Remember:** Security is an ongoing process, not a one-time setup. Regularly update dependencies, review logs, and stay informed about security vulnerabilities.
