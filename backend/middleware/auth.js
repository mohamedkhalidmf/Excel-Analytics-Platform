const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const memoryDB = require('../utils/memoryDB');
const mongoose = require('mongoose');

exports.protect = async (req, res, next) => {
  try {
    // Fast token extraction
    const token = req.cookies?.token || 
                 (req.headers.authorization?.startsWith('Bearer ') && 
                  req.headers.authorization.split(' ')[1]);

    if (!token) return res.status(401).json({ message: 'Not authorized, no token' });

    // Fast token verification
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({ 
          message: 'Token expired',
          code: 'TOKEN_EXPIRED'
        });
      }
      throw jwtError;
    }

    // Optimized user lookup
    let user;
    if (mongoose.connection.readyState === 1) {
      // Use lean() for 30-50% faster queries
      user = await User.findById(decoded.id).select('name email role isActive').lean();
      if (!user) return res.status(401).json({ message: 'User not found' });
      if (user.isActive === false) return res.status(401).json({ message: 'Account deactivated' });
      
      // Ensure role is set, fallback to 'user' if not present
      if (!user.role) {
        user.role = 'user';
      }
      
      // Add id field for consistency
      user.id = user._id;
    } else {
      user = await memoryDB.findUserById(decoded.id);
      if (!user) return res.status(401).json({ message: 'User not found' });
      
      // Fast object creation without spread operator
      user = {
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || 'user' // Ensure role is always set
      };
    }

    // Skip token refresh for performance (can be done on specific endpoints if needed)
    
    req.user = user;
    
    // Debug log for admin access
    if (user.role === 'admin') {
      console.log(`🔑 Admin user authenticated: ${user.email}`);
    }
    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    
    // Fast error response
    if (err.name === 'MongoNetworkError' || err.name === 'MongooseServerSelectionError') {
      return res.status(503).json({ 
        message: 'Database temporarily unavailable',
        code: 'DB_ERROR'
      });
    }
    
    res.status(401).json({ message: 'Not authorized' });
  }
};

exports.adminOnly = (req, res, next) => {
  if (!req.user) {
    console.log('❌ Admin access denied: No user in request');
    return res.status(401).json({ 
      success: false,
      message: 'Not authorized' 
    });
  }
  
  console.log(`🔐 Admin check for user: ${req.user.email}, role: ${req.user.role}`);
  
  if (req.user.role !== 'admin') {
    console.log(`❌ Admin access denied: User ${req.user.email} has role '${req.user.role}', not 'admin'`);
    return res.status(403).json({ 
      success: false,
      message: 'Admin access required',
      userRole: req.user.role 
    });
  }
  
  console.log(`✅ Admin access granted: ${req.user.email}`);
  next();
};
