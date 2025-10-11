const express = require('express');
const router = express.Router();
const authCtrl = require('../controllers/authController.js');
const { protect } = require('../middleware/auth.js');
const User = require('../models/User');
const memoryDB = require('../utils/memoryDB.js');
const mongoose = require('mongoose');

router.post('/register', authCtrl.register);
router.post('/login', authCtrl.login);
router.post('/logout', authCtrl.logout);
router.post('/forgot-password', authCtrl.forgotPassword);
router.post('/reset-password', authCtrl.resetPassword);
router.get('/me', protect, async (req, res) => {
  try {
    let user;
    if (mongoose.connection.readyState === 1) {
      user = await User.findById(req.user.id).select('-password');
    } else {
      user = await memoryDB.findUserById(req.user.id);
      if (user) {
        // Remove password from response
        const { password, ...userWithoutPassword } = user;
        user = userWithoutPassword;
      }
    }
    
    console.log('Current user role:', user?.role); // Debug log
    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
