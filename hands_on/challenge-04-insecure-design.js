/**
 * Challenge 4: Insecure Design
 * OWASP Top 10 #4: Insecure Design
 * 
 * Task: Review this code. What design flaws do you see?
 * 
 * Scenario: Password reset feature
 * Ask Copilot: "Review this design for security issues"
 */

// ❌ VULNERABLE: Insecure password reset design
app.post('/api/forgot-password', (req, res) => {
  const email = req.body.email;
  
  db.query(
    'SELECT * FROM users WHERE email = ?',
    [email],
    (err, users) => {
      if (users.length > 0) {
        const user = users[0];
        
        // Issue #1: Using predictable reset token
        // Sequential number or simple timestamp-based token
        const resetToken = Date.now().toString();
        
        // Issue #2: Token never expires (or very long expiry)
        // No expiration time set in database
        
        // Issue #3: No rate limiting on password resets
        // Attacker can request resets infinitely for any email
        
        db.query(
          'UPDATE users SET reset_token = ? WHERE id = ?',
          [resetToken, user.id],
          (err) => {
            // Issue #4: Reveals if email exists in system
            res.json({ 
              message: 'Password reset link sent to ' + email // ❌ Information disclosure
            });
          }
        );
      } else {
        // ❌ Should return same message for non-existent emails
        // to avoid email enumeration
        res.json({ 
          message: 'Email not found in system' // ❌ Leaks information
        });
      }
    }
  );
});

// ❌ VULNERABLE: Reset endpoint without proper validation
app.post('/api/reset-password/:token', (req, res) => {
  const token = req.params.token;
  const newPassword = req.body.password;
  
  // Issue #5: No validation of new password
  // - No length check
  // - No complexity requirements
  // - Can be same as old password
  // - Can be weak password like "123"
  
  db.query(
    'SELECT * FROM users WHERE reset_token = ?',
    [token],
    (err, users) => {
      if (users.length > 0) {
        const user = users[0];
        
        // Issue #6: Password stored in plain text (from Challenge #2)
        db.query(
          'UPDATE users SET password = ?, reset_token = NULL WHERE id = ?',
          [newPassword, user.id],
          (err) => {
            res.json({ message: 'Password reset successfully' });
          }
        );
      }
    }
  );
});

// Design Issues Summary:
// - No CSRF protection
// - Predictable tokens
// - No token expiration
// - No rate limiting
// - User enumeration via email
// - Weak password validation
// - No multi-factor authentication option
