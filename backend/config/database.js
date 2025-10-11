const mongoose = require('mongoose');

class DatabaseManager {
  constructor() {
    this.isConnected = false;
    this.connectionAttempts = 0;
    this.maxRetries = 5;
    this.retryDelay = 5000; // 5 seconds
  }

  async connect() {
    try {
      console.log('🔄 Attempting to connect to MongoDB...');
      
      const options = {
        // Connection pool optimization
        maxPoolSize: parseInt(process.env.DB_MAX_POOL_SIZE) || 10, // Reduced for better performance
        minPoolSize: parseInt(process.env.DB_MIN_POOL_SIZE) || 2,  // Reduced minimum
        maxIdleTimeMS: parseInt(process.env.DB_MAX_IDLE_TIME) || 30000,
        serverSelectionTimeoutMS: parseInt(process.env.DB_SERVER_SELECTION_TIMEOUT) || 5000, // Faster timeout
        socketTimeoutMS: 0,
        heartbeatFrequencyMS: 10000,
        // Performance optimizations
        bufferCommands: false, // Disable mongoose buffering
        connectTimeoutMS: 5000, // Faster connection timeout
        family: 4, // Use IPv4, skip trying IPv6
        // Enable compression for network traffic
        compressors: ['zlib'],
        zlibCompressionLevel: 1, // Lower compression for speed
        // Additional performance settings
        readPreference: 'primary',
        retryWrites: true,
        w: 'majority',
        // Connection management
        maxConnecting: 2,
        directConnection: false
      };

      await mongoose.connect(process.env.MONGODB_URI, options);
      
      this.isConnected = true;
      this.connectionAttempts = 0;
      console.log('✅ MongoDB connected successfully');
      
      // Set up connection event listeners
      this.setupEventListeners();
      
      return true;
    } catch (error) {
      console.error('❌ MongoDB connection failed:', error.message);
      this.isConnected = false;
      
      // Retry connection
      if (this.connectionAttempts < this.maxRetries) {
        this.connectionAttempts++;
        console.log(`🔄 Retrying connection (${this.connectionAttempts}/${this.maxRetries}) in ${this.retryDelay/1000}s...`);
        
        setTimeout(() => {
          this.connect();
        }, this.retryDelay);
      } else {
        console.error('🚨 Max connection attempts reached. Database unavailable.');
        
        // In development, continue without database
        if (process.env.NODE_ENV === 'development') {
          console.log('⚠️  Continuing in development mode without database...');
          return false;
        } else {
          // In production, exit the process
          process.exit(1);
        }
      }
      
      return false;
    }
  }

  setupEventListeners() {
    mongoose.connection.on('connected', () => {
      console.log('📡 Mongoose connected to MongoDB');
      this.isConnected = true;
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ Mongoose connection error:', err);
      this.isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      console.log('📡 Mongoose disconnected from MongoDB');
      this.isConnected = false;
      
      // Attempt to reconnect
      if (this.connectionAttempts < this.maxRetries) {
        console.log('🔄 Attempting to reconnect...');
        this.connect();
      }
    });

    // Handle application termination
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('📡 Mongoose connection closed through app termination');
      process.exit(0);
    });
  }

  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      readyState: mongoose.connection.readyState,
      host: mongoose.connection.host,
      port: mongoose.connection.port,
      name: mongoose.connection.name
    };
  }

  async disconnect() {
    try {
      await mongoose.connection.close();
      this.isConnected = false;
      console.log('📡 MongoDB disconnected successfully');
    } catch (error) {
      console.error('❌ Error disconnecting from MongoDB:', error.message);
    }
  }
}

module.exports = new DatabaseManager();