// server/src/controllers/sequence.controller.js
const { Sequence } = require('../models/sequence.model');
const path = require('path');
const fs = require('fs');

// Helper function to check permissions
const hasPermission = (user, permission) => {
  if (!user || !user.permissions) return false;
  return user.permissions[permission] === true;
};

const canViewSequence = (user) => {
  if (user.role === 'admin' || user.role === 'teacher' || user.role === 'student') {
    return true;
  }
  return hasPermission(user, 'canView') || hasPermission(user, 'canDownload');
};

const canCreateSequence = (user) => {
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  return hasPermission(user, 'canUpload');
};

const canDeleteSequence = (user, worksheet) => {
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  if (worksheet.userId && worksheet.userId.toString() === user.id) {
    return true;
  }
  return hasPermission(user, 'canDelete');
};

/**
 * Create a text-based Sequence worksheet (JSON endpoint)
 */
const createTextSequence = async (req, res) => {
  try {
    const { header, category, textItems } = req.body;
    const userId = req.user.id;
    const institutionId = req.user.institution || null;

    console.log('Creating text Sequence worksheet:', {
      header,
      category,
      textItems,
      user: { id: req.user?.id, role: req.user?.role }
    });

    // Permission check
    if (!canCreateSequence(req.user)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to create worksheets'
      });
    }

    // Validate required fields
    if (!header || header.trim() === '') {
      return res.status(400).json({
        status: 'error',
        message: 'Header is required'
      });
    }

    if (!category || !['story-sequence', 'size-order', 'process-steps'].includes(category)) {
      return res.status(400).json({
        status: 'error',
        message: 'Valid category is required (story-sequence, size-order, or process-steps)'
      });
    }

    if (!textItems || !Array.isArray(textItems)) {
      return res.status(400).json({
        status: 'error',
        message: 'Text items are required and must be an array'
      });
    }

    if (textItems.length < 3 || textItems.length > 10) {
      return res.status(400).json({
        status: 'error',
        message: `Must provide between 3 and 10 text items (received ${textItems.length})`
      });
    }

    // Validate and build items array
    const items = textItems.map((item, index) => {
      if (!item.text || typeof item.text !== 'string' || item.text.trim() === '') {
        throw new Error(`Text item ${index + 1} must be a non-empty string`);
      }
      if (typeof item.order !== 'number' || item.order < 1) {
        throw new Error(`Text item ${index + 1} must have a valid order (number >= 1)`);
      }
      return {
        type: 'text',
        content: item.text.trim(),
        correctOrder: item.order
      };
    });

    // Create the worksheet
    const sequence = await Sequence.create({
      header: header.trim(),
      category,
      items,
      userId,
      institutionId
    });

    console.log('Text Sequence worksheet created:', sequence._id);

    res.status(201).json({
      status: 'success',
      data: sequence
    });

  } catch (error) {
    console.error('Error creating text Sequence worksheet:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to create worksheet'
    });
  }
};

/**
 * Create an image-based Sequence worksheet (multipart/form-data)
 */
const createImageSequence = async (req, res) => {
  try {
    const { header, category, orders } = req.body;
    const userId = req.user.id;
    const institutionId = req.user.institution || null;
    const imageFiles = req.files || [];

    console.log('Creating image Sequence worksheet:', {
      header,
      category,
      orders,
      filesReceived: imageFiles.length,
      user: { id: req.user?.id, role: req.user?.role }
    });

    // Permission check
    if (!canCreateSequence(req.user)) {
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

    if (!category || !['story-sequence', 'size-order', 'process-steps'].includes(category)) {
      imageFiles.forEach(file => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
      return res.status(400).json({
        status: 'error',
        message: 'Valid category is required'
      });
    }

    if (!imageFiles || imageFiles.length < 3 || imageFiles.length > 10) {
      imageFiles.forEach(file => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
      return res.status(400).json({
        status: 'error',
        message: `Must provide between 3 and 10 image files (received ${imageFiles.length})`
      });
    }

    // Parse orders
    let orderArray;
    try {
      orderArray = JSON.parse(orders);
    } catch (error) {
      imageFiles.forEach(file => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
      return res.status(400).json({
        status: 'error',
        message: 'Orders must be valid JSON array'
      });
    }

    if (!Array.isArray(orderArray) || orderArray.length !== imageFiles.length) {
      imageFiles.forEach(file => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
      return res.status(400).json({
        status: 'error',
        message: 'Orders array must match the number of images'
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

    // Create items array
    const items = imageFiles.map((file, index) => ({
      type: 'image',
      content: `/uploads/${file.filename}`,
      correctOrder: parseInt(orderArray[index])
    }));

    // Create the worksheet
    const sequence = await Sequence.create({
      header: header.trim(),
      category,
      items,
      userId,
      institutionId
    });

    console.log('Image Sequence worksheet created:', sequence._id);

    res.status(201).json({
      status: 'success',
      data: sequence
    });

  } catch (error) {
    console.error('Error creating image Sequence worksheet:', error);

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
 * Get all Sequence worksheets
 */
const getSequence = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const category = req.query.category;
    const skip = (page - 1) * limit;

    console.log('Fetching Sequence worksheets:', { userId, page, limit, category });

    // Permission check
    if (!canViewSequence(req.user)) {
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

    if (category) {
      query.category = category;
    }

    const [worksheets, totalWorksheets] = await Promise.all([
      Sequence.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Sequence.countDocuments(query)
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
        },
        filters: {
          category: category || 'all'
        }
      }
    });
  } catch (error) {
    console.error('Error fetching Sequence worksheets:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch worksheets'
    });
  }
};

/**
 * Get a single Sequence worksheet by ID
 */
const getSequenceById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    console.log('Fetching Sequence worksheet:', { id, userId });

    // Permission check
    if (!canViewSequence(req.user)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view worksheets'
      });
    }

    const worksheet = await Sequence.findOne({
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
 * Delete a Sequence worksheet
 */
const deleteSequence = async (req, res) => {
  try {
    const { id } = req.params;

    console.log('Deleting Sequence worksheet:', { id });

    const worksheet = await Sequence.findById(id);

    if (!worksheet) {
      return res.status(404).json({
        status: 'error',
        message: 'Worksheet not found'
      });
    }

    // Permission check
    if (!canDeleteSequence(req.user, worksheet)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to delete this worksheet'
      });
    }

    // Delete associated image files
    worksheet.items.forEach(item => {
      if (item.type === 'image') {
        const fullPath = path.join(__dirname, '../../uploads', path.basename(item.content));
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
          console.log(`Deleted image: ${fullPath}`);
        }
      }
    });

    await Sequence.findByIdAndDelete(id);

    console.log('Sequence worksheet deleted successfully');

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
  createTextSequence,
  createImageSequence,
  getSequence,
  getSequenceById,
  deleteSequence
};
