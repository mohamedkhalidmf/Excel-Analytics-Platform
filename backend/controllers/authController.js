const User = require('../models/User.js');
const { generateToken } = require('../utils/jwt.js');
const memoryDB = require('../utils/memoryDB.js');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const emailService = require('../services/emailService.js');
const crypto = require('crypto');

// Async error handler wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Input validation helper
const validateInput = (fields, req) => {
  const missing = fields.filter(field => !req.body[field] || req.body[field].trim() === '');
  if (missing.length > 0) {
    const error = new Error(`Missing required fields: ${missing.join(', ')}`);
    error.statusCode = 400;
    throw error;
  }
};

// Email validation
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Check if MongoDB is connected
const isMongoConnected = () => {
  return mongoose.connection.readyState === 1;
};

exports.register = asyncHandler(async (req, res) => {
  // Check if req.body exists
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({ 
      success: false,
      message: 'Request body is required' 
    });
  }

  const { name, email, password } = req.body;
  
  // Validate input
  validateInput(['name', 'email', 'password'], req);
  
  if (!isValidEmail(email)) {
    return res.status(400).json({ 
      success: false,
      message: 'Please provide a valid email address' 
    });
  }

  if (password.length < 6) {
    return res.status(400).json({ 
      success: false,
      message: 'Password must be at least 6 characters long' 
    });
  }

  let existing, user;
  
  if (isMongoConnected()) {
    // Use MongoDB
    existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ 
        success: false,
        message: 'An account with this email already exists' 
      });
    }
    user = await User.create({ 
      name: name.trim(), 
      email: email.toLowerCase(), 
      password 
    });
  } else {
    // Use memory database
    existing = await memoryDB.findUserByEmail(email.toLowerCase());
    if (existing) {
      return res.status(400).json({ 
        success: false,
        message: 'An account with this email already exists' 
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    user = await memoryDB.createUser({ 
      name: name.trim(), 
      email: email.toLowerCase(), 
      password: hashedPassword,
      role: 'user'
    });
  }

  res.status(201).json({
    success: true,
    message: 'Registration successful! Please log in to continue.',
    user: { 
      id: user._id, 
      name: user.name, 
      email: user.email,
      role: user.role 
    }
  });
});


exports.login = asyncHandler(async (req, res) => {
  const startTime = Date.now();
  
  // Fast validation - direct destructuring
  const { email, password } = req.body || {};
  
  // Quick validation with early returns
  if (!email || !password) {
    return res.status(400).json({ 
      success: false,
      message: 'Email and password are required' 
    });
  }

  // Fast email validation
  if (!email.includes('@') || !email.includes('.')) {
    return res.status(400).json({ 
      success: false,
      message: 'Invalid email format' 
    });
  }

  const normalizedEmail = email.toLowerCase();

  // Optimized user lookup
  let user;
  if (isMongoConnected()) {
    // Use lean() for faster MongoDB queries
    user = await User.findOne({ email: normalizedEmail }).select('+password').lean();
  } else {
    user = await memoryDB.findUserByEmail(normalizedEmail);
  }
  
  if (!user) {
    return res.status(401).json({ 
      success: false,
      message: 'Invalid email or password' 
    });
  }

  // Fast password comparison
  let isMatch;
  if (isMongoConnected()) {
    isMatch = await bcrypt.compare(password, user.password);
  } else {
    isMatch = await bcrypt.compare(password, user.password);
  }
  
  if (!isMatch) {
    return res.status(401).json({ 
      success: false,
      message: 'Invalid email or password' 
    });
  }

  // Fast token generation
  const token = generateToken({ id: user._id, role: user.role });
  
  // Optimized cookie setting
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 604800000 // 7 days in milliseconds (pre-calculated)
  });

  // Skip last login update for performance (can be done async if needed)
  
  const responseTime = Date.now() - startTime;
  console.log(`✅ Login: ${normalizedEmail} (${responseTime}ms)`);
  
  res.json({ 
    success: true,
    message: 'Login successful',
    token: token,
    user: { 
      id: user._id, 
      name: user.name, 
      email: user.email, 
      role: user.role 
    }
  });
});

exports.logout = asyncHandler(async (req, res) => {
  res.clearCookie('token', { 
    httpOnly: true, 
    sameSite: 'lax', 
    secure: process.env.NODE_ENV === 'production' 
  });
  
  res.json({ 
    success: true,
    message: 'Successfully logged out' 
  });
});

exports.me = asyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ 
      success: false,
      message: 'Not authenticated' 
    });
  }
  
  const { _id, name, email, role } = req.user;
  res.json({ 
    success: true,
    user: { id: _id, name, email, role } 
  });
});

// Forgot Password
exports.forgotPassword = asyncHandler(async (req, res) => {
  const startTime = Date.now();
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
      message: 'Email is required'
    });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address'
    });
  }

  try {
    let user;
    if (isMongoConnected()) {
      user = await User.findOne({ email: email.toLowerCase() });
    } else {
      user = await memoryDB.findUserByEmail(email.toLowerCase());
    }

    // Always return success message for security (don't reveal if email exists)
    const responseTime = Date.now() - startTime;
    console.log(`🔐 Password reset request: ${email} (${responseTime}ms)`);

    if (user) {
      // Generate reset token
      let resetToken;
      if (isMongoConnected()) {
        resetToken = user.createPasswordResetToken();
        await user.save({ validateBeforeSave: false });
      } else {
        // For memory DB, create a simple token
        resetToken = crypto.randomBytes(32).toString('hex');
        const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
        await memoryDB.updateUser(user.email, user);
      }

      // Send reset email asynchronously (don't wait for completion)
      emailService.sendPasswordResetEmail(
        user.email,
        resetToken,
        user.name
      ).then(emailResult => {
        if (emailResult.success) {
          console.log(`📧 Reset email sent to ${email}`);
          if (emailResult.previewUrl) {
            console.log(`   Preview: ${emailResult.previewUrl}`);
          }
        } else {
          console.error(`❌ Failed to send reset email: ${emailResult.error}`);
        }
      }).catch(error => {
        console.error(`❌ Email service error: ${error.message}`);
      });
    }

    // Always return success for security
    res.json({
      success: true,
      message: 'If an account with that email exists, we have sent a password reset link.'
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.'
    });
  }
});

// Reset Password
exports.resetPassword = asyncHandler(async (req, res) => {
  const startTime = Date.now();
  const { token, password } = req.body;

  if (!token || !password) {
    return res.status(400).json({
      success: false,
      message: 'Token and new password are required'
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long'
    });
  }

  try {
    // Hash the token to compare with stored hash
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    let user;
    if (isMongoConnected()) {
      user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: Date.now() }
      }).select('+password');
    } else {
      // For memory DB, find user with matching token
      const users = await memoryDB.getAllUsers();
      user = users.find(u => 
        u.resetPasswordToken === hashedToken && 
        u.resetPasswordExpires > Date.now()
      );
    }

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Password reset token is invalid or has expired'
      });
    }

    // Update password
    if (isMongoConnected()) {
      user.password = password;
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();
    } else {
      const hashedPassword = await bcrypt.hash(password, 10);
      user.password = hashedPassword;
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await memoryDB.updateUser(user.email, user);
    }

    const responseTime = Date.now() - startTime;
    console.log(`🔐 Password reset successful: ${user.email} (${responseTime}ms)`);

    res.json({
      success: true,
      message: 'Password has been reset successfully. You can now log in with your new password.'
    });

  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.'
    });
  }
});
