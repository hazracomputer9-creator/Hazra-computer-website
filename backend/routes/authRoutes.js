const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

// Define default admin credentials
const ADMIN_EMAIL = 'hazracomputer@yahoo.in';
const ADMIN_PASSWORD = 'admin'; // Keeping it very simple for the simple backend

router.post('/setup', async (req, res) => {
  res.status(200).json({ message: 'Setup is handled via hardcoded credentials in the simple backend.' });
});

// Admin Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const token = jwt.sign(
        { adminId: '1', email: ADMIN_EMAIL },
        process.env.JWT_SECRET || 'super_secret_jwt_key_123!',
        { expiresIn: '24h' }
      );
      return res.status(200).json({ token, message: 'Logged in successfully' });
    }
    
    res.status(401).json({ message: 'Invalid credentials' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Verify token
router.get('/verify', require('../middleware/authMiddleware'), (req, res) => {
  res.status(200).json({ valid: true });
});

module.exports = router;
