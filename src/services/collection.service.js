// src/services/collection.service.js

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://iate.ncahtnish.in/api';

//  FIXED: Get base URL for static files (without /api)
const getStaticBaseUrl = () => {
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL.replace('/api', '');
  }
  return 'https://iate.ncahtnish.in';
};

// Get auth token for flashcard app
const getAuthToken = () => {
  return localStorage.getItem('flashcard_auth_token') || localStorage.getItem('auth_token');
};

//  Headers for JSON requests
const getJsonHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${getAuthToken()}`,
});

//  Headers for file uploads (no Content-Type)
const getAuthHeaders = () => ({
  'Authorization': `Bearer ${getAuthToken()}`,
});

//  ENHANCED: Better image URL construction with validation
const getImageUrl = (url) => {
  console.log(' Processing image URL:', url);
  
  if (!url) {
    console.warn(' No URL provided');
    return '';
  }
  
  // If already a complete URL, return as is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    console.log(' Complete URL found:', url);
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
  
  console.log(' Constructed URL:', constructedUrl);
  return constructedUrl;
};

//  NEW: Test image URL accessibility
const testImageUrl = async (url) => {
  try {
    const response = await fetch(url, { method: 'HEAD' });
    console.log(`🧪 URL test result for ${url}:`, {
      status: response.status,
      ok: response.ok,
      headers: {
        'content-type': response.headers.get('content-type'),
        'content-length': response.headers.get('content-length')
      }
    });
    return response.ok;
  } catch (error) {
    console.error(` URL test failed for ${url}:`, error);
    return false;
  }
};

// Get all collections
export const getCollections = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/collections`, {
      method: 'GET',
      headers: getJsonHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch collections: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching collections:', error);
    throw error;
  }
};

// Get all collections (from all endpoint)
export const getAllCollections = async () => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    console.log('Fetching collections from:', `${API_BASE_URL}/collections/all`);

    const response = await fetch(`${API_BASE_URL}/collections/all`, {
      method: 'GET',
      headers: getJsonHeaders(),
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('API Error:', errorData);
      throw new Error(`Failed to fetch collections: ${response.status} - ${errorData.message || 'Unknown error'}`);
    }

    const data = await response.json();
    console.log('Collections API response:', data);
    console.log('Collections send:', data.data);
    
    if (data.status === 'success' && data.data) {
      return data;
    } else if (Array.isArray(data)) {
      return data;
    } else {
      console.error('Unexpected response format:', data);
      return [];
    }
  } catch (error) {
    console.error('Error fetching all collections:', error);
    throw error;
  }
};

//  ENHANCED: Get photos for a specific collection with better URL handling
export const getCollectionPhotos = async (collectionId) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    console.log(' Fetching photos for collection:', collectionId);

    const response = await fetch(`${API_BASE_URL}/collections/${collectionId}/photos`, {
      method: 'GET',
      headers: getJsonHeaders(),
    });

    console.log('📡 Response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      if (response.status === 404) {
        throw new Error('Collection not found');
      } else if (response.status === 403) {
        throw new Error('You do not have permission to view this collection');
      } else if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      } else {
        throw new Error(`Failed to fetch collection photos: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    }

    const data = await response.json();
    console.log('📸 Raw collection photos response:', data);
    
    if (data.status === 'success') {
      // UPDATED: Handle both old and new response structures
      let collection = {};
      let photos = [];
      
      // New structure: data.collection and data.photos directly
      if (data.collection && data.photos) {
        collection = data.collection;
        photos = Array.isArray(data.photos) ? data.photos : [];
      }
      // Old structure: data.data.collection and data.data.photos
      else if (data.data) {
        collection = data.data.collection || {};
        
        if (data.data.photos) {
          if (Array.isArray(data.data.photos)) {
            photos = data.data.photos;
          } else if (data.data.photos.items && Array.isArray(data.data.photos.items)) {
            photos = data.data.photos.items;
          }
        }
      }
      
      console.log(' Parsed response:', { collectionTitle: collection.title, photoCount: photos.length });
      
      // Process and validate photo URLs (rest of your existing code)
      const processedPhotos = await Promise.all(photos.map(async (photo, index) => {
        const originalUrl = photo.url;
        const processedUrl = getImageUrl(originalUrl);
        
        console.log(`📷 Processing photo ${index + 1}:`, {
          title: photo.title,
          originalUrl,
          processedUrl,
          filename: photo.filename
        });

        // Test the URL in development mode
        if (process.env.NODE_ENV === 'development') {
          const isAccessible = await testImageUrl(processedUrl);
          console.log(`${isAccessible ? '' : ''} URL accessibility test:`, processedUrl);
        }
        
        return {
          ...photo,
          url: processedUrl,
          originalUrl // Keep original for debugging
        };
      }));
      
      console.log(' Processed photos:', processedPhotos.length, 'photos processed');
      console.log(' Collection data:', collection);
      
      return {
        collection: collection,
        photos: processedPhotos
      };
    } else {
      console.warn('⚠️ Unexpected response format, returning empty structure');
      return {
        collection: {},
        photos: []
      };
    }
  } catch (error) {
    console.error(' Error fetching collection photos:', error);
    throw error;
  }
};

//  NEW: Check server uploads health
export const checkUploadsHealth = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/uploads/health`, {
      method: 'GET',
      headers: getJsonHeaders(),
    });

    if (response.ok) {
      const data = await response.json();
      console.log(' Uploads health check:', data);
      return data;
    } else {
      console.warn('⚠️ Uploads health check failed:', response.status);
      return null;
    }
  } catch (error) {
    console.error(' Uploads health check error:', error);
    return null;
  }
};

// Create a new collection
export const createCollection = async (collectionData) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_BASE_URL}/collections`, {
      method: 'POST',
      headers: getJsonHeaders(),
      body: JSON.stringify(collectionData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Failed to create collection: ${response.status} - ${errorData.message || 'Unknown error'}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error creating collection:', error);
    throw error;
  }
};

// Update a collection
export const updateCollection = async (collectionId, collectionData) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_BASE_URL}/collections/${collectionId}`, {
      method: 'PUT',
      headers: getJsonHeaders(),
      body: JSON.stringify(collectionData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Failed to update collection: ${response.status} - ${errorData.message || 'Unknown error'}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error updating collection:', error);
    throw error;
  }
};

// Delete a collection
export const deleteCollection = async (collectionId) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_BASE_URL}/collections/${collectionId}`, {
      method: 'DELETE',
      headers: getJsonHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Failed to delete collection: ${response.status} - ${errorData.message || 'Unknown error'}`);
    }

    return true;
  } catch (error) {
    console.error('Error deleting collection:', error);
    throw error;
  }
};

//  ENHANCED: Upload photo with better error handling and progress tracking
export const uploadPhotoToCollection = async (collectionId, photoFile, title = '', description = '') => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    // Client-side validation
    if (!photoFile) {
      throw new Error('No photo file provided');
    }

    if (!collectionId) {
      throw new Error('Collection ID is required');
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(photoFile.type)) {
      throw new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.');
    }

    // Validate file size (5MB)
    if (photoFile.size > 5 * 1024 * 1024) {
      throw new Error('File size too large. Maximum size is 5MB.');
    }

    console.log('📤 Starting upload:', {
      collectionId,
      fileName: photoFile.name,
      fileType: photoFile.type,
      fileSize: `${(photoFile.size / 1024 / 1024).toFixed(2)} MB`,
      title,
      description
    });

    // Create FormData
    const formData = new FormData();
    formData.append('photo', photoFile);
    formData.append('title', title || photoFile.name.replace(/\.[^/.]+$/, '') || 'Untitled');
    formData.append('description', description || '');

    // Debug FormData
    console.log('📋 FormData contents:');
    for (let [key, value] of formData.entries()) {
      if (value instanceof File) {
        console.log(`${key}: File(${value.name}, ${value.size} bytes, ${value.type})`);
      } else {
        console.log(`${key}: ${value}`);
      }
    }

    // Upload with proper headers
    const response = await fetch(`${API_BASE_URL}/collections/${collectionId}/photos`, {
      method: 'POST',
      headers: getAuthHeaders(), // No Content-Type - browser sets multipart/form-data
      body: formData,
    });

    console.log('📡 Upload response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error(' Upload failed:', response.status, errorData);
      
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
      } else if (response.status === 403) {
        throw new Error('You do not have permission to add photos to this collection.');
      } else if (response.status === 404) {
        throw new Error('Collection not found.');
      } else if (response.status === 413) {
        throw new Error('File too large. Maximum size is 5MB.');
      } else {
        throw new Error(`Upload failed: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    }

    const data = await response.json();
    console.log(' Upload successful:', data);
    
    if (data.status === 'success' && data.data) {
      return data.data;
    } else {
      return data;
    }
  } catch (error) {
    console.error(' Error uploading photo:', error);
    throw error;
  }
};

// Update photo order
export const updatePhotoOrder = async (collectionId, photoIds) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    if (!Array.isArray(photoIds) || photoIds.length === 0) {
      throw new Error('Invalid photo order data');
    }

    console.log('🔄 Updating photo order:', { collectionId, photoCount: photoIds.length });

    const response = await fetch(`${API_BASE_URL}/collections/${collectionId}/photos/reorder`, {
      method: 'PUT',
      headers: getJsonHeaders(),
      body: JSON.stringify({
        photoIds: photoIds
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      if (response.status === 404) {
        throw new Error('Collection not found');
      } else if (response.status === 403) {
        throw new Error('You do not have permission to modify this collection');
      } else {
        throw new Error(`Failed to update photo order: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    }

    const data = await response.json();
    console.log(' Photo order updated successfully');
    return data;
  } catch (error) {
    console.error(' Error updating photo order:', error);
    throw error;
  }
};

// Delete photo from collection
export const deletePhotoFromCollection = async (collectionId, photoId) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    if (!collectionId || !photoId) {
      throw new Error('Collection ID and Photo ID are required');
    }

    console.log(' Deleting photo:', { collectionId, photoId });

    const response = await fetch(`${API_BASE_URL}/collections/${collectionId}/photos/${photoId}`, {
      method: 'DELETE',
      headers: getJsonHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      if (response.status === 404) {
        throw new Error('Photo or collection not found');
      } else if (response.status === 403) {
        throw new Error('You do not have permission to delete photos from this collection');
      } else {
        throw new Error(`Failed to delete photo: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    }

    const data = await response.json();
    console.log(' Photo deleted successfully');
    return data;
  } catch (error) {
    console.error(' Error deleting photo:', error);
    throw error;
  }
};

// Export the helper function for use in components
export { getImageUrl, testImageUrl };