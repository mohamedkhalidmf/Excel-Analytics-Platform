const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

class APIMonitor {
  constructor() {
    this.baseURL = process.env.API_BASE_URL || 'http://localhost:5001';
    this.monitoringInterval = 30000; // 30 seconds
    this.endpoints = [
      { path: '/api/health', method: 'GET', critical: true, public: true },
      { path: '/api/test', method: 'GET', critical: true, public: true },
      { path: '/api/auth/me', method: 'GET', critical: false, protected: true },
      { path: '/api/uploads', method: 'GET', critical: true, protected: true },
      { path: '/api/analyses', method: 'GET', critical: true, protected: true },
      { path: '/api/insights', method: 'GET', critical: false, protected: true },
      { path: '/api/admin/users', method: 'GET', critical: false, protected: true }
    ];
    this.stats = {
      totalChecks: 0,
      successfulChecks: 0,
      failedChecks: 0,
      uptime: 100,
      lastCheck: null,
      endpointStats: {}
    };
    this.isMonitoring = false;
    this.logFile = path.join(__dirname, 'api-monitor.log');
  }

  async startMonitoring() {
    if (this.isMonitoring) {
      console.log('🔄 API Monitor already running');
      return;
    }

    this.isMonitoring = true;
    console.log('🚀 Starting 24/7 API Monitoring System');
    console.log(`📊 Monitoring ${this.endpoints.length} endpoints every ${this.monitoringInterval/1000} seconds`);
    
    // Initial check
    await this.checkAllEndpoints();
    
    // Set up continuous monitoring
    this.monitoringTimer = setInterval(async () => {
      await this.checkAllEndpoints();
    }, this.monitoringInterval);

    // Log monitoring start
    await this.log('API_MONITOR_STARTED', 'Continuous API monitoring initiated');
  }

  async stopMonitoring() {
    if (this.monitoringTimer) {
      clearInterval(this.monitoringTimer);
      this.isMonitoring = false;
      console.log('⏹️  API Monitoring stopped');
      await this.log('API_MONITOR_STOPPED', 'API monitoring stopped');
    }
  }

  async checkAllEndpoints() {
    const checkTime = new Date().toISOString();
    let allHealthy = true;
    const results = [];

    console.log(`🔍 Checking all APIs at ${checkTime}`);

    for (const endpoint of this.endpoints) {
      try {
        const result = await this.checkEndpoint(endpoint);
        results.push(result);
        
        if (!result.healthy && endpoint.critical && result.status !== 401) {
          allHealthy = false;
          await this.handleCriticalFailure(endpoint, result);
        }
        
        // Update endpoint stats
        if (!this.stats.endpointStats[endpoint.path]) {
          this.stats.endpointStats[endpoint.path] = {
            totalChecks: 0,
            successfulChecks: 0,
            failedChecks: 0,
            uptime: 100,
            lastSuccess: null,
            lastFailure: null
          };
        }
        
        const endpointStat = this.stats.endpointStats[endpoint.path];
        endpointStat.totalChecks++;
        
        if (result.healthy) {
          endpointStat.successfulChecks++;
          endpointStat.lastSuccess = checkTime;
        } else {
          endpointStat.failedChecks++;
          endpointStat.lastFailure = checkTime;
        }
        
        endpointStat.uptime = (endpointStat.successfulChecks / endpointStat.totalChecks) * 100;
        
      } catch (error) {
        console.error(`❌ Error checking ${endpoint.path}:`, error.message);
        results.push({
          endpoint: endpoint.path,
          healthy: false,
          error: error.message,
          responseTime: null
        });
        allHealthy = false;
      }
    }

    // Update overall stats
    this.stats.totalChecks++;
    this.stats.lastCheck = checkTime;
    
    if (allHealthy) {
      this.stats.successfulChecks++;
      console.log('✅ All APIs are healthy and running perfectly!');
    } else {
      this.stats.failedChecks++;
      console.log('⚠️  Some APIs are experiencing issues');
    }
    
    this.stats.uptime = (this.stats.successfulChecks / this.stats.totalChecks) * 100;
    
    // Log results
    await this.log('API_CHECK_COMPLETE', {
      allHealthy,
      uptime: this.stats.uptime.toFixed(2) + '%',
      results: results.map(r => ({ endpoint: r.endpoint, healthy: r.healthy, responseTime: r.responseTime }))
    });

    return {
      healthy: allHealthy,
      uptime: this.stats.uptime,
      results,
      timestamp: checkTime
    };
  }

  async checkEndpoint(endpoint) {
    const startTime = Date.now();
    
    try {
      const response = await axios({
        method: endpoint.method,
        url: `${this.baseURL}${endpoint.path}`,
        timeout: 10000, // 10 second timeout
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      const responseTime = Date.now() - startTime;
      
      // Define what constitutes "healthy" for each endpoint type
      let healthy = false;
      
      if (endpoint.public) {
        // Public endpoints should return 200
        healthy = response.status === 200;
      } else if (endpoint.protected) {
        // Protected endpoints: 200 (with auth) OR 401 (without auth) = HEALTHY
        healthy = response.status === 200 || response.status === 401;
      } else {
        // Default: any 2xx or 3xx is healthy
        healthy = response.status >= 200 && response.status < 400;
      }
      
      if (healthy) {
        if (response.status === 401) {
          console.log(`🔒 ${endpoint.path} - PROTECTED (${responseTime}ms) - Security Working`);
        } else {
          console.log(`✅ ${endpoint.path} - ${response.status} (${responseTime}ms)`);
        }
      } else {
        console.log(`⚠️  ${endpoint.path} - ${response.status} (${responseTime}ms)`);
      }
      
      return {
        endpoint: endpoint.path,
        healthy,
        status: response.status,
        responseTime,
        data: response.data
      };
      
    } catch (error) {
      const responseTime = Date.now() - startTime;
      
      // Check if it's a 401 error (which is healthy for protected endpoints)
      if (error.response && error.response.status === 401) {
        const isProtectedEndpoint = !endpoint.path.includes('/health') && !endpoint.path.includes('/test');
        
        if (isProtectedEndpoint) {
          console.log(`🔒 ${endpoint.path} - PROTECTED (${responseTime}ms) - Security Working`);
          return {
            endpoint: endpoint.path,
            healthy: true, // 401 on protected endpoint = HEALTHY
            status: 401,
            responseTime,
            securityStatus: 'PROTECTED'
          };
        }
      }
      
      console.log(`❌ ${endpoint.path} - ERROR (${responseTime}ms): ${error.message}`);
      
      return {
        endpoint: endpoint.path,
        healthy: false,
        error: error.message,
        responseTime
      };
    }
  }

  async handleCriticalFailure(endpoint, result) {
    console.log(`🚨 CRITICAL API FAILURE: ${endpoint.path}`);
    console.log(`📊 Error: ${result.error || 'Unknown error'}`);
    
    // Log critical failure
    await this.log('CRITICAL_API_FAILURE', {
      endpoint: endpoint.path,
      error: result.error,
      timestamp: new Date().toISOString()
    });
    
    // Attempt automatic recovery
    await this.attemptRecovery(endpoint);
  }

  async attemptRecovery(endpoint) {
    console.log(`🔧 Attempting automatic recovery for ${endpoint.path}`);
    
    // Wait 5 seconds and retry
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    const recoveryResult = await this.checkEndpoint(endpoint);
    
    if (recoveryResult.healthy) {
      console.log(`✅ Recovery successful for ${endpoint.path}`);
      await this.log('API_RECOVERY_SUCCESS', {
        endpoint: endpoint.path,
        timestamp: new Date().toISOString()
      });
    } else {
      console.log(`❌ Recovery failed for ${endpoint.path}`);
      await this.log('API_RECOVERY_FAILED', {
        endpoint: endpoint.path,
        error: recoveryResult.error,
        timestamp: new Date().toISOString()
      });
    }
  }

  async log(event, data) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      event,
      data: typeof data === 'string' ? data : JSON.stringify(data)
    };
    
    const logLine = `${logEntry.timestamp} [${event}] ${logEntry.data}\n`;
    
    try {
      await fs.appendFile(this.logFile, logLine);
    } catch (error) {
      console.error('Failed to write to log file:', error.message);
    }
  }

  getStats() {
    return {
      ...this.stats,
      isMonitoring: this.isMonitoring,
      monitoringInterval: this.monitoringInterval,
      endpointsCount: this.endpoints.length
    };
  }

  async getDetailedReport() {
    const stats = this.getStats();
    
    return {
      summary: {
        overallUptime: stats.uptime.toFixed(2) + '%',
        totalChecks: stats.totalChecks,
        successfulChecks: stats.successfulChecks,
        failedChecks: stats.failedChecks,
        lastCheck: stats.lastCheck,
        isMonitoring: stats.isMonitoring
      },
      endpoints: Object.entries(stats.endpointStats).map(([path, stat]) => ({
        path,
        uptime: stat.uptime.toFixed(2) + '%',
        totalChecks: stat.totalChecks,
        successfulChecks: stat.successfulChecks,
        failedChecks: stat.failedChecks,
        lastSuccess: stat.lastSuccess,
        lastFailure: stat.lastFailure
      })),
      monitoring: {
        interval: `${this.monitoringInterval / 1000} seconds`,
        endpointsMonitored: this.endpoints.length,
        criticalEndpoints: this.endpoints.filter(e => e.critical).length
      }
    };
  }
}

module.exports = APIMonitor;
