// server/src/controllers/findDifferences.controller.js
const { FindDifferences } = require('../models/findDifferences.model');
const path = require('path');
const fs = require('fs');

// Helper function to check permissions
const hasPermission = (user, permission) => {
  if (!user || !user.permissions) return false;
  return user.permissions[permission] === true;
};

const canViewFindDifferences = (user) => {
  if (user.role === 'admin' || user.role === 'teacher' || user.role === 'student') {
    return true;
  }
  return hasPermission(user, 'canView') || hasPermission(user, 'canDownload');
};

const canCreateFindDifferences = (user) => {
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  return hasPermission(user, 'canUpload');
};

const canDeleteFindDifferences = (user, worksheet) => {
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  if (worksheet.userId && worksheet.userId.toString() === user.id) {
    return true;
  }
  return hasPermission(user, 'canDelete');
};

/**
 * Create a Find the Differences worksheet
 */
const createFindDifferences = async (req, res) => {
  try {
    const { header, numberOfDifferences } = req.body;
    const userId = req.user.id;
    const institutionId = req.user.institution || null;
    const imageFiles = req.files || [];

    console.log('Creating Find the Differences worksheet:', {
      header,
      numberOfDifferences,
      filesReceived: imageFiles.length,
      user: {
        id: req.user?.id,
        role: req.user?.role
      }
    });

    // Permission check
    if (!canCreateFindDifferences(req.user)) {
      imageFiles.forEach(file => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to create worksheets'
      });
    }

    // Validate required fields
    if (!header || header.trim() === '') {
      imageFiles.forEach(file => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
      return res.status(400).json({
        status: 'error',
        message: 'Header is required'
      });
    }

    // Must provide exactly 2 images
    if (!imageFiles || imageFiles.length !== 2) {
      imageFiles.forEach(file => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
      return res.status(400).json({
        status: 'error',
        message: `Must provide exactly 2 image files (received ${imageFiles.length})`
      });
    }

    // Validate file types
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    for (const file of imageFiles) {
      if (!allowedTypes.includes(file.mimetype)) {
        imageFiles.forEach(f => {
          if (fs.existsSync(f.path)) fs.unlinkSync(f.path);
        });
        return res.status(400).json({
          status: 'error',
          message: `Invalid file type: ${file.mimetype}. Only JPEG, PNG, and WebP are allowed.`
        });
      }
    }

    // Create the worksheet
    const findDifferences = await FindDifferences.create({
      header: header.trim(),
      leftImage: `/uploads/${imageFiles[0].filename}`,
      rightImage: `/uploads/${imageFiles[1].filename}`,
      numberOfDifferences: numberOfDifferences ? parseInt(numberOfDifferences) : null,
      userId,
      institutionId
    });

    console.log('Find the Differences worksheet created:', findDifferences._id);

    res.status(201).json({
      status: 'success',
      data: findDifferences
    });

  } catch (error) {
    console.error('Error creating Find the Differences worksheet:', error);

    // Clean up uploaded files
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
          console.log('Cleaned up file:', file.path);
        }
      });
    }

    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to create worksheet'
    });
  }
};

/**
 * Get all Find the Differences worksheets
 */
const getFindDifferences = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    console.log('Fetching Find the Differences worksheets:', { userId, page, limit });

    // Permission check
    if (!canViewFindDifferences(req.user)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view worksheets'
      });
    }

    const query = {
      $or: [
        { userId },
        { institutionId: req.user.institution }
      ]
    };

    const [worksheets, totalWorksheets] = await Promise.all([
      FindDifferences.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      FindDifferences.countDocuments(query)
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        worksheets,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalWorksheets / limit),
          totalItems: totalWorksheets,
          itemsPerPage: limit
        }
      }
    });
  } catch (error) {
    console.error('Error fetching Find the Differences worksheets:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch worksheets'
    });
  }
};

/**
 * Get a single Find the Differences worksheet by ID
 */
const getFindDifferencesById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    console.log('Fetching Find the Differences worksheet:', { id, userId });

    // Permission check
    if (!canViewFindDifferences(req.user)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view worksheets'
      });
    }

    const worksheet = await FindDifferences.findOne({
      _id: id,
      $or: [
        { userId },
        { institutionId: req.user.institution }
      ]
    });

    if (!worksheet) {
      return res.status(404).json({
        status: 'error',
        message: 'Worksheet not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: worksheet
    });
  } catch (error) {
    console.error('Error fetching worksheet:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch worksheet'
    });
  }
};

/**
 * Delete a Find the Differences worksheet
 */
const deleteFindDifferences = async (req, res) => {
  try {
    const { id } = req.params;

    console.log('Deleting Find the Differences worksheet:', { id });

    const worksheet = await FindDifferences.findById(id);

    if (!worksheet) {
      return res.status(404).json({
        status: 'error',
        message: 'Worksheet not found'
      });
    }

    // Permission check
    if (!canDeleteFindDifferences(req.user, worksheet)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to delete this worksheet'
      });
    }

    // Delete associated image files
    [worksheet.leftImage, worksheet.rightImage].forEach(imagePath => {
      const fullPath = path.join(__dirname, '../../uploads', path.basename(imagePath));
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
        console.log(`Deleted image: ${fullPath}`);
      }
    });

    await FindDifferences.findByIdAndDelete(id);

    console.log('Find the Differences worksheet deleted successfully');

    res.status(200).json({
      status: 'success',
      message: 'Worksheet deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting worksheet:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete worksheet'
    });
  }
};

module.exports = {
  createFindDifferences,
  getFindDifferences,
  getFindDifferencesById,
  deleteFindDifferences
};
