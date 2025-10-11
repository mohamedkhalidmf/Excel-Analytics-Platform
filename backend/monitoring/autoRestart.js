const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs').promises;

class AutoRestartManager {
  constructor() {
    this.restartCount = 0;
    this.maxRestarts = 10;
    this.restartCooldown = 60000; // 1 minute
    this.lastRestart = null;
    this.processMonitorInterval = 15000; // 15 seconds
    this.isMonitoring = false;
    this.serverProcess = null;
    this.logFile = path.join(__dirname, 'restart.log');
  }

  async startProcessMonitoring() {
    if (this.isMonitoring) {
      console.log('🔄 Process monitoring already active');
      return;
    }

    this.isMonitoring = true;
    console.log('🛡️  Starting automatic restart monitoring');
    
    // Monitor process health
    this.monitoringTimer = setInterval(async () => {
      await this.checkProcessHealth();
    }, this.processMonitorInterval);

    await this.log('PROCESS_MONITORING_STARTED', 'Automatic restart monitoring initiated');
  }

  async stopProcessMonitoring() {
    if (this.monitoringTimer) {
      clearInterval(this.monitoringTimer);
      this.isMonitoring = false;
      console.log('⏹️  Process monitoring stopped');
      await this.log('PROCESS_MONITORING_STOPPED', 'Process monitoring stopped');
    }
  }

  async checkProcessHealth() {
    try {
      // Check if server is responding
      const axios = require('axios');
      const response = await axios.get('http://localhost:5001/api/health', {
        timeout: 5000
      });
      
      if (response.status === 200) {
        // Server is healthy
        return true;
      } else {
        console.log('⚠️  Server health check failed, status:', response.status);
        await this.handleUnhealthyProcess();
        return false;
      }
    } catch (error) {
      console.log('❌ Server health check failed:', error.message);
      await this.handleUnhealthyProcess();
      return false;
    }
  }

  async handleUnhealthyProcess() {
    const now = Date.now();
    
    // Check if we're in cooldown period
    if (this.lastRestart && (now - this.lastRestart) < this.restartCooldown) {
      console.log('⏳ Restart cooldown active, waiting...');
      return;
    }

    // Check if we've exceeded max restarts
    if (this.restartCount >= this.maxRestarts) {
      console.log('🚨 Maximum restart attempts reached. Manual intervention required.');
      await this.log('MAX_RESTARTS_EXCEEDED', `Reached maximum of ${this.maxRestarts} restarts`);
      return;
    }

    console.log('🔄 Attempting automatic server restart...');
    await this.restartServer();
  }

  async restartServer() {
    try {
      this.restartCount++;
      this.lastRestart = Date.now();
      
      console.log(`🔄 Restart attempt #${this.restartCount}`);
      await this.log('SERVER_RESTART_ATTEMPT', `Restart attempt #${this.restartCount}`);

      // Kill existing process if it exists
      if (this.serverProcess) {
        this.serverProcess.kill('SIGTERM');
        await new Promise(resolve => setTimeout(resolve, 2000));
      }

      // Start new server process
      const serverPath = path.join(__dirname, '..', 'server.js');
      this.serverProcess = spawn('node', [serverPath], {
        cwd: path.join(__dirname, '..'),
        stdio: ['ignore', 'pipe', 'pipe'],
        env: { ...process.env }
      });

      // Handle process events
      this.serverProcess.stdout.on('data', (data) => {
        console.log(`Server: ${data.toString().trim()}`);
      });

      this.serverProcess.stderr.on('data', (data) => {
        console.error(`Server Error: ${data.toString().trim()}`);
      });

      this.serverProcess.on('exit', (code) => {
        console.log(`Server process exited with code ${code}`);
        if (code !== 0) {
          setTimeout(() => this.handleUnhealthyProcess(), 5000);
        }
      });

      // Wait for server to start
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Verify restart was successful
      const isHealthy = await this.checkProcessHealth();
      
      if (isHealthy) {
        console.log('✅ Server restart successful!');
        await this.log('SERVER_RESTART_SUCCESS', `Restart #${this.restartCount} successful`);
        
        // Reset restart count on successful restart
        setTimeout(() => {
          this.restartCount = Math.max(0, this.restartCount - 1);
        }, 300000); // Reduce count after 5 minutes of stability
        
      } else {
        console.log('❌ Server restart failed');
        await this.log('SERVER_RESTART_FAILED', `Restart #${this.restartCount} failed`);
        
        // Try again after a delay
        setTimeout(() => this.handleUnhealthyProcess(), 10000);
      }

    } catch (error) {
      console.error('🚨 Error during server restart:', error.message);
      await this.log('SERVER_RESTART_ERROR', error.message);
    }
  }

  async createWatchdog() {
    // Create a simple watchdog script
    const watchdogScript = `#!/bin/bash
# API Watchdog Script
# Keeps the Excel Analytics API running 24/7

API_URL="http://localhost:5001/api/health"
MAX_FAILURES=3
FAILURE_COUNT=0
CHECK_INTERVAL=30

echo "🐕 Starting API Watchdog - Ensuring 100% uptime"

while true; do
    # Check API health
    if curl -s -f "$API_URL" > /dev/null 2>&1; then
        echo "✅ API is healthy ($(date))"
        FAILURE_COUNT=0
    else
        FAILURE_COUNT=$((FAILURE_COUNT + 1))
        echo "❌ API health check failed #$FAILURE_COUNT ($(date))"
        
        if [ $FAILURE_COUNT -ge $MAX_FAILURES ]; then
            echo "🚨 API is down! Attempting restart..."
            
            # Kill existing node processes
            pkill -f "node.*server.js" || true
            sleep 2
            
            # Start server
            cd "$(dirname "$0")/.."
            nohup node server.js > server.log 2>&1 &
            
            echo "🔄 Server restart initiated"
            FAILURE_COUNT=0
            sleep 10
        fi
    fi
    
    sleep $CHECK_INTERVAL
done`;

    const watchdogPath = path.join(__dirname, 'watchdog.sh');
    await fs.writeFile(watchdogPath, watchdogScript);
    
    // Make executable
    const { spawn } = require('child_process');
    spawn('chmod', ['+x', watchdogPath]);
    
    console.log('🐕 Watchdog script created at:', watchdogPath);
    return watchdogPath;
  }

  async log(event, message) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      event,
      message,
      restartCount: this.restartCount
    };
    
    const logLine = `${logEntry.timestamp} [${event}] ${logEntry.message} (Restarts: ${logEntry.restartCount})\n`;
    
    try {
      await fs.appendFile(this.logFile, logLine);
    } catch (error) {
      console.error('Failed to write to restart log:', error.message);
    }
  }

  getStats() {
    return {
      restartCount: this.restartCount,
      maxRestarts: this.maxRestarts,
      lastRestart: this.lastRestart,
      isMonitoring: this.isMonitoring,
      processMonitorInterval: this.processMonitorInterval,
      restartCooldown: this.restartCooldown
    };
  }
}

module.exports = AutoRestartManager;
