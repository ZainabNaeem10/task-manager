const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const User = require('../models/User');

// Admin route
router.get('/admin-dashboard', authMiddleware(['admin']), async (req, res) => {
  res.send(`Welcome Admin: ${req.user.id}`);
});

// Get all users (for autocomplete)
router.get('/', authMiddleware(), async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
