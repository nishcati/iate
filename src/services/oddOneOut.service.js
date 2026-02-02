// src/services/oddOneOut.service.js - COMPLETE VERSION WITH IMAGE URL HANDLING
import { prepareWorksheetForPdf, validateWorksheetImages } from '../utils/imageUtils';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://iate.ncahtnish.in/api';

// Get auth token for flashcard app
const getAuthToken = () => {
  return localStorage.getItem('flashcard_auth_token') || localStorage.getItem('auth_token');
};

// Headers for JSON requests
const getJsonHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${getAuthToken()}`,
});

// Headers for file uploads (no Content-Type - let browser set it)
const getAuthHeaders = () => ({
  'Authorization': `Bearer ${getAuthToken()}`,
});

/**
 * MAIN METHOD: Create a worksheet (unified interface - routes to appropriate endpoint)
 * This is the method your existing React component uses!
 */
export const createOddOneOut = async (header, category, textItems = [], imageFiles = []) => {
  console.log('🎯 createOddOneOut called with:', { 
    header, 
    category, 
    textItemsCount: textItems.length, 
    imageFilesCount: imageFiles.length 
  });

  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }

    if (!header || header.trim() === '') {
      throw new Error('Header is required');
    }

    if (!category || !['word', 'images'].includes(category)) {
      throw new Error('Category must be either "word" or "images"');
    }

    if (category === 'word') {
      console.log(' Routing to text worksheet endpoint');
      
      if (textItems.length < 3 || textItems.length > 5) {
        throw new Error('Must provide between 3 and 5 text items for word category');
      }
      
      const validTextItems = textItems.filter(item => item && item.trim() !== '');
      if (validTextItems.length < 3) {
        throw new Error('At least 3 non-empty text items are required');
      }
      
      const payload = {
        header: header.trim(),
        textItems: validTextItems
      };

      console.log('📤 Sending JSON to /text endpoint:', payload);

      const response = await fetch(`${API_BASE_URL}/odd-one-out/text`, {
        method: 'POST',
        headers: getJsonHeaders(),
        body: JSON.stringify(payload),
      });

      console.log('📡 Text endpoint response status:', response.status);

      if (!response.ok) {
        let errorData;
        const contentType = response.headers.get('content-type');
        
        if (contentType && contentType.includes('application/json')) {
          errorData = await response.json();
        } else {
          const textResponse = await response.text();
          console.error(' Non-JSON error response:', textResponse);
          errorData = { message: `Server error: ${response.status}` };
        }
        
        console.error(' Text API Error:', response.status, errorData);
        throw new Error(errorData.message || `Failed to create text worksheet: ${response.status}`);
      }

      const data = await response.json();
      console.log(' Text worksheet created successfully:', data);
      return data;

    } else if (category === 'images') {
      console.log('🖼️ Routing to image worksheet endpoint');
      
      if (imageFiles.length < 3 || imageFiles.length > 5) {
        throw new Error('Must provide between 3 and 5 image files for images category');
      }
      
      // Validate all files before creating FormData
      for (let i = 0; i < imageFiles.length; i++) {
        const file = imageFiles[i];
        
        if (!file || !(file instanceof File)) {
          throw new Error(`Invalid file at position ${i + 1}: not a valid File object`);
        }
        
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
          throw new Error(`Invalid file type for ${file.name}. Only JPEG, PNG, and WebP images are allowed.`);
        }
        
        if (file.size > 10 * 1024 * 1024) {
          throw new Error(`File ${file.name} is too large. Maximum size is 10MB.`);
        }
        
        console.log(`File ${i + 1} validated:`, {
          name: file.name,
          type: file.type,
          size: file.size
        });
      }

      // Create FormData
      const formData = new FormData();
      formData.append('header', header.trim());
      
      // Append all image files
      for (let i = 0; i < imageFiles.length; i++) {
        const file = imageFiles[i];
        formData.append('images', file, file.name);
        console.log(`📎 Appended file ${i + 1}: ${file.name}`);
      }

      console.log('📤 Sending FormData to /images endpoint with', imageFiles.length, 'files');

      const response = await fetch(`${API_BASE_URL}/odd-one-out/images`, {
        method: 'POST',
        headers: getAuthHeaders(), // No Content-Type header for FormData
        body: formData,
      });

      console.log('📡 Images endpoint response status:', response.status);

      if (!response.ok) {
        let errorData;
        const contentType = response.headers.get('content-type');
        
        try {
          if (contentType && contentType.includes('application/json')) {
            errorData = await response.json();
          } else {
            const textResponse = await response.text();
            console.error(' Non-JSON error response:', textResponse);
            errorData = { message: textResponse || `Server error: ${response.status}` };
          }
        } catch (parseError) {
          console.error(' Failed to parse error response:', parseError);
          errorData = { message: `Server error: ${response.status}` };
        }
        
        console.error(' Images API Error:', response.status, errorData);
        throw new Error(errorData.message || `Failed to create image worksheet: ${response.status}`);
      }

      const data = await response.json();
      console.log(' Image worksheet created successfully:', data);
      return data;
    }

  } catch (error) {
    console.error(' Error creating odd one out worksheet:', {
      message: error.message,
      category,
      textItemsCount: textItems.length,
      imageFilesCount: imageFiles.length
    });
    throw error;
  }
};

/**
 * Update a worksheet (unified interface - routes to appropriate endpoint)
 */
export const updateOddOneOut = async (id, header, category, textItems = [], imageFiles = []) => {
  console.log('🎯 updateOddOneOut called with:', { 
    id, 
    header, 
    category, 
    textItemsCount: textItems.length, 
    imageFilesCount: imageFiles.length 
  });

  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }

    if (!id) {
      throw new Error('Worksheet ID is required');
    }

    if (category === 'word') {
      console.log(' Routing to text worksheet update endpoint');
      
      const payload = {};
      
      if (header && header.trim() !== '') {
        payload.header = header.trim();
      }
      
      if (textItems && Array.isArray(textItems) && textItems.length > 0) {
        if (textItems.length < 3 || textItems.length > 5) {
          throw new Error('Must provide between 3 and 5 text items');
        }
        payload.textItems = textItems;
      }

      const response = await fetch(`${API_BASE_URL}/odd-one-out/text/${id}`, {
        method: 'PUT',
        headers: getJsonHeaders(),
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to update text worksheet: ${response.status}`);
      }

      const data = await response.json();
      console.log(' Text worksheet updated successfully:', data);
      return data;
      
    } else if (category === 'images') {
      console.log('🖼️ Routing to image worksheet update endpoint');
      
      const formData = new FormData();
      
      if (header && header.trim() !== '') {
        formData.append('header', header.trim());
      }
      
      if (imageFiles && Array.isArray(imageFiles) && imageFiles.length > 0) {
        if (imageFiles.length < 3 || imageFiles.length > 5) {
          throw new Error('Must provide between 3 and 5 image files');
        }
        
        imageFiles.forEach((file) => {
          formData.append('images', file, file.name);
        });
      }

      const response = await fetch(`${API_BASE_URL}/odd-one-out/images/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to update image worksheet: ${response.status}`);
      }

      const data = await response.json();
      console.log(' Image worksheet updated successfully:', data);
      return data;
    } else {
      throw new Error('Category must be either "word" or "images"');
    }
  } catch (error) {
    console.error(' Error updating worksheet:', error);
    throw error;
  }
};

/**
 * Get all odd one out worksheets
 */
export const getOddOneOuts = async (params = {}) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }

    const queryParams = new URLSearchParams({
      page: params.page || 1,
      limit: params.limit || 50,
      includeInstitutional: params.includeInstitutional || 'false'
    });

    if (params.category && ['word', 'images'].includes(params.category)) {
      queryParams.append('category', params.category);
    }

    console.log(' Fetching worksheets with params:', Object.fromEntries(queryParams));

    const response = await fetch(`${API_BASE_URL}/odd-one-out?${queryParams}`, {
      method: 'GET',
      headers: getJsonHeaders(),
    });

    console.log('📡 Response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error(' API Error:', response.status, errorData);
      
      if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      } else {
        throw new Error(`Failed to fetch worksheets: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    }

    const data = await response.json();
    console.log(' Worksheets fetched successfully:', data);
    return data;
  } catch (error) {
    console.error(' Error fetching worksheets:', error);
    throw error;
  }
};

/**
 * Get a single odd one out worksheet by ID
 * Enhanced with image URL processing for PDF generation
 */
export const getOddOneOutById = async (id, prepareForPdf = false) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }

    if (!id) {
      throw new Error('Worksheet ID is required');
    }

    const response = await fetch(`${API_BASE_URL}/odd-one-out/${id}`, {
      method: 'GET',
      headers: getJsonHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      } else if (response.status === 404) {
        throw new Error('Worksheet not found.');
      } else {
        throw new Error(`Failed to fetch worksheet: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    }

    let data = await response.json();
    console.log(' Worksheet fetched successfully:', data);

    // If preparing for PDF, convert relative image paths to absolute URLs
    if (prepareForPdf && data.data && data.data.category === 'images') {
      console.log('📄 Preparing worksheet for PDF generation...');
      data.data = prepareWorksheetForPdf(data.data);
      
      // Optionally validate image URLs in development
      if (process.env.NODE_ENV === 'development') {
        const validation = await validateWorksheetImages(data.data);
        console.log(' Image URL validation results:', validation.summary);
        
        if (validation.invalid.length > 0) {
          console.warn('⚠️ Some images may not be accessible:', validation.invalid);
        }
      }
    }

    return data;
  } catch (error) {
    console.error(' Error fetching worksheet:', error);
    throw error;
  }
};

/**
 * Enhanced method specifically for PDF generation
 * Gets worksheet and ensures all image URLs are absolute
 */
export const getOddOneOutForPdf = async (id) => {
  console.log('📄 Fetching worksheet for PDF generation:', id);
  return getOddOneOutById(id, true);
};

/**
 * Delete an odd one out worksheet
 */
export const deleteOddOneOut = async (id) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }

    if (!id) {
      throw new Error('Worksheet ID is required');
    }

    const response = await fetch(`${API_BASE_URL}/odd-one-out/${id}`, {
      method: 'DELETE',
      headers: getJsonHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      } else if (response.status === 404) {
        throw new Error('Worksheet not found or access denied.');
      } else {
        throw new Error(`Failed to delete worksheet: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    }

    const data = await response.json();
    console.log(' Worksheet deleted successfully:', data);
    return data;
  } catch (error) {
    console.error(' Error deleting worksheet:', error);
    throw error;
  }
};