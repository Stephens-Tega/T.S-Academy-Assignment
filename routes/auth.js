const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();

// Simple login with env credentials
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPass = process.env.ADMIN_PASSWORD || 'password123';

  if (email !== adminEmail || password !== adminPass) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const payload = { role: 'admin', email };
  const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: process.env.JWT_EXPIRES_IN || '2h' });

  res.json({ token });
});

module.exports = router;