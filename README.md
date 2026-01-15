# 🛡️ GitHub Copilot Security Workshop

AI-Powered Security-Focused Validation Features for Developer Copilot

> เวิร์คชอปนี้มีจุดประสงค์เพื่อสอนวิธีใช้ GitHub Copilot สำหรับการตรวจสอบและแก้ไขช่องโหว่ความปลอดภัยตามมาตรฐาน OWASP Top 10

---

## 📌 ทำไมต้องเรียนรู้เรื่อง Security กับ Copilot?

- ✅ **ชุด Rules ที่ชัดเจน** - มี Security Guidelines ที่ Copilot จะตรวจสอบทุกครั้ง
- ✅ **Input Validation** - ตรวจสอบ Untrusted Input อย่างถูกต้อง
- ✅ **Injection Prevention** - ป้องกัน SQL/XSS/Command Injection
- ✅ **Access Control** - ตรวจสอบสิทธิ์การเข้าถึงทรัพยากร
- ✅ **Cryptographic Security** - ใช้ best practices สำหรับเข้ารหัส

---

## 📁 โครงสร้างเวิร์คชอป

```
th_ghcp_workshop_security/
├── README.md                                    # ไฟล์นี้
├── slides/
│   └── security-with-copilot.md               # สไลด์การบรรยาย
├── hands_on/
│   ├── README.md                              # คำแนะนำการทำ Hands-on
│   ├── INSTRUCTOR_GUIDE.md                    # คู่มืออาจารย์
│   ├── SOLUTIONS.md                           # เฉลย Challenge ทั้งหมด
│   ├── challenge-01-broken-access-control.js  # Challenge 1: IDOR & Access Control
│   ├── challenge-02-cryptographic-failures.js # Challenge 2: Cryptographic Issues
│   ├── challenge-03-injection.js              # Challenge 3: SQL/Command Injection
│   ├── challenge-04-insecure-design.js        # Challenge 4: Insecure Design
│   ├── challenge-05-misconfiguration.js       # Challenge 5: Security Misconfiguration
│   ├── challenge-06-vulnerable-components.json# Challenge 6: Vulnerable Dependencies
│   ├── challenge-07-authentication-failures.js# Challenge 7: Auth & Session
│   ├── challenge-08-data-integrity.js         # Challenge 8: Data Integrity
│   ├── challenge-09-logging-monitoring.js     # Challenge 9: Logging & Monitoring
│   └── challenge-10-ssrf.js                   # Challenge 10: SSRF
└── .github/
    └── copilot-instructions.md                # Security Guidelines สำหรับ Copilot
```

---

## 🚀 เริ่มต้นใช้งาน

### ข้อกำหนด

- Node.js >= 16.0.0
- npm >= 7.0.0
- GitHub Copilot ใน VS Code (หรือ IDE อื่น)
- Git

### การติดตั้ง

```bash
# 1. Clone repository
git clone <repository-url>
cd th_ghcp_workshop_security

# 2. ติดตั้ง dependencies (ถ้ามี)
npm install

# 3. เปิด VS Code
code .
```

### การใช้งาน Copilot

1. **เปิด Hands-on Files**
   - ไปที่ `hands_on/` folder
   - เลือก challenge ที่ต้องการ

2. **ติดต่อ Copilot**
   - Mac: `Cmd + I`
   - Windows/Linux: `Ctrl + I`
   - พิมพ์: "Review this code for security vulnerabilities"

3. **ทำความเข้าใจปัญหา**
   - อ่านคำแนะนำของ Copilot
   - ดูเฉลยใน `SOLUTIONS.md`

4. **ปรับปรุงโค้ด**
   - ใช้คำแนะนำของ Copilot เขียนโค้ดที่ปลอดภัย
   - ตรวจสอบกับ Security Guidelines

---

## 🎯 OWASP Top 10 Challenges

### Challenge 01: Broken Access Control (IDOR)
**ปัญหา:** ไม่มีการตรวจสอบสิทธิ์ผู้ใช้  
**CVE Example:** CVE-2021-26295  
**ตัวอักษร:** ใช้ได้กับบัญชี ID ของคนอื่น

📄 [challenge-01-broken-access-control.js](hands_on/challenge-01-broken-access-control.js)

---

### Challenge 02: Cryptographic Failures
**ปัญหา:** ใช้ MD5/SHA1, ไม่มี salt, plaintext secrets  
**CVE Example:** CVE-2021-23337 (Lodash)  
**ตัวอักษร:** บัญชีถูก hack, ข้อมูลรั่ว

📄 [challenge-02-cryptographic-failures.js](hands_on/challenge-02-cryptographic-failures.js)

---

### Challenge 03: Injection
**ปัญหา:** SQL/Command Injection, XPath Injection  
**CVE Example:** CVE-2019-9193 (PostgreSQL)  
**ตัวอักษร:** เข้าถึงฐานข้อมูลทั้งหมด

📄 [challenge-03-injection.js](hands_on/challenge-03-injection.js)

---

### Challenge 04: Insecure Design
**ปัญหา:** ไม่มี rate limiting, weak password policy  
**CVE Example:** CVE-2021-44228 (Log4j)  
**ตัวอักษร:** Brute force attack

📄 [challenge-04-insecure-design.js](hands_on/challenge-04-insecure-design.js)

---

### Challenge 05: Security Misconfiguration
**ปัญหา:** Default credentials, debug mode, sensitive headers  
**CVE Example:** CVE-2021-34473 (MS Exchange)  
**ตัวอักษร:** Information disclosure

📄 [challenge-05-misconfiguration.js](hands_on/challenge-05-misconfiguration.js)

---

### Challenge 06: Vulnerable Components
**ปัญหา:** Outdated packages, deprecated libraries  
**CVE Example:** CVE-2021-23337 (Lodash)  
**ตัวอักษร:** RCE from dependencies

📄 [challenge-06-vulnerable-components.json](hands_on/challenge-06-vulnerable-components.json)

---

### Challenge 07: Authentication Failures
**ปัญหา:** Weak session, no MFA, broken password reset  
**CVE Example:** CVE-2021-35645 (Django)  
**ตัวอักษร:** Unauthorized access

📄 [challenge-07-authentication-failures.js](hands_on/challenge-07-authentication-failures.js)

---

### Challenge 08: Data Integrity
**ปัญหา:** Unsigned messages, no verification  
**CVE Example:** CVE-2020-25644 (JWT)  
**ตัวอักษร:** Token tampering

📄 [challenge-08-data-integrity.js](hands_on/challenge-08-data-integrity.js)

---

### Challenge 09: Logging & Monitoring
**ปัญหา:** ไม่มี audit log, slow detection  
**CVE Example:** CVE-2021-44228 (Log4j)  
**ตัวอักษร:** Breach undetected for months

📄 [challenge-09-logging-monitoring.js](hands_on/challenge-09-logging-monitoring.js)

---

### Challenge 10: SSRF (Server-Side Request Forgery)
**ปัญหา:** ไม่ validate URL, trusted internal requests  
**CVE Example:** CVE-2021-35464 (SolarWinds)  
**ตัวอักษร:** Access internal services, cloud metadata

📄 [challenge-10-ssrf.js](hands_on/challenge-10-ssrf.js)

---

## 🛡️ Security Guidelines

ดู [copilot-instructions.md](.github/copilot-instructions.md) สำหรับรายละเอียดเต็ม

### หลักการสำคัญ 12 ข้อ:

1. ✅ **Untrusted Input MUST be Validated**
2. ✅ **Use Whitelists (Allowlists) for Validation**
3. ✅ **Type, Length, Range, Format Checks**
4. ✅ **Canonicalization**
5. ✅ **Reject on Failure (Fail-Safe)**
6. ✅ **Injection Prevention**
7. ✅ **Cross-Site Scripting (XSS)**
8. ✅ **Serialization & Deserialization**
9. ✅ **Resource Identifiers & Access Control**
10. ✅ **API & Mobile Specifics**
11. ✅ **Trusted Libraries & Centralized Validation**
12. ✅ **Logging & Monitoring**

---

## 📚 Resources

### Hands-on Guide
- [Hands-on README](hands_on/README.md) - วิธีการทำ challenges
- [Instructor Guide](hands_on/INSTRUCTOR_GUIDE.md) - คู่มือการสอน
- [Solutions](hands_on/SOLUTIONS.md) - เฉลยสำหรับทั้ง 10 challenges

### สไลด์การบรรยาย
- [Security with Copilot](slides/security-with-copilot.md)

### เอกสารอ้างอิง
- [OWASP Top 10 2021](https://owasp.org/Top10/)
- [OWASP API Security Top 10](https://owasp.org/www-project-api-security/)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [GitHub Copilot Security Best Practices](https://github.blog/2023-09-06-security-of-github-copilot/)

---

## 🎓 วิธีการทำ Workshop

### สำหรับ Instructor
1. ให้ Participants ทำการ Setup ตามส่วน "เริ่มต้นใช้งาน"
2. อธิบายแต่ละ OWASP Top 10 issue
3. ให้แต่ละคน open challenge files และใช้ Copilot
4. อภิปรายคำแนะนำของ Copilot
5. ดูเฉลยใน SOLUTIONS.md
6. ทำการ Code Review ร่วมกัน

### สำหรับ Participant
1. เลือก Challenge ที่สนใจ
2. อ่านความเห็นในโค้ด (❌ VULNERABLE section)
3. เปิด Copilot และถามเกี่ยวกับช่องโหว่
4. เข้าใจปัญหาและวิธีแก้ไข
5. เขียนโค้ดที่ปลอดภัย
6. ตรวจสอบกับเฉลย

---

## 📊 Expected Learning Outcomes

หลังจบเวิร์คชอป ผู้เข้าร่วมจะสามารถ:

- ✅ ระบุช่องโหว่ OWASP Top 10 ได้
- ✅ เข้าใจสาเหตุและผลกระทบของแต่ละช่องโหว่
- ✅ ใช้ GitHub Copilot เพื่อหาปัญหา Security
- ✅ เขียนโค้ด Input Validation ที่ถูกต้อง
- ✅ ใช้ Parameterized Queries ป้องกัน Injection
- ✅ ใช้ Bcrypt/Argon2 สำหรับ Password Hashing
- ✅ Implement Access Control ที่ถูกต้อง
- ✅ ทำ Security Code Review ได้

---

## 🔗 Links

- 📖 [OWASP Top 10 2021](https://owasp.org/Top10/)
- 🛡️ [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- 💻 [GitHub Copilot Docs](https://docs.github.com/en/copilot)
- 🔐 [CWE Top 25](https://cwe.mitre.org/top25/)

---

**Happy Secure Coding! 🚀🛡️**

สำหรับคำถามหรือข้อเสนอแนะ โปรดติดต่อผู้ดำเนินการ Workshop
