/**
 * Challenge 9: Logging & Monitoring Failures
 * OWASP Top 10 #9: Security Logging and Monitoring Failures
 * 
 * Task: Review this code. What logging/monitoring issues do you see?
 * 
 * Scenario: User access and error handling
 * Ask Copilot: "Review this code for logging and monitoring weaknesses"
 */

const express = require('express');
const app = express();

// ❌ VULNERABLE: No security logging
app.post('/api/login', (req, res) => {
  const username = req.body.username;
  const password = req.body.password;
  
  // Issue #1: No logging of login attempts
  // Attacker can attempt brute force without detection
  
  // Issue #2: No failed login logging
  // Can't detect suspicious patterns
  
  // Issue #3: No successful login logging
  // Can't audit who logged in and when
  
  db.query(
    'SELECT * FROM users WHERE username = ?',
    [username],
    (err, users) => {
      if (users && users[0].password === password) {
        res.json({ success: true, token: 'token123' });
      } else {
        res.status(401).json({ error: 'Invalid credentials' });
      }
    }
  );
});

// ❌ VULNERABLE: Logging sensitive information
app.get('/api/user/:id', (req, res) => {
  const userId = req.params.id;
  
  db.query(
    'SELECT * FROM users WHERE id = ?',
    [userId],
    (err, user) => {
      // Issue #4: Logging sensitive data
      console.log('User accessed:', user); // ❌ Logs password, SSN, credit card
      
      // Issue #5: Logging to console (not persistent)
      // Should log to file or centralized system
      
      if (user) {
        res.json(user);
      }
    }
  );
});

// ❌ VULNERABLE: No error logging for security events
app.post('/api/admin/delete', (req, res) => {
  // Issue #6: No logging of admin actions
  // Malicious admin could delete records without audit trail
  
  // Issue #7: Insufficient error details
  // Should log: who, what, when, where, result
  
  const itemId = req.body.itemId;
  
  db.query(
    'DELETE FROM important_data WHERE id = ?',
    [itemId],
    (err) => {
      if (err) {
        // Issue #8: Silent failure
        // Only logs to console, not to security log
        console.error('Delete failed:', err.message);
        res.status(500).json({ error: 'Database error' });
      } else {
        // Issue #9: No audit trail of deletion
        res.json({ success: true });
      }
    }
  );
});

// ❌ VULNERABLE: No anomaly detection
app.get('/api/data', (req, res) => {
  // Issue #10: No rate limiting or alerting
  // User could make 1000 requests/minute without alerts
  
  // Issue #11: No geographic anomaly detection
  // User could login from USA then 5 mins later from China
  // No alert would be raised
  
  // Issue #12: No behavioral anomaly detection
  // Unusual access patterns not monitored
  
  res.json({ data: 'some data' });
});

// ❌ VULNERABLE: No centralized logging
// All logging goes to console.log()
// Issue #13: Logs not persistent
// Issue #14: Logs not searchable
// Issue #15: Logs not tamper-proof

// ❌ VULNERABLE: No intrusion detection
// Issue #16: No IDS/IPS system
// Issue #17: No SIEM (Security Information and Event Management)
// Issue #18: No automated alerting system

// ❌ VULNERABLE: Insufficient monitoring
// What's NOT being monitored:
// - Failed authentication attempts
// - Privilege escalation attempts
// - Unusual data access patterns
// - Configuration changes
// - File integrity changes
// - Database schema changes

// ❌ VULNERABLE: Log retention policy missing
// Logs should be kept for compliance (e.g., 1-7 years)
// No retention policy = regulatory violation

// ❌ VULNERABLE: No log integrity checking
// Attacker could modify or delete logs
// Should use: append-only logs, digital signatures, separate storage

// ❌ VULNERABLE: Response times not monitored
// Could be under DDoS attack without knowing

// Proper logging should include:
// ✅ User identity
// ✅ Timestamp
// ✅ Action attempted
// ✅ Resource accessed
// ✅ Success/Failure status
// ✅ Client IP address
// ✅ Relevant context

// Monitoring should track:
// ✅ Failed login attempts (threshold alert)
// ✅ Brute force attacks
// ✅ Privilege escalation attempts
// ✅ Unusual API access patterns
// ✅ Large data downloads
// ✅ Configuration changes
// ✅ Error rates
// ✅ Response times
