// src/contexts/AccessibilityContext.js
import React, { createContext, useContext, useReducer, useEffect } from 'react';

const AccessibilityContext = createContext();

// Accessibility state interface
const initialState = {
  // Visual Adjustments
  fontSize: 'normal', // 'small', 'normal', 'large', 'extra-large'
  fontFamily: 'default', // 'default', 'dyslexia-friendly', 'high-readability'
  lineHeight: 'normal', // 'normal', 'increased', 'double'
  letterSpacing: 'normal', // 'normal', 'increased', 'wide'
  contrast: 'normal', // 'normal', 'high', 'inverted', 'monochrome'
  colorScheme: 'system', // 'system', 'light', 'dark'
  
  // Motor/Navigation
  largerClickTargets: false,
  keyboardNavigation: true,
  reduceMotion: false,
  highlightLinks: false,
  highlightHeadings: false,
  
  // Cognitive Assistance
  readingGuide: false,
  readingMask: false,
  hideImages: false,
  simplifyInterface: false,
  showTooltips: true,
  
  // Screen Reader Enhancements
  skipLinks: true,
  ariaLive: true,
  altTextOverlay: false,
  
  // Content Adjustments
  pauseAnimations: false,
  hideFlashingContent: false,
  textToSpeech: false,
  
  // Panel State
  panelOpen: false,
  panelPosition: 'right', // 'left', 'right'
};

// Action types
const actionTypes = {
  SET_FONT_SIZE: 'SET_FONT_SIZE',
  SET_FONT_FAMILY: 'SET_FONT_FAMILY',
  SET_LINE_HEIGHT: 'SET_LINE_HEIGHT',
  SET_LETTER_SPACING: 'SET_LETTER_SPACING',
  SET_CONTRAST: 'SET_CONTRAST',
  SET_COLOR_SCHEME: 'SET_COLOR_SCHEME',
  TOGGLE_LARGER_CLICK_TARGETS: 'TOGGLE_LARGER_CLICK_TARGETS',
  TOGGLE_KEYBOARD_NAVIGATION: 'TOGGLE_KEYBOARD_NAVIGATION',
  TOGGLE_REDUCE_MOTION: 'TOGGLE_REDUCE_MOTION',
  TOGGLE_HIGHLIGHT_LINKS: 'TOGGLE_HIGHLIGHT_LINKS',
  TOGGLE_HIGHLIGHT_HEADINGS: 'TOGGLE_HIGHLIGHT_HEADINGS',
  TOGGLE_READING_GUIDE: 'TOGGLE_READING_GUIDE',
  TOGGLE_READING_MASK: 'TOGGLE_READING_MASK',
  TOGGLE_HIDE_IMAGES: 'TOGGLE_HIDE_IMAGES',
  TOGGLE_SIMPLIFY_INTERFACE: 'TOGGLE_SIMPLIFY_INTERFACE',
  TOGGLE_SHOW_TOOLTIPS: 'TOGGLE_SHOW_TOOLTIPS',
  TOGGLE_SKIP_LINKS: 'TOGGLE_SKIP_LINKS',
  TOGGLE_ARIA_LIVE: 'TOGGLE_ARIA_LIVE',
  TOGGLE_ALT_TEXT_OVERLAY: 'TOGGLE_ALT_TEXT_OVERLAY',
  TOGGLE_PAUSE_ANIMATIONS: 'TOGGLE_PAUSE_ANIMATIONS',
  TOGGLE_HIDE_FLASHING_CONTENT: 'TOGGLE_HIDE_FLASHING_CONTENT',
  TOGGLE_TEXT_TO_SPEECH: 'TOGGLE_TEXT_TO_SPEECH',
  TOGGLE_PANEL: 'TOGGLE_PANEL',
  SET_PANEL_POSITION: 'SET_PANEL_POSITION',
  RESET_ALL: 'RESET_ALL',
  LOAD_SETTINGS: 'LOAD_SETTINGS'
};

// Reducer function
const accessibilityReducer = (state, action) => {
  switch (action.type) {
    case actionTypes.SET_FONT_SIZE:
      return { ...state, fontSize: action.payload };
    case actionTypes.SET_FONT_FAMILY:
      return { ...state, fontFamily: action.payload };
    case actionTypes.SET_LINE_HEIGHT:
      return { ...state, lineHeight: action.payload };
    case actionTypes.SET_LETTER_SPACING:
      return { ...state, letterSpacing: action.payload };
    case actionTypes.SET_CONTRAST:
      return { ...state, contrast: action.payload };
    case actionTypes.SET_COLOR_SCHEME:
      return { ...state, colorScheme: action.payload };
    case actionTypes.TOGGLE_LARGER_CLICK_TARGETS:
      return { ...state, largerClickTargets: !state.largerClickTargets };
    case actionTypes.TOGGLE_KEYBOARD_NAVIGATION:
      return { ...state, keyboardNavigation: !state.keyboardNavigation };
    case actionTypes.TOGGLE_REDUCE_MOTION:
      return { ...state, reduceMotion: !state.reduceMotion };
    case actionTypes.TOGGLE_HIGHLIGHT_LINKS:
      return { ...state, highlightLinks: !state.highlightLinks };
    case actionTypes.TOGGLE_HIGHLIGHT_HEADINGS:
      return { ...state, highlightHeadings: !state.highlightHeadings };
    case actionTypes.TOGGLE_READING_GUIDE:
      return { ...state, readingGuide: !state.readingGuide };
    case actionTypes.TOGGLE_READING_MASK:
      return { ...state, readingMask: !state.readingMask };
    case actionTypes.TOGGLE_HIDE_IMAGES:
      return { ...state, hideImages: !state.hideImages };
    case actionTypes.TOGGLE_SIMPLIFY_INTERFACE:
      return { ...state, simplifyInterface: !state.simplifyInterface };
    case actionTypes.TOGGLE_SHOW_TOOLTIPS:
      return { ...state, showTooltips: !state.showTooltips };
    case actionTypes.TOGGLE_SKIP_LINKS:
      return { ...state, skipLinks: !state.skipLinks };
    case actionTypes.TOGGLE_ARIA_LIVE:
      return { ...state, ariaLive: !state.ariaLive };
    case actionTypes.TOGGLE_ALT_TEXT_OVERLAY:
      return { ...state, altTextOverlay: !state.altTextOverlay };
    case actionTypes.TOGGLE_PAUSE_ANIMATIONS:
      return { ...state, pauseAnimations: !state.pauseAnimations };
    case actionTypes.TOGGLE_HIDE_FLASHING_CONTENT:
      return { ...state, hideFlashingContent: !state.hideFlashingContent };
    case actionTypes.TOGGLE_TEXT_TO_SPEECH:
      return { ...state, textToSpeech: !state.textToSpeech };
    case actionTypes.TOGGLE_PANEL:
      return { ...state, panelOpen: !state.panelOpen };
    case actionTypes.SET_PANEL_POSITION:
      return { ...state, panelPosition: action.payload };
    case actionTypes.RESET_ALL:
      return { ...initialState, panelOpen: state.panelOpen };
    case actionTypes.LOAD_SETTINGS:
      return { ...state, ...action.payload };
    default:
      return state;
  }
};

// Context Provider Component
export const AccessibilityProvider = ({ children }) => {
  const [state, dispatch] = useReducer(accessibilityReducer, initialState);

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('iate_accessibility_settings');
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        dispatch({ type: actionTypes.LOAD_SETTINGS, payload: parsedSettings });
      } catch (error) {
        console.error('Error loading accessibility settings:', error);
      }
    }
  }, []);

  // Save settings to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('iate_accessibility_settings', JSON.stringify(state));
  }, [state]);

  // Apply CSS custom properties based on current state
  useEffect(() => {
    const root = document.documentElement;
    
    // Font size adjustments
    const fontSizeMap = {
      'small': '0.875',
      'normal': '1',
      'large': '1.125',
      'extra-large': '1.25'
    };
    root.style.setProperty('--accessibility-font-scale', fontSizeMap[state.fontSize]);

    // Line height adjustments
    const lineHeightMap = {
      'normal': '1.5',
      'increased': '1.75',
      'double': '2'
    };
    root.style.setProperty('--accessibility-line-height', lineHeightMap[state.lineHeight]);

    // Letter spacing adjustments
    const letterSpacingMap = {
      'normal': '0',
      'increased': '0.05em',
      'wide': '0.1em'
    };
    root.style.setProperty('--accessibility-letter-spacing', letterSpacingMap[state.letterSpacing]);

    // Apply body classes for various features
    const bodyClasses = [
      state.largerClickTargets && 'accessibility-larger-targets',
      state.highlightLinks && 'accessibility-highlight-links',
      state.highlightHeadings && 'accessibility-highlight-headings',
      state.hideImages && 'accessibility-hide-images',
      state.simplifyInterface && 'accessibility-simplify-interface',
      state.reduceMotion && 'accessibility-reduce-motion',
      state.pauseAnimations && 'accessibility-pause-animations',
      state.readingGuide && 'accessibility-reading-guide',
      state.readingMask && 'accessibility-reading-mask',
      state.altTextOverlay && 'accessibility-alt-text-overlay',
      `accessibility-contrast-${state.contrast}`,
      `accessibility-font-${state.fontFamily}`
    ].filter(Boolean);

    // Remove old accessibility classes
    document.body.className = document.body.className
      .split(' ')
      .filter(cls => !cls.startsWith('accessibility-'))
      .join(' ');
    
    // Add new accessibility classes
    document.body.classList.add(...bodyClasses);

  }, [state]);

  const actions = {
    setFontSize: (size) => dispatch({ type: actionTypes.SET_FONT_SIZE, payload: size }),
    setFontFamily: (family) => dispatch({ type: actionTypes.SET_FONT_FAMILY, payload: family }),
    setLineHeight: (height) => dispatch({ type: actionTypes.SET_LINE_HEIGHT, payload: height }),
    setLetterSpacing: (spacing) => dispatch({ type: actionTypes.SET_LETTER_SPACING, payload: spacing }),
    setContrast: (contrast) => dispatch({ type: actionTypes.SET_CONTRAST, payload: contrast }),
    setColorScheme: (scheme) => dispatch({ type: actionTypes.SET_COLOR_SCHEME, payload: scheme }),
    toggleLargerClickTargets: () => dispatch({ type: actionTypes.TOGGLE_LARGER_CLICK_TARGETS }),
    toggleKeyboardNavigation: () => dispatch({ type: actionTypes.TOGGLE_KEYBOARD_NAVIGATION }),
    toggleReduceMotion: () => dispatch({ type: actionTypes.TOGGLE_REDUCE_MOTION }),
    toggleHighlightLinks: () => dispatch({ type: actionTypes.TOGGLE_HIGHLIGHT_LINKS }),
    toggleHighlightHeadings: () => dispatch({ type: actionTypes.TOGGLE_HIGHLIGHT_HEADINGS }),
    toggleReadingGuide: () => dispatch({ type: actionTypes.TOGGLE_READING_GUIDE }),
    toggleReadingMask: () => dispatch({ type: actionTypes.TOGGLE_READING_MASK }),
    toggleHideImages: () => dispatch({ type: actionTypes.TOGGLE_HIDE_IMAGES }),
    toggleSimplifyInterface: () => dispatch({ type: actionTypes.TOGGLE_SIMPLIFY_INTERFACE }),
    toggleShowTooltips: () => dispatch({ type: actionTypes.TOGGLE_SHOW_TOOLTIPS }),
    toggleSkipLinks: () => dispatch({ type: actionTypes.TOGGLE_SKIP_LINKS }),
    toggleAriaLive: () => dispatch({ type: actionTypes.TOGGLE_ARIA_LIVE }),
    toggleAltTextOverlay: () => dispatch({ type: actionTypes.TOGGLE_ALT_TEXT_OVERLAY }),
    togglePauseAnimations: () => dispatch({ type: actionTypes.TOGGLE_PAUSE_ANIMATIONS }),
    toggleHideFlashingContent: () => dispatch({ type: actionTypes.TOGGLE_HIDE_FLASHING_CONTENT }),
    toggleTextToSpeech: () => dispatch({ type: actionTypes.TOGGLE_TEXT_TO_SPEECH }),
    togglePanel: () => dispatch({ type: actionTypes.TOGGLE_PANEL }),
    setPanelPosition: (position) => dispatch({ type: actionTypes.SET_PANEL_POSITION, payload: position }),
    resetAll: () => dispatch({ type: actionTypes.RESET_ALL })
  };

  return (
    <AccessibilityContext.Provider value={{ state, actions }}>
      {children}
    </AccessibilityContext.Provider>
  );
};

// Custom hook to use accessibility context
export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};