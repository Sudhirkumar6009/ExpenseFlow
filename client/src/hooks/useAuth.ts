'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import type { AuthResponse, User } from '@/types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (email: string, password: string, faceData?: any): Promise<AuthResponse> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.login(email, password, faceData);
      console.log('Login response:', response); // Debug log
      
      if (response.success && response.data?.user) {
        const userData = response.data.user;
        console.log('User data:', userData); // Debug log
        console.log('User role:', userData.role); // Debug log
        
        setUser(userData);
        setIsAuthenticated(true);
        
        // Redirect based on user role to correct panel
        const userRole = userData.role;
        console.log('Redirecting to panel for role:', userRole); // Debug log
        
        if (userRole === 'Admin') {
          console.log('Redirecting to /admin'); // Debug log
          window.location.href = '/admin';
        } else if (userRole === 'Manager') {
          console.log('Redirecting to /manager'); // Debug log
          window.location.href = '/manager';
        } else {
          console.log('Redirecting to /employee'); // Debug log
          window.location.href = '/employee';
        }
      } else {
        console.error('Invalid response structure:', response); // Debug log
      }
      return response;
    } catch (err: any) {
      console.error('Login error:', err); // Debug log
      const errorMessage = err.response?.data?.message || 'Login failed';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (
    name: string,
    email: string,
    password: string,
    country: string,
    faceData?: any
  ): Promise<AuthResponse> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.signup(name, email, password, country, faceData);
      if (response.success && response.data?.user) {
        setUser(response.data.user);
        setIsAuthenticated(true);
        
        // Redirect based on user role to correct panel
        const userRole = response.data.user.role;
        if (userRole === 'Admin') {
          window.location.href = '/admin';
        } else if (userRole === 'Manager') {
          window.location.href = '/manager';
        } else {
          window.location.href = '/employee';
        }
      }
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Signup failed';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await api.logout();
      setUser(null);
      setIsAuthenticated(false);
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshUser = async () => {
    setIsLoading(true);
    try {
      const currentUser = await api.getCurrentUser();
      setUser(currentUser);
      setIsAuthenticated(true);
    } catch (err) {
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    signup,
    logout,
    refreshUser,
  };
}
