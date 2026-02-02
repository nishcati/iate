// src/contexts/ThemeContext.jsx
import React, { createContext, useState, useEffect, useContext } from 'react';

// Create the Theme Context
const ThemeContext = createContext();

const ThemeProvider = ({ children }) => {
  // Initialize state from localStorage if available
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const savedMode = localStorage.getItem('darkMode');
      return savedMode === 'true';
    } catch (error) {
      return false;
    }
  });

  const [language, setLanguage] = useState(() => {
    try {
      const savedLanguage = localStorage.getItem('language');
      return savedLanguage || 'en';
    } catch (error) {
      return 'en';
    }
  });

  // Color schemes for light and dark modes
  const getColors = () => {
    const lightColors = {
      primary: '#6B46C1',
      primaryDark: '#553C9A',
      primaryLight: '#8B5CF6',
      background: '#FFFFFF',
      lightBg: '#F7FAFC',
      text: '#2D3748',
      textSecondary: '#718096',
      error: '#E53E3E'
    };

    const darkColors = {
      primary: '#8B5CF6',
      primaryDark: '#7C3AED',
      primaryLight: '#A78BFA',
      background: '#1A202C',
      lightBg: '#2D3748',
      text: '#F7FAFC',
      textSecondary: '#CBD5E0',
      error: '#FC8181'
    };

    return darkMode ? darkColors : lightColors;
  };

  // Effect to save darkMode preference to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('darkMode', darkMode.toString());
      // Apply dark mode class to body only for CP section
      if (darkMode) {
        document.body.classList.add('dark-mode');
      } else {
        document.body.classList.remove('dark-mode');
      }
    } catch (error) {
      console.error('Error saving dark mode preference:', error);
    }

    // Cleanup: Remove dark-mode class when component unmounts (when leaving /cp section)
    return () => {
      document.body.classList.remove('dark-mode');
    };
  }, [darkMode]);

  // Effect to save language preference to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('language', language);
    } catch (error) {
      console.error('Error saving language preference:', error);
    }
  }, [language]);

  // Toggle dark mode
  const toggleDarkMode = (value) => {
    if (value !== undefined) {
      setDarkMode(value);
    } else {
      setDarkMode(prev => !prev);
    }
  };

  // Change language
  const changeLanguage = (lang) => {
    setLanguage(lang);
  };

  // Context value
  const value = {
    darkMode,
    toggleDarkMode,
    language,
    changeLanguage,
    colors: getColors()
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

// Custom hook to use the theme context
const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Safe hook that doesn't throw - returns null if not in provider
const useThemeSafe = () => {
  const context = useContext(ThemeContext);
  return context || null;
};

// Export everything
export { ThemeContext, ThemeProvider, useTheme, useThemeSafe };
export default ThemeProvider;
