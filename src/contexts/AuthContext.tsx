import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { apiService } from '../api/api';
import type { UserResponse } from '../api/types';

interface AuthContextType {
  isAuthenticated: boolean;
  user: UserResponse | null;
  login: (username: string, password: string) => Promise<boolean>;
  register: (userData: {
    username: string;
    password: string;
    email: string;
    firstName: string;
    lastName: string;
  }) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check if user is authenticated on app start
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const authenticated = apiService.isAuthenticated();
        if (authenticated) {
          // If we have a token, we should try to get user info
          // For now, we'll just set authenticated to true
          // You might want to add a /me endpoint to get current user info
          setIsAuthenticated(true);
        }
      } catch (err) {
        console.error('Auth check failed:', err);
        // Clear any invalid tokens
        apiService.logout();
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      setError(null);
      setLoading(true);
      
      console.log('Attempting login with:', { username }); // Don't log password
      
      const response = await apiService.login({ username, password });
      
      console.log('Login response:', response);
      
      if (response.success && response.data) {
        setIsAuthenticated(true);
        setUser(response.data.user);
        setError(null);
        return true;
      } else {
        const errorMessage = response.message || 'Login failed';
        setError(errorMessage);
        console.error('Login failed:', errorMessage);
        return false;
      }
    } catch (err: any) {
      console.error('Login error:', err);
      
      let errorMessage = 'Login failed. Please try again.';
      
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: {
    username: string;
    password: string;
    email: string;
    firstName: string;
    lastName: string;
  }): Promise<boolean> => {
    try {
      setError(null);
      setLoading(true);
      
      console.log('Attempting registration with:', { 
        username: userData.username, 
        email: userData.email 
      }); // Don't log password
      
      const response = await apiService.register(userData);
      
      console.log('Registration response:', response);
      
      if (response.success && response.data) {
        setIsAuthenticated(true);
        setUser(response.data.user);
        setError(null);
        return true;
      } else {
        const errorMessage = response.message || 'Registration failed';
        setError(errorMessage);
        console.error('Registration failed:', errorMessage);
        return false;
      }
    } catch (err: any) {
      console.error('Registration error:', err);
      
      let errorMessage = 'Registration failed. Please try again.';
      
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    apiService.logout();
    setIsAuthenticated(false);
    setUser(null);
    setError(null);
  };

  const value = {
    isAuthenticated,
    user,
    login,
    register,
    logout,
    loading,
    error,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};