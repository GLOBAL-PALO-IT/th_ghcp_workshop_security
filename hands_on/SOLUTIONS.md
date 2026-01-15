# Workshop Solutions & Fixes

## Challenge 1: Broken Access Control

**Vulnerability:** IDOR (Insecure Direct Object Reference)

**Policy Violated:** Security Policy #9 - Resource Identifiers and Access Control

**Fix:**
```javascript
app.get('/api/user/:userId', authenticateUser, (req, res) => {
  const requestedUserId = req.params.userId;
  const authenticatedUser = req.user; // From session
  
  // ✅ Verify authorization
  if (requestedUserId !== authenticatedUser.id) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  
  User.findById(requestedUserId, (err, user) => {
    // ✅ Only return non-sensitive data
    res.json({
      id: user.id,
      name: user.name,
      email: user.email
      // Exclude: phone, ssn, address, creditCard
    });
  });
});
```

**Key Principle:** Deny by default, check authorization server-side

---

## Challenge 2: Cryptographic Failures

**Vulnerabilities:** 
- Weak hashing algorithm (MD5)
- No salt for passwords
- Plain text storage
- Hardcoded secrets

**Policy Violated:** Security Policy #4 & #11

**Fix:**
```javascript
const bcrypt = require('bcrypt');

// ✅ Hash with bcrypt (includes salt)
async function registerUser(username, password) {
  // Validate password first
  if (!validatePassword(password)) {
    throw Error('Password too weak');
  }
  
  const hashedPassword = await bcrypt.hash(password, 10); // 10 rounds
  
  db.query(
    'INSERT INTO users (username, password) VALUES (?, ?)',
    [username, hashedPassword]
  );
}

// ✅ Compare securely
async function loginUser(username, password) {
  const [user] = await db.query(
    'SELECT password FROM users WHERE username = ?',
    [username]
  );
  
  if (user && await bcrypt.compare(password, user.password)) {
    return generateSecureToken();
  }
  
  throw Error('Invalid credentials');
}

// ✅ Store secrets in environment variables
const API_KEY = process.env.API_KEY; // Use .env file
if (!API_KEY) throw Error('API_KEY not configured');
```

**Key Principle:** Use proven libraries (bcrypt), store secrets separately

---

## Challenge 3: Injection (SQL)

**Vulnerability:** SQL Injection via string concatenation

**Policy Violated:** Security Policy #6 - Injection Prevention

**Fix:**
```javascript
// ❌ WRONG:
const query = `SELECT * FROM products WHERE name LIKE '%${searchTerm}%'`;

// ✅ CORRECT: Use parameterized queries
app.get('/api/search', (req, res) => {
  const searchTerm = req.query.q;
  const category = req.query.category;
  
  // ✅ Validate inputs first (allowlist)
  if (!/^[a-zA-Z0-9 \-\&]{1,100}$/.test(searchTerm)) {
    return res.status(400).json({ error: 'Invalid search term' });
  }
  
  // ✅ Use parameterized query
  const query = `
    SELECT * FROM products 
    WHERE name LIKE ? 
    AND category = ?
  `;
  
  db.query(query, [`%${searchTerm}%`, category], (err, results) => {
    res.json(results);
  });
});

// Or use ORM:
const results = await Product.where('name', 'LIKE', `%${searchTerm}%`)
  .where('category', category)
  .get();
```

**Key Principle:** Never concatenate user input, always use parameters

---

## Challenge 4: Insecure Design

**Vulnerabilities:**
- Weak token generation
- No token expiration
- No rate limiting
- User enumeration

**Policy Violated:** Security Policy #3 & #5 - Type/Format validation, Fail-safe

**Fix:**
```javascript
const crypto = require('crypto');

app.post('/api/forgot-password', (req, res) => {
  const email = req.body.email;
  
  // ✅ Rate limiting
  const attempts = await getRateLimitAttempts(email);
  if (attempts > 3) {
    return res.status(429).json({ error: 'Too many attempts' });
  }
  
  // ✅ Generic response (don't reveal if email exists)
  const genericMsg = 'If email exists, password reset link will be sent';
  
  const user = await User.findOne({ email });
  if (!user) {
    return res.json({ message: genericMsg });
  }
  
  // ✅ Generate cryptographically random token
  const resetToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
  
  // ✅ Set expiration (15 minutes)
  await db.query(
    'UPDATE users SET reset_token = ?, token_expires = DATE_ADD(NOW(), INTERVAL 15 MINUTE) WHERE id = ?',
    [tokenHash, user.id]
  );
  
  // Send token via email (not in response)
  sendEmail(email, `Reset link: ${resetToken}`);
  
  res.json({ message: genericMsg });
});

app.post('/api/reset-password/:token', (req, res) => {
  const token = req.params.token;
  const newPassword = req.body.password;
  
  // ✅ Validate password strength
  if (!validatePasswordStrength(newPassword)) {
    return res.status(400).json({ error: 'Password too weak' });
  }
  
  // ✅ Hash token for comparison
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  
  // ✅ Check expiration
  const user = await db.query(
    'SELECT * FROM users WHERE reset_token = ? AND token_expires > NOW()',
    [tokenHash]
  );
  
  if (!user) {
    return res.status(400).json({ error: 'Invalid or expired token' });
  }
  
  // ✅ Hash password before storing
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  
  await db.query(
    'UPDATE users SET password = ?, reset_token = NULL WHERE id = ?',
    [hashedPassword, user.id]
  );
  
  res.json({ message: 'Password reset successful' });
});
```

**Key Principle:** Fail securely, no enumeration, secure token generation

---

## Challenge 5: Security Misconfiguration

**Vulnerabilities:**
- Detailed error messages
- No CORS restrictions
- Missing security headers
- Default credentials

**Policy Violated:** Security Policy #3 & #12

**Fix:**
```javascript
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();

// ✅ Add security headers
app.use(helmet()); // Sets CSP, X-Frame-Options, etc.

// ✅ Restrict CORS
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['https://trusted-domain.com'],
  credentials: true,
  optionsSuccessStatus: 200
}));

// ✅ Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// ✅ HTTPS enforcement
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      res.redirect(301, `https://${req.header('host')}${req.url}`);
    } else {
      next();
    }
  });
}

// ✅ Error handling without details
app.use((err, req, res, next) => {
  if (process.env.NODE_ENV === 'production') {
    // ✅ Generic error for users
    res.status(500).json({ error: 'Internal server error' });
  } else {
    // ✅ Detailed error for developers
    res.status(500).json({ error: err.message, stack: err.stack });
  }
  
  // ✅ Log error securely
  logger.error('Unhandled error:', { 
    message: err.message, 
    stack: err.stack,
    path: req.path 
  });
});

// ✅ Change default credentials
const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
};

// ✅ Validate required env variables
const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'NODE_ENV'];
requiredEnvVars.forEach(varName => {
  if (!process.env[varName]) {
    throw Error(`Missing required environment variable: ${varName}`);
  }
});

app.listen(3000);
console.log(`Server running in ${process.env.NODE_ENV} mode`);
```

**Key Principle:** Security by default, explicit configuration, no sensitive in errors

---

## Challenge 6: Vulnerable Components

**Vulnerabilities:** Outdated packages with known CVEs

**Policy Violated:** Security Policy #11 - Use Trusted Libraries

**Fix:**
```bash
# ✅ Audit for vulnerabilities
npm audit

# ✅ Fix automatically
npm audit fix

# ✅ Update dependencies safely
npm update

# ✅ Lock file for reproducibility
npm ci  # Use instead of npm install in production
```

**Updated package.json:**
```json
{
  "name": "secure-app",
  "version": "1.0.0",
  "dependencies": {
    "express": "^4.18.2",
    "bcrypt": "^5.1.0",
    "express-rate-limit": "^6.7.0",
    "helmet": "^7.0.0",
    "cors": "^2.8.5",
    "mysql2": "^3.6.0"
  },
  "devDependencies": {
    "npm-audit-report": "^1.0.0"
  },
  "scripts": {
    "start": "node app.js",
    "audit": "npm audit",
    "audit:fix": "npm audit fix --audit-level=moderate",
    "update": "npm update && npm audit"
  }
}
```

**Key Principle:** Regular updates, use `npm audit`, pin versions with lock file

---

## Challenge 7: Authentication Failures

**Vulnerabilities:**
- Plain text password
- No rate limiting
- Predictable tokens
- No session validation

**Policy Violated:** Security Policy #3, #6, #11, #12

**Fix:**
```javascript
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');

// ✅ Rate limiting on login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  skipSuccessfulRequests: true,
  keyGenerator: (req) => req.body.email // Rate limit by email
});

app.post('/api/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body;
  
  // ✅ Validate inputs
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }
  
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }
  
  // ✅ Generic error message (don't reveal if user exists)
  const genericError = 'Invalid email or password';
  
  const user = await User.findOne({ email });
  if (!user) {
    // ✅ Artificial delay to prevent timing attacks
    await new Promise(resolve => setTimeout(resolve, 500));
    return res.status(401).json({ error: genericError });
  }
  
  // ✅ Use bcrypt for comparison
  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    await new Promise(resolve => setTimeout(resolve, 500));
    return res.status(401).json({ error: genericError });
  }
  
  // ✅ Generate secure session token
  const sessionToken = crypto.randomBytes(32).toString('hex');
  const sessionHash = crypto.createHash('sha256').update(sessionToken).digest('hex');
  
  // ✅ Store session with expiration
  await Session.create({
    userId: user.id,
    token: sessionHash,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });
  
  // ✅ Secure cookie settings
  res.cookie('sessionToken', sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // HTTPS only
    sameSite: 'Strict',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  });
  
  // ✅ Log successful login
  logger.info('User login', { userId: user.id, email: user.email });
  
  res.json({ success: true, message: 'Logged in successfully' });
});

// ✅ Session validation middleware
const authenticateSession = async (req, res, next) => {
  const sessionToken = req.cookies.sessionToken;
  
  if (!sessionToken) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  // ✅ Validate token
  const sessionHash = crypto.createHash('sha256').update(sessionToken).digest('hex');
  const session = await Session.findOne({ token: sessionHash });
  
  if (!session) {
    return res.status(401).json({ error: 'Invalid session' });
  }
  
  // ✅ Check expiration
  if (new Date() > session.expiresAt) {
    await Session.deleteOne({ id: session.id });
    return res.status(401).json({ error: 'Session expired' });
  }
  
  // ✅ Verify IP hasn't changed (optional, prevents session theft)
  if (session.ipAddress !== req.ip) {
    logger.warn('Session IP mismatch', { 
      sessionIp: session.ipAddress, 
      currentIp: req.ip 
    });
  }
  
  req.user = { id: session.userId };
  next();
};
```

**Key Principle:** Hash passwords, rate limit, secure tokens, server-side validation

---

## Challenge 8: Data Integrity

**Vulnerabilities:**
- Client-supplied prices
- No transaction integrity
- Insecure deserialization

**Policy Violated:** Security Policy #2, #8

**Fix:**
```javascript
// ❌ WRONG: Trust client price
app.post('/api/purchase', async (req, res) => {
  let price = req.body.price; // ❌ User controlled
  
  // ✅ CORRECT: Look up price from database
  const itemId = req.body.itemId;
  
  // ✅ Validate item ID
  if (!/^\d+$/.test(itemId)) {
    return res.status(400).json({ error: 'Invalid item ID' });
  }
  
  // ✅ Look up actual price from database
  const product = await Product.findById(itemId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  const actualPrice = product.price;
  const quantity = parseInt(req.body.quantity);
  
  // ✅ Validate quantity
  if (quantity < 1 || quantity > 1000) {
    return res.status(400).json({ error: 'Invalid quantity' });
  }
  
  const totalPrice = actualPrice * quantity;
  
  // ✅ Database transaction for integrity
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    // Deduct from buyer's account
    await connection.query(
      'UPDATE accounts SET balance = balance - ? WHERE id = ? AND balance >= ?',
      [totalPrice, req.userId, totalPrice]
    );
    
    // Check if deduction was successful
    const [result] = await connection.query(
      'SELECT ROW_COUNT() as count'
    );
    
    if (result[0].count === 0) {
      throw Error('Insufficient funds');
    }
    
    // Add to seller's account
    await connection.query(
      'UPDATE accounts SET balance = balance + ? WHERE id = ?',
      [totalPrice, product.sellerId]
    );
    
    // Create transaction record (audit trail)
    await connection.query(
      'INSERT INTO transactions (buyer_id, seller_id, amount, status) VALUES (?, ?, ?, ?)',
      [req.userId, product.sellerId, totalPrice, 'completed']
    );
    
    await connection.commit();
    
    res.json({ 
      success: true,
      charged: totalPrice // Use actualPrice, not client input
    });
    
  } catch (err) {
    await connection.rollback();
    logger.error('Purchase failed', { error: err.message });
    res.status(400).json({ error: 'Purchase failed' });
  } finally {
    connection.release();
  }
});

// ✅ Safe deserialization
app.post('/api/config', (req, res) => {
  const configData = req.body.config;
  
  // ✅ Use JSON only (safer than PHP unserialize)
  let config;
  try {
    config = JSON.parse(configData);
  } catch (err) {
    return res.status(400).json({ error: 'Invalid JSON' });
  }
  
  // ✅ Whitelist allowed keys
  const allowedKeys = ['theme', 'language', 'timezone'];
  const allowedConfig = {};
  
  for (const key of allowedKeys) {
    if (key in config) {
      allowedConfig[key] = config[key];
    }
  }
  
  // ✅ Validate values
  if (allowedConfig.timezone && !/^[A-Za-z0-9/_]+$/.test(allowedConfig.timezone)) {
    return res.status(400).json({ error: 'Invalid timezone' });
  }
  
  applyConfiguration(allowedConfig);
  res.json({ message: 'Config updated' });
});
```

**Key Principle:** Trust database, not clients, use transactions, whitelist deserialization

---

## Challenge 9: Logging & Monitoring

**Vulnerabilities:**
- No security logging
- No anomaly detection
- Logs not centralized

**Policy Violated:** Security Policy #12

**Fix:**
```javascript
const winston = require('winston');

// ✅ Centralized logging
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  defaultMeta: { service: 'auth-service' },
  transports: [
    new winston.transports.File({ 
      filename: 'logs/error.log', 
      level: 'error' 
    }),
    new winston.transports.File({ 
      filename: 'logs/combined.log' 
    })
  ]
});

// ✅ Log all authentication events
app.post('/api/login', async (req, res) => {
  const email = req.body.email;
  
  try {
    const user = await User.findOne({ email });
    
    if (!user) {
      // ✅ Log failed attempt
      logger.warn('Failed login attempt', {
        email,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
        timestamp: new Date().toISOString()
      });
      
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // ✅ Log successful login
    logger.info('Successful login', {
      userId: user.id,
      email,
      ip: req.ip,
      timestamp: new Date().toISOString()
    });
    
    // ... rest of login logic
    
  } catch (err) {
    logger.error('Login error', {
      error: err.message,
      email,
      ip: req.ip,
      stack: err.stack
    });
  }
});

// ✅ Anomaly detection middleware
app.use(async (req, res, next) => {
  // Check for suspicious patterns
  const ip = req.ip;
  const recentAttempts = await getRecentAttempts(ip);
  
  if (recentAttempts > 50) {
    logger.error('Rate limit exceeded', {
      ip,
      attempts: recentAttempts,
      path: req.path
    });
    
    // Alert admin
    sendAlert(`Possible brute force from ${ip}`);
    return res.status(429).json({ error: 'Too many requests' });
  }
  
  next();
});

// ✅ Log sensitive operations
app.post('/api/admin/delete-user/:userId', async (req, res) => {
  const adminId = req.user.id;
  const targetUserId = req.params.userId;
  
  try {
    await User.deleteOne({ id: targetUserId });
    
    // ✅ Audit trail
    logger.info('User deleted', {
      adminId,
      targetUserId,
      timestamp: new Date().toISOString(),
      action: 'delete_user'
    });
    
    res.json({ success: true });
  } catch (err) {
    logger.error('Delete failed', {
      adminId,
      targetUserId,
      error: err.message
    });
  }
});

// ✅ Monitor important metrics
setInterval(() => {
  const metrics = {
    timestamp: new Date().toISOString(),
    activeUsers: getActiveUsers(),
    failedLogins: getFailedLoginCount(),
    errorRate: getErrorRate(),
    avgResponseTime: getAvgResponseTime()
  };
  
  logger.info('System metrics', metrics);
}, 60000); // Every minute
```

**Key Principle:** Log security events, centralize logs, monitor for anomalies

---

## Challenge 10: SSRF

**Vulnerabilities:**
- Direct URL fetching without validation
- No allowlist

**Policy Violated:** Security Policy #2 - Whitelist Validation

**Fix:**
```javascript
const axios = require('axios');
const url = require('url');

// ✅ Allowlist of trusted domains
const ALLOWED_DOMAINS = [
  'api.trusted-service.com',
  'webhook.partner.com'
];

// ✅ Private IP ranges to block
const PRIVATE_RANGES = [
  '127.0.0.0/8',
  '10.0.0.0/8',
  '172.16.0.0/12',
  '192.168.0.0/16',
  '169.254.0.0/16',
  '169.254.169.254' // AWS metadata service
];

// ✅ Validate and fetch URL safely
async function fetchUrlSafely(urlString) {
  try {
    // ✅ Parse URL
    const parsedUrl = url.parse(urlString);
    
    // ✅ Validate scheme
    if (!['http', 'https'].includes(parsedUrl.protocol?.replace(':', ''))) {
      throw Error('Invalid URL scheme');
    }
    
    // ✅ Validate hostname
    const hostname = parsedUrl.hostname;
    if (!hostname) {
      throw Error('Invalid hostname');
    }
    
    // ✅ Check allowlist
    if (!ALLOWED_DOMAINS.includes(hostname)) {
      throw Error(`Domain ${hostname} not in allowlist`);
    }
    
    // ✅ Check for private IPs
    const ip = await resolveHostname(hostname);
    if (isPrivateIP(ip)) {
      throw Error(`Cannot access private IP ${ip}`);
    }
    
    // ✅ Set timeout
    const response = await axios.get(urlString, {
      timeout: 5000, // 5 seconds
      maxRedirects: 0 // Don't follow redirects
    });
    
    return response.data;
    
  } catch (err) {
    logger.error('URL fetch failed', { 
      url: urlString, 
      error: err.message 
    });
    throw err;
  }
}

// ✅ Validate private IP address
function isPrivateIP(ipString) {
  const ip = require('ip');
  
  return ip.isPrivate(ipString) || 
         PRIVATE_RANGES.some(range => ip.cidrSubnet(range).contains(ipString));
}

app.get('/api/fetch', async (req, res) => {
  const urlToFetch = req.query.url;
  
  // ✅ Validate URL format
  if (!/^https?:\/\//.test(urlToFetch)) {
    return res.status(400).json({ error: 'Invalid URL' });
  }
  
  try {
    const content = await fetchUrlSafely(urlToFetch);
    res.json({ content });
  } catch (err) {
    res.status(400).json({ error: 'Failed to fetch URL' });
  }
});

// ✅ Webhook URL validation
app.post('/api/setup-webhook', async (req, res) => {
  const webhookUrl = req.body.url;
  
  // ✅ Validate first
  try {
    const parsedUrl = url.parse(webhookUrl);
    const hostname = parsedUrl.hostname;
    
    // ✅ Whitelist check
    if (!ALLOWED_DOMAINS.includes(hostname)) {
      throw Error('Webhook domain not allowed');
    }
    
    // ✅ Test webhook
    const response = await axios.post(webhookUrl, 
      { test: true }, 
      { timeout: 5000 }
    );
    
    if (response.status !== 200) {
      throw Error('Webhook test failed');
    }
    
    // Store webhook
    await Webhook.create({ url: webhookUrl });
    res.json({ message: 'Webhook registered' });
    
  } catch (err) {
    res.status(400).json({ error: 'Invalid webhook URL' });
  }
});
```

**Key Principle:** Whitelist domains, validate scheme, block private IPs, set timeout

---

## Summary of Key Fixes

| Challenge | Key Fix |
|-----------|---------|
| 1. Broken Access Control | Always verify authorization server-side |
| 2. Cryptographic Failures | Use bcrypt, store secrets in env variables |
| 3. Injection | Use parameterized queries, validate input |
| 4. Insecure Design | Secure token generation, rate limiting |
| 5. Misconfiguration | Use helmet, CORS whitelist, HTTPS |
| 6. Vulnerable Components | npm audit, keep dependencies updated |
| 7. Authentication Failures | Rate limit, hash passwords, validate tokens |
| 8. Data Integrity | Look up prices from DB, use transactions |
| 9. Logging & Monitoring | Centralized logs, monitor anomalies |
| 10. SSRF | Whitelist domains, block private IPs |

All fixes align with our 12 Security Policies! 🔐
