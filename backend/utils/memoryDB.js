// Simple in-memory database for testing without MongoDB
// This allows the project to run immediately without MongoDB installation

class MemoryDB {
  constructor() {
    this.users = new Map();
    this.uploads = new Map();
    this.analyses = new Map();
    this.insights = new Map();
    
    // Create default admin user with properly hashed password
    const bcrypt = require('bcryptjs');
    const adminPassword = bcrypt.hashSync('admin123', 10);
    const testPassword = bcrypt.hashSync('test123', 10);
    
    this.users.set('admin@sheetora.com', {
      _id: 'admin-001',
      name: 'Admin User',
      email: 'admin@sheetora.com',
      password: adminPassword,
      role: 'admin',
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    // Create default test user
    this.users.set('test@sheetora.com', {
      _id: 'user-001',
      name: 'Test User',
      email: 'test@sheetora.com',
      password: testPassword,
      role: 'user',
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    console.log('📝 Memory Database initialized with test users:');
    console.log('   Admin: admin@sheetora.com / admin123');
    console.log('   User:  test@sheetora.com / test123');
  }
  
  async findUserByEmail(email) {
    return this.users.get(email) || null;
  }
  
  async findUserById(id) {
    for (const user of this.users.values()) {
      if (user._id === id) {
        return user;
      }
    }
    return null;
  }

  async updateUser(email, updatedData) {
    const user = this.users.get(email);
    if (user) {
      const updatedUser = { ...user, ...updatedData, updatedAt: new Date() };
      this.users.set(email, updatedUser);
      return updatedUser;
    }
    return null;
  }

  async getAllUsers() {
    return Array.from(this.users.values());
  }
  
  async createUser(userData) {
    const id = 'user-' + Date.now();
    const user = {
      _id: id,
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.set(userData.email, user);
    return user;
  }
  
  async getAllUsers() {
    return Array.from(this.users.values());
  }
  
  // Upload operations
  async createUpload(uploadData) {
    const id = 'upload-' + Date.now();
    const upload = {
      _id: id,
      ...uploadData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.uploads.set(id, upload);
    return upload;
  }
  
  async getUploadsByUserId(userId) {
    return Array.from(this.uploads.values()).filter(upload => upload.userId === userId);
  }
  
  async getAllUploads() {
    return Array.from(this.uploads.values());
  }
  
  // Analysis operations
  async createAnalysis(analysisData) {
    const id = 'analysis-' + Date.now();
    const analysis = {
      _id: id,
      ...analysisData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.analyses.set(id, analysis);
    return analysis;
  }
  
  async getAnalysesByUserId(userId) {
    return Array.from(this.analyses.values()).filter(analysis => analysis.userId === userId);
  }
  
  async getAllAnalyses() {
    return Array.from(this.analyses.values());
  }
  
  // Insight operations
  async createInsight(insightData) {
    const id = 'insight-' + Date.now();
    const insight = {
      _id: id,
      ...insightData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.insights.set(id, insight);
    return insight;
  }
  
  async getInsightsByUserId(userId) {
    return Array.from(this.insights.values()).filter(insight => insight.userId === userId);
  }
  
  // Stats for dashboard
  async getStats() {
    return {
      totalUsers: this.users.size,
      totalUploads: this.uploads.size,
      totalAnalyses: this.analyses.size,
      totalInsights: this.insights.size
    };
  }
  
  // Clear all data (for testing)
  clear() {
    this.users.clear();
    this.uploads.clear();
    this.analyses.clear();
    this.insights.clear();
  }
}

// Export singleton instance
module.exports = new MemoryDB();
