// src/routes/PrivateRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children, requiredRole }) => {
  // Implementation depends on your authentication system
  // This is a placeholder - replace with your actual auth check
  const isAuthenticated = localStorage.getItem('auth_token') !== null;
  const userRole = localStorage.getItem('user_role');
  
  if (!isAuthenticated) {
    return <Navigate to="/file-tracker/login" replace />;
  }
  
  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

export default PrivateRoute;