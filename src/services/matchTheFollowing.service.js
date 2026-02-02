// src/services/matchTheFollowing.service.js
import tokenManager from './tokenManager.service';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://iate.ncahtnish.in/api';

/**
 * Create a new match the following worksheet
 * @param {string} header - The header for the worksheet
 * @param {string} category - The category (image-to-image, text-to-image, image-to-text, text-to-text)
 * @param {Array} leftTextItems - Array of left text items (for text categories)
 * @param {Array} rightTextItems - Array of right text items (for text categories)
 * @param {Array} leftImageFiles - Array of left image files (for image categories)
 * @param {Array} rightImageFiles - Array of right image files (for image categories)
 * @returns {Promise} - Promise with the created worksheet data
 */
export const createMatchTheFollowing = async (
  header, 
  category, 
  leftTextItems = [], 
  rightTextItems = [], 
  leftImageFiles = [], 
  rightImageFiles = []
) => {
  try {
    if (!header || header.trim() === '') {
      throw new Error('Header is required');
    }

    const validCategories = ['image-to-image', 'text-to-image', 'image-to-text', 'text-to-text'];
    if (!category || !validCategories.includes(category)) {
      throw new Error('Category must be one of: image-to-image, text-to-image, image-to-text, text-to-text');
    }

    console.log('Creating match the following worksheet with:', {
      header,
      category,
      leftTextItemsCount: leftTextItems.length,
      rightTextItemsCount: rightTextItems.length,
      leftImageFilesCount: leftImageFiles.length,
      rightImageFilesCount: rightImageFiles.length
    });

    const formData = new FormData();
    formData.append('header', header.trim());
    formData.append('category', category);

    // Append text items based on category
    if (category === 'text-to-text' || category === 'text-to-image') {
      if (leftTextItems.length < 3 || leftTextItems.length > 5) {
        throw new Error('Must provide between 3 and 5 left text items');
      }
      formData.append('leftTextItems', JSON.stringify(leftTextItems));
    }

    if (category === 'text-to-text' || category === 'image-to-text') {
      if (rightTextItems.length < 3 || rightTextItems.length > 5) {
        throw new Error('Must provide between 3 and 5 right text items');
      }
      formData.append('rightTextItems', JSON.stringify(rightTextItems));
    }

    // Append image files based on category
    if (category === 'image-to-image' || category === 'image-to-text') {
      if (leftImageFiles.length < 3 || leftImageFiles.length > 5) {
        throw new Error('Must provide between 3 and 5 left image files');
      }
      leftImageFiles.forEach((file) => {
        formData.append('leftImages', file);
      });
    }

    if (category === 'image-to-image' || category === 'text-to-image') {
      if (rightImageFiles.length < 3 || rightImageFiles.length > 5) {
        throw new Error('Must provide between 3 and 5 right image files');
      }
      rightImageFiles.forEach((file) => {
        formData.append('rightImages', file);
      });
    }

    // Validate that left and right item counts match
    const leftCount = category.startsWith('text') ? leftTextItems.length : leftImageFiles.length;
    const rightCount = category.endsWith('text') ? rightTextItems.length : rightImageFiles.length;
    
    if (leftCount !== rightCount) {
      throw new Error('Left and right items must have the same count');
    }

    const response = await tokenManager.makeAuthenticatedRequest(`${API_BASE_URL}/match-the-following`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Failed to create match the following worksheet: ${response.status} - ${errorData.message || 'Unknown error'}`);
    }

    const data = await response.json();
    console.log('Match the following worksheet created successfully:', data);
    return data;
  } catch (error) {
    console.error('Error creating match the following worksheet:', error);
    throw error;
  }
};

/**
 * Get all match the following worksheets
 * @param {Object} params - Query parameters (page, limit, category, includeInstitutional)
 * @returns {Promise} - Promise with worksheets data
 */
export const getMatchTheFollowings = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams({
      page: params.page || 1,
      limit: params.limit || 50,
      includeInstitutional: params.includeInstitutional || 'false'
    });

    // Add category filter if provided
    const validCategories = ['image-to-image', 'text-to-image', 'image-to-text', 'text-to-text'];
    if (params.category && validCategories.includes(params.category)) {
      queryParams.append('category', params.category);
    }

    const response = await tokenManager.makeAuthenticatedRequest(`${API_BASE_URL}/match-the-following?${queryParams}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Failed to fetch match the following worksheets: ${response.status} - ${errorData.message || 'Unknown error'}`);
    }

    const data = await response.json();
    console.log('Match the following worksheets fetched successfully:', data);
    return data;
  } catch (error) {
    console.error('Error fetching match the following worksheets:', error);
    throw error;
  }
};

/**
 * Get a single match the following worksheet by ID
 * @param {string} id - Worksheet ID
 * @returns {Promise} - Promise with worksheet data
 */
export const getMatchTheFollowingById = async (id) => {
  try {
    const response = await tokenManager.makeAuthenticatedRequest(`${API_BASE_URL}/match-the-following/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Failed to fetch match the following worksheet: ${response.status} - ${errorData.message || 'Unknown error'}`);
    }

    const data = await response.json();
    console.log('Match the following worksheet fetched successfully:', data);
    return data;
  } catch (error) {
    console.error('Error fetching match the following worksheet:', error);
    throw error;
  }
};

/**
 * Update a match the following worksheet
 * @param {string} id - Worksheet ID
 * @param {string} header - Updated header (optional)
 * @param {string} category - Updated category (optional)
 * @param {Array} leftTextItems - Updated left text items (optional)
 * @param {Array} rightTextItems - Updated right text items (optional)
 * @param {Array} leftImageFiles - Updated left image files (optional)
 * @param {Array} rightImageFiles - Updated right image files (optional)
 * @returns {Promise} - Promise with updated worksheet data
 */
export const updateMatchTheFollowing = async (
  id, 
  header, 
  category, 
  leftTextItems = [], 
  rightTextItems = [], 
  leftImageFiles = [], 
  rightImageFiles = []
) => {
  try {
    const formData = new FormData();
    
    if (header && header.trim() !== '') {
      formData.append('header', header.trim());
    }
    
    if (category) {
      const validCategories = ['image-to-image', 'text-to-image', 'image-to-text', 'text-to-text'];
      if (!validCategories.includes(category)) {
        throw new Error('Invalid category provided');
      }
      formData.append('category', category);
      
      // Append updated items based on category
      if (category === 'text-to-text' || category === 'text-to-image') {
        if (leftTextItems.length > 0) {
          formData.append('leftTextItems', JSON.stringify(leftTextItems));
        }
      }

      if (category === 'text-to-text' || category === 'image-to-text') {
        if (rightTextItems.length > 0) {
          formData.append('rightTextItems', JSON.stringify(rightTextItems));
        }
      }

      if (category === 'image-to-image' || category === 'image-to-text') {
        leftImageFiles.forEach((file) => {
          formData.append('leftImages', file);
        });
      }

      if (category === 'image-to-image' || category === 'text-to-image') {
        rightImageFiles.forEach((file) => {
          formData.append('rightImages', file);
        });
      }
    }

    const response = await tokenManager.makeAuthenticatedRequest(`${API_BASE_URL}/match-the-following/${id}`, {
      method: 'PUT',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Failed to update match the following worksheet: ${response.status} - ${errorData.message || 'Unknown error'}`);
    }

    const data = await response.json();
    console.log('Match the following worksheet updated successfully:', data);
    return data;
  } catch (error) {
    console.error('Error updating match the following worksheet:', error);
    throw error;
  }
};

/**
 * Delete a match the following worksheet
 * @param {string} id - Worksheet ID
 * @returns {Promise} - Promise with deletion confirmation
 */
export const deleteMatchTheFollowing = async (id) => {
  try {
    const response = await tokenManager.makeAuthenticatedRequest(`${API_BASE_URL}/match-the-following/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Failed to delete match the following worksheet: ${response.status} - ${errorData.message || 'Unknown error'}`);
    }

    const data = await response.json();
    console.log('Match the following worksheet deleted successfully:', data);
    return data;
  } catch (error) {
    console.error('Error deleting match the following worksheet:', error);
    throw error;
  }
};