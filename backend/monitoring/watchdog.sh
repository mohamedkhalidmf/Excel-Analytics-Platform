#!/bin/bash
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
done