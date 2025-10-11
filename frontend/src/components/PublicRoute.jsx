import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Public route wrapper - redirects to dashboard if already logged in
function PublicRoute({ children }) {
  const { user } = useSelector(state => state.auth);
  
  // If user is already logged in, redirect to dashboard
  return user ? <Navigate to="/dashboard" replace /> : children;
}

export default PublicRoute;
