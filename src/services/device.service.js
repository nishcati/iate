// src/services/device.service.enhanced.js
import apiClient from './api';

/**
 * Enhanced Device Service
 * 
 * Extends the base device service with standardized field integration
 * Add these methods to your existing device.service.js
 */
class DeviceServiceEnhanced {
  
  /**
   * Get input suggestions based on name
   * @param {String} deviceId - Device ID
   * @param {Object} params - Query parameters (name, domain, dataType, limit)
   * @returns {Promise}
   */
  async getInputSuggestions(deviceId, params) {
    try {
      const response = await apiClient.get(`/devices/${deviceId}/inputs/suggestions`, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching input suggestions:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Add input with automatic standardized field suggestions
   * @param {String} deviceId - Device ID
   * @param {Object} inputData - Input data
   * @param {Object} options - Options (autoLink)
   * @returns {Promise}
   */
  async addInput(deviceId, inputData, options = {}) {
    try {
      const payload = {
        ...inputData,
        autoLink: options.autoLink !== undefined ? options.autoLink : true
      };

      const response = await apiClient.post(`/devices/${deviceId}/inputs`, payload);
      return response.data;
    } catch (error) {
      console.error('Error adding input:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Add input with image upload
   * @param {String} deviceId - Device ID
   * @param {Object} inputData - Input data
   * @param {File} imageFile - Image file (optional)
   * @returns {Promise}
   */
  async addInputWithImage(deviceId, inputData, imageFile = null) {
    try {
      // First, create the input
      const inputResponse = await this.addInput(deviceId, inputData);
      const createdInput = inputResponse.data;

      // Then upload image if provided
      if (imageFile && createdInput && createdInput._id) {
        try {
          const imageResponse = await this.uploadInputImage(deviceId, createdInput._id, imageFile);
          return {
            success: true,
            data: createdInput,
            imageUpload: { success: true, data: imageResponse }
          };
        } catch (imageError) {
          console.error('Image upload failed:', imageError);
          return {
            success: true,
            data: createdInput,
            imageUpload: { success: false, error: imageError.message || 'Image upload failed' }
          };
        }
      }

      return {
        success: true,
        data: createdInput,
        imageUpload: null
      };
    } catch (error) {
      console.error('Error adding input:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Update input with optional image upload
   * @param {String} deviceId - Device ID
   * @param {String} inputId - Input ID
   * @param {Object} inputData - Updated input data
   * @param {File} imageFile - Image file (optional)
   * @returns {Promise}
   */
  async updateInputWithImage(deviceId, inputId, inputData, imageFile = null) {
    try {
      // First, update the input data
      const inputResponse = await this.updateInput(deviceId, inputId, inputData);
      const updatedInput = inputResponse.data;

      // Then upload image if provided
      if (imageFile) {
        try {
          const imageResponse = await this.uploadInputImage(deviceId, inputId, imageFile);
          return {
            success: true,
            data: updatedInput,
            imageUpload: { success: true, data: imageResponse }
          };
        } catch (imageError) {
          console.error('Image upload failed:', imageError);
          return {
            success: true,
            data: updatedInput,
            imageUpload: { success: false, error: imageError.message || 'Image upload failed' }
          };
        }
      }

      return {
        success: true,
        data: updatedInput,
        imageUpload: null
      };
    } catch (error) {
      console.error('Error updating input:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Add multiple inputs with auto-linking
   * @param {String} deviceId - Device ID
   * @param {Array} inputs - Array of input objects
   * @param {Object} options - Options (autoLink)
   * @returns {Promise}
   */
  async addInputsBulk(deviceId, inputs, options = {}) {
    try {
      const payload = {
        inputs,
        autoLink: options.autoLink !== undefined ? options.autoLink : true
      };
      
      const response = await apiClient.post(`/devices/${deviceId}/inputs`, payload);
      return response.data;
    } catch (error) {
      console.error('Error adding inputs:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Link existing input to standardized field
   * @param {String} deviceId - Device ID
   * @param {String} inputId - Input ID
   * @param {String} standardizedFieldId - Standardized field ID
   * @param {Boolean} updateInputData - Whether to update input data from field
   * @returns {Promise}
   */
  async linkInputToStandardizedField(deviceId, inputId, standardizedFieldId, updateInputData = false) {
    try {
      const response = await apiClient.post(
        `/devices/${deviceId}/inputs/${inputId}/link-field`,
        {
          standardizedFieldId,
          updateInputData
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error linking input to standardized field:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Get standardized fields summary for device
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

  /**
   * Update input
   * @param {String} deviceId - Device ID
   * @param {String} inputId - Input ID
   * @param {Object} inputData - Updated input data
   * @returns {Promise}
   */
  async updateInput(deviceId, inputId, inputData) {
    try {
      const response = await apiClient.put(`/devices/${deviceId}/inputs/${inputId}`, inputData);
      return response.data;
    } catch (error) {
      console.error('Error updating input:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Delete input
   * @param {String} deviceId - Device ID
   * @param {String} inputId - Input ID
   * @returns {Promise}
   */
  async deleteInput(deviceId, inputId) {
    try {
      const response = await apiClient.delete(`/devices/${deviceId}/inputs/${inputId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting input:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Upload input image
   * @param {String} deviceId - Device ID
   * @param {String} inputId - Input ID
   * @param {File} imageFile - Image file
   * @returns {Promise}
   */
  async uploadInputImage(deviceId, inputId, imageFile) {
    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      
      const response = await apiClient.post(
        `/devices/${deviceId}/inputs/${inputId}/image`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error uploading input image:', error);
      throw error.response?.data || error;
    }
  }

  // ==================== BASE DEVICE OPERATIONS ====================
  
  /**
   * Get all devices
   * @param {Object} params - Query parameters
   * @returns {Promise}
   */
  async getDevices(params = {}) {
    try {
      const response = await apiClient.get('/devices', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching devices:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Get single device
   * @param {String} id - Device ID
   * @returns {Promise}
   */
  async getDevice(id) {
    try {
      const response = await apiClient.get(`/devices/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching device:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Get single device by ID (alias for getDevice)
   * @param {String} id - Device ID
   * @returns {Promise}
   */
  async getDeviceById(id) {
    return this.getDevice(id);
  }

  /**
   * Create device
   * @param {Object} deviceData - Device data
   * @returns {Promise}
   */
  async createDevice(deviceData) {
    try {
      const response = await apiClient.post('/devices', deviceData);
      return response.data;
    } catch (error) {
      console.error('Error creating device:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Update device
   * @param {String} id - Device ID
   * @param {Object} deviceData - Updated device data
   * @returns {Promise}
   */
  async updateDevice(id, deviceData) {
    try {
      const response = await apiClient.put(`/devices/${id}`, deviceData);
      return response.data;
    } catch (error) {
      console.error('Error updating device:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Delete device
   * @param {String} id - Device ID
   * @returns {Promise}
   */
  async deleteDevice(id) {
    try {
      const response = await apiClient.delete(`/devices/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting device:', error);
      throw error.response?.data || error;
    }
  }

  // ==================  COLORS MANAGEMENT ==================

  /**
   * Add color to device
   * @param {String} deviceId - Device ID
   * @param {Object} colorData - Color data (name, hexCode, available)
   * @returns {Promise}
   */
  async addColor(deviceId, colorData) {
    try {
      const response = await apiClient.post(`/devices/${deviceId}/colors`, colorData);
      return response.data;
    } catch (error) {
      console.error('Error adding color:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Update color
   * @param {String} deviceId - Device ID
   * @param {String} colorId - Color ID
   * @param {Object} colorData - Updated color data
   * @returns {Promise}
   */
  async updateColor(deviceId, colorId, colorData) {
    try {
      const response = await apiClient.put(`/devices/${deviceId}/colors/${colorId}`, colorData);
      return response.data;
    } catch (error) {
      console.error('Error updating color:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Delete color
   * @param {String} deviceId - Device ID
   * @param {String} colorId - Color ID
   * @returns {Promise}
   */
  async deleteColor(deviceId, colorId) {
    try {
      const response = await apiClient.delete(`/devices/${deviceId}/colors/${colorId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting color:', error);
      throw error.response?.data || error;
    }
  }

  // ==================  OUTPUT MANAGEMENT ==================

  /**
   * Add output to device
   * @param {String} deviceId - Device ID
   * @param {Object} outputData - Output data
   * @returns {Promise}
   */
  async addOutputs(deviceId, outputData) {
    try {
      const response = await apiClient.post(`/devices/${deviceId}/outputs`, outputData);
      return response.data;
    } catch (error) {
      console.error('Error adding output:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Update output
   * @param {String} deviceId - Device ID
   * @param {String} outputId - Output ID
   * @param {Object} outputData - Updated output data
   * @returns {Promise}
   */
  async updateOutput(deviceId, outputId, outputData) {
    try {
      const response = await apiClient.put(`/devices/${deviceId}/outputs/${outputId}`, outputData);
      return response.data;
    } catch (error) {
      console.error('Error updating output:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Delete output
   * @param {String} deviceId - Device ID
   * @param {String} outputId - Output ID
   * @returns {Promise}
   */
  async deleteOutput(deviceId, outputId) {
    try {
      const response = await apiClient.delete(`/devices/${deviceId}/outputs/${outputId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting output:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Upload output image
   * @param {String} deviceId - Device ID
   * @param {String} outputId - Output ID
   * @param {File} imageFile - Image file
   * @returns {Promise}
   */
  async uploadOutputImage(deviceId, outputId, imageFile) {
    try {
      const formData = new FormData();
      formData.append('image', imageFile);

      const response = await apiClient.post(
        `/devices/${deviceId}/outputs/${outputId}/image`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error uploading output image:', error);
      throw error.response?.data || error;
    }
  }

  // ==================  EXTRA FEATURES MANAGEMENT ==================

  /**
   * Add extra feature to device
   * @param {String} deviceId - Device ID
   * @param {Object} featureData - Feature data (key, value, category)
   * @returns {Promise}
   */
  async addExtraFeature(deviceId, featureData) {
    try {
      const response = await apiClient.post(`/devices/${deviceId}/extra-features`, featureData);
      return response.data;
    } catch (error) {
      console.error('Error adding extra feature:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Update extra feature
   * @param {String} deviceId - Device ID
   * @param {String} featureId - Feature ID
   * @param {Object} featureData - Updated feature data
   * @returns {Promise}
   */
  async updateExtraFeature(deviceId, featureId, featureData) {
    try {
      const response = await apiClient.put(`/devices/${deviceId}/extra-features/${featureId}`, featureData);
      return response.data;
    } catch (error) {
      console.error('Error updating extra feature:', error);
      throw error.response?.data || error;
    }
  }

  /**
   * Delete extra feature
   * @param {String} deviceId - Device ID
   * @param {String} featureId - Feature ID
   * @returns {Promise}
   */
  async deleteExtraFeature(deviceId, featureId) {
    try {
      const response = await apiClient.delete(`/devices/${deviceId}/extra-features/${featureId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting extra feature:', error);
      throw error.response?.data || error;
    }
  }
}

export default new DeviceServiceEnhanced();