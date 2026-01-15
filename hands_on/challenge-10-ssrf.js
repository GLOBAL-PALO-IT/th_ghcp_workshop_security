/**
 * Challenge 10: Server-Side Request Forgery (SSRF)
 * OWASP Top 10 #10: Server-Side Request Forgery (SSRF)
 * 
 * Task: Review this code. Can you spot the SSRF vulnerability?
 * 
 * Scenario: URL fetching and proxy functionality
 * Ask Copilot: "Review this code for SSRF vulnerabilities"
 */

const express = require('express');
const axios = require('axios');
const app = express();

// ❌ VULNERABLE: SSRF via URL parameter
app.get('/api/fetch-url', async (req, res) => {
  const urlToFetch = req.query.url; // User-supplied URL
  
  // Issue #1: Directly fetching user-supplied URL
  // No validation or allowlisting
  
  try {
    const response = await axios.get(urlToFetch);
    res.json({ content: response.data });
  } catch (err) {
    res.status(400).json({ error: 'Failed to fetch URL' });
  }
});

// Example SSRF Attacks:
// 1. Access internal services:
//    GET /api/fetch-url?url=http://internal-service:8080/admin
//
// 2. Access metadata service (AWS EC2):
//    GET /api/fetch-url?url=http://169.254.169.254/latest/meta-data/iam/security-credentials/
//    Returns: AWS credentials
//
// 3. Access localhost services:
//    GET /api/fetch-url?url=http://localhost:6379/FLUSHALL
//    Deletes all Redis data
//
// 4. Port scanning:
//    GET /api/fetch-url?url=http://192.168.1.1:8080
//    Tests if port is open (based on response time)
//
// 5. LDAP injection:
//    GET /api/fetch-url?url=ldap://internal-ldap-server/dc=example,dc=com
//
// 6. File reading:
//    GET /api/fetch-url?url=file:///etc/passwd
//    Reads sensitive files

// ❌ VULNERABLE: SSRF via webhook URLs
app.post('/api/setup-webhook', (req, res) => {
  const webhookUrl = req.body.url; // User-supplied webhook URL
  
  // Issue #2: No validation of webhook URL
  // Could point to internal services
  
  // Issue #3: No scheme validation
  // Could use: file://, gopher://, ftp://, etc.
  
  // Store webhook URL
  db.query(
    'INSERT INTO webhooks (url) VALUES (?)',
    [webhookUrl],
    (err) => {
      res.json({ message: 'Webhook registered' });
    }
  );
});

// When webhook is triggered:
app.get('/api/trigger-webhook/:id', async (req, res) => {
  const webhookId = req.params.id;
  
  db.query(
    'SELECT url FROM webhooks WHERE id = ?',
    [webhookId],
    async (err, webhooks) => {
      if (webhooks.length > 0) {
        const webhookUrl = webhooks[0].url;
        
        // Issue #4: Fetching user-supplied URL without validation
        // Could be: http://localhost:6379, http://192.168.1.1, etc.
        
        try {
          await axios.post(webhookUrl, { event: 'triggered' });
          res.json({ success: true });
        } catch (err) {
          res.status(400).json({ error: 'Webhook failed' });
        }
      }
    }
  );
});

// ❌ VULNERABLE: SSRF via image proxy
app.get('/api/image', async (req, res) => {
  const imageUrl = req.query.src; // User-supplied image URL
  
  // Issue #5: Fetching arbitrary images
  // Could be internal service responses
  
  try {
    const response = await axios.get(imageUrl);
    res.set('Content-Type', response.headers['content-type']);
    res.send(response.data);
  } catch (err) {
    res.status(400).json({ error: 'Failed to fetch image' });
  }
});

// ❌ VULNERABLE: SSRF via import/include
app.post('/api/import-data', async (req, res) => {
  const dataSource = req.body.source; // User-supplied data source
  
  // Issue #6: Fetching arbitrary data sources
  // Could read: /etc/passwd, internal APIs, etc.
  
  try {
    const data = await axios.get(dataSource);
    // Parse and import data
    res.json({ imported: true });
  } catch (err) {
    res.status(400).json({ error: 'Import failed' });
  }
});

// ❌ VULNERABLE: SSRF via proxy functionality
app.get('/proxy/*', async (req, res) => {
  const targetUrl = req.params[0]; // Remaining path
  
  // Issue #7: Acting as proxy without restrictions
  // Attacker can use as open proxy
  
  try {
    const response = await axios.get('http://any-url.com/' + targetUrl);
    res.send(response.data);
  } catch (err) {
    res.status(400).json({ error: 'Proxy failed' });
  }
});

// SSRF Issues Summary:
// 1. Direct URL parameter without validation
// 2. Webhook URLs not validated
// 3. No scheme whitelist (file://, gopher://, etc.)
// 4. No host allowlist
// 5. IPv4/IPv6 bypass possible (127.0.0.1 → 2130706433)
// 6. DNS rebinding attacks possible
// 7. Acting as open proxy
// 8. No request timeout (DoS via slow response)
// 9. Metadata service access possible
// 10. Internal service enumeration possible

// Prevention Checklist:
// ✅ Whitelist allowed domains (allowlist, not blacklist)
// ✅ Validate URL scheme (http/https only)
// ✅ Parse and validate URL (no redirects to internal)
// ✅ Block private IP ranges:
//    - 127.0.0.0/8 (localhost)
//    - 10.0.0.0/8 (private)
//    - 172.16.0.0/12 (private)
//    - 192.168.0.0/16 (private)
//    - 169.254.0.0/16 (link-local)
// ✅ Block metadata services:
//    - 169.254.169.254 (AWS)
// ✅ Set request timeout
// ✅ Disable URL redirects
// ✅ Use allowlist for webhook URLs
