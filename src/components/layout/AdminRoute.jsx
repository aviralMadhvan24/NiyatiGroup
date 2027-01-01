import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ADMIN_EMAIL } from '../../config/admin';
import ProtectedRoute from './ProtectedRoutes';

const AdminOnly = ({ children }) => {
  const { user } = useAuth();
  return user.email === ADMIN_EMAIL ? children : <Navigate to="/" replace />;
};

const AdminRoute = ({ children }) => (
  <ProtectedRoute><AdminOnly>{children}</AdminOnly></ProtectedRoute>
);

export default AdminRoute;
