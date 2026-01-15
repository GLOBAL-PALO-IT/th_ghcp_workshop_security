/**
 * Challenge 8: Data Integrity Failures
 * OWASP Top 10 #8: Software and Data Integrity Failures
 * 
 * Task: Review this code. What data integrity issues do you see?
 * 
 * Scenario: Payment processing and data modification
 * Ask Copilot: "Review this code for data integrity vulnerabilities"
 */

// ❌ VULNERABLE: Client-side data validation and manipulation
app.post('/api/purchase', (req, res) => {
  // Issue #1: Trusting client-supplied price
  let itemPrice = req.body.price;  // ❌ Attacker can set any price
  let quantity = req.body.quantity;
  
  // Issue #2: No server-side validation against database
  // Client says "price is $5" but product is actually $50
  // No server verification of actual product price
  
  const totalPrice = itemPrice * quantity; // ❌ User can set this to $0.01
  
  // Issue #3: No integrity check
  // Should verify: SELECT price FROM products WHERE id = itemId
  // And use that price, not client input
  
  db.query(
    'UPDATE accounts SET balance = balance - ? WHERE id = ?',
    [totalPrice, req.userId],
    (err) => {
      res.json({ 
        success: true,
        charged: totalPrice // ❌ Reflects user input
      });
    }
  );
});

// ❌ VULNERABLE: No digital signatures or checksums
function updateUserProfile(userId, data) {
  // Issue #4: No integrity check of transmitted data
  // Data could be modified in transit
  // Could use: HMAC or digital signatures
  
  db.query(
    'UPDATE users SET name = ?, email = ? WHERE id = ?',
    [data.name, data.email, userId],
    (err) => {
      return { updated: true };
    }
  );
}

// ❌ VULNERABLE: Insecure deserialization
const { unserialize } = require('php-unserialize');

app.post('/api/config', (req, res) => {
  const configData = req.body.config; // User-supplied
  
  // Issue #5: Deserializing untrusted data
  // Can lead to RCE via gadget chains
  const config = unserialize(configData);
  
  // Issue #6: No validation of deserialized data
  // Type checking: typeof config !== 'object'
  // Whitelist: allowed keys only
  
  applyConfiguration(config);
  res.json({ message: 'Config updated' });
});

// ❌ VULNERABLE: No data freshness checks
function transferFunds(fromAccount, toAccount, amount) {
  // Issue #7: No timestamp or version checking
  // Could be replayed: same transaction twice
  
  // Issue #8: No idempotency keys
  // Network retry could charge customer twice
  
  db.query(
    'UPDATE accounts SET balance = balance - ? WHERE id = ?',
    [amount, fromAccount]
  );
  
  db.query(
    'UPDATE accounts SET balance = balance + ? WHERE id = ?',
    [amount, toAccount]
  );
  
  // Issue #9: No transaction integrity
  // If second query fails, money is lost
  // Should use database transactions
}

// ❌ VULNERABLE: No audit trail
app.post('/api/delete-user/:userId', (req, res) => {
  const userId = req.params.userId;
  
  // Issue #10: No logging of who deleted what and when
  // No audit trail for data modifications
  // Should log: timestamp, user, action, data before/after
  
  db.query(
    'DELETE FROM users WHERE id = ?',
    [userId],
    (err) => {
      res.json({ success: true });
      // No record of what was deleted or by whom
    }
  );
});

// ❌ VULNERABLE: No API integrity verification
app.use(require('axios').create({
  // Issue #11: No signature verification of external API responses
  // Could be MITM attacked
  // Should verify: HMAC or signature of response
}));

// Issues Summary:
// 1. Client-side data not validated on server
// 2. No server-side price/data lookup
// 3. No integrity verification
// 4. Insecure deserialization
// 5. No checksum/signature validation
// 6. No transaction integrity
// 7. No idempotency keys
// 8. Replay attacks possible
// 9. No audit logging
// 10. No API response verification
// 11. Data could be modified in transit (MITM)
