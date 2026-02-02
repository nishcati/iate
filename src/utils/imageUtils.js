// src/utils/imageUtils.js
/**
 * Utility functions for handling image URLs and paths
 */

// Get the base URL for API and static files
const getBaseUrl = () => {
  // Use environment variable, fallback to current protocol and host
  return process.env.REACT_APP_API_URL || 
         process.env.REACT_APP_API_URL_2 || 
         `${window.location.protocol}//${window.location.host}`;
};

/**
 * Convert a relative image path to an absolute URL for PDF generation
 * @param {string} imagePath - Relative path like "/uploads/image.jpg" 
 * @returns {string} - Absolute URL like "https://iate.ncahtnish.in/uploads/image.jpg"
 */
export const getImageUrl = (imagePath) => {
  if (!imagePath) return '';
  
  // If already an absolute URL, return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  
  const baseUrl = getBaseUrl();
  
  // Remove /api from the base URL for static file serving
  const staticBaseUrl = baseUrl.replace('/api', '');
  
  // Ensure imagePath starts with /
  const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  
  const fullUrl = `${staticBaseUrl}${cleanPath}`;
  
  console.log('🖼️ Converting image path:', {
    original: imagePath,
    baseUrl: staticBaseUrl,
    final: fullUrl
  });
  
  return fullUrl;
};

/**
 * Convert multiple image paths to absolute URLs
 * @param {Array} imagePaths - Array of relative paths
 * @returns {Array} - Array of absolute URLs
 */
export const getImageUrls = (imagePaths) => {
  if (!Array.isArray(imagePaths)) return [];
  return imagePaths.map(path => getImageUrl(path));
};

/**
 * Prepare worksheet data for PDF generation by converting image paths
 * @param {Object} worksheet - Worksheet object with items array
 * @returns {Object} - Worksheet with absolute image URLs
 */
export const prepareWorksheetForPdf = (worksheet) => {
  if (!worksheet || !worksheet.items) return worksheet;
  
  const processedItems = worksheet.items.map(item => {
    if (item.type === 'image' && item.content) {
      return {
        ...item,
        content: getImageUrl(item.content),
        // Keep original path for reference
        originalPath: item.content
      };
    }
    return item;
  });
  
  const processedWorksheet = {
    ...worksheet,
    items: processedItems
  };
  
  console.log('📄 Prepared worksheet for PDF:', {
    original: worksheet.items.filter(item => item.type === 'image').map(item => item.content),
    processed: processedItems.filter(item => item.type === 'image').map(item => item.content)
  });
  
  return processedWorksheet;
};

/**
 * Validate image URL accessibility (for debugging)
 * @param {string} imageUrl - Full image URL to test
 * @returns {Promise<boolean>} - Whether image is accessible
 */
export const validateImageUrl = async (imageUrl) => {
  try {
    const response = await fetch(imageUrl, { method: 'HEAD' });
    const isValid = response.ok;
    
    console.log(' Image URL validation:', {
      url: imageUrl,
      status: response.status,
      valid: isValid
    });
    
    return isValid;
  } catch (error) {
    console.error(' Image URL validation failed:', {
      url: imageUrl,
      error: error.message
    });
    return false;
  }
};

/**
 * Test all image URLs in a worksheet
 * @param {Object} worksheet - Worksheet with image items
 * @returns {Promise<Object>} - Validation results
 */
export const validateWorksheetImages = async (worksheet) => {
  if (!worksheet || !worksheet.items) return { valid: [], invalid: [] };
  
  const imageItems = worksheet.items.filter(item => item.type === 'image');
  const validationPromises = imageItems.map(async (item) => {
    const url = getImageUrl(item.content);
    const isValid = await validateImageUrl(url);
    return { item, url, isValid };
  });
  
  const results = await Promise.all(validationPromises);
  
  return {
    valid: results.filter(r => r.isValid),
    invalid: results.filter(r => !r.isValid),
    summary: {
      total: results.length,
      valid: results.filter(r => r.isValid).length,
      invalid: results.filter(r => !r.isValid).length
    }
  };
};

export default {
  getImageUrl,
  getImageUrls,
  prepareWorksheetForPdf,
  validateImageUrl,
  validateWorksheetImages
};