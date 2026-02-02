// server/src/controllers/storyBook.controller.js
const { StoryBook } = require('../models/storyBook.model');
const path = require('path');
const fs = require('fs');

// Helper function to check permissions
const hasPermission = (user, permission) => {
  if (!user || !user.permissions) return false;
  return user.permissions[permission] === true;
};

const canViewStoryBooks = (user) => {
  // Admin, teacher and student have full access
  if (user.role === 'admin' || user.role === 'teacher' || user.role === 'student') {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canView') || hasPermission(user, 'canDownload');
};

const canCreateStoryBooks = (user) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canUpload');
};

const canEditStoryBook = (user, storyBook) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  
  // Story owner can edit their own story
  if (storyBook.userId && storyBook.userId.toString() === user.id) {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canEdit');
};

const canDeleteStoryBook = (user, storyBook) => {
  // Admin and teacher have full access
  if (user.role === 'admin' || user.role === 'teacher') {
    return true;
  }
  
  // Story owner can delete their own story
  if (storyBook.userId && storyBook.userId.toString() === user.id) {
    return true;
  }
  
  // Check JWT permissions
  return hasPermission(user, 'canDelete');
};

/**
 * Create a new story book
 */
const createStoryBook = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      ageGroup,
      difficulty,
      pages,
      tags,
      language,
      isPublished
    } = req.body;
    
    const userId = req.user.id;
    const institutionId = req.user.institution || null;

    console.log('Creating story book:', {
      title,
      category,
      ageGroup,
      pagesCount: pages ? pages.length : 0,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    // Permission check
    if (!canCreateStoryBooks(req.user)) {
      console.log('Create permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to create story books'
      });
    }

    // Validate required fields
    if (!title || title.trim() === '') {
      return res.status(400).json({
        status: 'error',
        message: 'Story title is required'
      });
    }

    if (!description || description.trim() === '') {
      return res.status(400).json({
        status: 'error',
        message: 'Story description is required'
      });
    }

    if (!category || !['adventure', 'fairy-tale', 'educational', 'moral', 'funny', 'mystery', 'animals', 'fantasy', 'science', 'history'].includes(category)) {
      return res.status(400).json({
        status: 'error',
        message: 'Valid category is required'
      });
    }

    if (!ageGroup || !['3-5', '6-8', '9-12', '13+'].includes(ageGroup)) {
      return res.status(400).json({
        status: 'error',
        message: 'Valid age group is required'
      });
    }

    if (!difficulty || !['beginner', 'intermediate', 'advanced'].includes(difficulty)) {
      return res.status(400).json({
        status: 'error',
        message: 'Valid difficulty level is required'
      });
    }

    if (!pages || !Array.isArray(pages) || pages.length < 3 || pages.length > 20) {
      return res.status(400).json({
        status: 'error',
        message: 'Story must have between 3 and 20 pages'
      });
    }

    // Validate each page
    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];
      if (!page.text || page.text.trim() === '') {
        return res.status(400).json({
          status: 'error',
          message: `Page ${i + 1} must have text content`
        });
      }

      if (page.text.length > 1000) {
        return res.status(400).json({
          status: 'error',
          message: `Page ${i + 1} text exceeds maximum length of 1000 characters`
        });
      }

      // Validate goals if present
      if (page.goals && Array.isArray(page.goals)) {
        if (page.goals.length > 5) {
          return res.status(400).json({
            status: 'error',
            message: `Page ${i + 1} cannot have more than 5 goals`
          });
        }

        for (let j = 0; j < page.goals.length; j++) {
          const goal = page.goals[j];
          if (!goal.title || goal.title.trim() === '') {
            return res.status(400).json({
              status: 'error',
              message: `Page ${i + 1}, Goal ${j + 1} must have a title`
            });
          }

          if (goal.expectations && Array.isArray(goal.expectations)) {
            if (goal.expectations.length > 5) {
              return res.status(400).json({
                status: 'error',
                message: `Page ${i + 1}, Goal ${j + 1} cannot have more than 5 expectations`
              });
            }

            for (let k = 0; k < goal.expectations.length; k++) {
              const expectation = goal.expectations[k];
              if (!expectation.text || expectation.text.trim() === '') {
                return res.status(400).json({
                  status: 'error',
                  message: `Page ${i + 1}, Goal ${j + 1}, Expectation ${k + 1} must have text`
                });
              }
            }
          }
        }
      }
    }

    // Process tags
    const processedTags = tags && Array.isArray(tags) ? 
      tags.filter(tag => tag && tag.trim() !== '').map(tag => tag.trim().toLowerCase()) : [];

    // Create the story book
    const storyBook = await StoryBook.create({
      title: title.trim(),
      description: description.trim(),
      category,
      ageGroup,
      difficulty,
      pages: pages.map((page, index) => ({
        pageNumber: index + 1,
        text: page.text.trim(),
        imageUrl: page.imageUrl || null,
        imageFilename: page.imageFilename || null,
        imageMimeType: page.imageMimeType || null,
        goals: page.goals && Array.isArray(page.goals) ? page.goals.map(goal => ({
          title: goal.title.trim(),
          expectations: goal.expectations && Array.isArray(goal.expectations)
            ? goal.expectations.map(exp => ({
                text: exp.text.trim()
              }))
            : []
        })) : []
      })),
      tags: processedTags,
      language: language || 'english',
      isPublished: isPublished !== false, // Default to true
      userId,
      institutionId
    });

    console.log('Story book created successfully:', {
      id: storyBook._id,
      title: storyBook.title,
      pageCount: storyBook.pageCount,
      readingTime: storyBook.readingTime
    });

    res.status(201).json({
      status: 'success',
      data: storyBook
    });

  } catch (error) {
    console.error('Error creating story book:', error);
    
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
      message: error.message || 'Failed to create story book'
    });
  }
};

/**
 * Get all story books - visible to all users with view permissions
 */
const getStoryBooks = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const category = req.query.category;
    const ageGroup = req.query.ageGroup;
    const difficulty = req.query.difficulty;
    const language = req.query.language;
    const skip = (page - 1) * limit;

    console.log('Fetching story books:', {
      userId,
      category,
      ageGroup,
      difficulty,
      page,
      limit,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    // Permission check
    if (!canViewStoryBooks(req.user)) {
      console.log('View permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view story books'
      });
    }

    // Build query filter - show ALL story books to users with view permissions
    const filter = { isPublished: true };

    if (category && ['adventure', 'fairy-tale', 'educational', 'moral', 'funny', 'mystery', 'animals', 'fantasy', 'science', 'history'].includes(category)) {
      filter.category = category;
    }

    if (ageGroup && ['3-5', '6-8', '9-12', '13+'].includes(ageGroup)) {
      filter.ageGroup = ageGroup;
    }

    if (difficulty && ['beginner', 'intermediate', 'advanced'].includes(difficulty)) {
      filter.difficulty = difficulty;
    }

    if (language && ['english', 'hindi', 'tamil', 'telugu', 'marathi', 'gujarati', 'bengali'].includes(language)) {
      filter.language = language;
    }

    const totalStoryBooks = await StoryBook.countDocuments(filter);

    const storyBooks = await StoryBook.find(filter)
      .populate('userId', 'name email')
      .select('title description category ageGroup difficulty coverImage pageCount readingTime tags language userId createdAt updatedAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    console.log('Retrieved story books:', storyBooks.length);

    res.status(200).json({
      status: 'success',
      data: {
        storyBooks,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalStoryBooks / limit),
          totalItems: totalStoryBooks,
          itemsPerPage: limit
        },
        filters: {
          category: category || 'all',
          ageGroup: ageGroup || 'all',
          difficulty: difficulty || 'all',
          language: language || 'all'
        }
      }
    });

  } catch (error) {
    console.error('Error fetching story books:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch story books'
    });
  }
};

/**
 * Get a single story book by ID
 */
const getStoryBookById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    console.log('Fetching single story book:', {
      id,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    // Permission check
    if (!canViewStoryBooks(req.user)) {
      console.log('View permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view story books'
      });
    }

    const storyBook = await StoryBook.findOne({
      _id: id,
      isPublished: true
    }).populate('userId', 'name email');

    if (!storyBook) {
      return res.status(404).json({
        status: 'error',
        message: 'Story book not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: storyBook
    });

  } catch (error) {
    console.error('Error fetching story book:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch story book'
    });
  }
};

/**
 * Update a story book
 */
const updateStoryBook = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      category,
      ageGroup,
      difficulty,
      pages,
      tags,
      language,
      isPublished
    } = req.body;
    const userId = req.user.id;

    console.log('Updating story book:', {
      id,
      title,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    // Find the story book
    const storyBook = await StoryBook.findById(id);

    if (!storyBook) {
      return res.status(404).json({
        status: 'error',
        message: 'Story book not found'
      });
    }

    // Permission check
    if (!canEditStoryBook(req.user, storyBook)) {
      console.log('Edit permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions,
        storyBookOwnerId: storyBook.userId?.toString()
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to modify this story book'
      });
    }

    const updateData = {};

    if (title && title.trim() !== '') {
      updateData.title = title.trim();
    }

    if (description && description.trim() !== '') {
      updateData.description = description.trim();
    }

    if (category && ['adventure', 'fairy-tale', 'educational', 'moral', 'funny', 'mystery', 'animals', 'fantasy', 'science', 'history'].includes(category)) {
      updateData.category = category;
    }

    if (ageGroup && ['3-5', '6-8', '9-12', '13+'].includes(ageGroup)) {
      updateData.ageGroup = ageGroup;
    }

    if (difficulty && ['beginner', 'intermediate', 'advanced'].includes(difficulty)) {
      updateData.difficulty = difficulty;
    }

    if (language && ['english', 'hindi', 'tamil', 'telugu', 'marathi', 'gujarati', 'bengali'].includes(language)) {
      updateData.language = language;
    }

    if (typeof isPublished === 'boolean') {
      updateData.isPublished = isPublished;
    }

    if (pages && Array.isArray(pages) && pages.length >= 3 && pages.length <= 20) {
      // Validate each page
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        if (!page.text || page.text.trim() === '') {
          return res.status(400).json({
            status: 'error',
            message: `Page ${i + 1} must have text content`
          });
        }

        if (page.text.length > 1000) {
          return res.status(400).json({
            status: 'error',
            message: `Page ${i + 1} text exceeds maximum length of 1000 characters`
          });
        }

        // Validate goals if present
        if (page.goals && Array.isArray(page.goals)) {
          if (page.goals.length > 5) {
            return res.status(400).json({
              status: 'error',
              message: `Page ${i + 1} cannot have more than 5 goals`
            });
          }

          for (let j = 0; j < page.goals.length; j++) {
            const goal = page.goals[j];
            if (!goal.title || goal.title.trim() === '') {
              return res.status(400).json({
                status: 'error',
                message: `Page ${i + 1}, Goal ${j + 1} must have a title`
              });
            }

            if (goal.expectations && Array.isArray(goal.expectations)) {
              if (goal.expectations.length > 5) {
                return res.status(400).json({
                  status: 'error',
                  message: `Page ${i + 1}, Goal ${j + 1} cannot have more than 5 expectations`
                });
              }

              for (let k = 0; k < goal.expectations.length; k++) {
                const expectation = goal.expectations[k];
                if (!expectation.text || expectation.text.trim() === '') {
                  return res.status(400).json({
                    status: 'error',
                    message: `Page ${i + 1}, Goal ${j + 1}, Expectation ${k + 1} must have text`
                  });
                }
              }
            }
          }
        }
      }

      updateData.pages = pages.map((page, index) => ({
        pageNumber: index + 1,
        text: page.text.trim(),
        imageUrl: page.imageUrl || null,
        imageFilename: page.imageFilename || null,
        imageMimeType: page.imageMimeType || null,
        goals: page.goals && Array.isArray(page.goals) ? page.goals.map(goal => ({
          title: goal.title.trim(),
          expectations: goal.expectations && Array.isArray(goal.expectations)
            ? goal.expectations.map(exp => ({
                text: exp.text.trim()
              }))
            : []
        })) : []
      }));
    }

    if (tags && Array.isArray(tags)) {
      updateData.tags = tags.filter(tag => tag && tag.trim() !== '').map(tag => tag.trim().toLowerCase());
    }

    const updatedStoryBook = await StoryBook.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('userId', 'name email');

    console.log('Story book updated successfully:', updatedStoryBook._id);

    res.status(200).json({
      status: 'success',
      data: updatedStoryBook
    });

  } catch (error) {
    console.error('Error updating story book:', error);
    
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
      message: error.message || 'Failed to update story book'
    });
  }
};

/**
 * Delete a story book
 */
const deleteStoryBook = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    console.log('Deleting story book:', {
      id,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    const storyBook = await StoryBook.findById(id);

    if (!storyBook) {
      return res.status(404).json({
        status: 'error',
        message: 'Story book not found'
      });
    }

    // Permission check
    if (!canDeleteStoryBook(req.user, storyBook)) {
      console.log('Delete permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions,
        storyBookOwnerId: storyBook.userId?.toString()
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to delete this story book'
      });
    }

    // Delete associated image files
    if (storyBook.coverImage && storyBook.coverImageFilename) {
      const imagePath = path.join(__dirname, '../../uploads', storyBook.coverImageFilename);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
        console.log(`Deleted cover image: ${imagePath}`);
      }
    }

    storyBook.pages.forEach((page, index) => {
      if (page.imageFilename) {
        const imagePath = path.join(__dirname, '../../uploads', page.imageFilename);
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
          console.log(`Deleted page ${index + 1} image: ${imagePath}`);
        }
      }
    });

    await StoryBook.findByIdAndDelete(id);

    console.log('Story book deleted successfully:', id);

    res.status(200).json({
      status: 'success',
      message: 'Story book deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting story book:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete story book'
    });
  }
};

/**
 * Search story books
 */
const searchStoryBooks = async (req, res) => {
  try {
    const { q, category, ageGroup, difficulty, language, tags } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    console.log('Searching story books:', {
      query: q,
      category,
      ageGroup,
      difficulty,
      language,
      tags,
      user: {
        id: req.user?.id,
        role: req.user?.role,
        permissions: req.user?.permissions
      }
    });

    // Permission check
    if (!canViewStoryBooks(req.user)) {
      console.log('View permission denied:', {
        userId: req.user?.id,
        userRole: req.user?.role,
        userPermissions: req.user?.permissions
      });
      
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to search story books'
      });
    }

    const filter = { isPublished: true };

    // Text search
    if (q && q.trim() !== '') {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { 'pages.text': { $regex: q, $options: 'i' } }
      ];
    }

    // Category filter
    if (category && ['adventure', 'fairy-tale', 'educational', 'moral', 'funny', 'mystery', 'animals', 'fantasy', 'science', 'history'].includes(category)) {
      filter.category = category;
    }

    // Age group filter
    if (ageGroup && ['3-5', '6-8', '9-12', '13+'].includes(ageGroup)) {
      filter.ageGroup = ageGroup;
    }

    // Difficulty filter
    if (difficulty && ['beginner', 'intermediate', 'advanced'].includes(difficulty)) {
      filter.difficulty = difficulty;
    }

    // Language filter
    if (language && ['english', 'hindi', 'tamil', 'telugu', 'marathi', 'gujarati', 'bengali'].includes(language)) {
      filter.language = language;
    }

    // Tags filter
    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : [tags];
      filter.tags = { $in: tagArray.map(tag => tag.toLowerCase()) };
    }

    const totalStoryBooks = await StoryBook.countDocuments(filter);

    const storyBooks = await StoryBook.find(filter)
      .populate('userId', 'name email')
      .select('title description category ageGroup difficulty coverImage pageCount readingTime tags language userId createdAt updatedAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    console.log('Search results:', storyBooks.length);

    res.status(200).json({
      status: 'success',
      data: {
        storyBooks,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalStoryBooks / limit),
          totalItems: totalStoryBooks,
          itemsPerPage: limit
        },
        searchQuery: q,
        filters: {
          category: category || 'all',
          ageGroup: ageGroup || 'all',
          difficulty: difficulty || 'all',
          language: language || 'all',
          tags: tags || []
        }
      }
    });

  } catch (error) {
    console.error('Error searching story books:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to search story books'
    });
  }
};

module.exports = {
  createStoryBook,
  getStoryBooks,
  getStoryBookById,
  updateStoryBook,
  deleteStoryBook,
  searchStoryBooks
};