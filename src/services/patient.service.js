// src/services/patient.service.js
import api from './api';

/**
 * Patient service for handling patient-related API requests
 */
const PatientService = {
  /**
   * Get all patients for the current institution
   * @param {Object} params - Query parameters (pagination, sorting, filtering)
   * @returns {Promise} - Promise with patients list
   */
  getPatients: async (params = {}) => {
    try {
      console.log('PatientService.getPatients called with params:', params);
      
      // Clean up undefined/null params
      const cleanParams = Object.entries(params).reduce((acc, [key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          acc[key] = value;
        }
        return acc;
      }, {});
      
      console.log('Cleaned params:', cleanParams);
      
      const response = await api.get('/patients/', { params: cleanParams });
      
      console.log('API response:', response);
      
      // Handle different response structures
      if (response.data) {
        if (response.data.success !== undefined) {
          // Response structure: { success: true, data: [...], count: number }
          return response.data;
        } else if (Array.isArray(response.data)) {
          // Direct array response
          return {
            success: true,
            data: response.data,
            count: response.data.length,
            total: response.data.length
          };
        } else {
          // Single object response
          return response.data;
        }
      }
      
      // Fallback
      return response;
    } catch (error) {
      console.error('PatientService.getPatients error:', error);
      
      // Enhanced error handling
      if (error.response) {
        // Server responded with error status
        console.error('Error response:', error.response);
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
        // Network error
        console.error('Network error:', error.request);
        throw { 
          message: 'Network error. Please check your connection and try again.',
          type: 'network'
        };
      } else {
        // Something else happened
        console.error('Unexpected error:', error.message);
        throw { 
          message: error.message || 'An unexpected error occurred. Please try again.',
          type: 'unexpected'
        };
      }
    }
  },

// src/services/patient.service.js

/**
 * Get a specific patient by ID
 * @param {string} id - Patient ID
 * @returns {Promise} - Promise with patient data
 */
getPatientById: async (id) => {
  try {
    if (!id) {
      throw { message: 'Patient ID is required' };
    }
    
    console.log('PatientService.getPatientById called with ID:', id);
    
    const response = await api.get(`/patients/${id}`);
    console.log('getPatientById response:', response);
    
    return response.data;
  } catch (error) {
    console.error('PatientService.getPatientById error:', error);
    
    if (error.response?.status === 404) {
      throw { message: 'Patient not found', status: 404 };
    }
    
    if (error.response?.data) {
      throw error.response.data;
    }
    
    throw { 
      message: error.message || 'Failed to fetch patient details. Please try again.' 
    };
  }
},
  /**
   * Create a new patient
   * @param {Object} patientData - Patient information
   * @returns {Promise} - Promise with created patient data
   */
  createPatient: async (patientData) => {
    try {
      console.log('PatientService.createPatient called with data:', patientData);
      
      const response = await api.post('/patients/', patientData);
      console.log('createPatient response:', response);
      
      return response.data;
    } catch (error) {
      console.error('PatientService.createPatient error:', error);
      throw error.response?.data || { 
        message: 'Failed to create patient. Please try again.' 
      };
    }
  },

  /**
   * Update an existing patient
   * @param {string} id - Patient ID
   * @param {Object} patientData - Updated patient information
   * @returns {Promise} - Promise with updated patient data
   */
  updatePatient: async (id, patientData) => {
    try {
      if (!id) {
        throw { message: 'Patient ID is required' };
      }
      
      console.log('PatientService.updatePatient called:', { id, patientData });
      
      const response = await api.put(`/patients/${id}`, patientData);
      console.log('updatePatient response:', response);
      
      return response.data;
    } catch (error) {
      console.error('PatientService.updatePatient error:', error);
      throw error.response?.data || { 
        message: 'Failed to update patient. Please try again.' 
      };
    }
  },

  /**
   * Delete a patient
   * @param {string} id - Patient ID
   * @returns {Promise} - Promise with deletion response
   */
  deletePatient: async (id) => {
    try {
      if (!id) {
        throw { message: 'Patient ID is required' };
      }
      
      console.log('PatientService.deletePatient called with ID:', id);
      
      const response = await api.delete(`/patients/${id}`);
      console.log('deletePatient response:', response);
      
      return response.data;
    } catch (error) {
      console.error('PatientService.deletePatient error:', error);
      throw error.response?.data || { 
        message: 'Failed to delete patient. Please try again.' 
      };
    }
  }
};

export default PatientService;