// client/src/services/storyBook.service.js

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://iate.ncahtnish.in/api';

// FIXED: Get base URL for static files (without /api)
const getStaticBaseUrl = () => {
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL.replace('/api', '');
  }
  return 'https://iate.ncahtnish.in';
};

// Get auth token for storybook app
const getAuthToken = () => {
  return localStorage.getItem('flashcard_auth_token') || localStorage.getItem('auth_token');
};

// Headers for JSON requests
const getJsonHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${getAuthToken()}`,
});

// Headers for file uploads (no Content-Type)
const getAuthHeaders = () => ({
  'Authorization': `Bearer ${getAuthToken()}`,
});

// ENHANCED: Better image URL construction with validation
const getImageUrl = (url) => {
  console.log('📷 Processing story image URL:', url);
  
  if (!url) {
    console.warn('⚠️ No URL provided');
    return '';
  }
  
  // If already a complete URL, return as is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    console.log('🌐 Complete URL found:', url);
    return url;
  }
  
  const baseUrl = getStaticBaseUrl();
  console.log('🌐 Base URL for static files:', baseUrl);
  
  let constructedUrl;
  
  // Handle different URL formats
  if (url.startsWith('/uploads/')) {
    constructedUrl = `${baseUrl}${url}`;
  } else if (url.startsWith('uploads/')) {
    constructedUrl = `${baseUrl}/${url}`;
  } else if (url.startsWith('/')) {
    constructedUrl = `${baseUrl}${url}`;
  } else {
    // Assume it's a filename in uploads directory
    constructedUrl = `${baseUrl}/uploads/${url}`;
  }
  
  console.log('🔗 Constructed URL:', constructedUrl);
  return constructedUrl;
};

const STORY_BOOK_ENDPOINTS = {
  base: '/storybooks',
  search: '/storybooks/search',
  uploadImage: '/storybooks/upload-image'
};

/**
 * Create a new story book
 * @param {Object} storyBookData - Story book data
 * @returns {Promise<Object>} Created story book
 */
export const createStoryBook = async (storyBookData) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    console.log('📚 Creating story book:', storyBookData);
    
    const response = await fetch(`${API_BASE_URL}${STORY_BOOK_ENDPOINTS.base}`, {
      method: 'POST',
      headers: getJsonHeaders(),
      body: JSON.stringify(storyBookData),
    });

    console.log('📡 Create story book response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Create story book failed:', response.status, errorData);
      
      if (response.status === 400) {
        throw new Error(errorData.message || 'Invalid story book data provided');
      } else if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      } else if (response.status === 403) {
        throw new Error('You do not have permission to create story books');
      } else {
        throw new Error(`Failed to create story book: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    }

    const data = await response.json();
    console.log('✅ Story book created successfully:', data);
    
    if (data.status === 'success') {
      return data;
    }
    
    throw new Error(data.message || 'Failed to create story book');
  } catch (error) {
    console.error('❌ Create story book error:', error);
    throw error;
  }
};

/**
 * Get all story books with pagination and filtering
 * @param {Object} params - Query parameters
 * @returns {Promise<Object>} Story books list with pagination
 */
export const getStoryBooks = async (params = {}) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    console.log('📖 Fetching story books with params:', params);
    
    // Build query string
    const searchParams = new URLSearchParams(params);
    const queryString = searchParams.toString();
    const url = `${API_BASE_URL}${STORY_BOOK_ENDPOINTS.base}${queryString ? `?${queryString}` : ''}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: getJsonHeaders(),
    });

    console.log('📡 Get story books response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Get story books failed:', response.status, errorData);
      
      if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      } else if (response.status === 403) {
        throw new Error('You do not have permission to view story books');
      } else {
        throw new Error(`Failed to fetch story books: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    }

    const data = await response.json();
    console.log('📚 Story books fetched successfully, count:', data.data?.length || 0);
    
    if (data.status === 'success') {
      return data;
    }
    
    throw new Error(data.message || 'Failed to fetch story books');
  } catch (error) {
    console.error('❌ Get story books error:', error);
    throw error;
  }
};

/**
 * Get a single story book by ID
 * @param {string} id - Story book ID
 * @returns {Promise<Object>} Story book details
 */
export const getStoryBookById = async (id) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    if (!id) {
      throw new Error('Story book ID is required');
    }

    console.log('📖 Fetching story book by ID:', id);
    
    const response = await fetch(`${API_BASE_URL}${STORY_BOOK_ENDPOINTS.base}/${id}`, {
      method: 'GET',
      headers: getJsonHeaders(),
    });

    console.log('📡 Get story book by ID response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Get story book by ID failed:', response.status, errorData);
      
      if (response.status === 404) {
        throw new Error('Story book not found');
      } else if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      } else if (response.status === 403) {
        throw new Error('You do not have permission to view this story book');
      } else {
        throw new Error(`Failed to fetch story book: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    }

    const data = await response.json();
    console.log('📚 Story book fetched successfully:', data.data?.title);
    
    // Process image URLs in story pages if they exist
    if (data.status === 'success' && data.data && data.data.pages) {
      data.data.pages = data.data.pages.map(page => {
        if (page.imageUrl) {
          page.imageUrl = getImageUrl(page.imageUrl);
        }
        return page;
      });
    }
    
    if (data.status === 'success') {
      return data;
    }
    
    throw new Error(data.message || 'Failed to fetch story book');
  } catch (error) {
    console.error('❌ Get story book by ID error:', error);
    throw error;
  }
};

/**
 * Update a story book
 * @param {string} id - Story book ID
 * @param {Object} updateData - Updated story book data
 * @returns {Promise<Object>} Updated story book
 */
export const updateStoryBook = async (id, updateData) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    if (!id) {
      throw new Error('Story book ID is required');
    }

    console.log('📝 Updating story book:', id, updateData);
    
    const response = await fetch(`${API_BASE_URL}${STORY_BOOK_ENDPOINTS.base}/${id}`, {
      method: 'PUT',
      headers: getJsonHeaders(),
      body: JSON.stringify(updateData),
    });

    console.log('📡 Update story book response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Update story book failed:', response.status, errorData);
      
      if (response.status === 400) {
        throw new Error(errorData.message || 'Invalid story book data provided');
      } else if (response.status === 404) {
        throw new Error('Story book not found');
      } else if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      } else if (response.status === 403) {
        throw new Error('You do not have permission to update this story book');
      } else {
        throw new Error(`Failed to update story book: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    }

    const data = await response.json();
    console.log('✅ Story book updated successfully:', data);
    
    if (data.status === 'success') {
      return data;
    }
    
    throw new Error(data.message || 'Failed to update story book');
  } catch (error) {
    console.error('❌ Update story book error:', error);
    throw error;
  }
};

/**
 * Delete a story book
 * @param {string} id - Story book ID
 * @returns {Promise<Object>} Deletion confirmation
 */
export const deleteStoryBook = async (id) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    if (!id) {
      throw new Error('Story book ID is required');
    }

    console.log('🗑️ Deleting story book:', id);
    
    const response = await fetch(`${API_BASE_URL}${STORY_BOOK_ENDPOINTS.base}/${id}`, {
      method: 'DELETE',
      headers: getJsonHeaders(),
    });

    console.log('📡 Delete story book response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Delete story book failed:', response.status, errorData);
      
      if (response.status === 404) {
        throw new Error('Story book not found');
      } else if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      } else if (response.status === 403) {
        throw new Error('You do not have permission to delete this story book');
      } else {
        throw new Error(`Failed to delete story book: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    }

    const data = await response.json();
    console.log('✅ Story book deleted successfully');
    
    if (data.status === 'success') {
      return data;
    }
    
    return true; // Some APIs might not return JSON for successful deletes
  } catch (error) {
    console.error('❌ Delete story book error:', error);
    throw error;
  }
};

/**
 * Search story books
 * @param {Object} searchParams - Search parameters
 * @returns {Promise<Object>} Search results with pagination
 */
export const searchStoryBooks = async (searchParams = {}) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    console.log('🔍 Searching story books with params:', searchParams);
    
    // Build query string
    const urlSearchParams = new URLSearchParams(searchParams);
    const queryString = urlSearchParams.toString();
    const url = `${API_BASE_URL}${STORY_BOOK_ENDPOINTS.search}${queryString ? `?${queryString}` : ''}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: getJsonHeaders(),
    });

    console.log('📡 Search story books response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Search story books failed:', response.status, errorData);
      
      if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      } else if (response.status === 403) {
        throw new Error('You do not have permission to search story books');
      } else {
        throw new Error(`Failed to search story books: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    }

    const data = await response.json();
    console.log('🔍 Story books search completed, results:', data.data?.length || 0);
    
    if (data.status === 'success') {
      return data;
    }
    
    throw new Error(data.message || 'Failed to search story books');
  } catch (error) {
    console.error('❌ Search story books error:', error);
    throw error;
  }
};

/**
 * Upload image for story page
 * @param {File} file - Image file
 * @returns {Promise<Object>} Upload result with image URL
 */
export const uploadStoryImage = async (file) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    // Client-side validation
    if (!file) {
      throw new Error('No image file provided');
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.');
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('File size too large. Maximum size is 5MB.');
    }

    console.log('📤 Uploading story image:', {
      fileName: file.name,
      fileType: file.type,
      fileSize: `${(file.size / 1024 / 1024).toFixed(2)} MB`
    });
    
    // Create FormData
    const formData = new FormData();
    formData.append('image', file);

    // Debug FormData
    console.log('📋 FormData contents:');
    for (let [key, value] of formData.entries()) {
      if (value instanceof File) {
        console.log(`${key}: File(${value.name}, ${value.size} bytes, ${value.type})`);
      } else {
        console.log(`${key}: ${value}`);
      }
    }
    
    const response = await fetch(`${API_BASE_URL}${STORY_BOOK_ENDPOINTS.uploadImage}`, {
      method: 'POST',
      headers: getAuthHeaders(), // No Content-Type - browser sets multipart/form-data
      body: formData,
    });

    console.log('📡 Upload image response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Upload image failed:', response.status, errorData);
      
      // Enhanced error messages
      if (response.status === 400) {
        if (errorData.message?.includes('file type')) {
          throw new Error('Invalid file type. Please select a JPEG, PNG, or WebP image.');
        } else if (errorData.message?.includes('size')) {
          throw new Error('File size too large. Maximum size is 5MB.');
        } else {
          throw new Error(errorData.message || 'Invalid file or request data.');
        }
      } else if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      } else if (response.status === 413) {
        throw new Error('File too large. Maximum size is 5MB.');
      } else {
        throw new Error(`Upload failed: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    }

    const data = await response.json();
    console.log('✅ Image upload successful:', data);
    
    // Process the returned image URL
    if (data.status === 'success' && data.data && data.data.imageUrl) {
      data.data.imageUrl = getImageUrl(data.data.imageUrl);
    }
    
    if (data.status === 'success') {
      return data;
    }
    
    throw new Error(data.message || 'Failed to upload image');
  } catch (error) {
    console.error('❌ Upload story image error:', error);
    throw error;
  }
};

/**
 * Get story book categories
 * @returns {Array<Object>} Available categories
 */
export const getStoryBookCategories = () => {
  return [
    { value: 'adventure', label: 'Adventure', color: '#FF6B6B' },
    { value: 'fairy-tale', label: 'Fairy Tale', color: '#4ECDC4' },
    { value: 'educational', label: 'Educational', color: '#45B7D1' },
    { value: 'moral', label: 'Moral Stories', color: '#96CEB4' },
    { value: 'funny', label: 'Funny', color: '#FECA57' },
    { value: 'mystery', label: 'Mystery', color: '#A55EEA' },
    { value: 'animals', label: 'Animals', color: '#26DE81' },
    { value: 'fantasy', label: 'Fantasy', color: '#FD79A8' },
    { value: 'science', label: 'Science', color: '#6C5CE7' },
    { value: 'history', label: 'History', color: '#A29BFE' }
  ];
};

/**
 * Get age groups
 * @returns {Array<Object>} Available age groups
 */
export const getAgeGroups = () => {
  return [
    { value: '3-5', label: '3-5 years', color: '#FF6B6B' },
    { value: '6-8', label: '6-8 years', color: '#4ECDC4' },
    { value: '9-12', label: '9-12 years', color: '#45B7D1' },
    { value: '13+', label: '13+ years', color: '#96CEB4' }
  ];
};

/**
 * Get difficulty levels
 * @returns {Array<Object>} Available difficulty levels
 */
export const getDifficultyLevels = () => {
  return [
    { value: 'beginner', label: 'Beginner', color: '#26DE81' },
    { value: 'intermediate', label: 'Intermediate', color: '#FD79A8' },
    { value: 'advanced', label: 'Advanced', color: '#6C5CE7' }
  ];
};

/**
 * Get supported languages
 * @returns {Array<Object>} Available languages
 */
export const getLanguages = () => {
  return [
    { value: 'english', label: 'English' },
    { value: 'hindi', label: 'Hindi' },
    { value: 'tamil', label: 'Tamil' },
    { value: 'telugu', label: 'Telugu' },
    { value: 'marathi', label: 'Marathi' },
    { value: 'gujarati', label: 'Gujarati' },
    { value: 'bengali', label: 'Bengali' }
  ];
};

/**
 * Validate story book data
 * @param {Object} storyBookData - Story book data to validate
 * @returns {Object} Validation result with errors
 */
export const validateStoryBookData = (storyBookData) => {
  const errors = {};
  
  if (!storyBookData.title || storyBookData.title.trim() === '') {
    errors.title = 'Title is required';
  } else if (storyBookData.title.length > 150) {
    errors.title = 'Title cannot exceed 150 characters';
  }
  
  if (!storyBookData.description || storyBookData.description.trim() === '') {
    errors.description = 'Description is required';
  } else if (storyBookData.description.length > 500) {
    errors.description = 'Description cannot exceed 500 characters';
  }
  
  if (!storyBookData.category) {
    errors.category = 'Category is required';
  }
  
  if (!storyBookData.ageGroup) {
    errors.ageGroup = 'Age group is required';
  }
  
  if (!storyBookData.difficulty) {
    errors.difficulty = 'Difficulty level is required';
  }
  
  if (!storyBookData.pages || !Array.isArray(storyBookData.pages)) {
    errors.pages = 'Story must have pages';
  } else if (storyBookData.pages.length < 3) {
    errors.pages = 'Story must have at least 3 pages';
  } else if (storyBookData.pages.length > 20) {
    errors.pages = 'Story cannot have more than 20 pages';
  } else {
    // Validate each page
    storyBookData.pages.forEach((page, index) => {
      if (!page.text || page.text.trim() === '') {
        errors[`page_${index}`] = `Page ${index + 1} must have text content`;
      } else if (page.text.length > 1000) {
        errors[`page_${index}`] = `Page ${index + 1} text cannot exceed 1000 characters`;
      }
    });
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Export the helper function for use in components
export { getImageUrl };