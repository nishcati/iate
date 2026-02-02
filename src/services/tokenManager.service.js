// src/services/tokenManager.service.js
const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://iate.ncahtnish.in/api';

class TokenManager {
  constructor() {
    this.tokenKey = 'flashcard_auth_token';
    this.refreshTokenKey = 'flashcard_refresh_token';
    this.isRefreshing = false;
    this.failedQueue = [];
  }

  /**
   * Get the current access token
   */
  getToken() {
    return localStorage.getItem(this.tokenKey);
  }

  /**
   * Get the refresh token
   */
  getRefreshToken() {
    return localStorage.getItem(this.refreshTokenKey);
  }

  /**
   * Set tokens in storage
   */
  setTokens(accessToken, refreshToken = null) {
    if (accessToken) {
      localStorage.setItem(this.tokenKey, accessToken);
    }
    if (refreshToken) {
      localStorage.setItem(this.refreshTokenKey, refreshToken);
    }
  }

  /**
   * Clear all tokens
   */
  clearTokens() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.refreshTokenKey);
  }

  /**
   * Check if token is expired
   */
  isTokenExpired(token) {
    if (!token) return true;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp < currentTime;
    } catch (error) {
      console.error('Error parsing token:', error);
      return true;
    }
  }

  /**
   * Refresh the access token
   */
  async refreshAccessToken() {
    const refreshToken = this.getRefreshToken();
    
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        throw new Error('Token refresh failed');
      }

      const data = await response.json();
      
      if (data.status === 'success' && data.token) {
        this.setTokens(data.token, data.refreshToken || refreshToken);
        return data.token;
      } else {
        throw new Error('Invalid refresh response');
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      this.clearTokens();
      throw error;
    }
  }

  /**
   * Get a valid token, refreshing if necessary
   */
  async getValidToken() {
    const currentToken = this.getToken();
    
    if (!currentToken) {
      throw new Error('No token available');
    }

    // If token is not expired, return it
    if (!this.isTokenExpired(currentToken)) {
      return currentToken;
    }

    // If we're already refreshing, wait for it to complete
    if (this.isRefreshing) {
      return new Promise((resolve, reject) => {
        this.failedQueue.push({ resolve, reject });
      });
    }

    this.isRefreshing = true;

    try {
      const newToken = await this.refreshAccessToken();
      this.processQueue(null, newToken);
      return newToken;
    } catch (error) {
      this.processQueue(error, null);
      throw error;
    } finally {
      this.isRefreshing = false;
    }
  }

  /**
   * Process queued requests after token refresh
   */
  processQueue(error, token = null) {
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error);
      } else {
        resolve(token);
      }
    });
    
    this.failedQueue = [];
  }

  /**
   * Make an authenticated request with automatic token refresh
   */
  async makeAuthenticatedRequest(url, options = {}) {
    try {
      const token = await this.getValidToken();
      
      const authenticatedOptions = {
        ...options,
        headers: {
          ...options.headers,
          'Authorization': `Bearer ${token}`,
        },
      };

      const response = await fetch(url, authenticatedOptions);

      // If we get a 401, the token might be expired
      if (response.status === 401) {
        const errorData = await response.json().catch(() => ({}));
        
        // If it's a token expired error, try to refresh and retry
        if (errorData.code === 'TOKEN_EXPIRED') {
          try {
            const newToken = await this.refreshAccessToken();
            const retryOptions = {
              ...options,
              headers: {
                ...options.headers,
                'Authorization': `Bearer ${newToken}`,
              },
            };
            
            return await fetch(url, retryOptions);
          } catch (refreshError) {
            // Refresh failed, redirect to login
            this.handleAuthenticationFailure();
            throw new Error('Authentication failed. Please log in again.');
          }
        } else {
          // Other auth errors, redirect to login
          this.handleAuthenticationFailure();
          throw new Error('Authentication failed. Please log in again.');
        }
      }

      return response;
    } catch (error) {
      // Network or other errors
      if (error.message.includes('Authentication failed')) {
        throw error;
      }
      
      console.error('Request error:', error);
      throw new Error('Request failed. Please try again.');
    }
  }

  /**
   * Handle authentication failure
   */
  handleAuthenticationFailure() {
    this.clearTokens();
    
    // Dispatch custom event for auth failure
    window.dispatchEvent(new CustomEvent('authenticationFailed', {
      detail: { reason: 'Token expired or invalid' }
    }));
    
    // Redirect to login page
    window.location.href = '/login';
  }

  /**
   * Set up automatic token refresh before expiration
   */
  setupAutoRefresh() {
    const checkInterval = 5 * 60 * 1000; // Check every 5 minutes
    const refreshThreshold = 10 * 60; // Refresh if token expires in 10 minutes
    
    setInterval(async () => {
      const token = this.getToken();
      
      if (token && !this.isTokenExpired(token)) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          const currentTime = Date.now() / 1000;
          const timeUntilExpiry = payload.exp - currentTime;
          
          // If token expires soon, refresh it
          if (timeUntilExpiry < refreshThreshold) {
            console.log('Token expiring soon, refreshing...');
            await this.refreshAccessToken();
          }
        } catch (error) {
          console.error('Auto refresh error:', error);
        }
      }
    }, checkInterval);
  }
}

// Create singleton instance
const tokenManager = new TokenManager();

export default tokenManager;