// src/services/user.service.js
import api from './api';

/**
 * Service for handling user-related API requests
 */
class UserService {
  /**
   * Get all users with optional filtering
   * @param {Object} params - Query parameters (pagination, search, filters)
   * @returns {Promise} API response
   */
  getUsers(params = {}) {
    return api.get('/users', { params });
  }

  /**
   * Get user by ID
   * @param {string} id - User ID
   * @returns {Promise} API response
   */
  getUserById(id) {
    return api.get(`/users/${id}`);
  }

  /**
   * Create a new user
   * @param {Object} userData - User data
   * @returns {Promise} API response
   */
  createUser(userData) {
    return api.post('/users', userData);
  }

  /**
   * Update user
   * @param {string} id - User ID
   * @param {Object} userData - Updated user data
   * @returns {Promise} API response
   */
  updateUser(id, userData) {
    return api.put(`/users/${id}`, userData);
  }

  /**
   * Delete user
   * @param {string} id - User ID
   * @returns {Promise} API response
   */
  deleteUser(id) {
    return api.delete(`/users/${id}`);
  }

  /**
   * Get current user profile
   * @returns {Promise} API response
   */
  getCurrentUserProfile() {
    return api.get('/auth/me');
  }

  /**
   * Update current user profile
   * @param {Object} profileData - Updated profile data
   * @returns {Promise} API response
   */
  updateProfile(profileData) {
    return api.put('/auth/updatedetails', profileData);
  }

  /**
   * Change password
   * @param {Object} passwordData - Password data (currentPassword, newPassword)
   * @returns {Promise} API response
   */
  changePassword(passwordData) {
    return api.put('/auth/updatepassword', passwordData);
  }

  /**
   * Toggle user status (active/inactive)
   * @param {string} id - User ID
   * @param {boolean} active - New status
   * @returns {Promise} API response
   */
  toggleUserStatus(id, active) {
    return api.put(`/users/${id}/status`, { active });
  }

  /**
   * Reset user password
   * @param {string} id - User ID
   * @returns {Promise} API response with temporary password
   */
  resetUserPassword(id) {
    return api.put(`/users/${id}/reset-password`);
  }
}

export default new UserService();