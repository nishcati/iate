// src/utils/ApiError.js

class ApiError extends Error {
    constructor(statusCode, message, isOperational = true) {
      super(message);
      this.statusCode = statusCode;
      this.isOperational = isOperational;
      this.message = message;
  
      // Capture stack trace
      Error.captureStackTrace(this, this.constructor);
    }
  }
  
  // Export custom error class
  module.exports = { ApiError };
  module.exports.ApiError = ApiError;