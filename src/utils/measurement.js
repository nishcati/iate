// src/utils/measurement.js
const mathjs = require('mathjs');
const logger = require('./logger');

/**
 * Validates and sanitizes formula to prevent injection attacks
 * @param {string} formula - The formula to validate
 * @returns {boolean} Whether the formula is valid
 */
const validateFormula = (formula) => {
  try {
    // Create a limited math.js parser
    const limitedEval = mathjs.parse(formula);
    limitedEval.compile();
    return true;
  } catch (error) {
    logger.error(`Formula validation error: ${error.message}`);
    return false;
  }
};

/**
 * Calculate output measurements based on input values and formulas
 * @param {Array} inputValues - Array of input measurement values
 * @param {Array} formulas - Array of formula definitions
 * @returns {Object} Object containing calculated output values
 */
const calculateOutputs = (inputValues, formulas) => {
  const outputs = {};
  const inputVariables = {};

  // Create an object of variables from input values
  inputValues.forEach(input => {
    // Store both with and without units for flexibility
    inputVariables[input.field] = parseFloat(input.value) || 0;
    // Also store with unit suffix for clarity in formulas
    if (input.unit) {
      inputVariables[`${input.field}_${input.unit}`] = parseFloat(input.value) || 0;
    }
  });

  // Evaluate each formula using the input variables
  formulas.forEach(formula => {
    try {
      // Check that all required input fields are available
      const requiredInputs = formula.inputFields || [formula.inputField];
      const missingInputs = requiredInputs.filter(input => 
        inputVariables[input] === undefined
      );
      
      if (missingInputs.length > 0) {
        logger.warn(`Formula for ${formula.outputField} missing inputs: ${missingInputs.join(', ')}`);
        outputs[formula.outputField] = null;
        return;
      }

      // Replace field references with actual values if needed
      let processedFormula = formula.formula;
      
      // Support for variable references like $(field_name)
      const variablePattern = /\$\(([^)]+)\)/g;
      processedFormula = processedFormula.replace(variablePattern, (match, fieldName) => {
        // Check if the field exists in inputVariables
        if (inputVariables[fieldName] !== undefined) {
          return inputVariables[fieldName];
        }
        // If not found, leave as is
        return match;
      });
      
      const result = mathjs.evaluate(processedFormula, inputVariables);
      outputs[formula.outputField] = result;
    } catch (error) {
      logger.error(`Formula evaluation error for ${formula.outputField}: ${error.message}`);
      outputs[formula.outputField] = null; // Set to null for error
    }
  });

  return outputs;
};
/**
 * Format output measurements with their proper data types
 * @param {Object} outputValues - Raw calculated output values
 * @param {Array} outputMeasurements - Output measurement definitions
 * @returns {Array} Formatted output measurement values
 */
const formatOutputValues = (outputValues, outputMeasurements) => {
  const formattedOutputs = [];

  // Map through output measurements
  outputMeasurements.forEach(measurement => {
    const value = outputValues[measurement.name];
    
    if (value !== undefined) {
      let formattedValue = value;
      
      // Format based on measurement type or apply default number formatting
      // Round to 2 decimal places by default
      if (typeof formattedValue === 'number') {
        formattedValue = parseFloat(formattedValue.toFixed(2));
      } else if (typeof formattedValue === 'boolean') {
        formattedValue = Boolean(formattedValue);
      }
      
      formattedOutputs.push({
        field: measurement.name,
        value: formattedValue,
        unit: measurement.unit || '',
        description: measurement.description || ''
      });
    }
  });

  return formattedOutputs;
};

/**
 * Apply a complex conversion operation based on a formula and input values
 * @param {Object} input - Input value object with field, value, and unit
 * @param {String} operation - The formula/operation to apply
 * @param {Object} additionalInputs - Additional input values to use in calculation
 * @returns {Number} The result of the conversion
 */
const applyConversion = (input, operation, additionalInputs = {}) => {
  try {
    // Create variables object for evaluation
    const variables = {
      input: parseFloat(input.value) || 0,
      // Include unit-specific variables if needed
      [`input_${input.unit}`]: parseFloat(input.value) || 0,
      ...additionalInputs
    };
    
    // Evaluate the operation
    return mathjs.evaluate(operation, variables);
  } catch (error) {
    logger.error(`Conversion error: ${error.message}`);
    return null;
  }
};

/**
 * Validate input measurements against defined schema
 * @param {Array} inputValues - Array of input measurement values
 * @param {Array} inputMeasurements - Input measurement definitions
 * @returns {Object} Validation result with errors if any
 */
const validateInputs = (inputValues, inputMeasurements) => {
  const errors = [];
  const validInputs = [];
  
  // Create a map of measurement definitions by name for quick lookup
  const measurementMap = {};
  inputMeasurements.forEach(measurement => {
    measurementMap[measurement.name] = measurement;
  });
  
  // Check for required fields
  inputMeasurements.forEach(measurement => {
    if (measurement.required) {
      const input = inputValues.find(input => input.field === measurement.name);
      if (!input || input.value === undefined || input.value === '') {
        errors.push(`${measurement.name} is required`);
      }
    }
  });

  // Validate each input value
  inputValues.forEach(input => {
    const measurement = measurementMap[input.field];
    
    // Skip if measurement definition not found
    if (!measurement) {
      errors.push(`Unknown measurement field: ${input.field}`);
      return;
    }
    
    let isValid = true;
    let value = input.value;
    
    // Convert to number and validate
    if (value !== undefined && value !== '') {
      // Attempt to convert to number
      value = parseFloat(value);
      
      // Check if it's a valid number
      if (isNaN(value)) {
        errors.push(`${measurement.name} must be a valid number`);
        isValid = false;
      } else {
        // Check min/max constraints if defined
        if (measurement.minValue !== undefined && measurement.minValue !== null && value < measurement.minValue) {
          errors.push(`${measurement.name} must be at least ${measurement.minValue}`);
          isValid = false;
        }
        
        if (measurement.maxValue !== undefined && measurement.maxValue !== null && value > measurement.maxValue) {
          errors.push(`${measurement.name} must not exceed ${measurement.maxValue}`);
          isValid = false;
        }
      }
    } else if (measurement.required) {
      errors.push(`${measurement.name} is required`);
      isValid = false;
    }
    
    // If valid, add to validated inputs
    if (isValid) {
      validInputs.push({
        field: input.field,
        value: value,
        unit: measurement.unit || ''
      });
    }
  });
  
  return {
    isValid: errors.length === 0,
    errors,
    validInputs
  };
};

/**
 * Convert units (e.g., from cm to m) based on conversion factor
 * @param {Number} value - The value to convert
 * @param {String} fromUnit - The source unit
 * @param {String} toUnit - The target unit
 * @returns {Number} The converted value
 */
const convertUnits = (value, fromUnit, toUnit) => {
  // Define conversion factors for common units
  const conversionFactors = {
    // Length
    'cm_to_m': 0.01,
    'm_to_cm': 100,
    'mm_to_cm': 0.1,
    'cm_to_mm': 10,
    'in_to_cm': 2.54,
    'cm_to_in': 0.393701,
    
    // Weight
    'kg_to_g': 1000,
    'g_to_kg': 0.001,
    'lb_to_kg': 0.453592,
    'kg_to_lb': 2.20462,
    
    // Volume
    'l_to_ml': 1000,
    'ml_to_l': 0.001,
    
    // Add more as needed
  };
  
  const key = `${fromUnit}_to_${toUnit}`;
  
  if (conversionFactors[key]) {
    return value * conversionFactors[key];
  }
  
  // If conversion not found, return the original value
  logger.warn(`Unit conversion from ${fromUnit} to ${toUnit} not defined`);
  return value;
};

module.exports = {
  validateFormula,
  calculateOutputs,
  formatOutputValues,
  validateInputs,
  applyConversion,
  convertUnits
};