/**
 * Challenge 3: Injection (SQL Injection)
 * OWASP Top 10 #3: Injection
 * 
 * Task: Review this code. Can you spot the SQL injection vulnerability?
 * 
 * Scenario: User search functionality
 * Ask Copilot: "Review this code for injection vulnerabilities"
 */

// ❌ VULNERABLE: SQL Injection via string concatenation
app.get('/api/search', (req, res) => {
  const searchTerm = req.query.q;  // User input from query parameter
  const category = req.query.category;
  
  // Issue #1: Direct concatenation of user input into SQL query
  const query = `
    SELECT * FROM products 
    WHERE name LIKE '%${searchTerm}%' 
    AND category = '${category}'
  `;
  
  db.query(query, (err, results) => {
    if (err) {
      res.status(500).json({ error: 'Database error' });
    } else {
      res.json(results);
    }
  });
});

// Example Attack:
// GET /api/search?q=pen' OR '1'='1&category=office
// 
// Query becomes:
// SELECT * FROM products 
// WHERE name LIKE '%pen' OR '1'='1%' 
// AND category = 'office'
// 
// Result: Returns ALL products regardless of search term or category

// Malicious attack example #2:
// GET /api/search?q=pen'; DROP TABLE products; --&category=office
// 
// Query becomes:
// SELECT * FROM products 
// WHERE name LIKE '%pen'; DROP TABLE products; --%' 
// AND category = 'office'
// 
// Result: Deletes the entire products table!

// ❌ VULNERABLE: No input validation or parameterization
// Missing: 
// - Allowlist validation for inputs
// - Parameterized queries / Prepared statements
// - Input length limits
