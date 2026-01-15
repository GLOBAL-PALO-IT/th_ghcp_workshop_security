/**
 * Challenge 2: Cryptographic Failures
 * OWASP Top 10 #2: Cryptographic Failures
 * 
 * Task: Review this code. What are the cryptographic issues?
 * 
 * Scenario: User authentication and password storage
 * Ask Copilot: "Review this code for cryptographic security issues"
 */

const crypto = require('crypto');

// ❌ VULNERABLE: Weak/inappropriate cryptography
function registerUser(username, password) {
  // Issue #1: Using MD5 for password hashing (cryptographically broken)
  const hashedPassword = crypto.createHash('md5').update(password).digest('hex');
  
  // Issue #2: No salt
  // MD5 is vulnerable to rainbow tables
  
  db.query(
    `INSERT INTO users (username, password) VALUES ('${username}', '${hashedPassword}')`,
    (err) => {
      if (!err) {
        console.log('User registered successfully');
      }
    }
  );
}

// ❌ VULNERABLE: Storing sensitive data in plain text
function loginUser(username, password) {
  db.query(
    `SELECT * FROM users WHERE username = '${username}'`,
    (err, rows) => {
      const user = rows[0];
      
      // Issue #3: Comparing with plain text instead of hashed
      if (user.password === password) {
        // Issue #4: Storing credentials in environment variable without encryption
        const token = crypto.randomBytes(16).toString('hex');
        return token;
      }
    }
  );
}

// ❌ VULNERABLE: Storing API keys in plain text
const API_KEY = 'sk-abc123def456'; // Secret key visible in code

// ❌ VULNERABLE: Transmitting over HTTP (not HTTPS)
// Connection should enforce TLS/HTTPS
