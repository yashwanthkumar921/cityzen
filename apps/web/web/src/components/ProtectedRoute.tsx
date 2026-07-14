import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '../hooks/useAppSelector';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, token } = useAppSelector((state) => state.auth);
  const location = useLocation();

  // Check if user is authenticated
  const isLoggedIn = isAuthenticated && (token || localStorage.getItem('token'));

  if (!isLoggedIn) {
    // Store the intended path for redirect after login
    localStorage.setItem('intendedPath', location.pathname);
    
    // Redirect to login page
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
