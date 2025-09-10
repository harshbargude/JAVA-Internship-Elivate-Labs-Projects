import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";

interface RequireRoleProps {
  userRoles: string[];
  requiredRoles: string[];
  children: React.ReactNode;
}

const RequireRole: React.FC<RequireRoleProps> = ({ userRoles, requiredRoles, children }) => {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(false);
  }, [userRoles]);

  const hasRole = requiredRoles.some(role => userRoles.includes(role));

  if (loading) {
    return <div className="text-center mt-10 text-purple-700">Loading...</div>;
  }
  if (!hasRole) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

export default RequireRole;
