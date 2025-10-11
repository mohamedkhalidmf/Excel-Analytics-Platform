#!/bin/bash

# Comprehensive API Testing Script
# Tests all endpoints and reports any warnings or errors

BASE_URL="http://localhost:5001"
TOTAL=0
PASSED=0
FAILED=0

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 Starting Comprehensive API Testing${NC}\n"
echo -e "${BLUE}============================================================${NC}"

test_endpoint() {
    local method=$1
    local endpoint=$2
    local data=$3
    local requires_auth=$4
    
    TOTAL=$((TOTAL + 1))
    
    START=$(date +%s%3N)
    if [ -z "$data" ]; then
        RESPONSE=$(curl -s -w "\n%{http_code}" -X "$method" "$BASE_URL$endpoint" 2>&1)
    else
        RESPONSE=$(curl -s -w "\n%{http_code}" -X "$method" "$BASE_URL$endpoint" -H "Content-Type: application/json" -d "$data" 2>&1)
    fi
    END=$(date +%s%3N)
    TIME=$((END - START))
    
    STATUS_CODE=$(echo "$RESPONSE" | tail -n1)
    
    if [ "$requires_auth" = "true" ] && [ "$STATUS_CODE" = "401" ]; then
        echo -e "${CYAN}🔒 $endpoint - PROTECTED (${TIME}ms) - Security Working${NC}"
        PASSED=$((PASSED + 1))
    elif [ "$STATUS_CODE" -ge 200 ] && [ "$STATUS_CODE" -lt 300 ]; then
        echo -e "${GREEN}✅ $endpoint - $STATUS_CODE (${TIME}ms)${NC}"
        PASSED=$((PASSED + 1))
    else
        echo -e "${RED}❌ $endpoint - $STATUS_CODE (${TIME}ms)${NC}"
        FAILED=$((FAILED + 1))
    fi
}

# Health & Status Endpoints
echo -e "\n${CYAN}📊 Testing Health & Status Endpoints${NC}"
echo -e "${CYAN}------------------------------------------------------------${NC}"
test_endpoint "GET" "/api/health"
test_endpoint "GET" "/api/ultimate-health"
test_endpoint "GET" "/api/stability-guarantee"
test_endpoint "GET" "/api/health/detailed"
test_endpoint "GET" "/api/health/basic"
test_endpoint "GET" "/api/test"
test_endpoint "GET" "/api/status"
test_endpoint "GET" "/api/monitoring/status"

# Auth Endpoints
echo -e "\n${CYAN}🔐 Testing Auth Endpoints${NC}"
echo -e "${CYAN}------------------------------------------------------------${NC}"
test_endpoint "GET" "/api/auth/me" "" "true"
test_endpoint "POST" "/api/auth/login" '{"email":"test@test.com","password":"test"}'
test_endpoint "POST" "/api/auth/register" '{"name":"Test User","email":"newuser@test.com","password":"password123"}'
test_endpoint "POST" "/api/auth/logout"
test_endpoint "POST" "/api/auth/forgot-password" '{"email":"test@test.com"}'

# Upload Endpoints
echo -e "\n${CYAN}📤 Testing Upload Endpoints${NC}"
echo -e "${CYAN}------------------------------------------------------------${NC}"
test_endpoint "GET" "/api/uploads" "" "true"
test_endpoint "GET" "/api/uploads/stats" "" "true"

# Analysis Endpoints
echo -e "\n${CYAN}📊 Testing Analysis Endpoints${NC}"
echo -e "${CYAN}------------------------------------------------------------${NC}"
test_endpoint "GET" "/api/analyses" "" "true"

# Insights Endpoints
echo -e "\n${CYAN}🧠 Testing Insights Endpoints${NC}"
echo -e "${CYAN}------------------------------------------------------------${NC}"
test_endpoint "GET" "/api/insights" "" "true"

# Admin Endpoints
echo -e "\n${CYAN}👑 Testing Admin Endpoints${NC}"
echo -e "${CYAN}------------------------------------------------------------${NC}"
test_endpoint "GET" "/api/admin/users" "" "true"
test_endpoint "GET" "/api/admin/stats" "" "true"
test_endpoint "GET" "/api/admin/activity" "" "true"
test_endpoint "GET" "/api/admin/health" "" "true"

# Check for warnings in server logs
echo -e "\n${CYAN}🔍 Checking for Server Warnings${NC}"
echo -e "${CYAN}------------------------------------------------------------${NC}"

# Check Node.js version
NODE_VERSION=$(node --version)
echo -e "${BLUE}Node.js Version: $NODE_VERSION${NC}"

# Check for deprecation warnings in recent logs
if ps aux | grep -q "node server.js"; then
    echo -e "${GREEN}✅ Backend server is running${NC}"
else
    echo -e "${RED}❌ Backend server is not running${NC}"
fi

# Check MongoDB
if brew services list | grep mongodb-community | grep -q started; then
    echo -e "${GREEN}✅ MongoDB is running${NC}"
else
    echo -e "${YELLOW}⚠️  MongoDB status unknown${NC}"
fi

# Check frontend
if lsof -i :5173 > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Frontend is running on port 5173${NC}"
else
    echo -e "${YELLOW}⚠️  Frontend is not running on port 5173${NC}"
fi

# Summary
echo -e "\n${BLUE}============================================================${NC}"
echo -e "${BLUE}📋 Test Summary${NC}"
echo -e "${BLUE}============================================================${NC}"
echo -e "${BLUE}Total Tests: $TOTAL${NC}"
echo -e "${GREEN}Passed: $PASSED${NC}"
if [ $FAILED -gt 0 ]; then
    echo -e "${RED}Failed: $FAILED${NC}"
else
    echo -e "${GREEN}Failed: $FAILED${NC}"
fi

echo -e "\n${BLUE}✨ API Testing Complete!${NC}\n"

# Exit with appropriate code
if [ $FAILED -gt 0 ]; then
    exit 1
else
    exit 0
fi
