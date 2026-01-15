# Instructor Guide: Hands-on Security Workshop

## Workshop Overview

**Duration:** 20 minutes (15 min presentation + 5 min discussion)

**Objective:** Developers review vulnerable code using Copilot to identify security issues and propose fixes.

**Format:** Each challenge presents a vulnerable code snippet. Participants use Copilot to review and suggest fixes.

---

## How to Run the Workshop

### Step 1: Setup (2 minutes)
1. Ensure all participants have GitHub Copilot or Cursor installed
2. Share or open the challenge files from `/hands_on` folder
3. Open `README.md` to explain the format

### Step 2: Go Through Each Challenge (1.5 minutes per challenge)

**For each challenge:**

1. **Show the code** (20 seconds)
   - Display the vulnerable code on screen
   - Ask: "What security issues do you see?"
   - Give participants 20 seconds to think

2. **Use Copilot to review** (40 seconds)
   - Open Copilot chat
   - Ask: "Review this code for security vulnerabilities based on OWASP Top 10"
   - Wait for Copilot's analysis

3. **Discuss the findings** (30 seconds)
   - Highlight the vulnerability
   - Explain which OWASP risk and policy it violates
   - Show the fix (from `SOLUTIONS.md`)

### Step 3: Wrap-up (3 minutes)
- Review key learnings
- Discuss how to apply this to their own code
- Answer questions

---

## Challenge-by-Challenge Guide

### Challenge 1: Broken Access Control (IDOR)

**Talking Points:**
- Attacker accesses other users' data by changing ID in URL
- Application never checks if user owns the resource
- This is IDOR (Insecure Direct Object Reference)

**Demo with Copilot:**
```
"Review this endpoint for access control vulnerabilities. 
Specifically check if the user is authorized to access the resource."
```

**Key Learning:**
> Always verify on server-side that the authenticated user owns the resource

**Reference:** Policy #9 - Resource Identifiers and Access Control

---

### Challenge 2: Cryptographic Failures

**Talking Points:**
- MD5 is cryptographically broken (vulnerable to rainbow tables)
- No salt means identical passwords have identical hashes
- Hardcoded secrets are visible in source code
- Plain text storage exposes everything

**Demo with Copilot:**
```
"What are the cryptographic issues in this password hashing code?
Suggest improvements using industry best practices."
```

**Key Learning:**
> Use bcrypt or Argon2, store secrets in environment variables, never hardcode keys

**Reference:** Policy #4 - Canonicalization, Policy #11 - Trusted Libraries

---

### Challenge 3: SQL Injection

**Talking Points:**
- String concatenation allows SQL syntax injection
- Attacker can manipulate queries: `'; DROP TABLE products; --`
- No input validation or parameterization

**Demo with Copilot:**
```
"This code has SQL injection vulnerabilities. How can we fix it using parameterized queries?"
```

**Key Learning:**
> Never concatenate user input into SQL. Always use parameterized queries.

**Reference:** Policy #6 - Injection Prevention

---

### Challenge 4: Insecure Design

**Talking Points:**
- Password reset uses sequential tokens (predictable)
- Tokens never expire
- No rate limiting (brute force possible)
- User enumeration via different error messages

**Demo with Copilot:**
```
"Design a secure password reset flow with rate limiting, token expiration, and no user enumeration."
```

**Key Learning:**
> Design security in from the start, not as an afterthought

**Reference:** Policy #3 & #5 - Type/Format checks, Fail-safe

---

### Challenge 5: Security Misconfiguration

**Talking Points:**
- Stack traces exposed to users (information disclosure)
- CORS allows any origin
- Missing security headers
- Default credentials, secrets in code

**Demo with Copilot:**
```
"What security headers and configurations should an Express.js app have?
Include helmet, CORS, HTTPS enforcement."
```

**Key Learning:**
> Use security libraries (helmet), secure defaults, validate configuration

**Reference:** Policy #12 - Logging & Monitoring

---

### Challenge 6: Vulnerable Components

**Talking Points:**
- Very old versions have known CVEs
- `npm audit` can find and fix many issues
- Automated scanning (Dependabot, Snyk) catches updates

**Demo with Copilot:**
```
"Review this package.json. Which dependencies need updating and why?"
```

**Key Learning:**
> Keep dependencies updated, use `npm audit`, have automated scanning

**Reference:** Policy #11 - Trusted Libraries

---

### Challenge 7: Authentication Failures

**Talking Points:**
- No rate limiting (brute force possible)
- Weak session tokens
- No session expiration
- Different error messages (user enumeration)
- Missing security flags on cookies

**Demo with Copilot:**
```
"Design a secure login system with rate limiting, bcrypt hashing, and secure session handling."
```

**Key Learning:**
> Hash passwords with bcrypt, rate limit login, secure cookies, server-side validation

**Reference:** Policy #3, #6, #11, #12

---

### Challenge 8: Data Integrity

**Talking Points:**
- Client supplies price (not trusted)
- No transaction integrity (one query fails = data inconsistent)
- Insecure deserialization (RCE possible)
- No audit trail

**Demo with Copilot:**
```
"How can we make this purchase transaction more secure and add audit logging?"
```

**Key Learning:**
> Trust the database, not the client. Use transactions. Whitelist deserialization.

**Reference:** Policy #2 - Whitelisting, Policy #8 - Deserialization

---

### Challenge 9: Logging & Monitoring

**Talking Points:**
- No logs of login attempts (can't detect brute force)
- No centralized logging (logs scattered)
- No anomaly detection (can't detect attacks)
- Missing audit trail

**Demo with Copilot:**
```
"Design a comprehensive logging and monitoring strategy for security events.
What should we log? How can we detect anomalies?"
```

**Key Learning:**
> Log security events centrally, monitor for anomalies, audit sensitive operations

**Reference:** Policy #12 - Logging & Monitoring

---

### Challenge 10: SSRF

**Talking Points:**
- Direct URL fetch without validation
- Attacker can access internal services
- Can read `/etc/passwd`, AWS metadata service, Redis, etc.
- Whitelist is essential

**Demo with Copilot:**
```
"How can we safely fetch user-supplied URLs while preventing SSRF attacks?"
```

**Key Learning:**
> Whitelist allowed domains, block private IPs, validate scheme, set timeout

**Reference:** Policy #2 - Whitelisting

---

## Discussion Points for Each Challenge

### After reviewing each challenge, ask participants:

1. **Have you seen this vulnerability before?**
   - Engage with real-world experience
   - Share war stories if appropriate

2. **How would you fix this in your code?**
   - Get them thinking about solutions
   - Validate their understanding

3. **How does this relate to our 12 policies?**
   - Connect to the framework
   - Reinforce key principles

4. **What tools/libraries would help?**
   - Emphasize using established libraries
   - Don't reinvent security

---

## Tips for Effective Workshop

### Do:
✅ **Show real code** - Use actual vulnerable patterns
✅ **Use Copilot live** - Demonstrate its capabilities
✅ **Discuss trade-offs** - Security vs. usability
✅ **Connect to business** - Show impact (data breach, compliance, trust)
✅ **Encourage questions** - Make it interactive
✅ **Share examples** - From real vulnerabilities, CVEs

### Don't:
❌ **Lecture** - Make it interactive
❌ **Go too fast** - Give time to absorb
❌ **Assume knowledge** - Explain basics first
❌ **Skip the "why"** - Why does this matter?
❌ **Use only theory** - Show practical code

---

## Key Messages to Reinforce

1. **Security is a journey, not a destination**
   - Continuous learning and improvement
   - Regular code reviews and audits

2. **Use established patterns and libraries**
   - Don't reinvent security
   - Copilot helps with consistency

3. **Think like an attacker**
   - What could go wrong?
   - How would you exploit this?

4. **Security is everyone's responsibility**
   - Developers are first line of defense
   - Security reviews should be normal

5. **Tools help but can't replace thinking**
   - Copilot is a good guide
   - But human review is essential

---

## Copilot Prompts Reference

Use these prompts when reviewing challenges:

- "Review this code for security vulnerabilities"
- "What OWASP risks does this violate?"
- "How would an attacker exploit this?"
- "Suggest a secure implementation of this feature"
- "What security headers are missing?"
- "How can we prevent this attack?"
- "What validation is missing from this input?"
- "Design a secure [feature] following our security policies"

---

## Success Criteria

After this workshop, participants should be able to:

✅ Identify common OWASP Top 10 vulnerabilities in code
✅ Use Copilot effectively to review code security
✅ Propose fixes based on security best practices
✅ Connect code issues to business risk
✅ Reference security policies in code reviews
✅ Ask better security questions during reviews

---

## Extended Workshop (30+ minutes)

If you have more time:

1. **Live coding challenge** (10 min)
   - Ask participants to write a secure endpoint together
   - Use Copilot to help
   - Review with group

2. **Q&A session** (10 min)
   - Address specific concerns
   - Discuss organizational security challenges

3. **Action items** (5 min)
   - What will they change in their code?
   - How will they apply learning?
   - Set follow-up security review

---

## Assessment (Optional)

Give participants this quiz:

1. What's IDOR and how do you prevent it?
2. Why is parameterized queries important?
3. How do you securely hash passwords?
4. What does "fail securely" mean?
5. What's the difference between whitelist and blacklist validation?

---

## Resources

- **OWASP Top 10:** https://owasp.org/www-project-top-ten/
- **OWASP Cheat Sheets:** https://cheatsheetseries.owasp.org/
- **CWE Top 25:** https://cwe.mitre.org/top25/
- **GitHub Security:** https://docs.github.com/en/code-security
- **Copilot Security:** https://docs.github.com/en/copilot/using-github-copilot

---

## Feedback

After workshop:
- Ask for feedback
- Adjust challenges difficulty if needed
- Add organization-specific scenarios
- Track which vulnerabilities are most relevant

Good luck with your workshop! 🚀
