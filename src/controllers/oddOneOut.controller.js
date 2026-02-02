// server/src/controllers/oddOneOut.controller.js
const { OddOneOut } = require('../models/oddOneOut.model');
const path = require('path');
const fs = require('fs');

// Helper function to check permissions
const hasPermission = (user, permission) => {
  if (!user || !user.permissions) return false;
  return user.permissions[permission] === true;
};

const canViewOddOneOuts = (user) => {
  // Admin, teacher and student have full access
  if (user.role === 'admin' || user.role === 'teacher' || user.role === 'student') {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canView') || hasPermission(user, 'canDownload');
};

const canCreateOddOneOuts = (user) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canUpload');
};

const canEditOddOneOut = (user, oddOneOut) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  
  // Worksheet owner can edit their own worksheet
  if (oddOneOut.userId && oddOneOut.userId.toString() === user.id) {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canEdit');
};

const canDeleteOddOneOut = (user, oddOneOut) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  
  // Worksheet owner can delete their own worksheet
  if (oddOneOut.userId && oddOneOut.userId.toString() === user.id) {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canDelete');
};

/**
 * Create a text-only worksheet (JSON endpoint)
 */
const createTextWorksheet = async (req, res) => {
  try {
    const { header, textItems } = req.body;
    const userId = req.user.id;
    const institutionId = req.user.institution || null;
    
    console.log('Creating text worksheet:', {
      header,
      textItems,
      textItemsType: typeof textItems,
      textItemsLength: Array.isArray(textItems) ? textItems.length : 'not array',
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    // Permission check
    if (!canCreateOddOneOuts(req.user)) {
      console.log('Create permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions
      });
      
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

    if (!textItems || !Array.isArray(textItems)) {
      return res.status(400).json({
        status: 'error',
        message: 'Text items are required and must be an array'
      });
    }

    if (textItems.length < 3 || textItems.length > 5) {
      return res.status(400).json({
        status: 'error',
        message: `Must provide between 3 and 5 text items (received ${textItems.length})`
      });
    }

    // Validate text items
    for (let i = 0; i < textItems.length; i++) {
      const item = textItems[i];
      if (!item || typeof item !== 'string' || item.trim() === '') {
        return res.status(400).json({
          status: 'error',
          message: `Text item ${i + 1} must be a non-empty string`
        });
      }
    }

    // Create items array
    const items = textItems.map((text, index) => ({
      type: 'text',
      content: text.trim()
    }));

    console.log('Text items prepared:', items);

    // Create the worksheet
    const oddOneOut = await OddOneOut.create({
      header: header.trim(),
      category: 'word',
      items,
      userId,
      institutionId
    });

    console.log('Text worksheet created successfully:', {
      id: oddOneOut._id,
      header: oddOneOut.header,
      itemCount: oddOneOut.items.length
    });

    res.status(201).json({
      status: 'success',
      data: oddOneOut
    });

  } catch (error) {
    console.error('Error creating text worksheet:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to create text worksheet'
    });
  }
};

/**
 * Create an image-only worksheet (FormData endpoint)
 */
const createImageWorksheet = async (req, res) => {
  try {
    const { header } = req.body;
    const imageFiles = req.files || [];
    const userId = req.user.id;
    const institutionId = req.user.institution || null;
    
    console.log('Creating image worksheet:', {
      header,
      imageFilesCount: imageFiles.length,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      },
      files: imageFiles.map(f => ({ 
        fieldname: f.fieldname,
        originalname: f.originalname, 
        filename: f.filename,
        size: f.size, 
        mimetype: f.mimetype,
        path: f.path
      }))
    });

    // Permission check
    if (!canCreateOddOneOuts(req.user)) {
      console.log('Create permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions
      });
      
      // Clean up uploaded files
      imageFiles.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
          console.log('Cleaned up file:', file.path);
        }
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to create worksheets'
      });
    }

    // Validate required fields
    if (!header || header.trim() === '') {
      // Clean up uploaded files
      imageFiles.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
          console.log('Cleaned up file:', file.path);
        }
      });
      
      return res.status(400).json({
        status: 'error',
        message: 'Header is required'
      });
    }

    if (!imageFiles || imageFiles.length < 3 || imageFiles.length > 5) {
      // Clean up uploaded files
      imageFiles.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
          console.log('Cleaned up file:', file.path);
        }
      });
      
      return res.status(400).json({
        status: 'error',
        message: `Must provide between 3 and 5 image files (received ${imageFiles.length})`
      });
    }

    // Validate file types (double-check even though multer should have filtered)
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    for (const file of imageFiles) {
      if (!allowedTypes.includes(file.mimetype)) {
        // Clean up all uploaded files
        imageFiles.forEach(f => {
          if (fs.existsSync(f.path)) {
            fs.unlinkSync(f.path);
            console.log('Cleaned up file:', f.path);
          }
        });
        
        return res.status(400).json({
          status: 'error',
          message: `Invalid file type: ${file.mimetype}. Only JPEG, PNG, and WebP are allowed.`
        });
      }
    }

    // Create items array with the filename (not full path)
    const items = imageFiles.map((file, index) => ({
      type: 'image',
      content: `/uploads/${file.filename}` // Store as web-accessible path
    }));

    console.log('Image items prepared:', items);

    // Create the worksheet
    const oddOneOut = await OddOneOut.create({
      header: header.trim(),
      category: 'images',
      items,
      userId,
      institutionId
    });

    console.log('Image worksheet created successfully:', {
      id: oddOneOut._id,
      header: oddOneOut.header,
      itemCount: oddOneOut.items.length
    });

    res.status(201).json({
      status: 'success',
      data: oddOneOut
    });

  } catch (error) {
    console.error('Error creating image worksheet:', error);
    
    // Clean up uploaded files if there was an error
    if (req.files && req.files.length > 0) {
      console.log('Cleaning up uploaded files due to error');
      req.files.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
          console.log(`Deleted: ${file.path}`);
        }
      });
    }
    
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to create image worksheet'
    });
  }
};

/**
 * Update an image-only worksheet (FormData endpoint)
 */
const updateImageWorksheet = async (req, res) => {
  try {
    const { id } = req.params;
    const { header } = req.body;
    const imageFiles = req.files || [];
    const userId = req.user.id;

    console.log('Updating image worksheet:', { 
      id, 
      header, 
      imageFilesCount: imageFiles.length,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      },
      files: imageFiles.map(f => ({ 
        filename: f.filename,
        path: f.path
      }))
    });

    // Find the worksheet
    const oddOneOut = await OddOneOut.findById(id);

    if (!oddOneOut) {
      // Clean up uploaded files
      imageFiles.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
          console.log('Cleaned up file:', file.path);
        }
      });
      
      return res.status(404).json({
        status: 'error',
        message: 'Worksheet not found'
      });
    }

    // Permission check
    if (!canEditOddOneOut(req.user, oddOneOut)) {
      console.log('Edit permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions,
        worksheetOwnerId: oddOneOut.userId?.toString()
      });
      
      // Clean up uploaded files
      imageFiles.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
          console.log('Cleaned up file:', file.path);
        }
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to modify this worksheet'
      });
    }

    const updateData = {};
    
    if (header && header.trim() !== '') {
      updateData.header = header.trim();
    }

    if (imageFiles.length > 0) {
      if (imageFiles.length < 3 || imageFiles.length > 5) {
        // Clean up uploaded files
        imageFiles.forEach(file => {
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
            console.log('Cleaned up file:', file.path);
          }
        });
        
        return res.status(400).json({
          status: 'error',
          message: 'Must provide between 3 and 5 image files'
        });
      }
      
      // Delete old image files
      const uploadsDir = path.join(__dirname, '../../uploads');
      oddOneOut.items.forEach(item => {
        if (item.type === 'image') {
          const oldImagePath = path.join(uploadsDir, path.basename(item.content));
          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
            console.log(`Deleted old image: ${oldImagePath}`);
          }
        }
      });
      
      updateData.items = imageFiles.map(file => ({
        type: 'image',
        content: `/uploads/${file.filename}`
      }));
      updateData.category = 'images';
    }

    const updatedWorksheet = await OddOneOut.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    console.log('Image worksheet updated successfully:', updatedWorksheet._id);

    res.status(200).json({
      status: 'success',
      data: updatedWorksheet
    });
  } catch (error) {
    console.error('Error updating image worksheet:', error);
    
    // Clean up uploaded files if there was an error
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
          console.log(`Deleted: ${file.path}`);
        }
      });
    }
    
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to update image worksheet'
    });
  }
};

/**
 * Update a text-only worksheet (JSON endpoint)
 */
const updateTextWorksheet = async (req, res) => {
  try {
    const { id } = req.params;
    const { header, textItems } = req.body;
    const userId = req.user.id;

    console.log('Updating text worksheet:', { 
      id, 
      header, 
      textItems,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    // Find the worksheet
    const oddOneOut = await OddOneOut.findById(id);

    if (!oddOneOut) {
      return res.status(404).json({
        status: 'error',
        message: 'Worksheet not found'
      });
    }

    // Permission check
    if (!canEditOddOneOut(req.user, oddOneOut)) {
      console.log('Edit permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions,
        worksheetOwnerId: oddOneOut.userId?.toString()
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to modify this worksheet'
      });
    }

    const updateData = {};
    
    if (header && header.trim() !== '') {
      updateData.header = header.trim();
    }

    if (textItems && Array.isArray(textItems) && textItems.length > 0) {
      if (textItems.length < 3 || textItems.length > 5) {
        return res.status(400).json({
          status: 'error',
          message: 'Must provide between 3 and 5 text items'
        });
      }
      
      // Validate text items
      for (let i = 0; i < textItems.length; i++) {
        const item = textItems[i];
        if (!item || typeof item !== 'string' || item.trim() === '') {
          return res.status(400).json({
            status: 'error',
            message: `Text item ${i + 1} must be a non-empty string`
          });
        }
      }
      
      updateData.items = textItems.map(text => ({
        type: 'text',
        content: text.trim()
      }));
      updateData.category = 'word';
    }

    const updatedWorksheet = await OddOneOut.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    console.log('Text worksheet updated successfully:', updatedWorksheet._id);

    res.status(200).json({
      status: 'success',
      data: updatedWorksheet
    });
  } catch (error) {
    console.error('Error updating text worksheet:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to update text worksheet'
    });
  }
};

/**
 * Get all odd one out worksheets - visible to all users with view permissions
 */
const getOddOneOuts = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const category = req.query.category;
    const skip = (page - 1) * limit;

    console.log('Fetching worksheets:', { 
      userId, 
      category, 
      page, 
      limit,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    // Permission check
    if (!canViewOddOneOuts(req.user)) {
      console.log('View permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view worksheets'
      });
    }

    // Build query filter - show ALL worksheets to users with view permissions
    const filter = {}; // Empty filter shows all worksheets

    if (category && ['word', 'images'].includes(category)) {
      filter.category = category;
    }

    const totalWorksheets = await OddOneOut.countDocuments(filter);
    
    const oddOneOuts = await OddOneOut.find(filter)
      .populate('userId', 'name email') // Include creator info
      .select('header category items userId createdAt updatedAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    console.log('Retrieved worksheets:', oddOneOuts.length);

    const worksheetsWithCount = oddOneOuts.map(worksheet => ({
      ...worksheet.toObject(),
      itemCount: worksheet.items.length
    }));

    res.status(200).json({
      status: 'success',
      data: {
        oddOneOuts: worksheetsWithCount,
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
    console.error('Error fetching worksheets:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch worksheets'
    });
  }
};

/**
 * Get a single odd one out worksheet by ID
 */
const getOddOneOutById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    console.log('Fetching single worksheet:', {
      id,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    // Permission check
    if (!canViewOddOneOuts(req.user)) {
      console.log('View permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view worksheets'
      });
    }

    const oddOneOut = await OddOneOut.findOne({
      _id: id,
      $or: [
        { userId },
        { institutionId: req.user.institution }
      ]
    });

    if (!oddOneOut) {
      return res.status(404).json({
        status: 'error',
        message: 'Worksheet not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: oddOneOut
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
 * Delete an odd one out worksheet
 */
const deleteOddOneOut = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    console.log('Deleting worksheet:', {
      id,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    const oddOneOut = await OddOneOut.findById(id);

    if (!oddOneOut) {
      return res.status(404).json({
        status: 'error',
        message: 'Worksheet not found'
      });
    }

    // Permission check
    if (!canDeleteOddOneOut(req.user, oddOneOut)) {
      console.log('Delete permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions,
        worksheetOwnerId: oddOneOut.userId?.toString()
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to delete this worksheet'
      });
    }

    // Delete associated image files
    oddOneOut.items.forEach(item => {
      if (item.type === 'image') {
        const imagePath = path.join(__dirname, '../../uploads', path.basename(item.content));
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
          console.log(`Deleted image: ${imagePath}`);
        }
      }
    });

    await OddOneOut.findByIdAndDelete(id);

    console.log('Worksheet deleted successfully:', id);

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
  createTextWorksheet,
  createImageWorksheet,
  updateTextWorksheet,
  updateImageWorksheet,
  getOddOneOuts,
  getOddOneOutById,
  deleteOddOneOut
};