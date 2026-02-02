// src/services/deviceMapping.service.js - REWRITTEN VERSION

import api from './api';

class DeviceMappingService {
  
  // ================== CORE CRUD OPERATIONS ==================

  /**
   * Get all device mappings with filtering and pagination
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} API response with mappings
   */
  async getDeviceMappings(params = {}) {
    try {
      console.log('Fetching device mappings with params:', params);
      
      const response = await api.get('/device-mappings', { params });
      console.log('Device mappings fetched successfully:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error fetching device mappings:', error);
      throw this._handleError(error, 'Failed to fetch device mappings');
    }
  }

  /**
   * Get single device mapping by ID
   * @param {string} id - Mapping ID
   * @returns {Promise<Object>} API response with mapping details
   */
  async getDeviceMappingById(id) {
    try {
      this._validateId(id, 'Mapping ID');
      
      const response = await api.get(`/device-mappings/${id}`);
      console.log('Device mapping fetched successfully:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error fetching device mapping details:', error);
      throw this._handleError(error, 'Failed to fetch device mapping details');
    }
  }

  /**
   * Create new device mapping
   * @param {Object} mappingData - Mapping creation data
   * @returns {Promise<Object>} API response with created mapping
   */
  async createDeviceMapping(mappingData) {
    try {
      this._validateMappingData(mappingData);
      
      console.log('Creating device mapping:', mappingData);
      
      const response = await api.post('/device-mappings', mappingData);
      console.log('Device mapping created successfully:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error creating device mapping:', error);
      throw this._handleError(error, 'Failed to create device mapping');
    }
  }

  /**
   * Update device mapping
   * @param {string} id - Mapping ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>} API response with updated mapping
   */
  async updateDeviceMapping(id, updateData) {
    try {
      this._validateId(id, 'Mapping ID');
      this._validateMappingData(updateData, false);
      
      console.log('Updating device mapping:', id, updateData);
      
      const response = await api.put(`/device-mappings/${id}`, updateData);
      console.log('Device mapping updated successfully:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error updating device mapping:', error);
      throw this._handleError(error, 'Failed to update device mapping');
    }
  }

  /**
   * Delete device mapping
   * @param {string} id - Mapping ID
   * @returns {Promise<Object>} API response
   */
  async deleteDeviceMapping(id) {
    try {
      this._validateId(id, 'Mapping ID');
      
      const response = await api.delete(`/device-mappings/${id}`);
      console.log('Device mapping deleted successfully');
      
      return response.data;
    } catch (error) {
      console.error('Error deleting device mapping:', error);
      throw this._handleError(error, 'Failed to delete device mapping');
    }
  }

  // ================== ASSESSMENT AND MAPPING OPERATIONS ==================

  /**
   * Get assessment data for mapping
   * @param {string} assessmentId - Assessment ID
   * @returns {Promise<Object>} API response with assessment fields
   */
  async getAssessmentData(assessmentId) {
    try {
      this._validateId(assessmentId, 'Assessment ID');
      
      const response = await api.get(`/device-mappings/assessment-data/${assessmentId}`);
      console.log('Assessment data fetched successfully:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error fetching assessment data:', error);
      throw this._handleError(error, 'Failed to fetch assessment data');
    }
  }

  /**
   * Update field mappings for a device mapping
   * @param {string} id - Mapping ID
   * @param {Object} mappingData - Field mappings and additional inputs
   * @returns {Promise<Object>} API response with updated mapping
   */
  async updateFieldMappings(id, mappingData) {
    try {
      this._validateId(id, 'Mapping ID');
      
      console.log('Updating field mappings:', id, mappingData);
      
      const response = await api.put(`/device-mappings/${id}/mappings`, mappingData);
      console.log('Field mappings updated successfully:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error updating field mappings:', error);
      throw this._handleError(error, 'Failed to update field mappings');
    }
  }

  /**
   * Calculate outputs for mapping
   * @param {string} id - Mapping ID
   * @returns {Promise<Object>} API response with calculated outputs
   */
  async calculateOutputs(id) {
    try {
      this._validateId(id, 'Mapping ID');
      
      console.log('Calculating outputs for mapping:', id);
      
      const response = await api.post(`/device-mappings/${id}/calculate`);
      console.log('Outputs calculated successfully:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error calculating outputs:', error);
      throw this._handleError(error, 'Failed to calculate outputs');
    }
  }

  /**
   * Validate mapping
   * @param {string} id - Mapping ID
   * @returns {Promise<Object>} API response with validation results
   */
  async validateMapping(id) {
    try {
      this._validateId(id, 'Mapping ID');
      
      console.log('Validating mapping:', id);
      
      const response = await api.post(`/device-mappings/${id}/validate`);
      console.log('Mapping validated successfully:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error validating mapping:', error);
      throw this._handleError(error, 'Failed to validate mapping');
    }
  }

  /**
   * Approve mapping
   * @param {string} id - Mapping ID
   * @param {Object} approvalData - Approval notes
   * @returns {Promise<Object>} API response with approved mapping
   */
  async approveMapping(id, approvalData = {}) {
    try {
      this._validateId(id, 'Mapping ID');
      
      console.log('Approving mapping:', id, approvalData);
      
      const response = await api.post(`/device-mappings/${id}/approve`, approvalData);
      console.log('Mapping approved successfully:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error approving mapping:', error);
      throw this._handleError(error, 'Failed to approve mapping');
    }
  }

  /**
   * Reject mapping
   * @param {string} id - Mapping ID
   * @param {Object} rejectionData - Rejection reason
   * @returns {Promise<Object>} API response with rejected mapping
   */
  async rejectMapping(id, rejectionData = {}) {
    try {
      this._validateId(id, 'Mapping ID');
      
      console.log('Rejecting mapping:', id, rejectionData);
      
      const response = await api.post(`/device-mappings/${id}/reject`, rejectionData);
      console.log('Mapping rejected successfully:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error rejecting mapping:', error);
      throw this._handleError(error, 'Failed to reject mapping');
    }
  }

  // ================== SPECIALIZED QUERIES ==================

  /**
   * Get mappings by patient
   * @param {string} patientId - Patient ID
   * @returns {Promise<Object>} API response with patient mappings
   */
  async getMappingsByPatient(patientId) {
    try {
      this._validateId(patientId, 'Patient ID');
      
      const response = await api.get(`/device-mappings/patient/${patientId}`);
      console.log('Patient mappings fetched successfully:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error fetching patient mappings:', error);
      throw this._handleError(error, 'Failed to fetch patient mappings');
    }
  }

  /**
   * Get mappings by device
   * @param {string} deviceId - Device ID
   * @returns {Promise<Object>} API response with device mappings
   */
  async getMappingsByDevice(deviceId) {
    try {
      this._validateId(deviceId, 'Device ID');
      
      const response = await api.get(`/device-mappings/device/${deviceId}`);
      console.log('Device mappings fetched successfully:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error fetching device mappings:', error);
      throw this._handleError(error, 'Failed to fetch device mappings');
    }
  }

  /**
   * Get mappings by assessment
   * @param {string} assessmentId - Assessment ID
   * @returns {Promise<Object>} API response with assessment mappings
   */
  async getMappingsByAssessment(assessmentId) {
    try {
      this._validateId(assessmentId, 'Assessment ID');
      
      console.log('Fetching mappings by assessment:', assessmentId);
      
      const response = await api.get(`/device-mappings/assessment/${assessmentId}`);
      console.log('Assessment mappings fetched successfully:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error fetching assessment mappings:', error);
      throw this._handleError(error, 'Failed to fetch assessment mappings');
    }
  }

  /**
   * Get pending mappings dashboard data
   * @returns {Promise<Object>} API response with dashboard data
   */
  async getPendingMappings() {
    try {
      const response = await api.get('/device-mappings/dashboard/pending');
      console.log('Pending mappings fetched successfully:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error fetching pending mappings:', error);
      throw this._handleError(error, 'Failed to fetch pending mappings');
    }
  }

  /**
   * Get dashboard statistics
   * @returns {Promise<Object>} API response with dashboard statistics
   */
  async getDashboardStats() {
    try {
      const response = await api.get('/device-mappings/statistics');
      console.log('Dashboard statistics fetched successfully:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error fetching dashboard statistics:', error);
      throw this._handleError(error, 'Failed to fetch dashboard statistics');
    }
  }

  /**
   * Submit mapping for review
   * @param {string} id - Mapping ID
   * @param {Object} reviewData - Review submission data
   * @returns {Promise<Object>} API response
   */
  async submitForReview(id, reviewData = {}) {
    try {
      this._validateId(id, 'Mapping ID');
      
      console.log('Submitting mapping for review:', id, reviewData);
      
      const response = await api.post(`/device-mappings/${id}/submit-review`, reviewData);
      console.log('Mapping submitted for review successfully:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error submitting mapping for review:', error);
      throw this._handleError(error, 'Failed to submit mapping for review');
    }
  }

  // ================== CLINICAL MAPPING TEMPLATES AND GUIDELINES ==================

  /**
   * Get predefined mapping templates based on real wheelchair assessment guidelines
   * @returns {Object} Mapping templates by device type
   */
  getMappingTemplates() {
    return {
      wheelchair: {
        'seat_width': {
          sourceField: 'widthAcrossHips',
          mappingType: 'direct',
          adjustmentFormula: 'sourceValue + 1.5', // Add 1.5" for clearance
          clinicalNotes: 'Ensures thigh support without pressure'
        },
        'seat_depth': {
          sourceField: 'behindHipsToPoplitealFossa',
          mappingType: 'direct',
          adjustmentFormula: 'sourceValue - 0.75', // Subtract 0.5-1.0" to prevent pressure
          clinicalNotes: 'Prevents pressure on popliteal fossa'
        },
        'footrest_length': {
          sourceField: 'poplitealFossaToHeel',
          mappingType: 'direct',
          adjustmentFormula: 'sourceValue',
          clinicalNotes: 'Direct measurement for footplate placement'
        },
        'backrest_height': {
          sourceField: 'sittingSurfaceToShoulder',
          mappingType: 'partial',
          adjustmentFormula: 'sourceValue - 2', // Below shoulder for arm movement
          clinicalNotes: 'Allows arm movement while providing trunk support'
        },
        'seat_to_back_angle': {
          sourceField: 'kneeFlexionAngle',
          mappingType: 'clinical',
          adjustmentFormula: '90 - sourceValue', // Complement angle
          clinicalNotes: 'Clinical decision based on hip flexion contractures'
        },
        'footplate_size': {
          sourceField: 'heelToToe',
          mappingType: 'direct',
          adjustmentFormula: 'sourceValue + 1', // Add 1" for toe clearance
          clinicalNotes: 'Accommodates foot length with clearance'
        },
        'headrest_height': {
          sourceFields: ['sittingSurfaceToOcciput', 'sittingSurfaceToCrownOfHead'],
          mappingType: 'partial',
          adjustmentFormula: '(field1 + field2) / 2',
          clinicalNotes: 'Provides adjustable head support range'
        },
        'lateral_support_height': {
          sourceField: 'sittingSurfaceToLateralSupport',
          mappingType: 'partial',
          adjustmentFormula: 'sourceValue * 0.8', // 80% height for optimal support
          clinicalNotes: 'Provides trunk support without restricting arm movement'
        },
        'armrest_height': {
          sourceField: 'sittingSurfaceToHangingElbow',
          mappingType: 'direct',
          adjustmentFormula: 'sourceValue - 1', // Slightly below elbow
          clinicalNotes: 'Supports forearms while allowing natural arm position'
        }
      },
      
      'cp_chair': {
        // Specialized mappings for CP chairs
        'abduction_block_depth': {
          sourceField: 'behindHipsToPoplitealFossa',
          mappingType: 'direct',
          adjustmentFormula: 'sourceValue * 0.6',
          clinicalNotes: 'Positioned to maintain hip abduction'
        },
        'tilt_angle': {
          sourceField: 'pelvicTilt',
          mappingType: 'clinical',
          adjustmentFormula: 'clinicalAssessment',
          clinicalNotes: 'Based on tone, head control, and postural needs'
        },
        'harness_sizing': {
          sourceField: 'seatBeltGirth',
          mappingType: 'direct',
          adjustmentFormula: 'sourceValue + 4', // Add 4" for padding and adjustment
          clinicalNotes: 'Ensures proper restraint without constriction'
        }
      },
      
      'walker': {
        'handle_height': {
          sourceField: 'sittingSurfaceToHangingElbow',
          mappingType: 'calculated',
          adjustmentFormula: 'sourceValue + seatHeight',
          clinicalNotes: 'Walker handle at elbow height when standing'
        },
        'frame_width': {
          sourceField: 'widthAcrossHips',
          mappingType: 'direct',
          adjustmentFormula: 'sourceValue + 6', // Add clearance for walking
          clinicalNotes: 'Provides stability without interfering with gait'
        }
      }
    };
  }

  /**
   * Get clinical validation rules for mappings
   * @returns {Object} Validation rules by measurement type
   */
  getClinicalValidationRules() {
    return {
      seat_width: {
        minClearance: 1.0,
        maxClearance: 3.0,
        warnings: {
          tooNarrow: 'Seat width may cause pressure on hips',
          tooWide: 'Excessive width may reduce postural stability'
        }
      },
      seat_depth: {
        minClearance: 0.5,
        maxClearance: 1.5,
        warnings: {
          tooDeep: 'May cause pressure on popliteal fossa',
          tooShallow: 'Insufficient thigh support'
        }
      },
      backrest_height: {
        minHeight: 12,
        maxHeight: 30,
        warnings: {
          tooLow: 'Insufficient trunk support',
          tooHigh: 'May restrict arm movement'
        }
      },
      weight_limit: {
        safetyFactor: 1.5, // 150% of user weight
        warnings: {
          approaching: 'User weight approaching equipment limit',
          exceeded: 'User weight exceeds safe equipment capacity'
        }
      }
    };
  }

  /**
   * Apply clinical validation to mapping
   * @param {string} outputField - The device output field
   * @param {number} calculatedValue - The calculated value
   * @param {Object} sourceValues - Source measurement values
   * @returns {Object} Validation result
   */
  validateClinicalMapping(outputField, calculatedValue, sourceValues = {}) {
    const rules = this.getClinicalValidationRules();
    const result = {
      isValid: true,
      warnings: [],
      recommendations: []
    };

    const rule = rules[outputField];
    if (!rule) return result;

    // Check clearance requirements
    if (rule.minClearance || rule.maxClearance) {
      const sourceValue = sourceValues[outputField] || 0;
      const clearance = calculatedValue - sourceValue;
      
      if (rule.minClearance && clearance < rule.minClearance) {
        result.warnings.push(rule.warnings?.tooNarrow || `Insufficient clearance: ${clearance}"`);
        result.recommendations.push(`Consider increasing to ${sourceValue + rule.minClearance}"`);
      }
      
      if (rule.maxClearance && clearance > rule.maxClearance) {
        result.warnings.push(rule.warnings?.tooWide || `Excessive clearance: ${clearance}"`);
        result.recommendations.push(`Consider reducing to ${sourceValue + rule.maxClearance}"`);
      }
    }

    // Check absolute limits
    if (rule.minHeight && calculatedValue < rule.minHeight) {
      result.warnings.push(rule.warnings?.tooLow || `Value below minimum: ${calculatedValue}`);
      result.isValid = false;
    }
    
    if (rule.maxHeight && calculatedValue > rule.maxHeight) {
      result.warnings.push(rule.warnings?.tooHigh || `Value exceeds maximum: ${calculatedValue}`);
      result.isValid = false;
    }

    // Check weight safety
    if (rule.safetyFactor && outputField.includes('weight')) {
      const userWeight = sourceValues.weight || 0;
      const safeLimit = userWeight * rule.safetyFactor;
      
      if (calculatedValue < safeLimit) {
        result.warnings.push(rule.warnings?.approaching || 'Weight approaching safety limit');
        result.recommendations.push(`Consider equipment rated for at least ${safeLimit} lbs`);
      }
      
      if (calculatedValue < userWeight) {
        result.warnings.push(rule.warnings?.exceeded || 'Equipment capacity insufficient');
        result.isValid = false;
      }
    }

    return result;
  }

  /**
   * Get mapping statistics for dashboard
   * @param {Object} filters - Optional filters
   * @returns {Promise<Object>} Mapping statistics
   */
  async getMappingStatistics(filters = {}) {
    try {
      const mappings = await this.getDeviceMappings(filters);
      const data = mappings.data || [];

      const stats = {
        total: data.length,
        byStatus: {},
        byPriority: {},
        completionRate: 0,
        averageCompletionPercentage: 0
      };

      // Calculate statistics
      let totalCompletion = 0;
      let completedCount = 0;

      data.forEach(mapping => {
        // Status distribution
        const status = mapping.status || 'unknown';
        stats.byStatus[status] = (stats.byStatus[status] || 0) + 1;

        // Priority distribution
        const priority = mapping.priority || 'medium';
        stats.byPriority[priority] = (stats.byPriority[priority] || 0) + 1;

        // Completion tracking
        if (mapping.completionPercentage) {
          totalCompletion += mapping.completionPercentage;
        }
        if (mapping.status === 'approved') {
          completedCount++;
        }
      });

      stats.completionRate = data.length > 0 ? Math.round((completedCount / data.length) * 100) : 0;
      stats.averageCompletionPercentage = data.length > 0 ? Math.round(totalCompletion / data.length) : 0;

      return {
        success: true,
        data: stats
      };
    } catch (error) {
      throw this._handleError(error, 'Failed to fetch mapping statistics');
    }
  }

  /**
   * Export mapping data
   * @param {string} id - Mapping ID
   * @param {string} format - Export format ('json', 'csv')
   * @returns {Promise<Object>} Export data
   */
  async exportMapping(id, format = 'json') {
    try {
      const mapping = await this.getDeviceMappingById(id);
      const data = mapping.data;

      if (format === 'csv') {
        return this._convertMappingToCSV(data);
      }

      return {
        success: true,
        data: data,
        format: 'json'
      };
    } catch (error) {
      throw this._handleError(error, 'Failed to export mapping');
    }
  }

  // ================== UTILITY FUNCTIONS ==================

  /**
   * Transform assessment data for mapping UI
   * @param {Object} assessmentData - Raw assessment data
   * @returns {Object} Transformed data for UI
   */
  transformAssessmentDataForUI(assessmentData) {
    if (!assessmentData || !assessmentData.availableFields) {
      return { categories: {}, allFields: [] };
    }

    const { availableFields } = assessmentData;
    const categories = {};

    // Group fields by category
    availableFields.forEach(field => {
      const category = field.category || 'Other';
      if (!categories[category]) {
        categories[category] = [];
      }
      categories[category].push({
        ...field,
        displayValue: `${field.value} ${field.unit}`,
        searchText: `${field.displayName} ${field.value} ${field.unit}`.toLowerCase()
      });
    });

    return {
      categories,
      allFields: availableFields,
      totalFields: availableFields.length
    };
  }

  /**
   * Build field mapping preview
   * @param {Object} device - Device with input measurements
   * @param {Array} fieldMappings - Current field mappings
   * @returns {Object} Mapping preview data
   */
  buildMappingPreview(device, fieldMappings = []) {
    if (!device || !device.inputMeasurements) {
      return { mappedFields: [], unmappedFields: [], completionRate: 0 };
    }

    const mappedFields = [];
    const unmappedFields = [];

    device.inputMeasurements.forEach(input => {
      const mapping = fieldMappings.find(m => m.deviceInputField === input.name);
      
      if (mapping && mapping.calculatedValue !== null && mapping.calculatedValue !== undefined) {
        mappedFields.push({
          inputField: input,
          mapping,
          status: 'mapped'
        });
      } else {
        unmappedFields.push({
          inputField: input,
          mapping: mapping || null,
          status: input.required ? 'required' : 'optional'
        });
      }
    });

    const requiredFields = device.inputMeasurements.filter(input => input.required).length;
    const mappedRequiredFields = mappedFields.filter(m => m.inputField.required).length;
    const completionRate = requiredFields > 0 ? Math.round((mappedRequiredFields / requiredFields) * 100) : 100;

    return {
      mappedFields,
      unmappedFields,
      completionRate,
      totalFields: device.inputMeasurements.length,
      requiredFields,
      mappedRequiredFields
    };
  }

  // ================== PRIVATE HELPER METHODS ==================

  _validateId(id, type = 'ID') {
    if (!id || typeof id !== 'string' || id.trim() === '') {
      throw new Error(`${type} is required and must be a non-empty string`);
    }
  }

  _validateMappingData(mappingData, requireAll = true) {
    if (!mappingData || typeof mappingData !== 'object') {
      throw new Error('Mapping data is required and must be an object');
    }

    if (requireAll) {
      // Required fields validation
      if (!mappingData.patient) {
        throw new Error('Patient is required');
      }
      // Assessment is only required for clinical orders (not general orders)
      if (!mappingData.assessment && mappingData.orderType !== 'general') {
        throw new Error('Assessment is required');
      }
      if (!mappingData.device) {
        throw new Error('Device is required');
      }
    }

    // Field mappings validation
    if (mappingData.fieldMappings) {
      mappingData.fieldMappings.forEach((mapping, index) => {
        if (!mapping || typeof mapping !== 'object') {
          throw new Error(`Field mapping ${index + 1} must be an object`);
        }

        if (requireAll) {
          if (!mapping.deviceInputField) {
            throw new Error(`Field mapping ${index + 1}: Device input field is required`);
          }
          if (!mapping.mappingType) {
            throw new Error(`Field mapping ${index + 1}: Mapping type is required`);
          }

          // Type-specific validation
          switch (mapping.mappingType) {
            case 'direct':
              if (!mapping.sourceFields || mapping.sourceFields.length === 0) {
                throw new Error(`Field mapping ${index + 1}: Source field is required for direct mapping`);
              }
              break;
            case 'partial':
              if (!mapping.equation) {
                throw new Error(`Field mapping ${index + 1}: Equation is required for partial mapping`);
              }
              break;
            case 'manual':
              if (mapping.manualValue === null || mapping.manualValue === undefined) {
                throw new Error(`Field mapping ${index + 1}: Manual value is required for manual mapping`);
              }
              break;
          }
        }
      });
    }
  }

  /**
   * Convert mapping data to CSV format
   * @param {Object} mapping - Mapping data
   * @returns {Object} CSV data
   */
  _convertMappingToCSV(mapping) {
    const csvData = [];
    
    // Header
    csvData.push(['Field Name', 'Mapping Type', 'Source', 'Value', 'Unit', 'Notes']);

    // Field mappings
    if (mapping.fieldMappings) {
      mapping.fieldMappings.forEach(fieldMapping => {
        const sourceText = fieldMapping.sourceFields
          ? fieldMapping.sourceFields.map(f => f.fieldName).join(', ')
          : fieldMapping.equation || 'Manual';
        
        csvData.push([
          fieldMapping.deviceInputField,
          fieldMapping.mappingType,
          sourceText,
          fieldMapping.calculatedValue || '',
          fieldMapping.manualUnit || '',
          fieldMapping.notes || ''
        ]);
      });
    }

    // Calculated outputs
    if (mapping.calculatedOutputs) {
      csvData.push(['', '', '', '', '', '']); // Empty row
      csvData.push(['OUTPUT FIELDS', '', '', '', '', '']);
      
      mapping.calculatedOutputs.forEach(output => {
        csvData.push([
          output.outputField,
          'Calculated',
          output.equation || '',
          output.value,
          output.unit,
          output.category || ''
        ]);
      });
    }

    return {
      success: true,
      data: csvData,
      format: 'csv',
      filename: `device-mapping-${mapping._id}.csv`
    };
  }

  _handleError(error, defaultMessage) {
    if (error.response?.data) {
      return {
        ...error.response.data,
        status: error.response.status,
        statusText: error.response.statusText
      };
    }

    if (error.message) {
      return {
        success: false,
        message: error.message
      };
    }

    return {
      success: false,
      message: defaultMessage
    };
  }
}

export default new DeviceMappingService();