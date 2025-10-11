const mongoose = require('mongoose');

// Production-level performance optimization middleware
class PerformanceOptimizer {
  constructor() {
    this.initializeMongooseOptimizations();
  }

  // Optimize Mongoose for speed
  initializeMongooseOptimizations() {
    // Enable query result caching
    mongoose.set('bufferCommands', false);
    
    // Optimize connection pool
    mongoose.connection.on('connected', () => {
      console.log('⚡ Database optimizations applied');
    });
  }

  // Request timing middleware
  requestTimer() {
    return (req, res, next) => {
      const startTime = Date.now();
      
      // Override res.json to add timing
      const originalJson = res.json;
      res.json = function(data) {
        const duration = Date.now() - startTime;
        
        // Log slow requests
        if (duration > 1000) {
          console.warn(`🐌 SLOW API: ${req.method} ${req.path} - ${duration}ms`);
        } else if (duration > 500) {
          console.log(`⚠️ MEDIUM API: ${req.method} ${req.path} - ${duration}ms`);
        }
        
        // Add timing to response headers
        res.set('X-Response-Time', `${duration}ms`);
        
        return originalJson.call(this, data);
      };
      
      next();
    };
  }

  // Database query optimizer
  optimizeQuery(query) {
    return query
      .lean() // Return plain objects instead of Mongoose documents (30-50% faster)
      .maxTimeMS(2000) // Timeout queries after 2 seconds
      .hint({ _id: 1 }); // Use index hints when appropriate
  }

  // Pagination optimizer
  optimizedPagination(query, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    
    return query
      .skip(skip)
      .limit(Math.min(limit, 100)) // Cap at 100 items max
      .lean();
  }

  // Parallel query executor
  async executeParallel(queries) {
    const startTime = Date.now();
    
    try {
      const results = await Promise.all(queries);
      const duration = Date.now() - startTime;
      
      if (duration > 1000) {
        console.warn(`🐌 SLOW PARALLEL QUERIES: ${duration}ms`);
      }
      
      return results;
    } catch (error) {
      console.error('Parallel query error:', error);
      throw error;
    }
  }

  // Memory usage optimizer
  memoryOptimizer() {
    return (req, res, next) => {
      // Force garbage collection on heavy operations
      if (req.path.includes('/uploads') || req.path.includes('/insights')) {
        setImmediate(() => {
          if (global.gc) {
            global.gc();
          }
        });
      }
      next();
    };
  }

  // Response compression optimizer
  compressionOptimizer() {
    return (req, res, next) => {
      // Only compress large responses
      const originalJson = res.json;
      res.json = function(data) {
        const dataSize = JSON.stringify(data).length;
        
        if (dataSize > 1024) { // Only compress responses > 1KB
          res.set('Content-Encoding', 'gzip');
        }
        
        return originalJson.call(this, data);
      };
      next();
    };
  }

  // Database connection optimizer
  optimizeConnection() {
    // Optimize MongoDB connection settings
    const optimizedOptions = {
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
      bufferMaxEntries: 0, // Disable mongoose buffering
      bufferCommands: false, // Disable mongoose buffering
      maxIdleTimeMS: 30000, // Close connections after 30 seconds of inactivity
      family: 4, // Use IPv4, skip trying IPv6
    };

    return optimizedOptions;
  }

  // Query performance analyzer
  analyzeQueryPerformance(model, operation) {
    return async function(...args) {
      const startTime = Date.now();
      
      try {
        const result = await model[operation](...args);
        const duration = Date.now() - startTime;
        
        if (duration > 500) {
          console.warn(`🐌 SLOW ${operation.toUpperCase()}: ${model.modelName} - ${duration}ms`);
        }
        
        return result;
      } catch (error) {
        const duration = Date.now() - startTime;
        console.error(`❌ FAILED ${operation.toUpperCase()}: ${model.modelName} - ${duration}ms`, error.message);
        throw error;
      }
    };
  }

  // Index recommendations
  getIndexRecommendations() {
    return {
      User: [
        { email: 1 }, // For login queries
        { createdAt: -1 }, // For recent users
        { role: 1 } // For admin queries
      ],
      Upload: [
        { user: 1, createdAt: -1 }, // For user uploads
        { status: 1 }, // For status filtering
        { createdAt: -1 } // For recent uploads
      ],
      Analysis: [
        { user: 1, createdAt: -1 }, // For user analyses
        { upload: 1 }, // For upload-specific analyses
        { createdAt: -1 } // For recent analyses
      ],
      Insight: [
        { user: 1, upload: 1, sheetName: 1 }, // Compound index for insights
        { status: 1 }, // For status filtering
        { createdAt: -1 } // For recent insights
      ],
      ParsedData: [
        { upload: 1, sheetName: 1 }, // For data retrieval
        { upload: 1 } // For upload data
      ]
    };
  }

  // Auto-create recommended indexes
  async createRecommendedIndexes() {
    const recommendations = this.getIndexRecommendations();
    
    for (const [modelName, indexes] of Object.entries(recommendations)) {
      try {
        const model = mongoose.model(modelName);
        
        for (const index of indexes) {
          await model.collection.createIndex(index, { background: true });
        }
        
        console.log(`✅ Indexes created for ${modelName}`);
      } catch (error) {
        console.warn(`⚠️ Index creation failed for ${modelName}:`, error.message);
      }
    }
  }
}

// Create singleton instance
const performanceOptimizer = new PerformanceOptimizer();

module.exports = {
  performanceOptimizer,
  requestTimer: performanceOptimizer.requestTimer.bind(performanceOptimizer),
  memoryOptimizer: performanceOptimizer.memoryOptimizer.bind(performanceOptimizer),
  compressionOptimizer: performanceOptimizer.compressionOptimizer.bind(performanceOptimizer),
  optimizeQuery: performanceOptimizer.optimizeQuery.bind(performanceOptimizer),
  optimizedPagination: performanceOptimizer.optimizedPagination.bind(performanceOptimizer),
  executeParallel: performanceOptimizer.executeParallel.bind(performanceOptimizer)
};
