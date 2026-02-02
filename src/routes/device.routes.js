// src/routes/device.routes.js - Complete Fixed Version
const express = require('express');
const router = express.Router({ mergeParams: true });

// Import controller methods
const {
  // Device CRUD operations
  getDevices,
  getDevice,
  createDevice,
  updateDevice,
  deleteDevice,
  
  // Input management
  addInputs,
  updateInput,
  deleteInput,
  uploadInputImage,
  
  // Output management
  addOutputs,
  updateOutput,
  deleteOutput,
  uploadOutputImage,
  
  // Accessory management
  addAccessories,
  updateAccessory,
  deleteAccessory,
  uploadAccessoryImage,
  
  // Category management
  addCategories,
  updateCategory,
  deleteCategory,

  // Colors management
  addColor,
  updateColor,
  deleteColor,

  // Extra Features management
  addExtraFeature,
  updateExtraFeature,
  deleteExtraFeature
} = require('../controllers/device.controller');

// Import middleware
const { protect, authorize } = require('../middleware/auth');
const fileUploadMiddleware = require('../middleware/fileUpload');

// Apply authentication to all routes
router.use(protect);

// ================== DEVICE CRUD ROUTES ==================

/**
 * Device base operations
 * GET    /api/devices                 - Get all devices
 * POST   /api/devices                 - Create new device
 */
router.route('/')
  .get(getDevices)
  .post(authorize('admin', 'institution', 'company_admin', 'staff'), createDevice);

/**
 * Single device operations
 * GET    /api/devices/:id             - Get device by ID
 * PUT    /api/devices/:id             - Update device
 * DELETE /api/devices/:id             - Delete device
 */
router.route('/:id')
  .get(getDevice)
  .put(authorize('admin', 'institution', 'company_admin', 'staff'), updateDevice)
  .delete(authorize('admin', 'institution', 'company_admin'), deleteDevice);

// ================== INPUT MANAGEMENT ROUTES ==================

/**
 * Input collection operations
 * POST   /api/devices/:id/inputs      - Add inputs to device (bulk or single)
 */
router.route('/:id/inputs')
  .post(authorize('admin', 'institution', 'company_admin', 'staff'), addInputs);

/**
 * Individual input operations
 * PUT    /api/devices/:id/inputs/:inputId        - Update specific input
 * DELETE /api/devices/:id/inputs/:inputId        - Delete specific input
 */
router.route('/:id/inputs/:inputId')
  .put(authorize('admin', 'institution', 'company_admin', 'staff'), updateInput)
  .delete(authorize('admin', 'institution', 'company_admin', 'staff'), deleteInput);

/**
 * Input image upload - CRITICAL: File upload middleware applied
 * POST   /api/devices/:id/inputs/:inputId/image  - Upload supporting image for input
 */
router.route('/:id/inputs/:inputId/image')
  .post(
    authorize('admin', 'institution', 'company_admin', 'staff'),
    (req, res, next) => {
      console.log('🔧 Input image upload route hit:', {
        method: req.method,
        path: req.path,
        deviceId: req.params.id,
        inputId: req.params.inputId,
        contentType: req.get('Content-Type'),
        contentLength: req.get('Content-Length')
      });
      next();
    },
    fileUploadMiddleware,
    (req, res, next) => {
      console.log('After file upload middleware:', {
        hasFiles: !!req.files,
        fileKeys: req.files ? Object.keys(req.files) : 'None'
      });
      next();
    },
    uploadInputImage
  );

// ================== OUTPUT MANAGEMENT ROUTES ==================

/**
 * Output collection operations
 * POST   /api/devices/:id/outputs     - Add outputs to device (bulk or single)
 */
router.route('/:id/outputs')
  .post(authorize('admin', 'institution', 'company_admin', 'staff'), addOutputs);

/**
 * Individual output operations
 * PUT    /api/devices/:id/outputs/:outputId      - Update specific output
 * DELETE /api/devices/:id/outputs/:outputId      - Delete specific output
 */
router.route('/:id/outputs/:outputId')
  .put(authorize('admin', 'institution', 'company_admin', 'staff'), updateOutput)
  .delete(authorize('admin', 'institution', 'company_admin', 'staff'), deleteOutput);

/**
 * Output image upload - CRITICAL: File upload middleware applied
 * POST   /api/devices/:id/outputs/:outputId/image - Upload supporting image for output
 */
router.route('/:id/outputs/:outputId/image')
  .post(
    authorize('admin', 'institution', 'company_admin', 'staff'),
    (req, res, next) => {
      console.log('🔧 Output image upload route hit:', {
        method: req.method,
        path: req.path,
        deviceId: req.params.id,
        outputId: req.params.outputId,
        contentType: req.get('Content-Type')
      });
      next();
    },
    fileUploadMiddleware,
    uploadOutputImage
  );

// ================== ACCESSORY MANAGEMENT ROUTES ==================

/**
 * Accessory collection operations
 * POST   /api/devices/:id/accessories - Add accessories to device (bulk or single)
 */
router.route('/:id/accessories')
  .post(authorize('admin', 'institution', 'company_admin', 'staff'), addAccessories);

/**
 * Individual accessory operations
 * PUT    /api/devices/:id/accessories/:accessoryId    - Update specific accessory
 * DELETE /api/devices/:id/accessories/:accessoryId    - Delete specific accessory
 */
router.route('/:id/accessories/:accessoryId')
  .put(authorize('admin', 'institution', 'company_admin', 'staff'), updateAccessory)
  .delete(authorize('admin', 'institution', 'company_admin', 'staff'), deleteAccessory);

/**
 * Accessory image upload - CRITICAL: File upload middleware applied
 * POST   /api/devices/:id/accessories/:accessoryId/image - Upload image for accessory
 */
router.route('/:id/accessories/:accessoryId/image')
  .post(
    authorize('admin', 'institution', 'company_admin', 'staff'),
    (req, res, next) => {
      console.log('🔧 Accessory image upload route hit:', {
        method: req.method,
        path: req.path,
        deviceId: req.params.id,
        accessoryId: req.params.accessoryId,
        contentType: req.get('Content-Type')
      });
      next();
    },
    fileUploadMiddleware,
    uploadAccessoryImage
  );

// ================== CATEGORY MANAGEMENT ROUTES ==================

/**
 * Category collection operations
 * POST   /api/devices/:id/categories  - Add categories to device (bulk or single)
 */
router.route('/:id/categories')
  .post(authorize('admin', 'institution', 'company_admin', 'staff'), addCategories);

/**
 * Individual category operations
 * PUT    /api/devices/:id/categories/:categoryId      - Update specific category
 * DELETE /api/devices/:id/categories/:categoryId      - Delete specific category
 */
router.route('/:id/categories/:categoryId')
  .put(authorize('admin', 'institution', 'company_admin', 'staff'), updateCategory)
  .delete(authorize('admin', 'institution', 'company_admin', 'staff'), deleteCategory);

// ================== COLORS MANAGEMENT ROUTES ==================

/**
 * Colors collection operations
 * POST   /api/devices/:id/colors  - Add color to device
 */
router.route('/:id/colors')
  .post(authorize('admin', 'institution', 'company_admin', 'staff'), addColor);

/**
 * Individual color operations
 * PUT    /api/devices/:id/colors/:colorId      - Update specific color
 * DELETE /api/devices/:id/colors/:colorId      - Delete specific color
 */
router.route('/:id/colors/:colorId')
  .put(authorize('admin', 'institution', 'company_admin', 'staff'), updateColor)
  .delete(authorize('admin', 'institution', 'company_admin', 'staff'), deleteColor);

// ================== EXTRA FEATURES MANAGEMENT ROUTES ==================

/**
 * Extra features collection operations
 * POST   /api/devices/:id/extra-features  - Add extra feature to device
 */
router.route('/:id/extra-features')
  .post(authorize('admin', 'institution', 'company_admin', 'staff'), addExtraFeature);

/**
 * Individual extra feature operations
 * PUT    /api/devices/:id/extra-features/:featureId      - Update specific feature
 * DELETE /api/devices/:id/extra-features/:featureId      - Delete specific feature
 */
router.route('/:id/extra-features/:featureId')
  .put(authorize('admin', 'institution', 'company_admin', 'staff'), updateExtraFeature)
  .delete(authorize('admin', 'institution', 'company_admin', 'staff'), deleteExtraFeature);

// ================== DEBUG ROUTES (Development Only) ==================
if (process.env.NODE_ENV === 'development') {
  /**
   * Test file upload functionality
   * POST /api/devices/:id/test-upload - Test file upload endpoint
   */
  router.post('/:id/test-upload',
    authorize('admin', 'institution', 'company_admin', 'staff'),
    (req, res, next) => {
      console.log('🧪 Test upload route hit');
      next();
    },
    fileUploadMiddleware,
    (req, res) => {
      console.log('🧪 Test upload - After file middleware:', {
        hasFiles: !!req.files,
        fileKeys: req.files ? Object.keys(req.files) : 'None',
        bodyKeys: Object.keys(req.body || {}),
        files: req.files
      });

      res.json({
        success: true,
        message: 'Test upload endpoint working',
        hasFiles: !!req.files,
        fileKeys: req.files ? Object.keys(req.files) : [],
        bodyKeys: Object.keys(req.body || {}),
        middleware: 'fileUploadMiddleware applied successfully'
      });
    }
  );

  /**
   * Debug device file info
   * GET /api/devices/:id/debug-files - Get file info for device
   */
  router.get('/:id/debug-files',
    authorize('admin', 'institution', 'company_admin', 'staff'),
    async (req, res) => {
      try {
        const Device = require('../models/device.model');
        const device = await Device.findById(req.params.id);
        
        if (!device) {
          return res.status(404).json({
            success: false,
            message: 'Device not found'
          });
        }

        const fileInfo = {
          deviceId: device._id,
          deviceName: device.name,
          inputs: [],
          outputs: [],
          accessories: []
        };

        // Check input files
        if (device.inputMeasurements) {
          device.inputMeasurements.forEach(input => {
            if (input.supportingImage) {
              fileInfo.inputs.push({
                inputId: input._id,
                inputName: input.name,
                imagePath: input.supportingImage,
                filename: input.supportingImage.split('/').pop()
              });
            }
          });
        }

        // Check output files
        if (device.outputMeasurements) {
          device.outputMeasurements.forEach(output => {
            if (output.supportingImage) {
              fileInfo.outputs.push({
                outputId: output._id,
                outputName: output.name,
                imagePath: output.supportingImage,
                filename: output.supportingImage.split('/').pop()
              });
            }
          });
        }

        // Check accessory files
        if (device.accessories) {
          device.accessories.forEach(accessory => {
            if (accessory.image) {
              fileInfo.accessories.push({
                accessoryId: accessory._id,
                accessoryName: accessory.name,
                imagePath: accessory.image,
                filename: accessory.image.split('/').pop()
              });
            }
          });
        }

        res.json({
          success: true,
          data: fileInfo
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          message: 'Error fetching device file info',
          error: error.message
        });
      }
    }
  );
}

// ================== PARAMETER VALIDATION MIDDLEWARE ==================

/**
 * Validate MongoDB ObjectId parameters
 */
router.param('id', (req, res, next, id) => {
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid device ID format'
    });
  }
  next();
});

router.param('inputId', (req, res, next, inputId) => {
  if (!inputId.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid input ID format'
    });
  }
  next();
});

router.param('outputId', (req, res, next, outputId) => {
  if (!outputId.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid output ID format'
    });
  }
  next();
});

router.param('accessoryId', (req, res, next, accessoryId) => {
  if (!accessoryId.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid accessory ID format'
    });
  }
  next();
});

router.param('categoryId', (req, res, next, categoryId) => {
  if (!categoryId.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid category ID format'
    });
  }
  next();
});

router.param('colorId', (req, res, next, colorId) => {
  if (!colorId.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid color ID format'
    });
  }
  next();
});

router.param('featureId', (req, res, next, featureId) => {
  if (!featureId.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid feature ID format'
    });
  }
  next();
});

// ================== ROUTE SPECIFIC ERROR HANDLING ==================

/**
 * Handle file upload errors specifically for device routes
 */
router.use('/*/image', (error, req, res, next) => {
  console.error(' File upload error in device routes:', error);
  
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      success: false,
      message: 'File too large. Maximum size is 5MB.',
      error: 'FILE_SIZE_LIMIT_EXCEEDED'
    });
  }
  
  if (error.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({
      success: false,
      message: 'Unexpected file field in request.',
      error: 'UNEXPECTED_FILE_FIELD'
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'File upload processing failed.',
    error: 'FILE_UPLOAD_ERROR',
    details: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

// ================== GENERAL ERROR HANDLING MIDDLEWARE ==================

/**
 * Handle 404 errors for device-related routes
 */
router.use('*', (req, res) => {
  console.log(' Device route not found:', {
    method: req.method,
    path: req.originalUrl,
    params: req.params,
    timestamp: new Date().toISOString()
  });
  
  res.status(404).json({
    success: false,
    message: `Device API route ${req.originalUrl} not found`,
    method: req.method,
    availableRoutes: [
      'GET /api/devices',
      'POST /api/devices',
      'GET /api/devices/:id',
      'PUT /api/devices/:id',
      'DELETE /api/devices/:id',
      'POST /api/devices/:id/inputs',
      'PUT /api/devices/:id/inputs/:inputId',
      'DELETE /api/devices/:id/inputs/:inputId',
      'POST /api/devices/:id/inputs/:inputId/image',
      'POST /api/devices/:id/outputs',
      'PUT /api/devices/:id/outputs/:outputId',
      'DELETE /api/devices/:id/outputs/:outputId',
      'POST /api/devices/:id/outputs/:outputId/image',
      'POST /api/devices/:id/accessories',
      'PUT /api/devices/:id/accessories/:accessoryId',
      'DELETE /api/devices/:id/accessories/:accessoryId',
      'POST /api/devices/:id/accessories/:accessoryId/image',
      'POST /api/devices/:id/categories',
      'PUT /api/devices/:id/categories/:categoryId',
      'DELETE /api/devices/:id/categories/:categoryId',
      'POST /api/devices/:id/colors',
      'PUT /api/devices/:id/colors/:colorId',
      'DELETE /api/devices/:id/colors/:colorId',
      'POST /api/devices/:id/extra-features',
      'PUT /api/devices/:id/extra-features/:featureId',
      'DELETE /api/devices/:id/extra-features/:featureId'
    ]
  });
});

module.exports = router;