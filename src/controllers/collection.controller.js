// server/src/controllers/collection.controller.js
const { Collection } = require('../models/collection.model');
const { Photo } = require('../models/photo.model');
const path = require('path');
const fs = require('fs');

// Helper function to check permissions
const hasPermission = (user, permission) => {
  if (!user || !user.permissions) return false;
  return user.permissions[permission] === true;
};

const canViewCollections = (user) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher' || user.role === 'student' ) {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canView') || hasPermission(user, 'canDownload');
};

const canCreateCollections = (user) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher' ) {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canUpload');
};

const canDeleteCollection = (user, collection) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher' ) {
    return true;
  }
  
  // Collection owner can delete their own collection
  if (collection.userId && collection.userId.toString() === user.id) {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canDelete');
};

/**
 * Create a new collection
 */
const createCollection = async (req, res) => {
  try {
    const { title, description, category } = req.body;
    const userId = req.user.id;

    console.log('📝 Creating collection:', {
      title,
      description,
      category,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    // Permission check
    if (!canCreateCollections(req.user)) {
      console.log('🚫 Create permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to create collections'
      });
    }

    // Validate required fields
    if (!title || title.trim() === '') {
      return res.status(400).json({
        status: 'error',
        message: 'Title is required'
      });
    }

    if (!category || category.trim() === '') {
      return res.status(400).json({
        status: 'error',
        message: 'Category is required'
      });
    }

    // Create the collection (description is optional)
    const collection = await Collection.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      category: category.trim(),
      userId,
      cardCount: 0,
      photoOrder: []
    });

    console.log('✅ Collection created successfully:', {
      id: collection._id,
      title: collection.title,
      category: collection.category
    });

    res.status(201).json({
      status: 'success',
      data: collection
    });

  } catch (error) {
    console.error('❌ Error creating collection:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    res.status(500).json({
      status: 'error',
      message: 'Error creating collection'
    });
  }
};

/**
 * Get all collections for the authenticated user
 */
const getCollections = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const category = req.query.category;
    const skip = (page - 1) * limit;

    console.log('📋 Fetching collections:', {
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
    if (!canViewCollections(req.user)) {
      console.log('🚫 View permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view collections'
      });
    }

    // Build query filter
    const filter = { userId };
    
    if (category && category.trim() !== '') {
      filter.category = category.trim();
    }

    // Get total count for pagination
    const totalCollections = await Collection.countDocuments(filter);

    // Fetch collections with pagination
    const collections = await Collection.find(filter)
      .select('title description category cardCount createdAt updatedAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    console.log('✅ Retrieved collections:', collections.length);

    res.status(200).json({
      status: 'success',
      data: {
        collections,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCollections / limit),
          totalItems: totalCollections,
          itemsPerPage: limit
        },
        filters: {
          category: category || 'all'
        }
      }
    });

  } catch (error) {
    console.error('❌ Error fetching collections:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching collections'
    });
  }
};

/**
 * Get all collections (admin/teacher only)
 */
const getAllCollections = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const category = req.query.category;
    const skip = (page - 1) * limit;

    console.log('📋 Fetching all collections:', {
      category,
      page,
      limit,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    // Only admin and teacher can view all collections
    if (req.user.role !== 'admin' && req.user.role !== 'teacher' && req.user.role !== 'student') {
      console.log('🚫 Admin/Teacher permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view all collections'
      });
    }

    // Build query filter
    const filter = {};
    
    if (category && category.trim() !== '') {
      filter.category = category.trim();
    }

    // Get total count for pagination
    const totalCollections = await Collection.countDocuments(filter);

    // Fetch collections with pagination and populate user info
    const collections = await Collection.find(filter)
      .populate('userId', 'name email')
      .select('title description category cardCount userId createdAt updatedAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    console.log('✅ Retrieved all collections:', collections.length);

    res.status(200).json({
      status: 'success',
      data: {
        collections,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCollections / limit),
          totalItems: totalCollections,
          itemsPerPage: limit
        },
        filters: {
          category: category || 'all'
        }
      }
    });

  } catch (error) {
    console.error('❌ Error fetching all collections:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching all collections'
    });
  }
};

/**
 * Delete a collection and all its photos
 */
const deleteCollection = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    console.log('🗑️ Deleting collection:', {
      id,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    // Find the collection
    const collection = await Collection.findById(id);

    if (!collection) {
      return res.status(404).json({
        status: 'error',
        message: 'Collection not found'
      });
    }

    // Permission check
    if (!canDeleteCollection(req.user, collection)) {
      console.log('🚫 Delete permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions,
        collectionOwnerId: collection.userId?.toString()
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to delete this collection'
      });
    }

    // Find all photos in this collection
    const photos = await Photo.find({ collectionId: id });

    // Delete physical files
    const uploadDir = process.env.FILE_UPLOAD_PATH || path.join(__dirname, '../../uploads');
    
    photos.forEach(photo => {
      if (photo.filename) {
        const filepath = path.join(uploadDir, photo.filename);
        try {
          if (fs.existsSync(filepath)) {
            fs.unlinkSync(filepath);
            console.log('🗑️ Deleted physical file:', filepath);
          }
        } catch (fileError) {
          console.error('❌ Error deleting file:', filepath, fileError);
        }
      }
    });

    // Delete all photos from database
    await Photo.deleteMany({ collectionId: id });
    console.log(`🗑️ Deleted ${photos.length} photos from database`);

    // Delete the collection
    await Collection.findByIdAndDelete(id);

    console.log('✅ Collection deleted successfully:', id);

    res.status(200).json({
      status: 'success',
      message: 'Collection and all associated photos deleted successfully',
      data: {
        deletedPhotos: photos.length
      }
    });

  } catch (error) {
    console.error('❌ Error deleting collection:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error deleting collection'
    });
  }
};

module.exports = {
  createCollection,
  getCollections,
  getAllCollections,
  deleteCollection
};