// src/utils/authApiWrapper.js
// Enhanced API wrapper that handles authentication with immediate logout support

import { useFlashcardAuth } from '../contexts/FlashcardAuthContext';

/**
 * Enhanced API wrapper that respects authentication state and handles immediate logout
 */
export const useAuthenticatedApi = () => {
  const { isAuthenticated, isLoggingOut, token, logout } = useFlashcardAuth();

  const makeAuthenticatedRequest = async (url, options = {}) => {
    // Prevent API calls during logout
    if (isLoggingOut) {
      console.log('Skipping API call during logout:', url);
      throw new Error('Request cancelled - logout in progress');
    }

    if (!isAuthenticated || !token || token === 'null') {
      console.log('Skipping API call - not authenticated:', url);
      throw new Error('Not authenticated');
    }

    // Add authentication header
    const authenticatedOptions = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
        'Authorization': `Bearer ${token}`,
      },
    };

    try {
      const response = await fetch(url, authenticatedOptions);

      // Handle 401 errors by triggering immediate logout
      if (response.status === 401 && !isLoggingOut) {
        console.warn('Received 401 - token expired, performing immediate logout');
        await logout(); // This will immediately redirect to login page
        throw new Error('Authentication failed - redirected to login');
      }

      return response;
    } catch (error) {
      if (isLoggingOut) {
        console.log('Request failed during logout, ignoring:', error.message);
        throw new Error('Request cancelled - logout in progress');
      }
      throw error;
    }
  };

  return { makeAuthenticatedRequest, isAuthenticated, isLoggingOut };
};