// src/middleware/fileUpload.js
const fileUpload = require('express-fileupload');
const fs = require('fs');
const path = require('path');

/**
 * File upload middleware configuration for express-fileupload
 * This middleware is required for institution logo uploads and other file handling
 */

// Ensure upload directories exist
const createUploadDirectories = () => {
  const uploadDir = process.env.FILE_UPLOAD_PATH || './uploads';
  const tempDir = process.env.TEMP_FILE_PATH || './tmp';
  
  // Create upload directory if it doesn't exist
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log(`Created upload directory: ${uploadDir}`);
  }
  
  // Create temp directory if it doesn't exist
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
    console.log(`Created temp directory: ${tempDir}`);
  }
  
  return { uploadDir, tempDir };
};

// Initialize directories
const { uploadDir, tempDir } = createUploadDirectories();

// File upload middleware configuration
const fileUploadMiddleware = fileUpload({
  // Create parent directories if they don't exist
  createParentPath: true,
  
  // File size limits (5MB to match controller validation)
  limits: { 
    fileSize: process.env.MAX_FILE_UPLOAD || 5 * 1024 * 1024 // 5MB
  },
  
  // Abort upload if file size limit is exceeded
  abortOnLimit: true,
  
  // Custom response when file size limit is exceeded
  responseOnLimit: "File size limit exceeded. Maximum file size is 5MB.",
  
  // Use temporary files for better memory management
  useTempFiles: true,
  
  // Temporary file directory
  tempFileDir: tempDir,
  
  // Automatically clean up temporary files after request
  safeFileNames: true,
  
  // Preserve file extensions
  preserveExtension: true,
  
  // Enable debug mode in development
  debug: process.env.NODE_ENV === 'development',
  
  // Upload timeout (30 seconds)
  uploadTimeout: 30000,
  
  // Parse nested objects in form data
  parseNested: true,
  
  // Custom error handler
  limitHandler: (req, res, next) => {
    console.error('File upload limit exceeded:', {
      url: req.url,
      method: req.method,
      fileSize: req.headers['content-length']
    });
    
    return res.status(413).json({
      success: false,
      message: 'File size too large. Maximum allowed size is 5MB.',
      error: 'FILE_SIZE_LIMIT_EXCEEDED'
    });
  }
});

// Middleware function with error handling
const fileUploadWithErrorHandling = (req, res, next) => {
  // Apply the file upload middleware
  fileUploadMiddleware(req, res, (err) => {
    if (err) {
      console.error('File upload middleware error:', err);
      
      // Handle specific file upload errors
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          success: false,
          message: 'File size too large. Maximum allowed size is 5MB.',
          error: 'FILE_SIZE_LIMIT_EXCEEDED'
        });
      }
      
      if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        return res.status(400).json({
          success: false,
          message: 'Unexpected file field in request.',
          error: 'UNEXPECTED_FILE_FIELD'
        });
      }
      
      // Generic file upload error
      return res.status(500).json({
        success: false,
        message: 'File upload processing failed.',
        error: 'FILE_UPLOAD_ERROR'
      });
    }
    
    // Log successful file upload processing (debug mode only)
    if (process.env.NODE_ENV === 'development' && req.files && Object.keys(req.files).length > 0) {
      console.log('Files processed successfully:', Object.keys(req.files));
    }
    
    next();
  });
};

// Export the middleware
module.exports = fileUploadWithErrorHandling;

// Export configuration for testing purposes
module.exports.config = {
  uploadDir,
  tempDir,
  maxFileSize: process.env.MAX_FILE_UPLOAD || 5 * 1024 * 1024
};