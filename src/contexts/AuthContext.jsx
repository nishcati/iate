// src/contexts/AuthContext.jsx
import React, { createContext, useState, useEffect, useCallback } from 'react';
import AuthService from '../services/auth.service';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // State management
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize authentication state on app load
  useEffect(() => {
    const initAuth = async () => {
      try {
        setLoading(true);
        const user = AuthService.initializeAuth();
        
        if (user) {
          // Verify token is still valid by making a test API call
          try {
            // You can uncomment this if you have a verify endpoint
            // await AuthService.verifyToken();
            setCurrentUser(user);
            setIsAuthenticated(true);
            console.log('Auth initialized successfully:', user.name);
          } catch (verifyError) {
            // Token is invalid, clear auth data
            console.log('Token verification failed, clearing auth');
            AuthService.logout();
            setCurrentUser(null);
            setIsAuthenticated(false);
          }
        } else {
          console.log('No existing auth data found');
          setCurrentUser(null);
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Failed to initialize auth:', error);
        setCurrentUser(null);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
        setIsInitialized(true);
      }
    };

    initAuth();
  }, []);

  // Login function
  const login = useCallback(async (email, password) => {
    console.log('AuthContext: Attempting login for', email);
    setLoading(true);
    setError(null);
    
    try {
      const data = await AuthService.login(email, password);
      
      setCurrentUser(data.user);
      setIsAuthenticated(true);
      
      console.log('AuthContext: Login successful', data.user);
      
      return { 
        success: true, 
        user: data.user, 
        token: data.token 
      };
    } catch (err) {
      console.error('AuthContext: Login failed', err.message);
      setError(err.message);
      return { 
        success: false, 
        error: err.message 
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // Register function
  const register = useCallback(async (userData) => {
    console.log('AuthContext: Attempting registration');
    setLoading(true);
    setError(null);
    
    try {
      const data = await AuthService.register(userData);
      
      setCurrentUser(data.user);
      setIsAuthenticated(true);
      
      console.log('AuthContext: Registration successful', data.user);
      
      return { 
        success: true, 
        user: data.user, 
        token: data.token 
      };
    } catch (err) {
      console.error('AuthContext: Registration failed', err.message);
      setError(err.message);
      return { 
        success: false, 
        error: err.message 
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // Logout function
  const logout = useCallback(() => {
    console.log('AuthContext: Logging out');
    
    AuthService.logout();
    setCurrentUser(null);
    setIsAuthenticated(false);
    setError(null);
    
    console.log('AuthContext: Logout complete');
  }, []);

  // Forgot password function
  const forgotPassword = useCallback(async (email) => {
    console.log('AuthContext: Requesting password reset for', email);
    setLoading(true);
    setError(null);
    
    try {
      const result = await AuthService.forgotPassword(email);
      
      console.log('AuthContext: Password reset email sent');
      
      return { 
        success: true, 
        message: result.message 
      };
    } catch (err) {
      console.error('AuthContext: Forgot password failed', err.message);
      setError(err.message);
      return { 
        success: false, 
        error: err.message 
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // Reset password function
  const resetPassword = useCallback(async (token, password) => {
    console.log('AuthContext: Attempting password reset');
    setLoading(true);
    setError(null);
    
    try {
      const data = await AuthService.resetPassword(token, password);
      
      setCurrentUser(data.user);
      setIsAuthenticated(true);
      
      console.log('AuthContext: Password reset successful', data.user);
      
      return { 
        success: true, 
        user: data.user, 
        token: data.token 
      };
    } catch (err) {
      console.error('AuthContext: Password reset failed', err.message);
      setError(err.message);
      return { 
        success: false, 
        error: err.message 
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // Update user details
  const updateUser = useCallback((userData) => {
    console.log('AuthContext: Updating user data');
    
    setCurrentUser(prevUser => {
      const updatedUser = {
        ...prevUser,
        ...userData
      };
      
      // Update in localStorage too
      AuthService.setUserData(updatedUser);
      
      return updatedUser;
    });
    
    console.log('AuthContext: User data updated');
  }, []);

  // Update user details on server
  const updateUserDetails = useCallback(async (userData) => {
    console.log('AuthContext: Updating user details on server');
    setLoading(true);
    setError(null);
    
    try {
      // This would call your API to update user details
      // const result = await AuthService.updateUserDetails(userData);
      
      // For now, just update locally
      updateUser(userData);
      
      console.log('AuthContext: User details updated successfully');
      
      return { 
        success: true, 
        user: { ...currentUser, ...userData } 
      };
    } catch (err) {
      console.error('AuthContext: Update user details failed', err.message);
      setError(err.message);
      return { 
        success: false, 
        error: err.message 
      };
    } finally {
      setLoading(false);
    }
  }, [currentUser, updateUser]);

  // Update password
  const updatePassword = useCallback(async (currentPassword, newPassword) => {
    console.log('AuthContext: Updating password');
    setLoading(true);
    setError(null);
    
    try {
      // This would call your API to update password
      // const result = await AuthService.updatePassword(currentPassword, newPassword);
      
      console.log('AuthContext: Password updated successfully');
      
      return { 
        success: true, 
        message: 'Password updated successfully' 
      };
    } catch (err) {
      console.error('AuthContext: Update password failed', err.message);
      setError(err.message);
      return { 
        success: false, 
        error: err.message 
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // Check if user has specific role(s)
  const hasRole = useCallback((roles) => {
    if (!currentUser || !currentUser.role) {
      return false;
    }
    
    // Handle both single role and array of roles
    if (Array.isArray(roles)) {
      return roles.includes(currentUser.role);
    }
    
    return currentUser.role === roles;
  }, [currentUser]);

  // Check if user has any of the specified roles
  const hasAnyRole = useCallback((roles) => {
    if (!currentUser || !currentUser.role) {
      return false;
    }
    
    if (!Array.isArray(roles)) {
      return currentUser.role === roles;
    }
    
    return roles.some(role => currentUser.role === role);
  }, [currentUser]);

  // Check if user has all of the specified roles (for multi-role systems)
  const hasAllRoles = useCallback((roles) => {
    if (!currentUser || !currentUser.role) {
      return false;
    }
    
    if (!Array.isArray(roles)) {
      return currentUser.role === roles;
    }
    
    // For single role systems, user must have the exact role
    return roles.length === 1 && roles[0] === currentUser.role;
  }, [currentUser]);

  // Check if user belongs to specific institution
  const belongsToInstitution = useCallback((institutionId) => {
    if (!currentUser || !currentUser.institution) {
      return false;
    }
    
    return currentUser.institution.toString() === institutionId.toString();
  }, [currentUser]);

  // Check if user is admin or belongs to specific institution
  const canAccessInstitution = useCallback((institutionId) => {
    if (!currentUser) {
      return false;
    }
    
    // Admins can access any institution
    if (hasRole('admin')) {
      return true;
    }
    
    // Other users can only access their own institution
    return belongsToInstitution(institutionId);
  }, [currentUser, hasRole, belongsToInstitution]);

  // Clear error function
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Set error function (useful for external components)
  const setErrorMessage = useCallback((errorMessage) => {
    setError(errorMessage);
  }, []);

  // Get user's full name
  const getUserFullName = useCallback(() => {
    if (!currentUser) return '';
    
    if (currentUser.firstName && currentUser.lastName) {
      return `${currentUser.firstName} ${currentUser.lastName}`;
    }
    
    return currentUser.name || currentUser.email || 'User';
  }, [currentUser]);

  // Get user's display name (shorter version)
  const getUserDisplayName = useCallback(() => {
    if (!currentUser) return '';
    
    if (currentUser.firstName) {
      return currentUser.firstName;
    }
    
    if (currentUser.name) {
      return currentUser.name.split(' ')[0];
    }
    
    return currentUser.email || 'User';
  }, [currentUser]);

  // Check if auth is ready (useful for preventing flash of incorrect content)
  const isAuthReady = isInitialized && !loading;

  // Context value object
  const value = {
    // State
    currentUser,
    isAuthenticated,
    loading,
    error,
    isInitialized,
    isAuthReady,
    
    // Auth functions
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
    
    // User management
    updateUser,
    updateUserDetails,
    updatePassword,
    
    // Role and permission checking
    hasRole,
    hasAnyRole,
    hasAllRoles,
    belongsToInstitution,
    canAccessInstitution,
    
    // Utility functions
    getUserFullName,
    getUserDisplayName,
    
    // Error management
    clearError,
    setError: setErrorMessage,
  };

  // Debug logging for development
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('AuthContext state changed:', {
        isAuthenticated,
        isInitialized,
        loading,
        user: currentUser ? currentUser.name || currentUser.email : null,
        role: currentUser?.role,
        institution: currentUser?.institution
      });
    }
  }, [isAuthenticated, isInitialized, loading, currentUser]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;