// frontend/src/services/platformSettings.service.js
import api from './api';

/**
 * PlatformSettingsService - Handles all platform settings related API operations
 * Provides CRUD operations for organization branding and print document settings
 */
class PlatformSettingsService {

  /**
   * Get platform settings for current user's organization
   * @returns {Promise<Object>} Promise with platform settings data
   */
  async getPlatformSettings() {
    try {
      console.log('Fetching platform settings...');
      const response = await api.get('/platform-settings');

      console.log('Platform settings fetched successfully');
      return response.data;
    } catch (error) {
      console.error('Error fetching platform settings:', error);
      throw this._handleError(error, 'Failed to fetch platform settings');
    }
  }

  /**
   * Create platform settings
   * @param {Object} settingsData - Platform settings data
   * @param {string} settingsData.organizationName - Organization name (required)
   * @param {Object} settingsData.address - Address information
   * @param {Object} settingsData.contact - Contact information
   * @param {string} settingsData.tagline - Organization tagline
   * @param {string} settingsData.licenseNumber - Medical/Clinical license number
   * @param {string} settingsData.accreditation - Accreditation details
   * @param {string} settingsData.footerText - Document footer text
   * @returns {Promise<Object>} Promise with created settings data
   */
  async createPlatformSettings(settingsData) {
    try {
      this._validateSettings(settingsData);

      console.log('Creating platform settings...');
      const response = await api.post('/platform-settings', settingsData);

      console.log('Platform settings created successfully');
      return response.data;
    } catch (error) {
      console.error('Error creating platform settings:', error);
      throw this._handleError(error, 'Failed to create platform settings');
    }
  }

  /**
   * Update platform settings
   * @param {Object} settingsData - Updated platform settings data
   * @returns {Promise<Object>} Promise with updated settings data
   */
  async updatePlatformSettings(settingsData) {
    try {
      console.log('Updating platform settings...');
      const response = await api.put('/platform-settings', settingsData);

      console.log('Platform settings updated successfully');
      return response.data;
    } catch (error) {
      console.error('Error updating platform settings:', error);
      throw this._handleError(error, 'Failed to update platform settings');
    }
  }

  /**
   * Delete platform settings
   * @returns {Promise<Object>} Promise with deletion confirmation
   */
  async deletePlatformSettings() {
    try {
      console.log('Deleting platform settings...');
      const response = await api.delete('/platform-settings');

      console.log('Platform settings deleted successfully');
      return response.data;
    } catch (error) {
      console.error('Error deleting platform settings:', error);
      throw this._handleError(error, 'Failed to delete platform settings');
    }
  }

  /**
   * Upload logo for platform settings
   * @param {File} logoFile - Logo image file
   * @returns {Promise<Object>} Promise with uploaded logo data
   */
  async uploadLogo(logoFile) {
    try {
      if (!logoFile) {
        throw new Error('Logo file is required');
      }

      if (!logoFile.type.startsWith('image/')) {
        throw new Error('File must be an image');
      }

      // Check file size (5MB limit)
      const maxSize = 5 * 1024 * 1024; // 5MB in bytes
      if (logoFile.size > maxSize) {
        throw new Error('Logo file size must be less than 5MB');
      }

      console.log('Uploading logo:', logoFile.name);

      const formData = new FormData();
      formData.append('logo', logoFile);

      const response = await api.post('/platform-settings/upload-logo', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('Logo uploaded successfully');
      return response.data;
    } catch (error) {
      console.error('Error uploading logo:', error);
      throw this._handleError(error, 'Failed to upload logo');
    }
  }

  // ================== VALIDATION HELPERS ==================

  /**
   * Validate settings data
   * @param {Object} settingsData - Settings data to validate
   * @private
   */
  _validateSettings(settingsData) {
    if (!settingsData.organizationName || settingsData.organizationName.trim() === '') {
      throw new Error('Organization name is required');
    }
  }

  // ================== ERROR HANDLING ==================

  /**
   * Handle and format API errors
   * @param {Error} error - Error object from API
   * @param {string} defaultMessage - Default error message
   * @returns {Error} Formatted error
   * @private
   */
  _handleError(error, defaultMessage) {
    if (error.response) {
      // API returned an error response
      const message = error.response.data?.message || defaultMessage;
      const status = error.response.status;

      console.error(`API Error (${status}):`, message);

      const err = new Error(message);
      err.status = status;
      err.data = error.response.data;
      return err;
    } else if (error.request) {
      // Request was made but no response received
      console.error('Network Error:', error.message);
      const err = new Error('Network error. Please check your connection.');
      err.isNetworkError = true;
      return err;
    } else {
      // Something else happened
      console.error('Error:', error.message);
      return error;
    }
  }
}

// Export a singleton instance
const platformSettingsService = new PlatformSettingsService();
export default platformSettingsService;
