// src/services/assessment.service.js
import api from './api';

/**
 * Assessment service for handling assessment-related API requests
 */
const AssessmentService = {
  /**
   * Get all assessments
   * @param {Object} params - Query parameters (pagination, sorting, filtering)
   * @returns {Promise} - Promise with assessments list
   */
  getAssessments: async (params = {}) => {
    try {
      console.log('AssessmentService.getAssessments called with params:', params);
      
      // Clean up undefined/null params
      const cleanParams = Object.entries(params).reduce((acc, [key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          acc[key] = value;
        }
        return acc;
      }, {});
      
      console.log('Cleaned params:', cleanParams);
      
      const response = await api.get('/assessments/', { params: cleanParams });
      
      console.log('API response:', response);
      
      // Handle different response structures
      if (response.data) {
        if (response.data.success !== undefined) {
          return response.data;
        } else if (Array.isArray(response.data)) {
          return {
            success: true,
            data: response.data,
            count: response.data.length,
            total: response.data.length
          };
        } else {
          return response.data;
        }
      }
      
      return response;
    } catch (error) {
      console.error('AssessmentService.getAssessments error:', error);
      
      if (error.response) {
        const errorData = error.response.data;
        
        if (typeof errorData === 'string') {
          throw { message: errorData };
        } else if (errorData && errorData.message) {
          throw errorData;
        } else {
          throw { 
            message: `HTTP ${error.response.status}: ${error.response.statusText}`,
            status: error.response.status
          };
        }
      } else if (error.request) {
        throw { 
          message: 'Network error. Please check your connection and try again.',
          type: 'network'
        };
      } else {
        throw { 
          message: error.message || 'An unexpected error occurred. Please try again.',
          type: 'unexpected'
        };
      }
    }
  },

  /**
   * Get a specific assessment by ID
   * @param {string} id - Assessment ID
   * @returns {Promise} - Promise with assessment data
   */
  getAssessmentById: async (id) => {
    try {
      if (!id) {
        throw { message: 'Assessment ID is required' };
      }
      
      console.log('AssessmentService.getAssessmentById called with ID:', id);
      
      const response = await api.get(`/assessments/${id}`);
      console.log('getAssessmentById response:', response);
      
      return response.data;
    } catch (error) {
      console.error('AssessmentService.getAssessmentById error:', error);
      
      if (error.response?.status === 404) {
        throw { message: 'Assessment not found', status: 404 };
      }
      
      throw error.response?.data || { 
        message: 'Failed to fetch assessment details. Please try again.' 
      };
    }
  },

  /**
   * Create a new assessment
   * @param {Object} assessmentData - Assessment information
   * @returns {Promise} - Promise with created assessment data
   */
  createAssessment: async (assessmentData) => {
    try {
      console.log('AssessmentService.createAssessment called with data:', assessmentData);
      
      // Basic validation - only essential checks in service layer
      if (!assessmentData) {
        throw { message: 'Assessment data is required' };
      }

      if (!assessmentData.patient) {
        throw { message: 'Patient selection is required' };
      }
      
      const response = await api.post('/assessments/', assessmentData);
      console.log('createAssessment response:', response);
      
      return response.data;
    } catch (error) {
      console.error('AssessmentService.createAssessment error:', error);
      
      if (error.response) {
        throw error.response.data || { 
          message: 'Failed to create assessment. Please try again.' 
        };
      }
      
      throw error;
    }
  },

  /**
   * Update an existing assessment
   * @param {string} id - Assessment ID
   * @param {Object} assessmentData - Updated assessment information
   * @returns {Promise} - Promise with updated assessment data
   */
  updateAssessment: async (id, assessmentData) => {
    try {
      if (!id) {
        throw { message: 'Assessment ID is required' };
      }
      
      if (!assessmentData) {
        throw { message: 'Assessment data is required' };
      }
      
      console.log('AssessmentService.updateAssessment called:', { id, assessmentData });
      
      const response = await api.put(`/assessments/${id}`, assessmentData);
      console.log('updateAssessment response:', response);
      
      return response.data;
    } catch (error) {
      console.error('AssessmentService.updateAssessment error:', error);
      
      if (error.response) {
        throw error.response.data || { 
          message: 'Failed to update assessment. Please try again.' 
        };
      }
      
      throw error;
    }
  },

  /**
   * Partially update an assessment (PATCH)
   * @param {string} id - Assessment ID
   * @param {Object} updates - Partial assessment data to update
   * @returns {Promise} - Promise with updated assessment data
   */
  patchAssessment: async (id, updates) => {
    try {
      if (!id) {
        throw { message: 'Assessment ID is required' };
      }
      
      if (!updates || Object.keys(updates).length === 0) {
        throw { message: 'Update data is required' };
      }
      
      console.log('AssessmentService.patchAssessment called:', { id, updates });
      
      const response = await api.patch(`/assessments/${id}`, updates);
      console.log('patchAssessment response:', response);
      
      return response.data;
    } catch (error) {
      console.error('AssessmentService.patchAssessment error:', error);
      
      if (error.response) {
        throw error.response.data || { 
          message: 'Failed to update assessment. Please try again.' 
        };
      }
      
      throw error;
    }
  },

  /**
   * Delete an assessment
   * @param {string} id - Assessment ID
   * @returns {Promise} - Promise with deletion response
   */
  deleteAssessment: async (id) => {
    try {
      if (!id) {
        throw { message: 'Assessment ID is required' };
      }
      
      console.log('AssessmentService.deleteAssessment called with ID:', id);
      
      const response = await api.delete(`/assessments/${id}`);
      console.log('deleteAssessment response:', response);
      
      return response.data;
    } catch (error) {
      console.error('AssessmentService.deleteAssessment error:', error);
      
      if (error.response?.status === 404) {
        throw { message: 'Assessment not found', status: 404 };
      }
      
      throw error.response?.data || { 
        message: 'Failed to delete assessment. Please try again.' 
      };
    }
  },

  /**
   * Assign device to assessment
   * @param {string} assessmentId - Assessment ID
   * @param {string} deviceId - Device ID
   * @param {string} notes - Assignment notes
   * @returns {Promise} - Promise with assignment response
   */
  assignDevice: async (assessmentId, deviceId, notes = '') => {
    try {
      if (!assessmentId || !deviceId) {
        throw { message: 'Assessment ID and Device ID are required' };
      }
      
      console.log('AssessmentService.assignDevice called:', { assessmentId, deviceId, notes });
      
      const response = await api.post(`/assessments/${assessmentId}/devices`, { 
        deviceId, 
        notes 
      });
      console.log('assignDevice response:', response);
      
      return response.data;
    } catch (error) {
      console.error('AssessmentService.assignDevice error:', error);
      throw error.response?.data || { 
        message: 'Failed to assign device to assessment. Please try again.' 
      };
    }
  },

  /**
   * Remove device from assessment
   * @param {string} assessmentId - Assessment ID
   * @param {string} deviceId - Device ID
   * @returns {Promise} - Promise with removal response
   */
  removeDevice: async (assessmentId, deviceId) => {
    try {
      if (!assessmentId || !deviceId) {
        throw { message: 'Assessment ID and Device ID are required' };
      }
      
      console.log('AssessmentService.removeDevice called:', { assessmentId, deviceId });
      
      const response = await api.delete(`/assessments/${assessmentId}/devices/${deviceId}`);
      console.log('removeDevice response:', response);
      
      return response.data;
    } catch (error) {
      console.error('AssessmentService.removeDevice error:', error);
      throw error.response?.data || { 
        message: 'Failed to remove device from assessment. Please try again.' 
      };
    }
  },

  /**
   * Submit measurements for assessment device
   * @param {string} assessmentId - Assessment ID
   * @param {string} deviceId - Device ID
   * @param {Object} measurements - Measurement data
   * @returns {Promise} - Promise with measurements submission response
   */
  submitMeasurements: async (assessmentId, deviceId, measurements) => {
    try {
      if (!assessmentId || !deviceId) {
        throw { message: 'Assessment ID and Device ID are required' };
      }
      
      if (!measurements || Object.keys(measurements).length === 0) {
        throw { message: 'Measurement data is required' };
      }
      
      console.log('AssessmentService.submitMeasurements called:', { assessmentId, deviceId, measurements });
      
      const response = await api.post(`/assessments/${assessmentId}/devices/${deviceId}/measurements`, measurements);
      console.log('submitMeasurements response:', response);
      
      return response.data;
    } catch (error) {
      console.error('AssessmentService.submitMeasurements error:', error);
      throw error.response?.data || { 
        message: 'Failed to submit measurements. Please try again.' 
      };
    }
  },

  /**
   * Get assessments by patient ID
   * @param {string} patientId - Patient ID
   * @param {Object} params - Additional query parameters
   * @returns {Promise} - Promise with patient's assessments
   */
  getAssessmentsByPatient: async (patientId, params = {}) => {
    try {
      if (!patientId) {
        throw { message: 'Patient ID is required' };
      }
      
      console.log('AssessmentService.getAssessmentsByPatient called:', { patientId, params });
      
      return await AssessmentService.getAssessments({ 
        ...params, 
        patient: patientId 
      });
    } catch (error) {
      console.error('AssessmentService.getAssessmentsByPatient error:', error);
      throw error;
    }
  },

  /**
   * Get expired assessments
   * @param {Object} params - Additional query parameters
   * @returns {Promise} - Promise with expired assessments
   */
  getExpiredAssessments: async (params = {}) => {
    try {
      console.log('AssessmentService.getExpiredAssessments called');
      return await AssessmentService.getAssessments({ 
        ...params, 
        expired: 'true' 
      });
    } catch (error) {
      console.error('AssessmentService.getExpiredAssessments error:', error);
      throw error;
    }
  },

  /**
   * Get assessments expiring soon
   * @param {number} days - Number of days to look ahead (default: 30)
   * @param {Object} params - Additional query parameters
   * @returns {Promise} - Promise with assessments expiring soon
   */
  getExpiringSoonAssessments: async (days = 30, params = {}) => {
    try {
      console.log('AssessmentService.getExpiringSoonAssessments called:', { days });
      return await AssessmentService.getAssessments({ 
        ...params, 
        expiringSoon: 'true',
        days: days 
      });
    } catch (error) {
      console.error('AssessmentService.getExpiringSoonAssessments error:', error);
      throw error;
    }
  },

  /**
   * Archive an assessment
   * @param {string} id - Assessment ID
   * @returns {Promise} - Promise with archive response
   */
  archiveAssessment: async (id) => {
    try {
      if (!id) {
        throw { message: 'Assessment ID is required' };
      }
      
      console.log('AssessmentService.archiveAssessment called with ID:', id);
      
      const response = await api.patch(`/assessments/${id}`, { status: 'archived' });
      console.log('archiveAssessment response:', response);
      
      return response.data;
    } catch (error) {
      console.error('AssessmentService.archiveAssessment error:', error);
      throw error.response?.data || { 
        message: 'Failed to archive assessment. Please try again.' 
      };
    }
  },

  /**
   * Restore an archived assessment
   * @param {string} id - Assessment ID
   * @returns {Promise} - Promise with restore response
   */
  restoreAssessment: async (id) => {
    try {
      if (!id) {
        throw { message: 'Assessment ID is required' };
      }
      
      console.log('AssessmentService.restoreAssessment called with ID:', id);
      
      const response = await api.patch(`/assessments/${id}`, { status: 'active' });
      console.log('restoreAssessment response:', response);
      
      return response.data;
    } catch (error) {
      console.error('AssessmentService.restoreAssessment error:', error);
      throw error.response?.data || { 
        message: 'Failed to restore assessment. Please try again.' 
      };
    }
  },

  /**
   * Duplicate an assessment
   * @param {string} id - Assessment ID to duplicate
   * @param {Object} overrides - Data to override in the duplicated assessment
   * @returns {Promise} - Promise with duplicated assessment data
   */
  duplicateAssessment: async (id, overrides = {}) => {
    try {
      if (!id) {
        throw { message: 'Assessment ID is required' };
      }
      
      console.log('AssessmentService.duplicateAssessment called:', { id, overrides });
      
      const response = await api.post(`/assessments/${id}/duplicate`, overrides);
      console.log('duplicateAssessment response:', response);
      
      return response.data;
    } catch (error) {
      console.error('AssessmentService.duplicateAssessment error:', error);
      throw error.response?.data || { 
        message: 'Failed to duplicate assessment. Please try again.' 
      };
    }
  },
  /**
   * Mark assessment module as completed
   * @param {string} assessmentId - Assessment ID
   * @param {string} moduleId - Module ID to mark as complete
   * @returns {Promise} - Promise with completion response
   */
  markModuleComplete: async (assessmentId, moduleId) => {
    try {
      if (!assessmentId || !moduleId) {
        throw { message: 'Assessment ID and Module ID are required' };
      }
      
      console.log('AssessmentService.markModuleComplete called:', { assessmentId, moduleId });
      
      const response = await api.post(`/assessments/${assessmentId}/modules/${moduleId}/complete`);
      console.log('markModuleComplete response:', response);
      
      return response.data;
    } catch (error) {
      console.error('AssessmentService.markModuleComplete error:', error);
      throw error.response?.data || { 
        message: 'Failed to mark module as complete. Please try again.' 
      };
    }
  },

  /**
   * Reset module completion (for testing/admin purposes)
   * @param {string} assessmentId - Assessment ID
   * @param {string} moduleId - Module ID to reset
   * @returns {Promise} - Promise with reset response
   */
  resetModuleCompletion: async (assessmentId, moduleId) => {
    try {
      if (!assessmentId || !moduleId) {
        throw { message: 'Assessment ID and Module ID are required' };
      }
      
      console.log('AssessmentService.resetModuleCompletion called:', { assessmentId, moduleId });
      
      const response = await api.delete(`/assessments/${assessmentId}/modules/${moduleId}/complete`);
      console.log('resetModuleCompletion response:', response);
      
      return response.data;
    } catch (error) {
      console.error('AssessmentService.resetModuleCompletion error:', error);
      throw error.response?.data || { 
        message: 'Failed to reset module completion. Please try again.' 
      };
    }
  },

  /**
   * Get module completion status for an assessment
   * @param {string} assessmentId - Assessment ID
   * @returns {Promise} - Promise with completion status
   */
  getModuleCompletionStatus: async (assessmentId) => {
    try {
      if (!assessmentId) {
        throw { message: 'Assessment ID is required' };
      }
      
      console.log('AssessmentService.getModuleCompletionStatus called:', { assessmentId });
      
      // This uses the existing getAssessmentById but extracts completion info
      const assessment = await AssessmentService.getAssessmentById(assessmentId);
      
      return {
        success: true,
        data: {
          completedModules: assessment.data?.completedModules || [],
          completionMetadata: assessment.data?.completionMetadata || {
            totalModules: 7,
            completedCount: 0,
            completionPercentage: 0
          }
        }
      };
    } catch (error) {
      console.error('AssessmentService.getModuleCompletionStatus error:', error);
      throw error.response?.data || { 
        message: 'Failed to get module completion status. Please try again.' 
      };
    }
  },
  /**
   * Generate assessment report
   * @param {string} id - Assessment ID
   * @param {string} format - Report format ('pdf', 'docx', etc.)
   * @returns {Promise} - Promise with report data/download link
   */
  generateReport: async (id, format = 'pdf') => {
    try {
      if (!id) {
        throw { message: 'Assessment ID is required' };
      }
      
      console.log('AssessmentService.generateReport called:', { id, format });
      
      const response = await api.get(`/assessments/${id}/report`, { 
        params: { format },
        responseType: format === 'pdf' ? 'blob' : 'json'
      });
      console.log('generateReport response:', response);
      
      return response.data;
    } catch (error) {
      console.error('AssessmentService.generateReport error:', error);
      throw error.response?.data || { 
        message: 'Failed to generate assessment report. Please try again.' 
      };
    }
  }
};

export default AssessmentService;