// server/src/controllers/counting.controller.js
const { Counting } = require('../models/counting.model');
const path = require('path');
const fs = require('fs');

// Helper function to check permissions
const hasPermission = (user, permission) => {
  if (!user || !user.permissions) return false;
  return user.permissions[permission] === true;
};

const canViewCounting = (user) => {
  if (user.role === 'admin' || user.role === 'teacher' || user.role === 'student') {
    return true;
  }
  return hasPermission(user, 'canView') || hasPermission(user, 'canDownload');
};

const canCreateCounting = (user) => {
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  return hasPermission(user, 'canUpload');
};

const canDeleteCounting = (user, worksheet) => {
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  if (worksheet.userId && worksheet.userId.toString() === user.id) {
    return true;
  }
  return hasPermission(user, 'canDelete');
};

/**
 * Create a Counting worksheet
 */
const createCounting = async (req, res) => {
  try {
    const { header, category, items: itemsData } = req.body;
    const userId = req.user.id;
    const institutionId = req.user.institution || null;
    const imageFiles = req.files || [];

    console.log('Creating Counting worksheet:', {
      header,
      category,
      itemsData: itemsData ? JSON.parse(itemsData) : null,
      filesReceived: imageFiles.length,
      user: { id: req.user?.id, role: req.user?.role }
    });

    // Permission check
    if (!canCreateCounting(req.user)) {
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

    if (!category || !['count-and-write', 'count-and-match'].includes(category)) {
      imageFiles.forEach(file => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
      return res.status(400).json({
        status: 'error',
        message: 'Valid category is required (count-and-write or count-and-match)'
      });
    }

    // Parse items data
    let items;
    try {
      items = JSON.parse(itemsData);
    } catch (error) {
      imageFiles.forEach(file => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
      return res.status(400).json({
        status: 'error',
        message: 'Items data must be valid JSON'
      });
    }

    // Validate items
    if (!Array.isArray(items) || items.length < 3 || items.length > 10) {
      imageFiles.forEach(file => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
      return res.status(400).json({
        status: 'error',
        message: 'Must provide between 3 and 10 items'
      });
    }

    // Validate image count matches items count
    if (imageFiles.length !== items.length) {
      imageFiles.forEach(file => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
      return res.status(400).json({
        status: 'error',
        message: `Number of images (${imageFiles.length}) must match number of items (${items.length})`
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

    // Build items array with image paths
    const processedItems = items.map((item, index) => ({
      image: `/uploads/${imageFiles[index].filename}`,
      label: item.label,
      correctCount: parseInt(item.correctCount)
    }));

    // Create the worksheet
    const counting = await Counting.create({
      header: header.trim(),
      category,
      items: processedItems,
      userId,
      institutionId
    });

    console.log('Counting worksheet created:', counting._id);

    res.status(201).json({
      status: 'success',
      data: counting
    });

  } catch (error) {
    console.error('Error creating Counting worksheet:', error);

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
 * Get all Counting worksheets
 */
const getCounting = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const category = req.query.category;
    const skip = (page - 1) * limit;

    console.log('Fetching Counting worksheets:', { userId, page, limit, category });

    // Permission check
    if (!canViewCounting(req.user)) {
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
      Counting.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Counting.countDocuments(query)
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
    console.error('Error fetching Counting worksheets:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch worksheets'
    });
  }
};

/**
 * Get a single Counting worksheet by ID
 */
const getCountingById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    console.log('Fetching Counting worksheet:', { id, userId });

    // Permission check
    if (!canViewCounting(req.user)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view worksheets'
      });
    }

    const worksheet = await Counting.findOne({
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
 * Delete a Counting worksheet
 */
const deleteCounting = async (req, res) => {
  try {
    const { id } = req.params;

    console.log('Deleting Counting worksheet:', { id });

    const worksheet = await Counting.findById(id);

    if (!worksheet) {
      return res.status(404).json({
        status: 'error',
        message: 'Worksheet not found'
      });
    }

    // Permission check
    if (!canDeleteCounting(req.user, worksheet)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to delete this worksheet'
      });
    }

    // Delete associated image files
    worksheet.items.forEach(item => {
      const fullPath = path.join(__dirname, '../../uploads', path.basename(item.image));
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
        console.log(`Deleted image: ${fullPath}`);
      }
    });

    await Counting.findByIdAndDelete(id);

    console.log('Counting worksheet deleted successfully');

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
  createCounting,
  getCounting,
  getCountingById,
  deleteCounting
};
