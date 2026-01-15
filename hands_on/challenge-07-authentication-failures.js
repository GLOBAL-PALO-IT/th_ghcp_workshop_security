/**
 * Challenge 7: Authentication Failures
 * OWASP Top 10 #7: Authentication Failures
 * 
 * Task: Review this code. What authentication issues do you see?
 * 
 * Scenario: User login and session management
 * Ask Copilot: "Review this authentication code for weaknesses"
 */

const express = require('express');
const app = express();

// ❌ VULNERABLE: Weak authentication implementation
app.post('/api/login', (req, res) => {
  const username = req.body.username;
  const password = req.body.password;
  
  // Issue #1: No input validation
  // Can pass null, undefined, empty strings
  
  // Issue #2: Using plain text password comparison (from Challenge #2)
  db.query(
    'SELECT * FROM users WHERE username = ?',
    [username],
    (err, users) => {
      if (users.length > 0 && users[0].password === password) {
        // ❌ Password should be hashed, compared with bcrypt.compare()
        
        // Issue #3: No rate limiting on login attempts
        // Attacker can brute force passwords
        
        // Issue #4: Session token is predictable
        const sessionId = username + Date.now(); // ❌ Can be guessed
        
        // Issue #5: Session stored without expiration
        // Sessions live forever unless explicitly deleted
        res.cookie('sessionId', sessionId);
        // Should include: maxAge, httpOnly, Secure, SameSite
        
        res.json({ 
          success: true,
          // Issue #6: Revealing too much information
          userId: users[0].id,
          token: sessionId,
          role: users[0].role
        });
      } else {
        // ❌ Different error messages for invalid user vs password
        res.status(401).json({ error: 'Invalid username or password' });
        // But internally: console.log('User not found'); // ❌ Information leakage
      }
    }
  );
});

// ❌ VULNERABLE: Weak session validation
const authenticateUser = (req, res, next) => {
  // Issue #7: Session not validated against server state
  // Client could forge session tokens
  
  const sessionId = req.cookies.sessionId;
  
  // Issue #8: No session timeout check
  // Never checks if session is expired
  
  // Issue #9: No CSRF token validation
  // Vulnerable to Cross-Site Request Forgery
  
  if (sessionId) {
    req.authenticated = true;
    next();
  } else {
    res.status(401).json({ error: 'Not authenticated' });
  }
};

// ❌ VULNERABLE: No multi-factor authentication (MFA)
// Single factor (password) is insufficient for sensitive operations

// ❌ VULNERABLE: No account lockout after failed attempts
// Attacker can try unlimited password combinations

// ❌ VULNERABLE: Session fixation possible
// Attacker can set a known session ID and wait for user to login

// ❌ VULNERABLE: Cookie security flags missing
// Cookies should have: HttpOnly, Secure, SameSite=Strict

app.get('/api/protected', authenticateUser, (req, res) => {
  res.json({ data: 'sensitive information' });
});

// Issues Summary:
// 1. No input validation on credentials
// 2. Plain text password comparison
// 3. No rate limiting on login
// 4. Predictable session tokens
// 5. No session expiration
// 6. Information disclosure in responses
// 7. Session forgery possible
// 8. No session timeout validation
// 9. No CSRF protection
// 10. No multi-factor authentication
// 11. No account lockout mechanism
// 12. Session fixation possible
// 13. Missing cookie security flags
