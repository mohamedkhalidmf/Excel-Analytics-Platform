const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const redis = require('redis');

// Production-level rate limiting with Redis support
class ProductionRateLimiter {
  constructor() {
    this.redisClient = null;
    this.initializeRedis();
  }

  async initializeRedis() {
    // Only use Redis in production if available
    if (process.env.REDIS_URL && process.env.NODE_ENV === 'production') {
      try {
        this.redisClient = redis.createClient({
          url: process.env.REDIS_URL
        });
        await this.redisClient.connect();
        console.log('📊 Production Rate Limiter: Redis connected');
      } catch (error) {
        console.warn('⚠️ Redis connection failed, using memory store:', error.message);
        this.redisClient = null;
      }
    } else {
      console.log('📊 Development Rate Limiter: Memory store active');
    }
  }

  // General API rate limiter
  createGeneralLimiter() {
    const config = {
      windowMs: process.env.NODE_ENV === 'development' ? 1 * 60 * 1000 : 15 * 60 * 1000,
      max: process.env.NODE_ENV === 'development' ? 1000 : 100,
      message: {
        success: false,
        message: 'Too many requests, please try again later.',
        retryAfter: '15 minutes'
      },
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req, res) => {
        console.log(`🚫 Rate limit exceeded for IP: ${req.ip}`);
        res.status(429).json(config.message);
      }
    };

    if (this.redisClient) {
      config.store = new RedisStore({
        sendCommand: (...args) => this.redisClient.sendCommand(args),
      });
    }

    return rateLimit(config);
  }

  // Strict rate limiter for authentication endpoints
  createAuthLimiter() {
    const config = {
      windowMs: process.env.NODE_ENV === 'development' ? 1 * 60 * 1000 : 15 * 60 * 1000, // 1 min in dev, 15 min in prod
      max: process.env.NODE_ENV === 'development' ? 100 : 10, // 100 in dev, 10 in prod
      message: {
        success: false,
        message: 'Too many authentication attempts, please try again later.',
        retryAfter: '15 minutes'
      },
      standardHeaders: true,
      legacyHeaders: false,
      skipSuccessfulRequests: true, // Don't count successful requests
      handler: (req, res) => {
        console.log(`🚫 Auth rate limit exceeded for IP: ${req.ip}`);
        res.status(429).json(config.message);
      }
    };

    if (this.redisClient) {
      config.store = new RedisStore({
        sendCommand: (...args) => this.redisClient.sendCommand(args),
      });
    }

    return rateLimit(config);
  }

  // Heavy operations rate limiter (file uploads, AI analysis)
  createHeavyLimiter() {
    const config = {
      windowMs: process.env.NODE_ENV === 'development' ? 1 * 60 * 1000 : 60 * 60 * 1000, // 1 min in dev, 1 hour in prod
      max: process.env.NODE_ENV === 'development' ? 1000 : 50, // 1000 in dev, 50 in prod
      message: {
        success: false,
        message: 'Too many resource-intensive requests, please try again later.',
        retryAfter: '1 hour'
      },
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req, res) => {
        console.log(`🚫 Heavy operation rate limit exceeded for IP: ${req.ip}`);
        res.status(429).json(config.message);
      }
    };

    if (this.redisClient) {
      config.store = new RedisStore({
        sendCommand: (...args) => this.redisClient.sendCommand(args),
      });
    }

    return rateLimit(config);
  }

  // Admin endpoints rate limiter
  createAdminLimiter() {
    const config = {
      windowMs: 5 * 60 * 1000, // 5 minutes
      max: 100, // Limit each admin to 100 requests per 5 minutes
      message: {
        success: false,
        message: 'Admin rate limit exceeded, please slow down.',
        retryAfter: '5 minutes'
      },
      standardHeaders: true,
      legacyHeaders: false,
      keyGenerator: (req) => {
        // Use user ID for admin rate limiting instead of IP
        return req.user ? `admin_${req.user._id}` : req.ip;
      },
      handler: (req, res) => {
        console.log(`🚫 Admin rate limit exceeded for user: ${req.user?._id || req.ip}`);
        res.status(429).json(config.message);
      }
    };

    if (this.redisClient) {
      config.store = new RedisStore({
        sendCommand: (...args) => this.redisClient.sendCommand(args),
      });
    }

    return rateLimit(config);
  }

  // AI/Insights rate limiter (most expensive operations)
  createAILimiter() {
    const config = {
      windowMs: 60 * 60 * 1000, // 1 hour
      max: 20, // Limit each user to 20 AI requests per hour
      message: {
        success: false,
        message: 'AI analysis rate limit exceeded. Please wait before generating more insights.',
        retryAfter: '1 hour'
      },
      standardHeaders: true,
      legacyHeaders: false,
      keyGenerator: (req) => {
        // Use user ID for AI rate limiting
        return req.user ? `ai_${req.user._id}` : req.ip;
      },
      handler: (req, res) => {
        console.log(`🚫 AI rate limit exceeded for user: ${req.user?._id || req.ip}`);
        res.status(429).json(config.message);
      }
    };

    if (this.redisClient) {
      config.store = new RedisStore({
        sendCommand: (...args) => this.redisClient.sendCommand(args),
      });
    }

    return rateLimit(config);
  }
}

// Create singleton instance
const rateLimiter = new ProductionRateLimiter();

module.exports = {
  generalLimiter: rateLimiter.createGeneralLimiter(),
  authLimiter: rateLimiter.createAuthLimiter(),
  heavyLimiter: rateLimiter.createHeavyLimiter(),
  adminLimiter: rateLimiter.createAdminLimiter(),
  aiLimiter: rateLimiter.createAILimiter()
};
