// server/src/controllers/therapy.controller.js
const { Therapy } = require('../models/therapy.model');
const { Collection } = require('../models/collection.model');
const { ActivityCard } = require('../models/activityCard.model');
const { StoryBook } = require('../models/storyBook.model');

// Helper function to check permissions
const hasPermission = (user, permission) => {
  if (!user || !user.permissions) return false;
  return user.permissions[permission] === true;
};

const canViewTherapies = (user) => {
  return user.role === 'admin' || user.role === 'teacher' || user.role === 'student' ||
         hasPermission(user, 'canView');
};

const canCreateTherapies = (user) => {
  return user.role === 'admin' || user.role === 'teacher' ||
         hasPermission(user, 'canUpload');
};

const canEditTherapy = (user, therapy) => {
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }

  if (therapy.userId && therapy.userId.toString() === user.id) {
    return true;
  }

  return hasPermission(user, 'canEdit');
};

const canDeleteTherapy = (user, therapy) => {
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }

  if (therapy.userId && therapy.userId.toString() === user.id) {
    return true;
  }

  return hasPermission(user, 'canDelete');
};

/**
 * Create a new therapy
 */
const createTherapy = async (req, res) => {
  try {
    const {
      therapistName,
      startingDate,
      departmentName,
      description,
      resources
    } = req.body;

    const userId = req.user.id;
    const institutionId = req.user.institution || null;

    console.log('Creating therapy:', {
      therapistName,
      departmentName,
      startingDate,
      resourcesCount: resources ? resources.length : 0
    });

    // Permission check
    if (!canCreateTherapies(req.user)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to create therapies'
      });
    }

    // Validate required fields
    if (!therapistName || therapistName.trim() === '') {
      return res.status(400).json({
        status: 'error',
        message: 'Therapist name is required'
      });
    }

    if (!startingDate) {
      return res.status(400).json({
        status: 'error',
        message: 'Starting date is required'
      });
    }

    if (!departmentName || departmentName.trim() === '') {
      return res.status(400).json({
        status: 'error',
        message: 'Department name is required'
      });
    }

    // Process resources if provided
    const processedResources = [];
    if (resources && Array.isArray(resources)) {
      for (const resource of resources) {
        if (resource.resourceType && resource.resourceId) {
          processedResources.push({
            resourceType: resource.resourceType,
            resourceId: resource.resourceId,
            resourceModel: getModelName(resource.resourceType),
            addedBy: userId,
            addedAt: new Date()
          });
        }
      }
    }

    // Create the therapy
    const therapy = await Therapy.create({
      therapistName: therapistName.trim(),
      startingDate: new Date(startingDate),
      departmentName: departmentName.trim(),
      description: description ? description.trim() : '',
      resources: processedResources,
      userId,
      institutionId
    });

    console.log('Therapy created successfully:', {
      id: therapy._id,
      therapistName: therapy.therapistName
    });

    res.status(201).json({
      status: 'success',
      data: therapy
    });

  } catch (error) {
    console.error('Error creating therapy:', error);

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
      message: error.message || 'Failed to create therapy'
    });
  }
};

/**
 * Get all therapies
 */
const getTherapies = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    console.log('Fetching therapies:', {
      userId,
      page,
      limit
    });

    // Permission check
    if (!canViewTherapies(req.user)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view therapies'
      });
    }

    // Build query filter
    const filter = { isActive: true };

    // For non-admin users, show only their therapies
    if (req.user.role !== 'admin' && req.user.role !== 'teacher') {
      filter.userId = userId;
    }

    const totalTherapies = await Therapy.countDocuments(filter);

    const therapies = await Therapy.find(filter)
      .populate('userId', 'name email')
      .populate({
        path: 'resources.resourceId',
        select: 'title name'
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    console.log('Retrieved therapies:', therapies.length);

    res.status(200).json({
      status: 'success',
      data: {
        therapies,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalTherapies / limit),
          totalItems: totalTherapies,
          itemsPerPage: limit
        }
      }
    });

  } catch (error) {
    console.error('Error fetching therapies:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch therapies'
    });
  }
};

/**
 * Get a single therapy by ID
 */
const getTherapyById = async (req, res) => {
  try {
    const { id } = req.params;

    console.log('Fetching single therapy:', { id });

    // Permission check
    if (!canViewTherapies(req.user)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view therapies'
      });
    }

    const therapy = await Therapy.findOne({
      _id: id,
      isActive: true
    })
      .populate('userId', 'name email')
      .populate({
        path: 'resources.resourceId',
        select: 'title name description category tags imageUrl'
      })
      .populate('resources.addedBy', 'name email');

    if (!therapy) {
      return res.status(404).json({
        status: 'error',
        message: 'Therapy not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: therapy
    });

  } catch (error) {
    console.error('Error fetching therapy:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch therapy'
    });
  }
};

/**
 * Update a therapy
 */
const updateTherapy = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      therapistName,
      startingDate,
      departmentName,
      description
    } = req.body;

    console.log('Updating therapy:', { id });

    // Find the therapy
    const therapy = await Therapy.findById(id);

    if (!therapy) {
      return res.status(404).json({
        status: 'error',
        message: 'Therapy not found'
      });
    }

    // Permission check
    if (!canEditTherapy(req.user, therapy)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to modify this therapy'
      });
    }

    const updateData = {};

    if (therapistName && therapistName.trim() !== '') {
      updateData.therapistName = therapistName.trim();
    }

    if (startingDate) {
      updateData.startingDate = new Date(startingDate);
    }

    if (departmentName && departmentName.trim() !== '') {
      updateData.departmentName = departmentName.trim();
    }

    if (description !== undefined) {
      updateData.description = description ? description.trim() : '';
    }

    const updatedTherapy = await Therapy.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate('userId', 'name email')
      .populate({
        path: 'resources.resourceId',
        select: 'title name'
      });

    console.log('Therapy updated successfully:', updatedTherapy._id);

    res.status(200).json({
      status: 'success',
      data: updatedTherapy
    });

  } catch (error) {
    console.error('Error updating therapy:', error);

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
      message: error.message || 'Failed to update therapy'
    });
  }
};

/**
 * Delete a therapy (soft delete)
 */
const deleteTherapy = async (req, res) => {
  try {
    const { id } = req.params;

    console.log('Deleting therapy:', { id });

    const therapy = await Therapy.findById(id);

    if (!therapy) {
      return res.status(404).json({
        status: 'error',
        message: 'Therapy not found'
      });
    }

    // Permission check
    if (!canDeleteTherapy(req.user, therapy)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to delete this therapy'
      });
    }

    // Soft delete
    await Therapy.findByIdAndUpdate(id, { isActive: false });

    console.log('Therapy deleted successfully:', id);

    res.status(200).json({
      status: 'success',
      message: 'Therapy deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting therapy:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete therapy'
    });
  }
};

/**
 * Add a resource to therapy
 */
const addResource = async (req, res) => {
  try {
    const { id } = req.params;
    const { resourceType, resourceId } = req.body;
    const userId = req.user.id;

    console.log('Adding resource to therapy:', { id, resourceType, resourceId });

    const therapy = await Therapy.findById(id);

    if (!therapy) {
      return res.status(404).json({
        status: 'error',
        message: 'Therapy not found'
      });
    }

    // Permission check
    if (!canEditTherapy(req.user, therapy)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to modify this therapy'
      });
    }

    // Check if resource already exists
    const existingResource = therapy.resources.find(
      r => r.resourceId.toString() === resourceId && r.resourceType === resourceType
    );

    if (existingResource) {
      return res.status(400).json({
        status: 'error',
        message: 'Resource already added to this therapy'
      });
    }

    // Add the resource
    therapy.resources.push({
      resourceType,
      resourceId,
      resourceModel: getModelName(resourceType),
      addedBy: userId,
      addedAt: new Date()
    });

    await therapy.save();

    const updatedTherapy = await Therapy.findById(id)
      .populate('userId', 'name email')
      .populate({
        path: 'resources.resourceId',
        select: 'title name'
      });

    console.log('Resource added successfully');

    res.status(200).json({
      status: 'success',
      data: updatedTherapy
    });

  } catch (error) {
    console.error('Error adding resource:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to add resource'
    });
  }
};

/**
 * Remove a resource from therapy
 */
const removeResource = async (req, res) => {
  try {
    const { id, resourceId } = req.params;

    console.log('Removing resource from therapy:', { id, resourceId });

    const therapy = await Therapy.findById(id);

    if (!therapy) {
      return res.status(404).json({
        status: 'error',
        message: 'Therapy not found'
      });
    }

    // Permission check
    if (!canEditTherapy(req.user, therapy)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to modify this therapy'
      });
    }

    // Remove the resource
    therapy.resources = therapy.resources.filter(
      r => r._id.toString() !== resourceId
    );

    await therapy.save();

    const updatedTherapy = await Therapy.findById(id)
      .populate('userId', 'name email')
      .populate({
        path: 'resources.resourceId',
        select: 'title name'
      });

    console.log('Resource removed successfully');

    res.status(200).json({
      status: 'success',
      data: updatedTherapy
    });

  } catch (error) {
    console.error('Error removing resource:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to remove resource'
    });
  }
};

/**
 * Helper function to get model name from resource type
 */
function getModelName(resourceType) {
  const modelMap = {
    'worksheet': 'Worksheet',
    'collection': 'Collection',
    'activityCard': 'ActivityCard',
    'storybook': 'StoryBook'
  };
  return modelMap[resourceType] || 'Worksheet';
}

module.exports = {
  createTherapy,
  getTherapies,
  getTherapyById,
  updateTherapy,
  deleteTherapy,
  addResource,
  removeResource
};
