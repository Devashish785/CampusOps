// PURPOSE: Provides global access to current user and auth actions.
// Stores JWT in localStorage and maintains active user session across page refreshes.

import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUser as apiLogin, registerUser as apiRegister } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Referesh karne pe user login hi rahe
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('campusops_token');
      const storedUser = localStorage.getItem('campusops_user');

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (e) {
      console.error('Failed to restore auth session:', e);
      localStorage.removeItem('campusops_token');
      localStorage.removeItem('campusops_user');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await apiLogin(email, password);
    if (res.success && res.token) {
      setToken(res.token);
      setUser(res.data);
      localStorage.setItem('campusops_token', res.token);
      localStorage.setItem('campusops_user', JSON.stringify(res.data));
    }
    return res;
  };

  // register() calls apiRegister(...) from api.js
  const register = async (userData) => {
    const res = await apiRegister(userData);
    if (res.success && res.token) {
      setToken(res.token);
      setUser(res.data);
      localStorage.setItem('campusops_token', res.token);
      localStorage.setItem('campusops_user', JSON.stringify(res.data));
    }
    return res;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('campusops_token');
    localStorage.removeItem('campusops_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token, // True if user is logged in
        isAdmin: user?.role === 'admin', // True if user is admin
        isStaff: user?.role === 'staff' || user?.role === 'admin', // True if user is staff or admin
        isStudent: user?.role === 'student', // True if user is student
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
