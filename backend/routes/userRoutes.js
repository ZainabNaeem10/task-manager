const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const User = require('../models/User');

// Profile route: accessible to any authenticated user
router.get('/profile', authMiddleware(), async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin route: only accessible to users with role 'admin'
router.get('/admin-dashboard', authMiddleware(['admin']), async (req, res) => {
  res.send(`Welcome Admin: ${req.user.id}`);
});

module.exports = router;
