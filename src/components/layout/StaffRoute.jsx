import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const StaffRoute = ({ children }) => {
  const { user, staff } = useAuth();
  if (!user) return <Navigate to="/login" replace state={{ from: '/staff', staff: true }} />;
  if (staff === undefined) return <p className="min-h-[70vh] flex items-center justify-center text-slate-500" role="status">Loading...</p>;
  if (!staff?.active) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-2xl text-slate-800 mb-3">This page is for Niyati Group employees</h1>
        <p className="text-slate-600">{user.email} does not have employee access. Please ask the office.</p>
      </div>
    );
  }
  return children;
};

export default StaffRoute;
