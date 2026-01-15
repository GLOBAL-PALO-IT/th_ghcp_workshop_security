/**
 * Challenge 1: Broken Access Control
 * OWASP Top 10 #1: Broken Access Control
 * 
 * Task: Review this code. What's wrong with the access control?
 * 
 * Scenario: User profile API endpoint
 * Ask Copilot: "Review this code for access control vulnerabilities"
 */

app.get('/api/user/:userId', (req, res) => {
  // ❌ VULNERABLE: Directly trusts user input for resource access
  const userId = req.params.userId;
  
  // No verification that the authenticated user owns this profile
  User.findById(userId, (err, user) => {
    if (err) {
      res.status(500).json({ error: 'Database error' });
    } else {
      // Returns sensitive user data without authorization check
      res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        ssn: user.ssn,  // ❌ Sensitive data exposed
        address: user.address,
        creditCard: user.creditCard
      });
    }
  });
});

// Example Attack:
// GET /api/user/999  (attacker tries accessing another user's ID)
// Response: Returns complete profile of user 999 (not the authenticated user)
