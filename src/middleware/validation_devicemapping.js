// src/middleware/validation.js
const mongoose = require('mongoose');
const ErrorResponse = require('../utils/errorResponse');

/**
 * Validate MongoDB ObjectId middleware
 * @param {string} paramName - The name of the parameter to validate
 * @returns {Function} Express middleware function
 */
const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const paramValue = req.params[paramName];
    
    if (!paramValue) {
      return next(new ErrorResponse(`${paramName} parameter is required`, 400));
    }
    
    if (!mongoose.Types.ObjectId.isValid(paramValue)) {
      return next(new ErrorResponse(`Invalid ${paramName} format`, 400));
    }
    
    next();
  };
};

/**
 * Validate multiple ObjectId parameters
 * @param {string[]} paramNames - Array of parameter names to validate
 * @returns {Function} Express middleware function
 */
const validateObjectIds = (paramNames = []) => {
  return (req, res, next) => {
    const errors = [];
    
    paramNames.forEach(paramName => {
      const paramValue = req.params[paramName];
      
      if (!paramValue) {
        errors.push(`${paramName} parameter is required`);
      } else if (!mongoose.Types.ObjectId.isValid(paramValue)) {
        errors.push(`Invalid ${paramName} format`);
      }
    });
    
    if (errors.length > 0) {
      return next(new ErrorResponse(errors.join(', '), 400));
    }
    
    next();
  };
};

/**
 * Validate request body against schema
 * @param {Object} schema - Joi or custom validation schema
 * @param {string} source - Source of data to validate ('body', 'query', 'params')
 * @returns {Function} Express middleware function
 */
const validateSchema = (schema, source = 'body') => {
  return (req, res, next) => {
    const dataToValidate = req[source];
    
    // If using Joi
    if (schema.validate) {
      const { error } = schema.validate(dataToValidate);
      if (error) {
        const errorMessage = error.details.map(detail => detail.message).join(', ');
        return next(new ErrorResponse(errorMessage, 400));
      }
    }
    // Custom validation function
    else if (typeof schema === 'function') {
      const validationResult = schema(dataToValidate);
      if (validationResult.error) {
        return next(new ErrorResponse(validationResult.error, 400));
      }
    }
    
    next();
  };
};

/**
 * Validate required fields in request body
 * @param {string[]} requiredFields - Array of required field names
 * @returns {Function} Express middleware function
 */
const validateRequiredFields = (requiredFields = []) => {
  return (req, res, next) => {
    const missingFields = [];
    
    requiredFields.forEach(field => {
      if (req.body[field] === undefined || req.body[field] === null || req.body[field] === '') {
        missingFields.push(field);
      }
    });
    
    if (missingFields.length > 0) {
      return next(new ErrorResponse(`Missing required fields: ${missingFields.join(', ')}`, 400));
    }
    
    next();
  };
};

/**
 * Validate pagination parameters
 * @param {Object} options - Validation options
 * @returns {Function} Express middleware function
 */
const validatePagination = (options = {}) => {
  const { 
    maxLimit = 100, 
    defaultLimit = 20, 
    defaultPage = 1 
  } = options;
  
  return (req, res, next) => {
    let { page, limit } = req.query;
    
    // Validate and set page
    page = parseInt(page);
    if (isNaN(page) || page < 1) {
      page = defaultPage;
    }
    
    // Validate and set limit
    limit = parseInt(limit);
    if (isNaN(limit) || limit < 1) {
      limit = defaultLimit;
    } else if (limit > maxLimit) {
      limit = maxLimit;
    }
    
    // Add validated values to request
    req.pagination = {
      page,
      limit,
      skip: (page - 1) * limit
    };
    
    next();
  };
};

/**
 * Validate date range parameters
 * @returns {Function} Express middleware function
 */
const validateDateRange = () => {
  return (req, res, next) => {
    const { dateFrom, dateTo } = req.query;
    
    if (dateFrom && !isValidDate(dateFrom)) {
      return next(new ErrorResponse('Invalid dateFrom format. Use YYYY-MM-DD', 400));
    }
    
    if (dateTo && !isValidDate(dateTo)) {
      return next(new ErrorResponse('Invalid dateTo format. Use YYYY-MM-DD', 400));
    }
    
    if (dateFrom && dateTo) {
      const fromDate = new Date(dateFrom);
      const toDate = new Date(dateTo);
      
      if (fromDate > toDate) {
        return next(new ErrorResponse('dateFrom cannot be after dateTo', 400));
      }
    }
    
    next();
  };
};

/**
 * Validate status parameter against allowed values
 * @param {string[]} allowedStatuses - Array of allowed status values
 * @returns {Function} Express middleware function
 */
const validateStatus = (allowedStatuses = []) => {
  return (req, res, next) => {
    const { status } = req.query;
    
    if (status) {
      const statuses = status.includes(',') ? status.split(',') : [status];
      const invalidStatuses = statuses.filter(s => !allowedStatuses.includes(s));
      
      if (invalidStatuses.length > 0) {
        return next(new ErrorResponse(
          `Invalid status values: ${invalidStatuses.join(', ')}. Allowed: ${allowedStatuses.join(', ')}`, 
          400
        ));
      }
    }
    
    next();
  };
};

/**
 * Validate priority parameter
 * @returns {Function} Express middleware function
 */
const validatePriority = () => {
  const allowedPriorities = ['low', 'medium', 'high', 'urgent'];
  
  return (req, res, next) => {
    const { priority } = req.query;
    
    if (priority && !allowedPriorities.includes(priority)) {
      return next(new ErrorResponse(
        `Invalid priority: ${priority}. Allowed: ${allowedPriorities.join(', ')}`, 
        400
      ));
    }
    
    next();
  };
};

/**
 * Validate search parameter length
 * @param {Object} options - Validation options
 * @returns {Function} Express middleware function
 */
const validateSearch = (options = {}) => {
  const { minLength = 2, maxLength = 100 } = options;
  
  return (req, res, next) => {
    const { search } = req.query;
    
    if (search) {
      if (search.length < minLength) {
        return next(new ErrorResponse(`Search term must be at least ${minLength} characters`, 400));
      }
      
      if (search.length > maxLength) {
        return next(new ErrorResponse(`Search term must be less than ${maxLength} characters`, 400));
      }
    }
    
    next();
  };
};

/**
 * Validate assessment mapping data
 * @returns {Function} Express middleware function
 */
const validateMappingData = () => {
  return (req, res, next) => {
    const { fieldMappings } = req.body;
    
    if (!fieldMappings || !Array.isArray(fieldMappings)) {
      return next(new ErrorResponse('fieldMappings must be an array', 400));
    }
    
    if (fieldMappings.length === 0) {
      return next(new ErrorResponse('At least one field mapping is required', 400));
    }
    
    const errors = [];
    
    fieldMappings.forEach((mapping, index) => {
      const { deviceInputField, mappingType } = mapping;
      
      if (!deviceInputField) {
        errors.push(`fieldMappings[${index}]: deviceInputField is required`);
      }
      
      if (!mappingType) {
        errors.push(`fieldMappings[${index}]: mappingType is required`);
      }
      
      const allowedMappingTypes = ['direct', 'partial', 'clinical', 'calculated', 'manual', 'not_applicable'];
      if (mappingType && !allowedMappingTypes.includes(mappingType)) {
        errors.push(`fieldMappings[${index}]: invalid mappingType. Allowed: ${allowedMappingTypes.join(', ')}`);
      }
      
      // Validate based on mapping type
      if (mappingType === 'manual' && (mapping.manualValue === null || mapping.manualValue === undefined)) {
        errors.push(`fieldMappings[${index}]: manualValue is required for manual mapping type`);
      }
      
      if ((mappingType === 'partial' || mappingType === 'calculated') && !mapping.equation) {
        errors.push(`fieldMappings[${index}]: equation is required for ${mappingType} mapping type`);
      }
    });
    
    if (errors.length > 0) {
      return next(new ErrorResponse(errors.join('; '), 400));
    }
    
    next();
  };
};

// Helper function to validate date format
const isValidDate = (dateString) => {
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date) && dateString.match(/^\d{4}-\d{2}-\d{2}$/);
};

// Device mapping specific validations
const deviceMappingValidations = {
  // Validate device mapping creation data
  validateCreateMapping: validateRequiredFields(['patient', 'assessment', 'device']),
  
  // Validate device mapping status transitions
  validateStatusUpdate: validateSchema({
    validate: (data) => {
      const allowedStatuses = ['draft', 'mapped', 'calculated', 'validated', 'under_review', 'approved', 'rejected', 'archived'];
      if (data.status && !allowedStatuses.includes(data.status)) {
        return { error: `Invalid status. Allowed: ${allowedStatuses.join(', ')}` };
      }
      return {};
    }
  }),
  
  // Validate mapping query parameters
  validateMappingQuery: [
    validatePagination({ maxLimit: 50, defaultLimit: 20 }),
    validateDateRange(),
    validateStatus(['draft', 'mapped', 'calculated', 'validated', 'under_review', 'approved', 'rejected', 'archived']),
    validatePriority(),
    validateSearch({ minLength: 2, maxLength: 50 })
  ]
};

module.exports = {
  validateObjectId,
  validateObjectIds,
  validateSchema,
  validateRequiredFields,
  validatePagination,
  validateDateRange,
  validateStatus,
  validatePriority,
  validateSearch,
  validateMappingData,
  deviceMappingValidations
};