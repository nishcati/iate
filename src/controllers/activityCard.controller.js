// server/src/controllers/activityCard.controller.js
const { ActivityCard } = require('../models/activityCard.model');
const path = require('path');
const fs = require('fs');

// Helper function to check permissions
const hasPermission = (user, permission) => {
  if (!user || !user.permissions) return false;
  return user.permissions[permission] === true;
};

const canViewActivityCards = (user) => {
  // Admin, teacher and student have full access
  if (user.role === 'admin' || user.role === 'teacher' || user.role === 'student') {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canView') || hasPermission(user, 'canDownload');
};

const canCreateActivityCards = (user) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canUpload');
};

const canEditActivityCard = (user, activityCard) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  
  // Activity card owner can edit their own card
  if (activityCard.userId && activityCard.userId.toString() === user.id) {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canEdit');
};

const canDeleteActivityCard = (user, activityCard) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  
  // Activity card owner can delete their own card
  if (activityCard.userId && activityCard.userId.toString() === user.id) {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canDelete');
};

/**
 * Create a new activity card
 */
const createActivityCard = async (req, res) => {
  try {
    const { heading } = req.body;
    const userId = req.user.id;
    const institutionId = req.user.institution || null;
    const imageFile = req.file;

    console.log('Creating activity card:', {
      heading,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      },
      hasImageFile: !!imageFile,
      imageFile: imageFile ? {
        filename: imageFile.filename,
        size: imageFile.size,
        mimetype: imageFile.mimetype
      } : null
    });

    // Permission check
    if (!canCreateActivityCards(req.user)) {
      console.log('Create permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions
      });
      
      // Clean up uploaded file
      if (imageFile && imageFile.filename) {
        const filePath = path.join(__dirname, '../../uploads', imageFile.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log('Cleaned up file:', filePath);
        }
      }
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to create activity cards'
      });
    }

    if (!imageFile) {
      return res.status(400).json({
        status: 'error',
        message: 'Image file is required'
      });
    }

    if (!heading || heading.trim() === '') {
      // Clean up uploaded file
      if (imageFile && imageFile.filename) {
        const filePath = path.join(__dirname, '../../uploads', imageFile.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log('Cleaned up file:', filePath);
        }
      }
      
      return res.status(400).json({
        status: 'error',
        message: 'Heading is required'
      });
    }

    const activityCard = await ActivityCard.create({
      heading: heading.trim(),
      imageUrl: `/uploads/${imageFile.filename}`,
      userId,
      institutionId
    });

    console.log('Activity card created successfully:', {
      id: activityCard._id,
      heading: activityCard.heading,
      imageUrl: activityCard.imageUrl
    });

    res.status(201).json({
      status: 'success',
      data: activityCard
    });
  } catch (error) {
    console.error('Error creating activity card:', error);
    
    // If there was an error and a file was uploaded, clean it up
    if (req.file && req.file.filename) {
      const filePath = path.join(__dirname, '../../uploads', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log('Cleaned up file after error:', filePath);
      }
    }
    
    res.status(500).json({
      status: 'error',
      message: 'Failed to create activity card'
    });
  }
};

/**
 * Get all activity cards - visible to all users with view permissions
 */
const getActivityCards = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    console.log('Fetching activity cards:', {
      userId, 
      page, 
      limit,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    // Permission check
    if (!canViewActivityCards(req.user)) {
      console.log('View permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view activity cards'
      });
    }

    // Build query filter - show ALL activity cards to users with view permissions
    const filter = {}; // Empty filter shows all activity cards
    
    const totalCards = await ActivityCard.countDocuments(filter);
    const activityCards = await ActivityCard.find(filter)
      .populate('userId', 'name email') // Include creator info
      .select('heading imageUrl userId createdAt updatedAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    console.log('Retrieved activity cards:', activityCards.length);

    res.status(200).json({
      status: 'success',
      data: {
        activityCards,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCards / limit),
          totalItems: totalCards,
          itemsPerPage: limit
        }
      }
    });
  } catch (error) {
    console.error('Error fetching activity cards:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch activity cards'
    });
  }
};

/**
 * Get a single activity card by ID
 */
const getActivityCardById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    console.log('Fetching single activity card:', {
      id,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    // Permission check
    if (!canViewActivityCards(req.user)) {
      console.log('View permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view activity cards'
      });
    }

    const activityCard = await ActivityCard.findOne({
      _id: id,
      $or: [
        { userId },
        { institutionId: req.user.institution }
      ]
    });

    if (!activityCard) {
      return res.status(404).json({
        status: 'error',
        message: 'Activity card not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: activityCard
    });
  } catch (error) {
    console.error('Error fetching activity card:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch activity card'
    });
  }
};

/**
 * Update an activity card
 */
const updateActivityCard = async (req, res) => {
  try {
    const { id } = req.params;
    const { heading } = req.body;
    const userId = req.user.id;
    const imageFile = req.file;

    console.log('Updating activity card:', { 
      id, 
      heading, 
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      },
      hasImageFile: !!imageFile
    });

    // Find the activity card
    const activityCard = await ActivityCard.findById(id);

    if (!activityCard) {
      // Clean up uploaded file if card not found
      if (imageFile && imageFile.filename) {
        const filePath = path.join(__dirname, '../../uploads', imageFile.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log('Cleaned up file:', filePath);
        }
      }
      
      return res.status(404).json({
        status: 'error',
        message: 'Activity card not found'
      });
    }

    // Permission check
    if (!canEditActivityCard(req.user, activityCard)) {
      console.log('Edit permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions,
        activityCardOwnerId: activityCard.userId?.toString()
      });
      
      // Clean up uploaded file if permission denied
      if (imageFile && imageFile.filename) {
        const filePath = path.join(__dirname, '../../uploads', imageFile.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log('Cleaned up file:', filePath);
        }
      }
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to modify this activity card'
      });
    }

    // Prepare update data
    const updateData = {};
    
    if (heading && heading.trim() !== '') {
      updateData.heading = heading.trim();
    }

    if (imageFile) {
      // Delete old image file
      const oldImagePath = path.join(__dirname, '../../uploads', path.basename(activityCard.imageUrl));
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
        console.log('Deleted old image:', oldImagePath);
      }
      
      updateData.imageUrl = `/uploads/${imageFile.filename}`;
    }

    // Update the activity card
    const updatedCard = await ActivityCard.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    console.log('Activity card updated successfully:', updatedCard._id);

    res.status(200).json({
      status: 'success',
      data: updatedCard
    });
  } catch (error) {
    console.error('Error updating activity card:', error);
    
    // Clean up uploaded file if there was an error
    if (req.file && req.file.filename) {
      const filePath = path.join(__dirname, '../../uploads', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log('Cleaned up file after error:', filePath);
      }
    }
    
    res.status(500).json({
      status: 'error',
      message: 'Failed to update activity card'
    });
  }
};

/**
 * Delete an activity card
 */
const deleteActivityCard = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    console.log('Deleting activity card:', {
      id,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    const activityCard = await ActivityCard.findById(id);

    if (!activityCard) {
      return res.status(404).json({
        status: 'error',
        message: 'Activity card not found'
      });
    }

    // Permission check
    if (!canDeleteActivityCard(req.user, activityCard)) {
      console.log('Delete permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions,
        activityCardOwnerId: activityCard.userId?.toString()
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to delete this activity card'
      });
    }

    // Delete the image file
    const imagePath = path.join(__dirname, '../../uploads', path.basename(activityCard.imageUrl));
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
      console.log('Deleted image file:', imagePath);
    }

    // Delete the activity card from database
    await ActivityCard.findByIdAndDelete(id);

    console.log('Activity card deleted successfully:', id);

    res.status(200).json({
      status: 'success',
      message: 'Activity card deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting activity card:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete activity card'
    });
  }
};

module.exports = {
  createActivityCard,
  getActivityCards,
  getActivityCardById,
  updateActivityCard,
  deleteActivityCard
};