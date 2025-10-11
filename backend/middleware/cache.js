const NodeCache = require('node-cache');
const redis = require('redis');

// Production-level caching with Redis fallback to memory
class ProductionCache {
  constructor() {
    this.redisClient = null;
    this.memoryCache = new NodeCache({ 
      stdTTL: 600, // 10 minutes default
      checkperiod: 120, // Check for expired keys every 2 minutes
      useClones: false // Better performance
    });
    this.initializeRedis();
  }

  async initializeRedis() {
    if (process.env.REDIS_URL && process.env.NODE_ENV === 'production') {
      try {
        this.redisClient = redis.createClient({
          url: process.env.REDIS_URL
        });
        await this.redisClient.connect();
        console.log('🗄️ Production Cache: Redis connected');
      } catch (error) {
        console.warn('⚠️ Redis connection failed, using memory cache:', error.message);
        this.redisClient = null;
      }
    } else {
      console.log('🗄️ Development Cache: Memory store active');
    }
  }

  // Get cached data
  async get(key) {
    try {
      if (this.redisClient) {
        const data = await this.redisClient.get(key);
        return data ? JSON.parse(data) : null;
      } else {
        return this.memoryCache.get(key) || null;
      }
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  // Set cached data
  async set(key, data, ttl = 600) {
    try {
      if (this.redisClient) {
        await this.redisClient.setEx(key, ttl, JSON.stringify(data));
      } else {
        this.memoryCache.set(key, data, ttl);
      }
    } catch (error) {
      console.error('Cache set error:', error);
    }
  }

  // Delete cached data
  async del(key) {
    try {
      if (this.redisClient) {
        await this.redisClient.del(key);
      } else {
        this.memoryCache.del(key);
      }
    } catch (error) {
      console.error('Cache delete error:', error);
    }
  }

  // Clear user-specific cache
  async clearUserCache(userId) {
    const patterns = [
      `user_${userId}_*`,
      `uploads_${userId}_*`,
      `analyses_${userId}_*`,
      `insights_${userId}_*`
    ];

    for (const pattern of patterns) {
      try {
        if (this.redisClient) {
          const keys = await this.redisClient.keys(pattern);
          if (keys.length > 0) {
            await this.redisClient.del(keys);
          }
        } else {
          // For memory cache, we need to iterate through all keys
          const keys = this.memoryCache.keys();
          keys.forEach(key => {
            if (key.includes(`user_${userId}_`) || 
                key.includes(`uploads_${userId}_`) ||
                key.includes(`analyses_${userId}_`) ||
                key.includes(`insights_${userId}_`)) {
              this.memoryCache.del(key);
            }
          });
        }
      } catch (error) {
        console.error('Cache clear error:', error);
      }
    }
  }

  // Cache middleware for API responses
  cacheMiddleware(ttl = 300) {
    return async (req, res, next) => {
      // Only cache GET requests
      if (req.method !== 'GET') {
        return next();
      }

      // Create cache key from URL and user ID
      const userId = req.user?._id || 'anonymous';
      const cacheKey = `api_${userId}_${req.originalUrl}`;

      try {
        // Try to get cached response
        const cachedData = await this.get(cacheKey);
        if (cachedData) {
          console.log(`📦 Cache hit: ${cacheKey}`);
          return res.json(cachedData);
        }

        // Override res.json to cache the response
        const originalJson = res.json;
        res.json = function(data) {
          // Only cache successful responses
          if (res.statusCode === 200 && data.success !== false) {
            cache.set(cacheKey, data, ttl).catch(err => 
              console.error('Cache set error:', err)
            );
            console.log(`📦 Cache set: ${cacheKey}`);
          }
          return originalJson.call(this, data);
        };

        next();
      } catch (error) {
        console.error('Cache middleware error:', error);
        next();
      }
    };
  }

  // Cache for expensive operations (AI insights, statistics)
  heavyCacheMiddleware(ttl = 1800) { // 30 minutes for heavy operations
    return this.cacheMiddleware(ttl);
  }

  // Cache for user-specific data
  userCacheMiddleware(ttl = 600) { // 10 minutes for user data
    return this.cacheMiddleware(ttl);
  }

  // Cache for admin data
  adminCacheMiddleware(ttl = 300) { // 5 minutes for admin data
    return this.cacheMiddleware(ttl);
  }

  // Cache invalidation middleware
  invalidateMiddleware(patterns = []) {
    return async (req, res, next) => {
      const originalJson = res.json;
      res.json = function(data) {
        // Only invalidate on successful operations
        if (res.statusCode < 400) {
          const userId = req.user?._id;
          patterns.forEach(pattern => {
            const key = pattern.replace('{userId}', userId);
            cache.del(key).catch(err => 
              console.error('Cache invalidation error:', err)
            );
          });
        }
        return originalJson.call(this, data);
      };
      next();
    };
  }
}

// Create singleton instance
const cache = new ProductionCache();

module.exports = {
  cache,
  cacheMiddleware: cache.cacheMiddleware.bind(cache),
  heavyCacheMiddleware: cache.heavyCacheMiddleware.bind(cache),
  userCacheMiddleware: cache.userCacheMiddleware.bind(cache),
  adminCacheMiddleware: cache.adminCacheMiddleware.bind(cache),
  invalidateMiddleware: cache.invalidateMiddleware.bind(cache)
};
