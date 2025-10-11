#!/bin/bash

# Quick Admin Login Checker
# Verifies if you're logged in as admin

BASE_URL="http://localhost:5001/api"

echo "🔐 Checking Admin Login Status"
echo "================================"
echo ""

# Check if you can access admin endpoint
echo "Testing admin access..."
RESPONSE=$(curl -s -w "\n%{http_code}" "$BASE_URL/admin/stats" -H "Content-Type: application/json")
STATUS=$(echo "$RESPONSE" | tail -n1)

if [ "$STATUS" = "403" ]; then
    echo "❌ NOT LOGGED IN AS ADMIN"
    echo ""
    echo "📋 To fix this:"
    echo "1. Open your browser console (F12)"
    echo "2. Run: localStorage.clear()"
    echo "3. Go to: http://localhost:5173/login"
    echo "4. Login with:"
    echo "   Email: admin@sheetora.com"
    echo "   Password: admin123"
    echo "5. Then go to: http://localhost:5173/admin"
    echo ""
    echo "🔑 Admin Credentials:"
    echo "   Email: admin@sheetora.com"
    echo "   Password: admin123"
elif [ "$STATUS" = "401" ]; then
    echo "❌ NO TOKEN FOUND"
    echo ""
    echo "You need to login first!"
    echo "Go to: http://localhost:5173/login"
elif [ "$STATUS" = "200" ]; then
    echo "✅ YOU ARE LOGGED IN AS ADMIN!"
    echo ""
    echo "Admin endpoints are accessible."
else
    echo "⚠️  Unexpected status: $STATUS"
fi

echo ""
