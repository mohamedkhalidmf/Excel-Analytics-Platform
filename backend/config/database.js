// backend/config/database.js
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
        maxPoolSize: parseInt(process.env.DB_MAX_POOL_SIZE) || 10,
        minPoolSize: parseInt(process.env.DB_MIN_POOL_SIZE) || 2,
        serverSelectionTimeoutMS: parseInt(process.env.DB_SERVER_SELECTION_TIMEOUT) || 10000,
        socketTimeoutMS: 45000, // recommended for Atlas
        heartbeatFrequencyMS: 10000,
        bufferCommands: false,
        connectTimeoutMS: 10000,
        family: 4, // use IPv4
        compressors: ['zlib'],
        zlibCompressionLevel: 1,
        readPreference: 'primary',
        retryWrites: true,
        w: 'majority',

        // ✅ Important for Atlas SRV connections
        tls: true,
        ssl: true,
        autoIndex: true,
      };

      await mongoose.connect(process.env.MONGODB_URI, options);

      this.isConnected = true;
      this.connectionAttempts = 0;
      console.log('✅ MongoDB connected successfully');

      this.setupEventListeners();

      return true;
    } catch (error) {
      console.error('❌ MongoDB connection failed:', error.message);
      this.isConnected = false;

      if (this.connectionAttempts < this.maxRetries) {
        this.connectionAttempts++;
        console.log(
          `🔄 Retrying connection (${this.connectionAttempts}/${this.maxRetries}) in ${
            this.retryDelay / 1000
          }s...`
        );
        setTimeout(() => this.connect(), this.retryDelay);
      } else {
        console.error('🚨 Max connection attempts reached. Database unavailable.');
        if (process.env.NODE_ENV === 'development') {
          console.log('⚠️ Continuing in development mode without database...');
          return false;
        } else {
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
      console.error('❌ Mongoose connection error:', err.message);
      this.isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      console.log('📡 Mongoose disconnected from MongoDB');
      this.isConnected = false;
      if (this.connectionAttempts < this.maxRetries) {
        console.log('🔄 Attempting to reconnect...');
        this.connect();
      }
    });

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
      name: mongoose.connection.name,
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
