/**
 * Challenge 5: Security Misconfiguration
 * OWASP Top 10 #5: Security Misconfiguration
 * 
 * Task: Review this configuration. What's misconfigured?
 * 
 * Scenario: Express.js application configuration
 * Ask Copilot: "Review this configuration for security issues"
 */

const express = require('express');
const app = express();

// ❌ VULNERABLE: Running in development mode in production
if (!process.env.NODE_ENV || process.env.NODE_ENV === 'development') {
  // Issue #1: Detailed error messages exposed to users
  app.use((err, req, res, next) => {
    res.status(500).json({
      error: err.message, // ❌ Reveals stack trace and implementation details
      stack: err.stack,   // ❌ Shows internal code paths
      database: err.db,   // ❌ Leaks database details
      query: err.query    // ❌ Leaks database queries
    });
  });
}

// ❌ VULNERABLE: CORS not restricted
app.use(require('cors')()); // Accept requests from ANY origin
// Should be: app.use(cors({ origin: 'https://trusted-domain.com' }));

// ❌ VULNERABLE: No security headers
// Missing:
// - Content-Security-Policy
// - X-Frame-Options
// - X-Content-Type-Options
// - Strict-Transport-Security
// - X-XSS-Protection

// ❌ VULNERABLE: No HTTPS enforcement
// Should enforce HTTPS and redirect HTTP to HTTPS
// Missing: app.use(require('helmet')());

// ❌ VULNERABLE: Default credentials
const dbConfig = {
  host: 'localhost',
  user: 'root',      // ❌ Default MySQL user
  password: 'root',  // ❌ Default password
  database: 'app'
};

// ❌ VULNERABLE: Secrets in environment not validated
// No check if required env variables are set
// process.env.API_KEY could be undefined

// ❌ VULNERABLE: File upload without restrictions
app.post('/upload', (req, res) => {
  // Issue #2: No file type validation
  // Issue #3: No file size limit
  // Issue #4: Saved with original filename (path traversal risk)
  const file = req.files.upload;
  file.mv(`./uploads/${file.name}`); // ❌ Can write to any directory
  
  res.json({ message: 'File uploaded' });
});

// ❌ VULNERABLE: Directory listing enabled
// If not properly configured, /uploads directory could be browsable

// ❌ VULNERABLE: No rate limiting
// Anyone can make unlimited requests

app.listen(3000);
console.log('Server running in ' + (process.env.NODE_ENV || 'development') + ' mode');
