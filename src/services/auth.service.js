// Updated auth.service.js with initializeAuth function

import api from './api';

/**
 * Authentication service for handling auth-related API requests
 */
const AuthService = {
  /**
   * Log in a user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise} - Promise with login response
   */
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      
      // Store token and user data in localStorage
      if (response.data.token) {
        localStorage.setItem('auth_token', response.data.token);
        localStorage.setItem('user_data', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Login failed. Please try again.' };
    }
  },

  /**
   * Initialize authentication state from localStorage
   * @returns {Object|null} - User data if authenticated, null otherwise
   */
  initializeAuth: () => {
    const userData = localStorage.getItem('user_data');
    return userData ? JSON.parse(userData) : null;
  },

  /**
   * Get current user data from localStorage
   * @returns {Object|null} - User data if authenticated, null otherwise
   */
  getCurrentUser: () => {
    const userData = localStorage.getItem('user_data');
    return userData ? JSON.parse(userData) : null;
  },

  /**
   * Check if user is authenticated
   * @returns {boolean} - True if authenticated, false otherwise
   */
  isAuthenticated: () => {
    return !!localStorage.getItem('auth_token');
  },

  /**
   * Set user data in localStorage
   * @param {Object} userData - User data to store
   */
  setUserData: (userData) => {
    localStorage.setItem('user_data', JSON.stringify(userData));
  },

  /**
   * Register a new institution and admin
   * @param {string} institutionName - Institution name
   * @param {string} email - Admin email
   * @param {string} password - Admin password
   * @param {string} confirmPassword - Password confirmation
   * @returns {Promise} - Promise with registration response
   */
  register: async (institutionName, email, password, confirmPassword) => {
    try {
      const response = await api.post('/auth/register', {
        institutionName,
        email,
        password,
        confirmPassword
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Registration failed. Please try again.' };
    }
  },

  /**
   * Send a password reset link
   * @param {string} email - User email
   * @returns {Promise} - Promise with forgot password response
   */
  forgotPassword: async (email) => {
    try {
      const response = await api.post('/auth/forgot-password', { email });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to send reset link. Please try again.' };
    }
  },

  /**
   * Reset user password with token
   * @param {string} token - Reset token
   * @param {string} password - New password
   * @param {string} confirmPassword - Password confirmation
   * @returns {Promise} - Promise with reset password response
   */
  resetPassword: async (token, password, confirmPassword) => {
    try {
      const response = await api.post(`/auth/reset-password/${token}`, {
        password,
        confirmPassword
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Password reset failed. Please try again.' };
    }
  },

  /**
   * Verify token is valid
   * @returns {Promise} - Promise with verification response
   */
  verifyToken: async () => {
    try {
      const response = await api.get('/auth/verify');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Log out user
   */
  logout: () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
  }
};

export default AuthService;