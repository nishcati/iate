// server/src/controllers/matchTheFollowing.controller.js
const { MatchTheFollowing } = require('../models/matchTheFollowing.model');
const path = require('path');
const fs = require('fs');

// Helper function to check permissions
const hasPermission = (user, permission) => {
  if (!user || !user.permissions) return false;
  return user.permissions[permission] === true;
};

const canViewMatchTheFollowings = (user) => {
  // Admin, teacher and student have full access
  if (user.role === 'admin' || user.role === 'teacher' || user.role === 'student') {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canView') || hasPermission(user, 'canDownload');
};

const canCreateMatchTheFollowings = (user) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canUpload');
};

const canEditMatchTheFollowing = (user, matchTheFollowing) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  
  // Worksheet owner can edit their own worksheet
  if (matchTheFollowing.userId && matchTheFollowing.userId.toString() === user.id) {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canEdit');
};

const canDeleteMatchTheFollowing = (user, matchTheFollowing) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  
  // Worksheet owner can delete their own worksheet
  if (matchTheFollowing.userId && matchTheFollowing.userId.toString() === user.id) {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canDelete');
};

/**
 * Create a new match the following worksheet
 */
const createMatchTheFollowing = async (req, res) => {
  try {
    const { header, category, leftTextItems, rightTextItems } = req.body;
    const userId = req.user.id;
    const institutionId = req.user.institution || null;

    // Handle files properly - req.files can be undefined, an object, or an array
    let leftImageFiles = [];
    let rightImageFiles = [];
    
    console.log('Creating match the following worksheet:', {
      header,
      category,
      leftTextItems: leftTextItems ? JSON.parse(leftTextItems) : null,
      rightTextItems: rightTextItems ? JSON.parse(rightTextItems) : null,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      },
      rawFiles: req.files,
      fileFields: req.files ? Object.keys(req.files) : 'No files'
    });

    // Permission check
    if (!canCreateMatchTheFollowings(req.user)) {
      console.log('Create permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions
      });
      
      // Clean up uploaded files
      if (req.files) {
        const filesToCleanup = [];
        
        if (typeof req.files === 'object' && !Array.isArray(req.files)) {
          if (req.files.leftImages) filesToCleanup.push(...req.files.leftImages);
          if (req.files.rightImages) filesToCleanup.push(...req.files.rightImages);
        } else if (Array.isArray(req.files)) {
          filesToCleanup.push(...req.files);
        }
        
        filesToCleanup.forEach(file => {
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
            console.log('Cleaned up file:', file.path);
          }
        });
      }
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to create worksheets'
      });
    }

    if (req.files) {
      if (typeof req.files === 'object' && !Array.isArray(req.files)) {
        // Using upload.fields() - files are organized by field name
        leftImageFiles = req.files.leftImages || [];
        rightImageFiles = req.files.rightImages || [];
      } else if (Array.isArray(req.files)) {
        // Using upload.array() - need to filter by fieldname
        leftImageFiles = req.files.filter(file => file.fieldname === 'leftImages');
        rightImageFiles = req.files.filter(file => file.fieldname === 'rightImages');
      }
    }

    if (!header || header.trim() === '') {
      return res.status(400).json({
        status: 'error',
        message: 'Header is required'
      });
    }

    const validCategories = ['image-to-image', 'text-to-image', 'image-to-text', 'text-to-text'];
    if (!category || !validCategories.includes(category)) {
      return res.status(400).json({
        status: 'error',
        message: 'Category must be one of: image-to-image, text-to-image, image-to-text, text-to-text'
      });
    }

    let leftItems = [];
    let rightItems = [];

    // Process items based on category
    if (category === 'text-to-text') {
      // Both sides are text
      if (!leftTextItems || !rightTextItems) {
        return res.status(400).json({
          status: 'error',
          message: 'Both left and right text items are required for text-to-text category'
        });
      }

      const parsedLeftItems = JSON.parse(leftTextItems);
      const parsedRightItems = JSON.parse(rightTextItems);

      if (!Array.isArray(parsedLeftItems) || !Array.isArray(parsedRightItems)) {
        return res.status(400).json({
          status: 'error',
          message: 'Left and right items must be arrays'
        });
      }

      if (parsedLeftItems.length !== parsedRightItems.length) {
        return res.status(400).json({
          status: 'error',
          message: 'Left and right items must have the same count'
        });
      }

      if (parsedLeftItems.length < 3 || parsedLeftItems.length > 5) {
        return res.status(400).json({
          status: 'error',
          message: 'Must provide between 3 and 5 items for each side'
        });
      }

      leftItems = parsedLeftItems.map(text => ({
        type: 'text',
        content: text.trim()
      }));

      rightItems = parsedRightItems.map(text => ({
        type: 'text',
        content: text.trim()
      }));

    } else if (category === 'image-to-image') {
      // Both sides are images
      if (leftImageFiles.length < 3 || leftImageFiles.length > 5) {
        return res.status(400).json({
          status: 'error',
          message: 'Must provide between 3 and 5 left images'
        });
      }

      if (rightImageFiles.length < 3 || rightImageFiles.length > 5) {
        return res.status(400).json({
          status: 'error',
          message: 'Must provide between 3 and 5 right images'
        });
      }

      if (leftImageFiles.length !== rightImageFiles.length) {
        return res.status(400).json({
          status: 'error',
          message: 'Left and right images must have the same count'
        });
      }

      leftItems = leftImageFiles.map(file => ({
        type: 'image',
        content: `/uploads/${file.filename}`
      }));

      rightItems = rightImageFiles.map(file => ({
        type: 'image',
        content: `/uploads/${file.filename}`
      }));

    } else if (category === 'text-to-image') {
      // Left side text, right side images
      if (!leftTextItems) {
        return res.status(400).json({
          status: 'error',
          message: 'Left text items are required for text-to-image category'
        });
      }

      if (rightImageFiles.length < 3 || rightImageFiles.length > 5) {
        return res.status(400).json({
          status: 'error',
          message: 'Must provide between 3 and 5 right images'
        });
      }

      const parsedLeftItems = JSON.parse(leftTextItems);
      
      if (parsedLeftItems.length !== rightImageFiles.length) {
        return res.status(400).json({
          status: 'error',
          message: 'Left text items and right images must have the same count'
        });
      }

      leftItems = parsedLeftItems.map(text => ({
        type: 'text',
        content: text.trim()
      }));

      rightItems = rightImageFiles.map(file => ({
        type: 'image',
        content: `/uploads/${file.filename}`
      }));

    } else if (category === 'image-to-text') {
      // Left side images, right side text
      if (!rightTextItems) {
        return res.status(400).json({
          status: 'error',
          message: 'Right text items are required for image-to-text category'
        });
      }

      if (leftImageFiles.length < 3 || leftImageFiles.length > 5) {
        return res.status(400).json({
          status: 'error',
          message: 'Must provide between 3 and 5 left images'
        });
      }

      const parsedRightItems = JSON.parse(rightTextItems);
      
      if (leftImageFiles.length !== parsedRightItems.length) {
        return res.status(400).json({
          status: 'error',
          message: 'Left images and right text items must have the same count'
        });
      }

      leftItems = leftImageFiles.map(file => ({
        type: 'image',
        content: `/uploads/${file.filename}`
      }));

      rightItems = parsedRightItems.map(text => ({
        type: 'text',
        content: text.trim()
      }));
    }

    const matchTheFollowing = await MatchTheFollowing.create({
      header: header.trim(),
      category,
      leftItems,
      rightItems,
      userId,
      institutionId
    });

    console.log('Match the following worksheet created successfully:', {
      id: matchTheFollowing._id,
      header: matchTheFollowing.header,
      category: matchTheFollowing.category
    });

    res.status(201).json({
      status: 'success',
      data: matchTheFollowing
    });
  } catch (error) {
    console.error('Error creating match the following:', error);
   
    // Clean up uploaded files if there was an error
    if (req.files) {
      const filesToCleanup = [];
      
      if (typeof req.files === 'object' && !Array.isArray(req.files)) {
        if (req.files.leftImages) filesToCleanup.push(...req.files.leftImages);
        if (req.files.rightImages) filesToCleanup.push(...req.files.rightImages);
      } else if (Array.isArray(req.files)) {
        filesToCleanup.push(...req.files);
      }
      
      filesToCleanup.forEach(file => {
        const filePath = path.join(__dirname, '../../uploads', file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
    }
    
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to create match the following worksheet'
    });
  }
};

/**
 * Get all match the following worksheets - visible to all users with view permissions
 */
const getMatchTheFollowings = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const category = req.query.category;
    const skip = (page - 1) * limit;

    console.log('Fetching match the followings:', {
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
    if (!canViewMatchTheFollowings(req.user)) {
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

    // Add category filter if provided
    const validCategories = ['image-to-image', 'text-to-image', 'image-to-text', 'text-to-text'];
    if (category && validCategories.includes(category)) {
      filter.category = category;
    }

    const totalWorksheets = await MatchTheFollowing.countDocuments(filter);
    
    const matchTheFollowings = await MatchTheFollowing.find(filter)
      .populate('userId', 'name email') // Include creator info
      .select('header category leftItems rightItems userId createdAt updatedAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    console.log('Retrieved worksheets:', matchTheFollowings.length);

    // Add item count to each worksheet
    const worksheetsWithCount = matchTheFollowings.map(worksheet => ({
      ...worksheet.toObject(),
      leftItemCount: worksheet.leftItems.length,
      rightItemCount: worksheet.rightItems.length
    }));

    res.status(200).json({
      status: 'success',
      data: {
        matchTheFollowings: worksheetsWithCount,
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
    console.error('Error fetching match the followings:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch match the following worksheets'
    });
  }
};

/**
 * Get a single match the following worksheet by ID
 */
const getMatchTheFollowingById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    console.log('Fetching single match the following worksheet:', {
      id,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    // Permission check
    if (!canViewMatchTheFollowings(req.user)) {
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

    const matchTheFollowing = await MatchTheFollowing.findOne({
      _id: id,
      $or: [
        { userId },
        { institutionId: req.user.institution }
      ]
    });

    if (!matchTheFollowing) {
      return res.status(404).json({
        status: 'error',
        message: 'Match the following worksheet not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: matchTheFollowing
    });
  } catch (error) {
    console.error('Error fetching match the following:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch match the following worksheet'
    });
  }
};

/**
 * Update a match the following worksheet
 */
const updateMatchTheFollowing = async (req, res) => {
  try {
    const { id } = req.params;
    const { header, category, leftTextItems, rightTextItems } = req.body;
    const userId = req.user.id;

    console.log('Updating match the following worksheet:', { 
      id, 
      header, 
      category,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    // Find the worksheet
    const matchTheFollowing = await MatchTheFollowing.findById(id);

    if (!matchTheFollowing) {
      return res.status(404).json({
        status: 'error',
        message: 'Match the following worksheet not found'
      });
    }

    // Permission check
    if (!canEditMatchTheFollowing(req.user, matchTheFollowing)) {
      console.log('Edit permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions,
        worksheetOwnerId: matchTheFollowing.userId?.toString()
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to modify this worksheet'
      });
    }

    // Prepare update data
    const updateData = {};
    
    if (header && header.trim() !== '') {
      updateData.header = header.trim();
    }

    // Update the worksheet
    const updatedWorksheet = await MatchTheFollowing.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    console.log('Match the following worksheet updated successfully:', updatedWorksheet._id);

    res.status(200).json({
      status: 'success',
      data: updatedWorksheet
    });
  } catch (error) {
    console.error('Error updating match the following:', error);
    
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to update match the following worksheet'
    });
  }
};

/**
 * Delete a match the following worksheet
 */
const deleteMatchTheFollowing = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    console.log('Deleting match the following worksheet:', {
      id,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    const matchTheFollowing = await MatchTheFollowing.findById(id);

    if (!matchTheFollowing) {
      return res.status(404).json({
        status: 'error',
        message: 'Match the following worksheet not found'
      });
    }

    // Permission check
    if (!canDeleteMatchTheFollowing(req.user, matchTheFollowing)) {
      console.log('Delete permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions,
        worksheetOwnerId: matchTheFollowing.userId?.toString()
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to delete this worksheet'
      });
    }

    // Delete associated image files
    [...matchTheFollowing.leftItems, ...matchTheFollowing.rightItems].forEach(item => {
      if (item.type === 'image') {
        const imagePath = path.join(__dirname, '../../uploads', path.basename(item.content));
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
          console.log(`Deleted image: ${imagePath}`);
        }
      }
    });

    // Delete the worksheet from database
    await MatchTheFollowing.findByIdAndDelete(id);

    console.log('Match the following worksheet deleted successfully:', id);

    res.status(200).json({
      status: 'success',
      message: 'Match the following worksheet deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting match the following:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete match the following worksheet'
    });
  }
};

module.exports = {
  createMatchTheFollowing,
  getMatchTheFollowings,
  getMatchTheFollowingById,
  updateMatchTheFollowing,
  deleteMatchTheFollowing
};