// src/services/institution.service.js
import api from './api';

/**
 * InstitutionService - Handles all institution-related API operations
 * Provides comprehensive CRUD operations for institutions and related data
 */
class InstitutionService {

  // ================== BASIC CRUD OPERATIONS ==================

  /**
   * Get all institutions with filtering and pagination
   * @param {Object} params - Query parameters for filtering and pagination
   * @param {string} params.name - Filter by institution name (case-insensitive regex)
   * @param {string} params.country - Filter by country/address (case-insensitive regex)
   * @param {string} params.type - Filter by institution type
   * @param {string} params.status - Filter by institution status
   * @param {number} params.page - Page number (default: 1)
   * @param {number} params.limit - Items per page (default: 10)
   * @param {string} params.sort - Sort field (default: 'name')
   * @returns {Promise<Object>} Promise with institutions list, pagination info, and counts
   */
  async getAllInstitutions(params = {}) {
    try {
      console.log('Fetching all institutions with params:', params);
      
      // Clean up parameters to remove undefined values
      const cleanParams = Object.entries(params).reduce((acc, [key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          acc[key] = value;
        }
        return acc;
      }, {});
      
      const response = await api.get('/institutions', { params: cleanParams });
      
      console.log('All institutions fetched successfully:', {
        count: response.data.count,
        total: response.data.total,
        currentPage: response.data.pagination?.page || 1
      });
      
      return response.data;
    } catch (error) {
      console.error('Error fetching all institutions:', error);
      throw this._handleError(error, 'Failed to fetch institutions');
    }
  }

  /**
   * Get institution by ID with detailed information
   * @param {string} id - Institution ID
   * @returns {Promise<Object>} Promise with institution data including counts
   */
  async getInstitutionById(id) {
    try {
      this._validateId(id, 'Institution ID');
      
      console.log('Fetching institution by ID:', id);
      const response = await api.get(`/institutions/${id}`);
      
      console.log('Institution details fetched successfully');
      return response.data;
    } catch (error) {
      console.error('Error fetching institution details:', error);
      throw this._handleError(error, 'Failed to fetch institution details');
    }
  }

  /**
   * Get institution profile for the current user
   * @returns {Promise<Object>} Promise with current user's institution profile
   */
  async getInstitutionProfile() {
    try {
      console.log('Fetching institution profile for current user...');
      const response = await api.get('/institutions/profile');
      
      console.log('Institution profile fetched successfully');
      return response.data;
    } catch (error) {
      console.error('Error fetching institution profile:', error);
      throw this._handleError(error, 'Failed to fetch institution profile');
    }
  }

  /**
   * Create a new institution
   * @param {Object} institutionData - Institution data
   * @param {string} institutionData.name - Institution name (required)
   * @param {string} institutionData.type - Institution type (required)
   * @param {string} institutionData.description - Institution description (required)
   * @param {string} institutionData.address - Institution address
   * @param {string} institutionData.phone - Contact phone
   * @param {string} institutionData.email - Contact email
   * @param {string} institutionData.website - Institution website
   * @returns {Promise<Object>} Promise with created institution data
   */
  async createInstitution(institutionData) {
    try {
      this._validateInstitutionData(institutionData);
      
      console.log('Creating institution:', institutionData.name);
      const response = await api.post('/institutions', institutionData);
      
      console.log('Institution created successfully:', response.data.data._id);
      return response.data;
    } catch (error) {
      console.error('Error creating institution:', error);
      throw this._handleError(error, 'Failed to create institution');
    }
  }

  /**
   * Update an existing institution
   * @param {string} id - Institution ID
   * @param {Object} institutionData - Updated institution information
   * @returns {Promise<Object>} Promise with updated institution data
   */
  async updateInstitution(id, institutionData) {
    try {
      this._validateId(id, 'Institution ID');
      this._validateInstitutionData(institutionData, false); // Allow partial updates
      
      console.log('Updating institution:', id);
      const response = await api.put(`/institutions/${id}`, institutionData);
      
      console.log('Institution updated successfully');
      return response.data;
    } catch (error) {
      console.error('Error updating institution:', error);
      throw this._handleError(error, 'Failed to update institution');
    }
  }

  /**
   * Update institution profile for the current user
   * @param {Object} profileData - Updated profile data
   * @returns {Promise<Object>} Promise with updated profile data
   */
  async updateInstitutionProfile(profileData) {
    try {
      this._validateInstitutionData(profileData, false); // Allow partial updates
      
      console.log('Updating institution profile...');
      const response = await api.put('/institutions/profile', profileData);
      
      console.log('Institution profile updated successfully');
      return response.data;
    } catch (error) {
      console.error('Error updating institution profile:', error);
      throw this._handleError(error, 'Failed to update institution profile');
    }
  }

  /**
   * Delete institution
   * @param {string} id - Institution ID
   * @returns {Promise<Object>} Promise with deletion response
   */
  async deleteInstitution(id) {
    try {
      this._validateId(id, 'Institution ID');
      
      console.log('Deleting institution:', id);
      const response = await api.delete(`/institutions/${id}`);
      
      console.log('Institution deleted successfully');
      return response.data;
    } catch (error) {
      console.error('Error deleting institution:', error);
      throw this._handleError(error, 'Failed to delete institution');
    }
  }

  // ================== FILE UPLOAD OPERATIONS ==================

  /**
   * Upload institution logo
   * @param {File} file - Logo file
   * @param {string} institutionId - Institution ID (optional for profile updates)
   * @returns {Promise<Object>} Promise with upload response
   */
  async uploadLogo(file, institutionId = null) {
    try {
      this._validateImageFile(file);
      
      const formData = new FormData();
      formData.append('logo', file);
      
      // If institution ID is provided, include it in the request
      if (institutionId) {
        formData.append('institutionId', institutionId);
      }
      
      console.log('Uploading institution logo...');
      console.log('FormData contents:', {
        hasLogo: formData.has('logo'),
        institutionId: formData.get('institutionId')
      });

      // Don't set Content-Type header - let axios set it automatically with boundary
      const response = await api.post('/institutions/upload-logo', formData);

      console.log('Logo uploaded successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error uploading logo:', error);
      throw this._handleError(error, 'Failed to upload logo');
    }
  }

  // ================== RELATED DATA OPERATIONS ==================

  /**
   * Get institution users with filtering and pagination
   * @param {string} id - Institution ID
   * @param {Object} params - Query parameters
   * @param {number} params.page - Page number
   * @param {number} params.limit - Items per page
   * @param {string} params.role - Filter by user role
   * @param {string} params.status - Filter by user status
   * @returns {Promise<Object>} Promise with users list
   */
  async getInstitutionUsers(id, params = {}) {
    try {
      this._validateId(id, 'Institution ID');
      
      console.log('Fetching institution users:', id);
      const response = await api.get(`/institutions/${id}/users`, { params });
      
      console.log('Institution users fetched successfully');
      return response.data;
    } catch (error) {
      console.error('Error fetching institution users:', error);
      throw this._handleError(error, 'Failed to fetch institution users');
    }
  }

  /**
   * Get institution devices/projects with filtering and pagination
   * @param {string} id - Institution ID
   * @param {Object} params - Query parameters
   * @param {number} params.page - Page number
   * @param {number} params.limit - Items per page
   * @param {string} params.status - Filter by device status
   * @param {string} params.type - Filter by device type
   * @returns {Promise<Object>} Promise with devices list
   */
  async getInstitutionProjects(id, params = {}) {
    try {
      this._validateId(id, 'Institution ID');
      
      console.log('Fetching institution devices:', id);
      const response = await api.get(`/institutions/${id}/devices`, { params });
      
      console.log('Institution devices fetched successfully');
      return response.data;
    } catch (error) {
      console.error('Error fetching institution devices:', error);
      throw this._handleError(error, 'Failed to fetch institution devices');
    }
  }

  /**
   * Get institution statistics and analytics
   * @param {string} id - Institution ID
   * @returns {Promise<Object>} Promise with comprehensive statistics
   */
  async getInstitutionStats(id) {
    try {
      this._validateId(id, 'Institution ID');
      
      console.log('Fetching institution statistics:', id);
      const response = await api.get(`/institutions/${id}/stats`);
      
      console.log('Institution statistics fetched successfully');
      return response.data;
    } catch (error) {
      console.error('Error fetching institution statistics:', error);
      throw this._handleError(error, 'Failed to fetch institution statistics');
    }
  }

  // ================== ENHANCED FILTERING AND SEARCH ==================

  /**
   * Get institutions with enhanced filtering options
   * @param {Object} filters - Advanced filtering options
   * @param {string} filters.searchTerm - General search term (searches name and address)
   * @param {Array<string>} filters.types - Array of institution types to filter by
   * @param {Array<string>} filters.statuses - Array of statuses to filter by
   * @param {Object} filters.pagination - Pagination settings
   * @param {number} filters.pagination.page - Page number
   * @param {number} filters.pagination.limit - Items per page
   * @param {string} filters.sortBy - Field to sort by
   * @param {string} filters.sortOrder - Sort order ('asc' or 'desc')
   * @returns {Promise<Object>} Promise with filtered institutions
   */
  async getInstitutionsAdvanced(filters = {}) {
    try {
      const { 
        searchTerm, 
        types, 
        statuses, 
        pagination = {}, 
        sortBy = 'name', 
        sortOrder = 'asc' 
      } = filters;
      
      // Build query parameters
      const params = {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        sort: sortOrder === 'desc' ? `-${sortBy}` : sortBy
      };
      
      // Add search term (searches name in backend)
      if (searchTerm) {
        params.name = searchTerm;
      }
      
      // Add type filter (backend supports single type currently)
      if (types && types.length > 0) {
        params.type = types[0];
      }
      
      // Add status filter (backend supports single status currently)
      if (statuses && statuses.length > 0) {
        params.status = statuses[0];
      }
      
      return await this.getAllInstitutions(params);
    } catch (error) {
      console.error('Error fetching institutions with advanced filters:', error);
      throw this._handleError(error, 'Failed to fetch institutions with filters');
    }
  }

  /**
   * Get institutions summary for dashboard
   * @returns {Promise<Object>} Promise with institution summary data
   */
  async getInstitutionsSummary() {
    try {
      console.log('Fetching institutions summary...');
      
      // Get first page with larger limit to get overview
      const response = await this.getAllInstitutions({ 
        page: 1, 
        limit: 100, 
        sort: 'name' 
      });
      
      // Calculate summary statistics
      const institutions = response.data || [];
      const summary = {
        totalInstitutions: response.total || 0,
        totalUsers: institutions.reduce((sum, inst) => sum + (inst.usersCount || 0), 0),
        totalDevices: institutions.reduce((sum, inst) => sum + (inst.devicesCount || 0), 0),
        institutionTypes: this._getTypeCounts(institutions),
        institutionStatuses: this._getStatusCounts(institutions),
        topInstitutions: institutions
          .sort((a, b) => (b.usersCount + b.devicesCount) - (a.usersCount + a.devicesCount))
          .slice(0, 5)
      };
      
      console.log('Institutions summary calculated:', summary);
      return { success: true, data: summary };
    } catch (error) {
      console.error('Error fetching institutions summary:', error);
      throw this._handleError(error, 'Failed to fetch institutions summary');
    }
  }

  /**
   * Search institutions by name or address
   * @param {string} searchTerm - Search term
   * @param {number} limit - Maximum number of results (default: 20)
   * @returns {Promise<Object>} Promise with search results
   */
  async searchInstitutions(searchTerm, limit = 20) {
    try {
      if (!searchTerm || searchTerm.trim() === '') {
        throw new Error('Search term is required');
      }
      
      console.log('Searching institutions with term:', searchTerm);
      
      const response = await this.getAllInstitutions({
        name: searchTerm.trim(),
        limit,
        sort: 'name'
      });
      
      return response;
    } catch (error) {
      console.error('Error searching institutions:', error);
      throw this._handleError(error, 'Failed to search institutions');
    }
  }

  /**
   * Get paginated institutions list for data tables
   * @param {number} page - Page number
   * @param {number} limit - Items per page
   * @param {string} sortField - Field to sort by
   * @param {string} sortDirection - Sort direction ('asc' or 'desc')
   * @param {Object} filters - Additional filters
   * @returns {Promise<Object>} Promise with paginated institutions
   */
  async getInstitutionsPaginated(page = 1, limit = 10, sortField = 'name', sortDirection = 'asc', filters = {}) {
    try {
      const params = {
        page,
        limit,
        sort: sortDirection === 'desc' ? `-${sortField}` : sortField,
        ...filters
      };
      
      return await this.getAllInstitutions(params);
    } catch (error) {
      console.error('Error fetching paginated institutions:', error);
      throw this._handleError(error, 'Failed to fetch paginated institutions');
    }
  }

  // ================== DASHBOARD AND ANALYTICS ==================

  /**
   * Get dashboard stats for current institution
   * @returns {Promise<Object>} Promise with dashboard statistics
   */
  async getDashboardStats() {
    try {
      console.log('Fetching dashboard statistics...');
      
      // Get current user's institution profile first
      const profileResponse = await this.getInstitutionProfile();
      const institution = profileResponse.data;
      
      if (!institution) {
        throw new Error('No institution found for current user');
      }
      
      // Get detailed stats for this institution
      const statsResponse = await this.getInstitutionStats(institution._id);
      
      return {
        success: true,
        data: {
          institution: {
            name: institution.name,
            type: institution.type,
            id: institution._id
          },
          overview: statsResponse.data.overview,
          recent: statsResponse.data.recent,
          analytics: statsResponse.data.analytics
        }
      };
    } catch (error) {
      console.error('Error fetching dashboard statistics:', error);
      throw this._handleError(error, 'Failed to fetch dashboard statistics');
    }
  }

  /**
   * Get institution analytics for reporting
   * @param {string} id - Institution ID
   * @param {Object} options - Analytics options
   * @param {string} options.period - Time period ('week', 'month', 'quarter', 'year')
   * @param {Array<string>} options.metrics - Specific metrics to include
   * @returns {Promise<Object>} Promise with analytics data
   */
  async getInstitutionAnalytics(id, options = {}) {
    try {
      this._validateId(id, 'Institution ID');
      
      const { period = 'month', metrics = [] } = options;
      
      console.log('Fetching institution analytics:', id, options);
      
      // Get base statistics
      const statsResponse = await this.getInstitutionStats(id);
      const stats = statsResponse.data;
      
      // Enhanced analytics processing
      const analytics = {
        period,
        overview: stats.overview,
        trends: {
          userGrowth: this._calculateGrowthRate(stats.recent.users),
          deviceGrowth: this._calculateGrowthRate(stats.recent.devices),
          activityRate: this._calculateActivityRate(stats.overview)
        },
        distribution: {
          usersByRole: stats.analytics.usersByRole,
          devicesByStatus: stats.analytics.devicesByStatus
        },
        recent: stats.recent
      };
      
      return { success: true, data: analytics };
    } catch (error) {
      console.error('Error fetching institution analytics:', error);
      throw this._handleError(error, 'Failed to fetch institution analytics');
    }
  }

  // ================== BATCH OPERATIONS ==================

  /**
   * Get multiple institutions by IDs
   * @param {Array<string>} ids - Array of institution IDs
   * @returns {Promise<Object>} Promise with institutions data
   */
  async getInstitutionsByIds(ids) {
    try {
      if (!Array.isArray(ids) || ids.length === 0) {
        throw new Error('Institution IDs array is required');
      }
      
      // Validate all IDs
      ids.forEach(id => this._validateId(id, 'Institution ID'));
      
      console.log('Fetching multiple institutions:', ids.length);
      
      // Fetch institutions in parallel
      const promises = ids.map(id => this.getInstitutionById(id));
      const responses = await Promise.allSettled(promises);
      
      // Process results
      const institutions = [];
      const errors = [];
      
      responses.forEach((response, index) => {
        if (response.status === 'fulfilled') {
          institutions.push(response.value.data);
        } else {
          errors.push({
            id: ids[index],
            error: response.reason.message || 'Failed to fetch institution'
          });
        }
      });
      
      return {
        success: true,
        data: institutions,
        errors: errors.length > 0 ? errors : undefined
      };
    } catch (error) {
      console.error('Error fetching multiple institutions:', error);
      throw this._handleError(error, 'Failed to fetch multiple institutions');
    }
  }

  /**
   * Bulk update institution statuses
   * @param {Array<Object>} updates - Array of update objects
   * @param {string} updates[].id - Institution ID
   * @param {string} updates[].status - New status
   * @returns {Promise<Object>} Promise with bulk update results
   */
  async bulkUpdateInstitutionStatus(updates) {
    try {
      if (!Array.isArray(updates) || updates.length === 0) {
        throw new Error('Updates array is required');
      }
      
      console.log('Performing bulk status update for', updates.length, 'institutions');
      
      // Process updates in parallel
      const promises = updates.map(update => {
        this._validateId(update.id, 'Institution ID');
        return this.updateInstitution(update.id, { status: update.status });
      });
      
      const responses = await Promise.allSettled(promises);
      
      // Process results
      const successful = [];
      const failed = [];
      
      responses.forEach((response, index) => {
        if (response.status === 'fulfilled') {
          successful.push({
            id: updates[index].id,
            data: response.value.data
          });
        } else {
          failed.push({
            id: updates[index].id,
            error: response.reason.message || 'Update failed'
          });
        }
      });
      
      return {
        success: true,
        data: {
          successful,
          failed,
          summary: {
            total: updates.length,
            successCount: successful.length,
            failureCount: failed.length
          }
        }
      };
    } catch (error) {
      console.error('Error performing bulk update:', error);
      throw this._handleError(error, 'Failed to perform bulk update');
    }
  }

  // ================== VALIDATION HELPERS ==================

  /**
   * Validate ID parameter
   * @param {string} id - ID to validate
   * @param {string} type - Type of ID for error message
   * @private
   */
  _validateId(id, type = 'ID') {
    if (!id || typeof id !== 'string' || id.trim() === '') {
      throw new Error(`${type} is required and must be a non-empty string`);
    }
  }

  /**
   * Validate institution data
   * @param {Object} institutionData - Institution data to validate
   * @param {boolean} requireAll - Whether all fields are required
   * @private
   */
  _validateInstitutionData(institutionData, requireAll = true) {
    if (!institutionData || typeof institutionData !== 'object') {
      throw new Error('Institution data is required and must be an object');
    }

    if (requireAll) {
      const requiredFields = ['name', 'type', 'description'];
      requiredFields.forEach(field => {
        if (!institutionData[field] || typeof institutionData[field] !== 'string' || institutionData[field].trim() === '') {
          throw new Error(`${field} is required and must be a non-empty string`);
        }
      });
    }
    
    // Validate email format if provided
    if (institutionData.email && !this._isValidEmail(institutionData.email)) {
      throw new Error('Please provide a valid email address');
    }
    
    // Validate website URL if provided
    if (institutionData.website && !this._isValidUrl(institutionData.website)) {
      throw new Error('Please provide a valid website URL');
    }
  }

  /**
   * Validate image file
   * @param {File} imageFile - Image file to validate
   * @private
   */
  _validateImageFile(imageFile) {
    if (!imageFile || !(imageFile instanceof File)) {
      throw new Error('Image file is required and must be a valid File object');
    }

    // Check file type
    if (!imageFile.type.startsWith('image/')) {
      throw new Error('File must be an image');
    }

    // Check file size (5MB limit)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (imageFile.size > maxSize) {
      throw new Error('Image file size must be less than 5MB');
    }
  }

  // ================== UTILITY METHODS ==================

  /**
   * Get count of institutions by type
   * @param {Array} institutions - Array of institutions
   * @returns {Object} Object with type counts
   * @private
   */
  _getTypeCounts(institutions) {
    return institutions.reduce((acc, inst) => {
      const type = inst.type || 'Unknown';
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});
  }

  /**
   * Get count of institutions by status
   * @param {Array} institutions - Array of institutions
   * @returns {Object} Object with status counts
   * @private
   */
  _getStatusCounts(institutions) {
    return institutions.reduce((acc, inst) => {
      const status = inst.status || 'Unknown';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});
  }

  /**
   * Calculate growth rate from recent items
   * @param {Array} recentItems - Array of recent items with createdAt
   * @returns {number} Growth rate percentage
   * @private
   */
  _calculateGrowthRate(recentItems) {
    if (!recentItems || recentItems.length === 0) return 0;
    
    const now = new Date();
    const thisMonth = recentItems.filter(item => {
      const itemDate = new Date(item.createdAt);
      return itemDate.getMonth() === now.getMonth() && 
             itemDate.getFullYear() === now.getFullYear();
    }).length;
    
    const lastMonth = recentItems.filter(item => {
      const itemDate = new Date(item.createdAt);
      const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1);
      return itemDate.getMonth() === lastMonthDate.getMonth() && 
             itemDate.getFullYear() === lastMonthDate.getFullYear();
    }).length;
    
    if (lastMonth === 0) return thisMonth > 0 ? 100 : 0;
    return Math.round(((thisMonth - lastMonth) / lastMonth) * 100);
  }

  /**
   * Calculate activity rate
   * @param {Object} overview - Overview statistics
   * @returns {number} Activity rate percentage
   * @private
   */
  _calculateActivityRate(overview) {
    const { activeProjectsCount, devicesCount } = overview;
    if (!devicesCount || devicesCount === 0) return 0;
    return Math.round((activeProjectsCount / devicesCount) * 100);
  }

  /**
   * Validate email format
   * @param {string} email - Email to validate
   * @returns {boolean} True if valid email
   * @private
   */
  _isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validate URL format
   * @param {string} url - URL to validate
   * @returns {boolean} True if valid URL
   * @private
   */
  _isValidUrl(url) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Handle and format errors consistently
   * @param {Error} error - Original error
   * @param {string} defaultMessage - Default error message
   * @returns {Object} Formatted error object
   * @private
   */
  _handleError(error, defaultMessage) {
    // If it's an API error with response data, use that
    if (error.response?.data) {
      return {
        ...error.response.data,
        status: error.response.status,
        statusText: error.response.statusText
      };
    }

    // If it's a validation error or custom error, preserve the message
    if (error.message) {
      return {
        success: false,
        message: error.message
      };
    }

    // Fallback to default message
    return {
      success: false,
      message: defaultMessage
    };
  }
}

// Export as singleton instance
export default new InstitutionService();