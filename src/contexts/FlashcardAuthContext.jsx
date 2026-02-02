import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Token key for flashcard application
const FLASHCARD_TOKEN_KEY = 'flashcard_auth_token';

const LogoutHandler = () => {
  const { logout } = useFlashcardAuth();
  const navigate = useNavigate();

  const handleForceLogout = async () => {
    await logout(() => {
      // Force navigation immediately
      window.location.href = '/flashcard-login';
    });
  };

  return (
    <button onClick={handleForceLogout}>Force Logout</button>
  );
};
// Initial state
const initialState = {
  user: null,
  token: localStorage.getItem(FLASHCARD_TOKEN_KEY),
  isAuthenticated: !!localStorage.getItem(FLASHCARD_TOKEN_KEY),
  isLoading: false,
  isLoggingOut: false,
  error: null,
  isInitialized: false,
};

// Create context
const FlashcardAuthContext = createContext(null);

// Define reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        isLoading: true,
        isLoggingOut: false,
        error: null,
      };
    case 'LOGOUT_START':
      return {
        ...state,
        isLoggingOut: true,
        isLoading: false,
        error: null,
      };
    case 'AUTH_SUCCESS':
      return {
        ...state,
        isLoading: false,
        isLoggingOut: false,
        isAuthenticated: true,
        user: action.payload.user,
        token: action.payload.token,
        error: null,
        isInitialized: true,
      };
    case 'AUTH_ERROR':
      return {
        ...state,
        isLoading: false,
        isLoggingOut: false,
        error: action.payload,
        isInitialized: true,
      };
    case 'AUTH_LOGOUT':
      return {
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        isLoggingOut: false,
        error: null,
        isInitialized: true,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    case 'INIT_COMPLETE':
      return {
        ...state,
        isInitialized: true,
      };
    default:
      return state;
  }
};

// API Base URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://iate.ncahtnish.in/api';

// Auth API functions
const authApi = {
  async login(credentials, signal) {
    console.log('Making API call to:', `${API_BASE_URL}/userfc/login`);
    console.log('With credentials:', { email: credentials.email });
    
    const response = await fetch(`${API_BASE_URL}/userfc/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
      signal, // Pass AbortSignal
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Login API error:', errorData);
      throw new Error(errorData.message || `Login failed with status ${response.status}`);
    }

    const data = await response.json();
    console.log('Login API success:', { ...data, token: data.token ? '[PRESENT]' : '[MISSING]' });
    return data;
  },

  async getCurrentUser(signal) {
    const token = localStorage.getItem(FLASHCARD_TOKEN_KEY);
    
    if (!token || token === 'null' || token === 'undefined' || token.trim() === '') {
      throw new Error('No valid authentication token found');
    }

    console.log('Getting current user with token');
    
    const response = await fetch(`${API_BASE_URL}/userfc/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      signal, // Pass AbortSignal
    });

    if (!response.ok) {
      console.error('Get current user failed with status:', response.status);
      if (response.status === 401) {
        localStorage.removeItem(FLASHCARD_TOKEN_KEY);
        sessionStorage.removeItem(FLASHCARD_TOKEN_KEY);
      }
      throw new Error(`Failed to get current user: ${response.status}`);
    }

    const data = await response.json();
    console.log('Current user retrieved successfully');
    return data.user || data.data;
  },

  async logout() {
    const token = localStorage.getItem(FLASHCARD_TOKEN_KEY);
    
    if (!token || token === 'null' || token === 'undefined' || token.trim() === '') {
      console.log('No valid token found, skipping API logout call');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/userfc/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        console.warn('Logout API call failed, but continuing with local logout');
      }
    } catch (error) {
      console.error('Logout request failed:', error);
    }
  },

  async createSampleUser() {
    console.log('Creating sample user');
    
    const response = await fetch(`${API_BASE_URL}/userfc/create-sample-user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Create sample user error:', errorData);
      throw new Error(errorData.message || `Failed to create sample user: ${response.status}`);
    }

    const data = await response.json();
    console.log('Sample user created successfully');
    return data;
  },

  async forgotPassword(email) {
    console.log('Sending forgot password request for:', email);
    
    const response = await fetch(`${API_BASE_URL}/userfc/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Forgot password error:', errorData);
      throw new Error(errorData.message || `Failed to send reset email: ${response.status}`);
    }

    const data = await response.json();
    console.log('Forgot password request successful');
    return data;
  },

  async resetPassword(token, password) {
    console.log('Sending reset password request');
    
    const response = await fetch(`${API_BASE_URL}/userfc/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token, password }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Reset password error:', errorData);
      throw new Error(errorData.message || `Failed to reset password: ${response.status}`);
    }

    const data = await response.json();
    console.log('Password reset successful');
    return data;
  },
};

// FlashcardAuthProvider component
export const FlashcardAuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const navigate = useNavigate(); 
  // Initialize authentication on mount
// Update initializeAuth in useEffect
useEffect(() => {
  const abortController = new AbortController();
  const initializeAuth = async () => {
    const token = localStorage.getItem(FLASHCARD_TOKEN_KEY);
    
    if (!token || token === 'null' || token === 'undefined' || token.trim() === '') {
      dispatch({ type: 'INIT_COMPLETE' });
      return;
    }

    try {
      dispatch({ type: 'AUTH_START' });
      const user = await authApi.getCurrentUser(abortController.signal);
      dispatch({ 
        type: 'AUTH_SUCCESS', 
        payload: { user, token } 
      });
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('Initialize auth request aborted');
        return;
      }
      console.error('Failed to initialize auth:', error);
      localStorage.removeItem(FLASHCARD_TOKEN_KEY);
      dispatch({ type: 'AUTH_LOGOUT' });
    }
  };

  initializeAuth();

  return () => {
    abortController.abort();
  };
}, []);

  const login = async (credentials) => {
    const abortController = new AbortController();
    try {
      dispatch({ type: 'CLEAR_ERROR' });
      dispatch({ type: 'AUTH_START' });

      console.log('Starting login process with rememberMe:', credentials.rememberMe);

      const response = await authApi.login(credentials, abortController.signal);

      const user = response.user || response.data;
      const token = response.token;

      if (!token) {
        console.error('Login response missing token:', response);
        throw new Error('No authentication token received from server');
      }

      if (!user) {
        console.error('Login response missing user data:', response);
        throw new Error('No user data received from server');
      }

      console.log('Login successful, storing token');
      localStorage.setItem(FLASHCARD_TOKEN_KEY, token);

      // Store rememberMe preference if enabled
      if (credentials.rememberMe) {
        localStorage.setItem('flashcard_remember_me', 'true');
      } else {
        localStorage.removeItem('flashcard_remember_me');
      }

      dispatch({ type: 'AUTH_SUCCESS', payload: { user, token } });

      return { user, token };
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('Login request aborted');
        return;
      }
      console.error('Login failed:', error);
      localStorage.removeItem(FLASHCARD_TOKEN_KEY);
      localStorage.removeItem('flashcard_remember_me');
      const errorMessage = error instanceof Error ? error.message : 'Failed to login';
      dispatch({ type: 'AUTH_ERROR', payload: errorMessage });
      throw error;
    } finally {
      abortController.signal.aborted || abortController.abort();
    }
  };

  const register = async (credentials) => {
    try {
      dispatch({ type: 'AUTH_START' });
      console.log('Starting registration process');
      
      const response = await authApi.register(credentials);
      
      const user = response.user || response.data;
      const token = response.token;
      
      if (!token) {
        console.error('Register response missing token:', response);
        throw new Error('No authentication token received from server');
      }
      
      if (!user) {
        console.error('Register response missing user data:', response);
        throw new Error('No user data received from server');
      }
      
      console.log('Registration successful, storing token');
      localStorage.setItem(FLASHCARD_TOKEN_KEY, token);
      dispatch({ type: 'AUTH_SUCCESS', payload: { user, token } });
      
      return { user, token };
    } catch (error) {
      console.error('Registration failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to register';
      dispatch({ type: 'AUTH_ERROR', payload: errorMessage });
      throw error;
    }
  };

  const logout = async (onComplete) => {
    console.log('Starting logout process');
    dispatch({ type: 'LOGOUT_START' });
  
    try {
      // Call logout API first (optional, continue even if it fails)
      const token = localStorage.getItem(FLASHCARD_TOKEN_KEY);
      if (token && token !== 'null' && token !== 'undefined' && token.trim() !== '') {
        try {
          await authApi.logout();
        } catch (err) {
          console.warn('Logout API error (ignored):', err);
        }
      }
    } catch (error) {
      console.warn('Logout API call failed, continuing with local logout:', error);
    }
  
    // Clear all storage immediately
    localStorage.removeItem(FLASHCARD_TOKEN_KEY);
    localStorage.removeItem('flashcard_remember_me');
    sessionStorage.removeItem(FLASHCARD_TOKEN_KEY);

    // Clear any other flashcard-related storage
    Object.keys(localStorage).forEach(key => {
      if (key.includes('flashcard') || key.includes('auth')) {
        localStorage.removeItem(key);
      }
    });

    Object.keys(sessionStorage).forEach(key => {
      if (key.includes('flashcard') || key.includes('auth')) {
        sessionStorage.removeItem(key);
      }
    });
  
    // Abort any pending requests
    if (window.abortController) {
      window.abortController.abort();
    }
  
    // Update state immediately
    dispatch({ type: 'AUTH_LOGOUT' });
  
    // Execute callback immediately after state update
    if (typeof onComplete === 'function') {
      // Use requestAnimationFrame to ensure state has been updated
      requestAnimationFrame(() => {
        onComplete();
      });
    }
  };
  

  const createSampleUser = async () => {
    try {
      dispatch({ type: 'AUTH_START' });
      const result = await authApi.createSampleUser();
      dispatch({ type: 'CLEAR_ERROR' });
      return result;
    } catch (error) {
      console.error('Create sample user failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to create sample user';
      dispatch({ type: 'AUTH_ERROR', payload: errorMessage });
      throw error;
    }
  };

  const forgotPassword = async (email) => {
    try {
      dispatch({ type: 'AUTH_START' });
      const result = await authApi.forgotPassword(email);
      dispatch({ type: 'CLEAR_ERROR' });
      return result;
    } catch (error) {
      console.error('Forgot password failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to send reset email';
      dispatch({ type: 'AUTH_ERROR', payload: errorMessage });
      throw error;
    }
  };

  const resetPassword = async (token, password) => {
    try {
      dispatch({ type: 'AUTH_START' });
      const result = await authApi.resetPassword(token, password);
      dispatch({ type: 'CLEAR_ERROR' });
      return result;
    } catch (error) {
      console.error('Reset password failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to reset password';
      dispatch({ type: 'AUTH_ERROR', payload: errorMessage });
      throw error;
    }
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value = {
    ...state,
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
    createSampleUser,
    clearError,
  };

  return (
    <FlashcardAuthContext.Provider value={value}>
      {children}
    </FlashcardAuthContext.Provider>
  );
};

// Custom hook to use flashcard auth context
export const useFlashcardAuth = () => {
  const context = useContext(FlashcardAuthContext);
  if (!context) {
    throw new Error('useFlashcardAuth must be used within a FlashcardAuthProvider');
  }
  return context;
};

// Export for backward compatibility
export const useAuth = useFlashcardAuth;