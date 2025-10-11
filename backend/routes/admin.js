const express = require('express');
const router = express.Router();
const User = require('../models/User.js');
const Upload = require('../models/Upload.js');
const Analysis = require('../models/Analysis.js');
const { protect, adminOnly } = require('../middleware/auth');
const { optimizeQuery, executeParallel } = require('../middleware/performanceOptimizer');

// Get all users - OPTIMIZED
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const startTime = Date.now();
    
    // Ultra-optimized query with performance enhancements
    const users = await optimizeQuery(
      User.find()
        .select('name email role createdAt updatedAt')
        .sort({ createdAt: -1 })
        .limit(100) // Limit to 100 users for speed
    );
    
    const responseTime = Date.now() - startTime;
    console.log(`📊 Admin users query: ${responseTime}ms`);
    
    res.json({ 
      success: true,
      users,
      count: users.length 
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch users' 
    });
  }
});

// Get admin statistics - OPTIMIZED
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const startTime = Date.now();
    const oneMonthAgo = new Date(Date.now() - 2592000000); // 30 days in ms (pre-calculated)

    // Ultra-fast parallel queries with optimization
    const [totalUsers, newUsersThisMonth, totalUploads, totalAnalyses, newUploadsThisMonth, newAnalysesThisMonth] = await executeParallel([
      User.countDocuments().maxTimeMS(1000),
      User.countDocuments({ createdAt: { $gte: oneMonthAgo } }).maxTimeMS(1000),
      Upload.countDocuments().maxTimeMS(1000),
      Analysis.countDocuments().maxTimeMS(1000),
      Upload.countDocuments({ createdAt: { $gte: oneMonthAgo } }).maxTimeMS(1000),
      Analysis.countDocuments({ createdAt: { $gte: oneMonthAgo } }).maxTimeMS(1000)
    ]);

    // Pre-calculate memory usage
    const memoryUsage = process.memoryUsage();
    const memoryUsedMB = Math.round(memoryUsage.heapUsed / 1024 / 1024);

    const stats = {
      totalUsers,
      newUsersThisMonth,
      totalUploads,
      totalAnalyses,
      systemHealth: {
        status: 'healthy',
        uptime: Math.round(process.uptime()),
        memoryUsedMB,
        totalMemoryMB: Math.round(memoryUsage.heapTotal / 1024 / 1024)
      },
      monthlyGrowth: {
        users: Math.round((newUsersThisMonth / Math.max(totalUsers - newUsersThisMonth, 1)) * 100),
        uploads: Math.round((newUploadsThisMonth / Math.max(totalUploads - newUploadsThisMonth, 1)) * 100),
        analyses: Math.round((newAnalysesThisMonth / Math.max(totalAnalyses - newAnalysesThisMonth, 1)) * 100)
      }
    };

    const responseTime = Date.now() - startTime;
    console.log(`📈 Admin stats query: ${responseTime}ms`);

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics'
    });
  }
});

// Get recent activity - PRODUCTION DATA
router.get('/activity', protect, adminOnly, async (req, res) => {
  try {
    // Ultra-fast parallel queries with optimization
    const [recentUsers, recentUploads, recentAnalyses] = await executeParallel([
      optimizeQuery(
        User.find()
          .select('name email createdAt')
          .sort({ createdAt: -1 })
          .limit(3) // Reduced for speed
      ),
      optimizeQuery(
        Upload.find()
          .select('originalName user createdAt status')
          .populate('user', 'name email')
          .sort({ createdAt: -1 })
          .limit(5) // Reduced for speed
      ),
      optimizeQuery(
        Analysis.find()
          .select('title user createdAt chartType')
          .populate('user', 'name email')
          .sort({ createdAt: -1 })
          .limit(5) // Reduced for speed
      )
    ]);

    // Create activity feed from real data
    const userActivities = recentUsers.map(user => ({
      id: `user_${user._id}`,
      type: 'user_registered',
      description: `New user registered: ${user.name}`,
      user: {
        name: user.name,
        email: user.email
      },
      timestamp: user.createdAt,
      icon: '👤'
    }));

    const uploadActivities = recentUploads.map(upload => ({
      id: `upload_${upload._id}`,
      type: 'file_uploaded',
      description: `File uploaded: ${upload.originalName}`,
      user: upload.user ? {
        name: upload.user.name,
        email: upload.user.email
      } : { name: 'Unknown User', email: '' },
      timestamp: upload.createdAt,
      icon: upload.status === 'parsed' ? '📤' : '⏳',
      metadata: {
        filename: upload.originalName,
        status: upload.status
      }
    }));

    const analysisActivities = recentAnalyses.map(analysis => ({
      id: `analysis_${analysis._id}`,
      type: 'chart_created',
      description: `${analysis.chartType || 'Chart'} created: ${analysis.title || 'Untitled'}`,
      user: analysis.user ? {
        name: analysis.user.name,
        email: analysis.user.email
      } : { name: 'Unknown User', email: '' },
      timestamp: analysis.createdAt,
      icon: '📊',
      metadata: {
        title: analysis.title,
        chartType: analysis.chartType
      }
    }));

    // Combine and sort all real activities
    const allActivities = [...userActivities, ...uploadActivities, ...analysisActivities]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 20);

    res.json({
      success: true,
      activities: allActivities,
      count: allActivities.length
    });
  } catch (error) {
    console.error('Error fetching activity:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch activity'
    });
  }
});

// Get system health
router.get('/health', protect, adminOnly, async (req, res) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      cpu: process.cpuUsage(),
      version: process.version,
      platform: process.platform,
      database: {
        status: 'connected',
        // Add database connection status check here
      }
    };

    res.json({
      success: true,
      health
    });
  } catch (error) {
    console.error('Error checking system health:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check system health'
    });
  }
});

// Create new user (admin only)
router.post('/users', protect, adminOnly, async (req, res) => {
  try {
    const { name, email, password, role = 'user' } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    // Create new user
    const user = new User({
      name,
      email,
      password, // Will be hashed by the User model pre-save hook
      role
    });

    await user.save();

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: userResponse
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create user'
    });
  }
});

// Update user
router.put('/users/:id', protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role } = req.body;

    const user = await User.findByIdAndUpdate(
      id,
      { name, email, role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      user
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user'
    });
  }
});

// Delete user
router.delete('/users/:id', protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user'
    });
  }
});

module.exports = router;
