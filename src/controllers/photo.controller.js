// server/src/controllers/photo.controller.js
const { Collection } = require('../models/collection.model');
const { Photo } = require('../models/photo.model');
const path = require('path');
const fs = require('fs');

// Helper function to check permissions
const hasPermission = (user, permission) => {
  if (!user || !user.permissions) return false;
  return user.permissions[permission] === true;
};

const canViewCollection = (user, collection) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher' || user.role === 'student') {
    return true;
  }
  
  // Collection owner can view their own collection
  if (collection.userId && collection.userId.toString() === user.id) {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canView') || hasPermission(user, 'canDownload');
};

const canUploadToCollection = (user, collection) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher' ) {
    return true;
  }
  
  // Collection owner can upload to their own collection
  if (collection.userId && collection.userId.toString() === user.id) {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canUpload');
};

const canDeleteFromCollection = (user, collection) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  
  // Collection owner can delete from their own collection
  if (collection.userId && collection.userId.toString() === user.id) {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canDelete');
};

const addPhoto = async (req, res) => {
  try {
    const collectionId = req.params.id;
    const { title, description } = req.body;
    
    console.log('📤 Upload request received:', {
      collectionId,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      },
      hasFiles: !!req.files,
      fileKeys: req.files ? Object.keys(req.files) : [],
      title,
      description
    });

    // Check for uploaded file
    if (!req.files || !req.files.photo) {
      return res.status(400).json({
        status: 'error',
        message: 'No photo uploaded'
      });
    }

    const photoFile = req.files.photo;
    console.log('File details:', {
      name: photoFile.name,
      size: photoFile.size,
      mimetype: photoFile.mimetype
    });

    // File validation
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!allowedTypes.includes(photoFile.mimetype)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid file type. Only JPEG, PNG, and WebP are allowed.'
      });
    }

    // File size validation (5MB + 200KB buffer for file system overhead)
    const maxSize = (5 * 1024 * 1024) + (200 * 1024); // 5.2MB
    if (photoFile.size > maxSize) {
      return res.status(400).json({
        status: 'error',
        message: 'File size too large. Maximum size is 5MB.'
      });
    }

    // Collection validation
    const collection = await Collection.findById(collectionId);
    if (!collection) {
      return res.status(404).json({
        status: 'error',
        message: 'Collection not found'
      });
    }

    // UPDATED: Permission check using JWT permissions
    if (!canUploadToCollection(req.user, collection)) {
      console.log(' Upload permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions,
        collectionOwnerId: collection.userId?.toString()
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to add photos to this collection'
      });
    }

    // Generate unique filename with proper extension
    const fileExtension = path.extname(photoFile.name).toLowerCase();
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const filename = uniqueSuffix + fileExtension;
    
    // Ensure upload directory exists
    const uploadDir = process.env.FILE_UPLOAD_PATH || path.join(__dirname, '../../uploads');
    const filepath = path.join(uploadDir, filename);

    console.log('Save paths:', {
      uploadDir,
      filename,
      fullPath: filepath
    });

    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
      console.log('Created upload directory:', uploadDir);
    }

    // Move file with proper error handling
    try {
      await new Promise((resolve, reject) => {
        photoFile.mv(filepath, (err) => {
          if (err) {
            console.error(' File move error:', err);
            reject(err);
          } else {
            console.log('File saved successfully:', filepath);
            resolve();
          }
        });
      });

      // Verify file was actually saved
      if (!fs.existsSync(filepath)) {
        throw new Error('File was not saved properly');
      }

      const fileStats = fs.statSync(filepath);
      console.log(' File verification:', {
        exists: true,
        size: fileStats.size,
        savedPath: filepath
      });

    } catch (moveError) {
      console.error(' Failed to save file:', moveError);
      return res.status(500).json({
        status: 'error',
        message: 'Failed to save uploaded file'
      });
    }

    // Create photo record with correct URL format
    const photoUrl = `/uploads/${filename}`;
    console.log(' Photo URL will be:', photoUrl);

    const photo = await Photo.create({
      collectionId,
      title: title || photoFile.name.replace(/\.[^/.]+$/, '') || 'Untitled',
      description: description || '',
      url: photoUrl,
      filename: filename,
      originalName: photoFile.name,
      fileSize: photoFile.size,
      mimeType: photoFile.mimetype
    });

    console.log('Photo created in database:', {
      id: photo._id,
      url: photo.url,
      title: photo.title
    });

    // Update collection card count
    await Collection.findByIdAndUpdate(collectionId, {
      $inc: { cardCount: 1 }
    });

    res.status(201).json({
      status: 'success',
      data: photo
    });

  } catch (error) {
    console.error(' Error adding photo:', error);
    
    // Clean up file if database operation failed
    if (req.files && req.files.photo) {
      try {
        const uploadDir = process.env.FILE_UPLOAD_PATH || path.join(__dirname, '../../uploads');
        const fileExtension = path.extname(req.files.photo.name);
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const filename = uniqueSuffix + fileExtension;
        const filepath = path.join(uploadDir, filename);
        
        if (fs.existsSync(filepath)) {
          fs.unlinkSync(filepath);
          console.log('🧹 Cleaned up file after error:', filepath);
        }
      } catch (cleanupError) {
        console.error(' File cleanup error:', cleanupError);
      }
    }

    res.status(500).json({
      status: 'error',
      message: 'Error adding photo to collection'
    });
  }
};

const getPhotos = async (req, res) => {
  try {
    console.log(' Fetching photos for collection:', {
      collectionId: req.params.id,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });
        
    const { id } = req.params;

    const collection = await Collection.findById(id);
    if (!collection) {
      return res.status(404).json({
        status: 'error',
        message: 'Collection not found'
      });
    }

    // UPDATED: Permission check using JWT permissions
    if (!canViewCollection(req.user, collection)) {
      console.log(' View permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions,
        collectionOwnerId: collection.userId?.toString()
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view this collection'
      });
    }

    console.log('Permission check passed for user:', req.user?.id);

    // Get photos with proper URL verification
    let photos = await Photo.find({ collectionId: id });
    console.log(` Found ${photos.length} photos in database`);

    // Verify that image files actually exist and log issues
    const verifiedPhotos = photos.map(photo => {
      const uploadDir = process.env.FILE_UPLOAD_PATH || path.join(__dirname, '../../uploads');
      const fullPath = path.join(uploadDir, photo.filename || '');
      const exists = fs.existsSync(fullPath);
      
      if (!exists) {
        console.warn(`⚠️ Missing file for photo ${photo._id}: ${fullPath}`);
      } else {
        console.log(`Verified file exists: ${photo.url}`);
      }
      
      return {
        ...photo.toObject(),
        fileExists: exists
      };
    });

    // Sort photos according to saved order
    if (Array.isArray(collection.photoOrder) && collection.photoOrder.length > 0) {
      const photosMap = new Map(verifiedPhotos.map(photo => [photo._id.toString(), photo]));
      const orderedPhotos = [];

      collection.photoOrder.forEach(photoId => {
        const photo = photosMap.get(photoId.toString());
        if (photo) {
          orderedPhotos.push(photo);
          photosMap.delete(photoId.toString());
        }
      });

      orderedPhotos.push(...Array.from(photosMap.values()));
      photos = orderedPhotos;
    } else {
      photos = verifiedPhotos;
    }

    console.log('Response structure:', {
      collectionTitle: collection.title,
      photoCount: photos.length,
      samplePhotoUrls: photos.slice(0, 3).map(p => p.url)
    });

    res.status(200).json({
      status: 'success',
      collection: {
        _id: collection._id,
        title: collection.title,
        description: collection.description,
        createdAt: collection.createdAt,
        updatedAt: collection.updatedAt
      },
      photos: photos
    });
  } catch (error) {
    console.error('Error fetching collection photos:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch collection photos'
    });
  }
};

const deletePhoto = async (req, res) => {
  try {
    const photoId = req.params.photoId;
    const collectionId = req.params.id;

    console.log(' Delete request:', { 
      photoId, 
      collectionId,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    // Collection permission check
    const collection = await Collection.findById(collectionId);
    if (!collection) {
      return res.status(404).json({
        status: 'error',
        message: 'Collection not found'
      });
    }

    // UPDATED: Permission check using JWT permissions
    if (!canDeleteFromCollection(req.user, collection)) {
      console.log(' Delete permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions,
        collectionOwnerId: collection.userId?.toString()
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to delete photos from this collection'
      });
    }

    // Find the photo
    const photo = await Photo.findOne({
      _id: photoId,
      collectionId: collectionId
    });

    if (!photo) {
      return res.status(404).json({
        status: 'error',
        message: 'Photo not found in this collection'
      });
    }

    // Delete physical file with better error handling
    if (photo.filename) {
      const uploadDir = process.env.FILE_UPLOAD_PATH || path.join(__dirname, '../../uploads');
      const filepath = path.join(uploadDir, photo.filename);
      
      try {
        if (fs.existsSync(filepath)) {
          fs.unlinkSync(filepath);
          console.log(' Physical file deleted:', filepath);
        } else {
          console.warn(' File not found on disk:', filepath);
        }
      } catch (fileError) {
        console.error('Error deleting physical file:', fileError);
        // Continue with database deletion even if file deletion fails
      }
    }

    // Delete from database
    await Photo.findByIdAndDelete(photoId);

    // Update collection card count
    await Collection.findByIdAndUpdate(collectionId, {
      $inc: { cardCount: -1 }
    });

    console.log('Photo deleted successfully');

    res.status(200).json({
      status: 'success',
      message: 'Photo deleted successfully'
    });
  } catch (error) {
    console.error(' Error deleting photo:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error deleting photo'
    });
  }
};

/**
 * Reorder photos in a collection
 */
const reorderPhotos = async (req, res) => {
  try {
    const collectionId = req.params.id;
    const { photoIds } = req.body;

    console.log(' Reorder photos request:', {
      collectionId,
      photoIdsCount: photoIds?.length,
      user: {
        id: req.user?.id,
        role: req.user?.role
      }
    });

    // Validate input
    if (!Array.isArray(photoIds)) {
      return res.status(400).json({
        status: 'error',
        message: 'photoIds must be an array'
      });
    }

    // Find collection
    const collection = await Collection.findById(collectionId);
    if (!collection) {
      return res.status(404).json({
        status: 'error',
        message: 'Collection not found'
      });
    }

    // Permission check - reordering requires upload/edit permission
    if (!canUploadToCollection(req.user, collection)) {
      console.log(' Reorder permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        collectionOwnerId: collection.userId?.toString()
      });

      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to reorder photos in this collection'
      });
    }

    // Verify all photo IDs belong to this collection
    const photos = await Photo.find({ collectionId });
    const photoIdsSet = new Set(photos.map(p => p._id.toString()));

    const invalidIds = photoIds.filter(id => !photoIdsSet.has(id.toString()));
    if (invalidIds.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Some photo IDs do not belong to this collection',
        invalidIds
      });
    }

    // Update photo order in collection
    await Collection.findByIdAndUpdate(collectionId, {
      photoOrder: photoIds
    });

    console.log(' Photo order updated successfully');

    res.status(200).json({
      status: 'success',
      message: 'Photo order updated successfully',
      data: {
        photoOrder: photoIds
      }
    });

  } catch (error) {
    console.error(' Error reordering photos:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error reordering photos'
    });
  }
};

module.exports = {
  addPhoto,
  getPhotos,
  deletePhoto,
  reorderPhotos
};