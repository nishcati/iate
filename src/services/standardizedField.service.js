// src/services/standardizedField.service.js
import apiClient from './api';

/**
 * StandardizedField Service
 * 
 * Provides all API operations for standardized assessment fields
 */
class StandardizedFieldService {
  
  /**
   * Get all standardized fields with filtering and pagination
   * @param {Object} params - Query parameters
   * @returns {Promise}
   */
  async getStandardizedFields(params = {}) {
    try {
      const response = await apiClient.get('/standardized-fields', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching standardized fields:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Get single standardized field by ID
   * @param {String} id - Field ID
   * @returns {Promise}
   */
  async getStandardizedField(id) {
    try {
      const response = await apiClient.get(`/standardized-fields/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching standardized field:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Create new standardized field
   * @param {Object} fieldData - Field data
   * @returns {Promise}
   */
  async createStandardizedField(fieldData) {
    try {
      const response = await apiClient.post('/standardized-fields', fieldData);
      return response.data;
    } catch (error) {
      console.error('Error creating standardized field:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Update standardized field
   * @param {String} id - Field ID
   * @param {Object} fieldData - Updated field data
   * @returns {Promise}
   */
  async updateStandardizedField(id, fieldData) {
    try {
      const response = await apiClient.put(`/standardized-fields/${id}`, fieldData);
      return response.data;
    } catch (error) {
      console.error('Error updating standardized field:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Delete standardized field (Admin only)
   * @param {String} id - Field ID
   * @returns {Promise}
   */
  async deleteStandardizedField(id) {
    try {
      const response = await apiClient.delete(`/standardized-fields/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting standardized field:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Search standardized fields
   * @param {String} query - Search query
   * @param {Object} filters - Additional filters
   * @returns {Promise}
   */
  async searchStandardizedFields(query, filters = {}) {
    try {
      const params = {
        query,
        ...filters
      };
      const response = await apiClient.get('/standardized-fields/search', { params });
      return response.data;
    } catch (error) {
      console.error('Error searching standardized fields:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Get field suggestions for input name
   * @param {String} inputName - Input name to get suggestions for
   * @param {Number} limit - Maximum number of suggestions
   * @returns {Promise}
   */
  async getFieldSuggestions(inputName, limit = 5) {
    try {
      const response = await apiClient.get('/standardized-fields/suggestions', {
        params: { inputName, limit }
      });
      return response.data;
    } catch (error) {
      console.error('Error getting field suggestions:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Get fields by domain
   * @param {String} domain - Domain code
   * @param {String} subCategory - Optional subcategory filter
   * @returns {Promise}
   */
  async getFieldsByDomain(domain, subCategory = null) {
    try {
      const params = subCategory ? { subCategory } : {};
      const response = await apiClient.get(`/standardized-fields/domain/${domain}`, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching fields by domain:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Get popular/most used fields
   * @param {String} domain - Optional domain filter
   * @param {Number} limit - Maximum number of fields
   * @returns {Promise}
   */
  async getPopularFields(domain = null, limit = 20) {
    try {
      const params = { limit };
      if (domain) params.domain = domain;
      const response = await apiClient.get('/standardized-fields/popular', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching popular fields:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Get field taxonomy (domains and subcategories)
   * @returns {Promise}
   */
  async getFieldTaxonomy() {
    try {
      const response = await apiClient.get('/standardized-fields/taxonomy');
      return response.data;
    } catch (error) {
      console.error('Error fetching field taxonomy:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Approve a pending standardized field (Admin only)
   * @param {String} id - Field ID
   * @returns {Promise}
   */
  async approveStandardizedField(id) {
    try {
      const response = await apiClient.post(`/standardized-fields/${id}/approve`);
      return response.data;
    } catch (error) {
      console.error('Error approving standardized field:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Reject a pending standardized field (Admin only)
   * @param {String} id - Field ID
   * @param {String} reason - Rejection reason
   * @returns {Promise}
   */
  async rejectStandardizedField(id, reason) {
    try {
      const response = await apiClient.post(`/standardized-fields/${id}/reject`, { reason });
      return response.data;
    } catch (error) {
      console.error('Error rejecting standardized field:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Increment usage count for a field
   * @param {String} id - Field ID
   * @returns {Promise}
   */
  async incrementFieldUsage(id) {
    try {
      const response = await apiClient.post(`/standardized-fields/${id}/use`);
      return response.data;
    } catch (error) {
      console.error('Error incrementing field usage:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Link field to device
   * @param {String} fieldId - Field ID
   * @param {String} deviceId - Device ID
   * @returns {Promise}
   */
  async linkFieldToDevice(fieldId, deviceId) {
    try {
      const response = await apiClient.post(`/standardized-fields/${fieldId}/link-device`, {
        deviceId
      });
      return response.data;
    } catch (error) {
      console.error('Error linking field to device:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Get field statistics (Admin only)
   * @returns {Promise}
   */
  async getFieldStatistics() {
    try {
      const response = await apiClient.get('/standardized-fields/statistics');
      return response.data;
    } catch (error) {
      console.error('Error fetching field statistics:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Get standardized fields for a specific device
   * @param {String} deviceId - Device ID
   * @returns {Promise}
   */
  async getDeviceStandardizedFields(deviceId) {
    try {
      const response = await apiClient.get(`/devices/${deviceId}/standardized-fields`);
      return response.data;
    } catch (error) {
      console.error('Error fetching device standardized fields:', error);
      throw error.response?.data || error;
    }
  }
}

export default new StandardizedFieldService();