// src/services/activityCard.service.js
const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://iate.ncahtnish.in/api';

// Helper function to get authentication token
const getAuthToken = () => {
  return localStorage.getItem('flashcard_auth_token') || localStorage.getItem('token');
};

// Helper function to get headers with authentication
const getHeaders = (includeContentType = true) => {
  const headers = {
    'Authorization': `Bearer ${getAuthToken()}`,
  };
  
  if (includeContentType) {
    headers['Content-Type'] = 'application/json';
  }
  
  return headers;
};

/**
 * Create a new activity card
 * @param {string} heading - The heading for the activity card
 * @param {File} imageFile - The image file to upload
 * @returns {Promise} - Promise with the created activity card data
 */
export const createActivityCard = async (heading, imageFile) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    // Ensure heading is a string
    if (!heading || typeof heading !== 'string' || heading.trim() === '') {
      throw new Error('Heading is required and must be a valid string');
    }

    if (!imageFile) {
      throw new Error('Image file is required');
    }

    console.log('Creating activity card with:', {
      heading,
      fileName: imageFile.name,
      fileType: imageFile.type,
      fileSize: imageFile.size
    });

    const formData = new FormData();
    formData.append('heading', heading.trim());
    formData.append('image', imageFile);

    const response = await fetch(`${API_BASE_URL}/activity-cards`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Failed to create activity card: ${response.status} - ${errorData.message || 'Unknown error'}`);
    }

    const data = await response.json();
    console.log('Activity card created successfully:', data);
    return data;
  } catch (error) {
    console.error('Error creating activity card:', error);
    throw error;
  }
};

/**
 * Get all activity cards
 * @param {Object} params - Query parameters (page, limit, includeInstitutional)
 * @returns {Promise} - Promise with activity cards data
 */
export const getActivityCards = async (params = {}) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    const queryParams = new URLSearchParams({
      page: params.page || 1,
      limit: params.limit || 50,
      includeInstitutional: params.includeInstitutional || 'false'
    });

    const response = await fetch(`${API_BASE_URL}/activity-cards?${queryParams}`, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Failed to fetch activity cards: ${response.status} - ${errorData.message || 'Unknown error'}`);
    }

    const data = await response.json();
    console.log('Activity cards fetched successfully:', data);
    return data;
  } catch (error) {
    console.error('Error fetching activity cards:', error);
    throw error;
  }
};

/**
 * Get a single activity card by ID
 * @param {string} id - Activity card ID
 * @returns {Promise} - Promise with activity card data
 */
export const getActivityCardById = async (id) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_BASE_URL}/activity-cards/${id}`, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Failed to fetch activity card: ${response.status} - ${errorData.message || 'Unknown error'}`);
    }

    const data = await response.json();
    console.log('Activity card fetched successfully:', data);
    return data;
  } catch (error) {
    console.error('Error fetching activity card:', error);
    throw error;
  }
};

/**
 * Update an activity card
 * @param {string} id - Activity card ID
 * @param {string} heading - Updated heading (optional)
 * @param {File} imageFile - Updated image file (optional)
 * @returns {Promise} - Promise with updated activity card data
 */
export const updateActivityCard = async (id, heading, imageFile) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    const formData = new FormData();

    if (heading && typeof heading === 'string' && heading.trim() !== '') {
      formData.append('heading', heading.trim());
    }
    
    if (imageFile) {
      formData.append('image', imageFile);
    }

    const response = await fetch(`${API_BASE_URL}/activity-cards/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Failed to update activity card: ${response.status} - ${errorData.message || 'Unknown error'}`);
    }

    const data = await response.json();
    console.log('Activity card updated successfully:', data);
    return data;
  } catch (error) {
    console.error('Error updating activity card:', error);
    throw error;
  }
};

/**
 * Delete an activity card
 * @param {string} id - Activity card ID
 * @returns {Promise} - Promise with deletion confirmation
 */
export const deleteActivityCard = async (id) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_BASE_URL}/activity-cards/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Failed to delete activity card: ${response.status} - ${errorData.message || 'Unknown error'}`);
    }

    const data = await response.json();
    console.log('Activity card deleted successfully:', data);
    return data;
  } catch (error) {
    console.error('Error deleting activity card:', error);
    throw error;
  }
};