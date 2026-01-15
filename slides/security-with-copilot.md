---
marp: true
theme: default
paginate: true
backgroundColor: #fff
style: |
  section {
    font-family: 'Segoe UI', sans-serif;
  }
  h1 {
    color: #0078d4;
  }
  h2 {
    color: #0078d4;
    border-bottom: 3px solid #0078d4;
    padding-bottom: 10px;
  }
  .highlight {
    background-color: #fff3cd;
    padding: 2px 4px;
    border-radius: 3px;
  }
---

# Security with Copilot
### AI-Powered Security-Focused Validation for Developers

---

## Workshop Overview

**Duration:** 30 นาที (10 นาทีพรีเซ้น + 20 นาทีแฮนด์ส-ออน)

**Objective:**
- เข้าใจความเสี่ยง Security ที่พบบ่อย
- เรียนรู้ Security Policies สำหรับการใช้ Copilot
- ปฏิบัติจริง (Hands-on) การ validate input อย่างปลอดภัย

**Target Audience:** Developers ที่ใช้ GitHub Copilot

---

## OWASP Top 10 Security Risks

| # | Risk | Impact |
|---|------|--------|
| 1 | **Broken Access Control** | ผู้ใช้เข้าถึง resource ที่ไม่มีสิทธิ์ |
| 2 | **Cryptographic Failures** | ข้อมูลที่เข้ารหัสถูก bypass |
| 3 | **Injection** | SQL, Command, XPath Injection |
| 4 | **Insecure Design** | ออกแบบ application โดยไม่คิดถึง security |
| 5 | **Security Misconfiguration** | Configuration ที่ไม่ปลอดภัย |
| 6 | **Vulnerable Components** | ใช้ libraries ที่มี vulnerability |
| 7 | **Authentication Failures** | ล้มเหลวในการยืนยันตัวตน |
| 8 | **Data Integrity Failures** | ข้อมูลที่ไม่ได้รับการป้องกัน |
| 9 | **Logging & Monitoring Failures** | ไม่มี logs สำหรับการติดตาม |
| 10 | **SSRF** | Server-Side Request Forgery |

---

## Copilot ช่วยด้านความปลอดภัยได้อย่างไร

- **ช่วยเขียน code ที่ secure** - Suggest best practices
- **ค้นหา vulnerabilities** - ตรวจสอบ code patterns
- **สร้าง validation logic** - Input sanitization & validation
- **ทำให้ consistent** - Enforce security policies ตลอด codebase
- **Education** - อธิบายวิธีการป้องกัน

---

## Security Policy #1-2
### Untrusted Input & Whitelisting

**Policy #1: Untrusted Input MUST be Validated**
- Treat **EVERY** external input as untrusted
- Validate on **server-side** (trusted backend)
- Client-side validation = UX only ❌ Not for security

**Policy #2: Use Whitelists (Allowlists)**
- Define strict allowlists (positive validation)
- Permit only: specific characters, formats, values, lengths
- NEVER use denylists (blacklists) → easily bypassed

**Example:**
```javascript
// BAD: Denylist
if (!input.includes("<script>")) process(input);

// GOOD: Whitelist
const validStates = ["CA", "NY", "TX"];
if (!validStates.includes(stateCode)) throw Error("Invalid state");
```

---

## Security Policy #3-4
### Type Checking & Canonicalization

**Policy #3: Type, Length, Range, Format Checks**
- Enforce data types (integer, date, enum)
- Fixed format validation using regex: `^...$`
- Length limits to prevent overflow
- Value ranges and bounds checking

**Policy #4: Canonicalization**
- Normalize input to consistent encoding (UTF-8)
- Decode: URL-encoding, HTML entities, etc.
- **Then** apply validation rules
- Prevents encoded bypass attacks

**Example:**
```javascript
// Type, length, and range check
const age = parseInt(input, 10);
if (isNaN(age) || age < 0 || age > 150) {
  throw Error("Invalid age");
}

// Canonicalize before validate
const normalized = decodeURIComponent(input).trim();
if (!/^[a-zA-Z0-9_]+$/.test(normalized)) {
  throw Error("Invalid characters");
}
```

---

## Security Policy #5-6
### Fail-Safe & Injection Prevention

**Policy #5: Reject on Failure (Fail-Safe Defaults)**
- NEVER process unvalidated input
- NEVER partially accept bad data
- Reject immediately with generic error
- Log the attempt (without sensitive data)

**Policy #6: Injection Prevention**
- NEVER concatenate input into queries
- Use **Parameterized Queries** (Prepared Statements)
- Use **ORM** query builders
- Use **Stored Procedures** with parameters

**Example:**
```javascript
// BAD: SQL Injection Risk
const query = "SELECT * FROM users WHERE id = " + userId;

// GOOD: Parameterized Query
const query = "SELECT * FROM users WHERE id = ?";
db.query(query, [userId]);
```

---

## Security Policy #7-8
### XSS Prevention & Deserialization

**Policy #7: Cross-Site Scripting (XSS) Prevention**
- Strip/reject HTML & script tags
- Validate text inputs to disallow `<` and `>`
- **Always HTML-encode output** (not just input)
- Use context-aware encoding (OWASP Sanitizer)

**Policy #8: Serialization & Deserialization**
- AVOID deserializing untrusted data
- Use simple formats: JSON, XML
- Whitelist allowed classes/types
- Implement integrity checks (signatures)

**Example:**
```javascript
// XSS Protection
const userInput = "<script>alert('xss')</script>";
const sanitized = DOMPurify.sanitize(userInput);
document.innerHTML = sanitized; // Safe

// Safe Deserialization
const json = JSON.parse(untrustedString); // Type-safe
// NOT: eval(untrustedString);
```

---

## Security Policy #9-10
### Access Control & API Security

**Policy #9: Resource Identifiers & Access Control**
- NEVER trust user-supplied IDs
- Verify authorization on **server-side**
- Enforce "deny by default"
- Check: user owns this resource

**Policy #10: API & Mobile Specifics**
- Validate JSON/XML with schemas
- Verify Content-Type headers
- Re-validate mobile app inputs
- Validate deep links & intents

**Example:**
```javascript
// Access Control Check
async function getAccount(userId, accountId) {
  const user = await getAuthenticatedUser(); // From session
  const account = await Account.findById(accountId);
  
  if (account.ownerId !== user.id) {
    throw Error("Unauthorized"); // Deny by default
  }
  return account;
}
```

---

## Security Policy #11-12
### Validation Libraries & Monitoring

**Policy #11: Use Trusted Libraries**
- Use framework validators (Bean Validation)
- Apache Commons Validator
- OWASP ESAPI
- Centralize validation logic
- Unit test all validation rules

**Policy #12: Logging & Monitoring**
- Log validation failures (without sensitive data)
- Alert on repeated invalid attempts
- Implement rate limiting
- Use SAST/DAST in CI/CD pipeline

**Example:**
```javascript
// Centralized Validation
const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(email)) {
    logger.warn(`Invalid email attempt: ${Date.now()}`);
    throw Error("Invalid email");
  }
};

// Use validator library
const { validationResult } = require('express-validator');
app.post('/register', 
  body('email').isEmail().normalizeEmail(),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json(errors);
  }
);
```

---

## SecureCodeWarrior AI Security Rules

**Industry-Standard Rules for AI-Powered Development**

Platform-Specific Best Practices:

| Platform | Key Focus Areas |
|----------|-----------------|
| **Backend** | Parameterized queries, CORS, Rate limiting, Error handling |
| **Frontend** | DOMPurify, CSP headers, XSS prevention, Input validation |
| **Mobile** | WebView security, HTTPS enforcement, Data sanitization |

**Integration with Our 12 Policies:**
- SCW Rules extend & complement our validation framework
- Covers platform-specific implementation details
- Provides ready-to-use rules for Copilot/Cursor/Windsurf

---

## Best Practices Summary

1. **Validate Everything** - Server-side, always
2. **Whitelist First** - Positive validation only
3. **Defense in Depth** - Multiple layers of protection
4. **Fail Securely** - Reject invalid input immediately
5. **Keep It Simple** - Avoid complex validation logic
6. **Test Thoroughly** - Unit test all validation
7. **Log & Monitor** - Track suspicious activity
8. **Stay Updated** - Use latest security libraries
9. **Code Review** - Peer review security code
10. **Use Copilot Wisely** - Ask for secure code patterns

---

## Hands-on Demo

### Task: Build Secure User Registration Endpoint

**Requirements:**
1. Validate email (format & length)
2. Validate password (strength)
3. Validate username (alphanumeric, length)
4. Check for duplicate email
5. Hash password before storing
6. Log invalid attempts

**Use Copilot to:**
- Generate validation functions
- Create input sanitization logic
- Implement access control checks
- Add security logging

---

## Summary: Security Rules to Remember

| Rule | DO | DON'T |
|------|-------|---------|
| **Input** | Validate server-side | Trust client-side only |
| **Validation** | Whitelist | Blacklist |
| **Database** | Parameterized queries | String concatenation |
| **Output** | HTML-encode | Raw user input |
| **Access** | Check authorization | Trust user IDs |
| **Errors** | Generic messages | Leak details |
| **Logging** | Log failures | Log secrets |
| **Libraries** | Use validators | Custom code |

---

## Key Takeaways

**Security is not optional** - It's part of every feature

**Copilot helps but doesn't guarantee security** - YOU are responsible

**Learn the patterns** - OWASP Top 10, SOLID principles

**Test everything** - Unit tests, integration tests, security tests

**Make it a habit** - Secure coding practices every day

---

## Q&A Time

ถามอะไรก็ได้ เกี่ยวกับ:
- Security Policies
- Input Validation
- Copilot Usage
- Best Practices
- Real-world Examples

---

## Contact & Resources

- **OWASP Top 10:** https://owasp.org/www-project-top-ten/
- **OWASP Cheat Sheets:** https://cheatsheetseries.owasp.org/
- **GitHub Copilot Security:** https://docs.github.com/en/copilot/using-github-copilot
- **Questions?** Ask your instructor or team lead
