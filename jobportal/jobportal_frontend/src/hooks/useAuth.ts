import { useState, useMemo } from 'react';

// In a real app, you would use a library like 'jwt-decode'
import { jwtDecode } from "jwt-decode";

type UserRole = 'SEEKER' | 'EMPLOYER' | null;

interface AuthState {
  isAuthenticated: boolean;
  userRole: UserRole;
  logout: () => void;
}

export const useAuth = (): AuthState => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('authToken'));

  const userRole = useMemo((): UserRole => {
    if (!token) return null;
    try {
      const decoded: any = jwtDecode(token);
      const roles: string[] = decoded?.roles || [];
      if (roles.includes('ROLE_EMPLOYER')) return 'EMPLOYER';
      if (roles.includes('ROLE_SEEKER') || roles.includes('ROLE_USER')) return 'SEEKER';
      return null;
    } catch {
      return null;
    }
  }, [token]);

  const isAuthenticated = !!token;

  const logout = () => {
    localStorage.removeItem('authToken');
    setToken(null);
    window.location.href = '/login';
  };

  return { isAuthenticated, userRole, logout };
};