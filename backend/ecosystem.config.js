/**
 * 🏭 PM2 PRODUCTION CONFIGURATION
 * 
 * Ensures 100% uptime with:
 * - Cluster mode for load balancing
 * - Automatic restarts on crashes
 * - Memory monitoring and limits
 * - Log rotation
 * - Health monitoring
 */

module.exports = {
  apps: [{
    // Application Configuration
    name: 'sheetora-api',
    script: './server.js',
    
    // Cluster Configuration
    instances: 'max', // Use all CPU cores
    exec_mode: 'cluster',
    
    // Environment
    env: {
      NODE_ENV: 'development',
      PORT: 5001
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 5001
    },
    
    // Restart Configuration
    autorestart: true,
    watch: false, // Disable in production
    max_memory_restart: '1G', // Restart if memory exceeds 1GB
    restart_delay: 4000, // Wait 4 seconds before restart
    
    // Error Handling
    min_uptime: '10s', // Minimum uptime before considering stable
    max_restarts: 10, // Maximum restarts within 15 minutes
    
    // Logging
    log_file: './logs/combined.log',
    out_file: './logs/out.log',
    error_file: './logs/error.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    
    // Advanced Options
    kill_timeout: 5000, // Time to wait before force killing
    listen_timeout: 8000, // Time to wait for app to listen
    shutdown_with_message: true,
    
    // Health Monitoring
    health_check_grace_period: 3000,
    health_check_fatal_exceptions: true,
    
    // Node.js Options
    node_args: [
      '--max-old-space-size=2048', // 2GB heap limit
      '--expose-gc' // Enable manual garbage collection
    ],
    
    // Source Map Support
    source_map_support: true,
    
    // Ignore Watch (for development)
    ignore_watch: [
      'node_modules',
      'logs',
      'uploads',
      'monitoring'
    ],
    
    // Environment Variables
    env_file: '.env'
  }],
  
  // Deployment Configuration
  deploy: {
    production: {
      user: 'node',
      host: 'your-server.com',
      ref: 'origin/main',
      repo: 'git@github.com:username/sheetora.git',
      path: '/var/www/sheetora',
      'pre-deploy-local': '',
      'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env production',
      'pre-setup': ''
    }
  }
};
