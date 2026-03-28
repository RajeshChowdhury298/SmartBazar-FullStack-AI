import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('adminToken'); // Check for the admin token

  if (!token) {
    // If no token, redirect to login
    alert("🚫 Access Denied! Please login as Admin.");
    return <Navigate to="/admin-login" replace />;
  }

  return children; // If token exists, show the requested page
};

export default ProtectedRoute;