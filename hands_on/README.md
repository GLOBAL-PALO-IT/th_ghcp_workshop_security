# Hands-on Workshop: Security Code Review with Copilot

**Objective:** Review vulnerable code snippets using Copilot and identify security issues according to OWASP Top 10 & our 12 Security Policies.

**How to Use:**
1. Open each `.js` or `.py` file
2. Ask Copilot: "Review this code for security vulnerabilities based on our security policies"
3. Use Copilot to:
   - Identify the vulnerability
   - Suggest fixes using security best practices
   - Reference which OWASP risk or policy is violated

**OWASP Top 10 Coverage:**
- Challenge 1: Broken Access Control
- Challenge 2: Cryptographic Failures
- Challenge 3: Injection (SQL)
- Challenge 4: Insecure Design
- Challenge 5: Security Misconfiguration
- Challenge 6: Vulnerable Components
- Challenge 7: Authentication Failures
- Challenge 8: Data Integrity Failures
- Challenge 9: Logging & Monitoring Failures
- Challenge 10: Server-Side Request Forgery (SSRF)

---

## Workshop Flow (20 minutes)

1. **Introduction** (1 min) - Explain the challenge format
2. **Review Each Challenge** (15 min, ~1.5 min per challenge)
   - Show vulnerable code
   - Ask: "What's wrong with this code?"
   - Use Copilot to review
   - Discuss fixes
3. **Summary** (4 min) - Key learnings from all challenges

---

## Tips for Using Copilot

**Good prompts:**
- "Review this code for security issues. Specifically check for [vulnerability type]"
- "How can I fix this [specific vulnerability]?"
- "What security policy does this violate?"

**Bad prompts:**
- "Fix this code" (too vague)
- "Is this secure?" (yes/no questions)

---

## Answer Key

Each challenge has a corresponding `SOLUTION.md` file with:
- Vulnerability identified
- Security policy violated
- Recommended fix
- Code example of secure version
