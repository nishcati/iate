// src/components/AccessibilityPanel.js
import React, { useState, useRef, useEffect } from 'react';
import {
  Box, Button, IconButton, Typography, Switch, FormControl, InputLabel,
  Select, MenuItem, Tooltip, Divider, Accordion, AccordionSummary,
  AccordionDetails, Slider, Chip, Paper, Fab, Drawer, useMediaQuery
} from '@mui/material';
import {
  Accessibility, Close, Settings, ExpandMore, TextFields, Palette,
  Mouse, Visibility, VolumeUp, Psychology, KeyboardArrowLeft,
  KeyboardArrowRight, Refresh, Help
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { useAccessibility } from '../contexts/AccessibilityContext';

export const AccessibilityPanel = () => {
  const { state, actions } = useAccessibility();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [activeTab, setActiveTab] = useState('visual');
  const panelRef = useRef(null);

  // Text-to-speech functionality
  const speak = (text) => {
    if (state.textToSpeech && 'speechSynthesis' in window) {
      speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      utterance.pitch = 1;
      speechSynthesis.speak(utterance);
    }
  };

  // Keyboard navigation for panel
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (state.panelOpen && e.key === 'Escape') {
        actions.togglePanel();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [state.panelOpen, actions]);

  // Add click-to-speak functionality for text-to-speech
  useEffect(() => {
    if (state.textToSpeech) {
      const handleTextClick = (e) => {
        const text = e.target.textContent || e.target.innerText;
        if (text && text.trim()) {
          speak(text.trim());
        }
      };

      document.addEventListener('click', handleTextClick);
      return () => document.removeEventListener('click', handleTextClick);
    }
  }, [state.textToSpeech]);

  // Skip links component for accessibility
  const SkipLinks = () => {
    if (!state.skipLinks) return null;
    
    return (
      <>
        <Box
          component="a"
          href="#main-content"
          sx={{
            position: 'absolute',
            left: '-9999px',
            zIndex: 9999,
            padding: '8px 16px',
            background: theme.palette.primary.main,
            color: theme.palette.primary.contrastText,
            textDecoration: 'none',
            borderRadius: '0 0 4px 4px',
            '&:focus': {
              left: '50%',
              transform: 'translateX(-50%)',
              top: 0
            }
          }}
          className="skip-link"
        >
          Skip to main content
        </Box>
        <Box
          component="a"
          href="#navigation"
          sx={{
            position: 'absolute',
            left: '-9999px',
            zIndex: 9999,
            padding: '8px 16px',
            background: theme.palette.primary.main,
            color: theme.palette.primary.contrastText,
            textDecoration: 'none',
            borderRadius: '0 0 4px 4px',
            '&:focus': {
              left: '50%',
              transform: 'translateX(-50%)',
              top: 0
            }
          }}
          className="skip-link"
        >
          Skip to navigation
        </Box>
      </>
    );
  };

  const AccessibilityButton = () => (
    <Tooltip title="Open Accessibility Options" placement="left">
      <Fab
        color="primary"
        aria-label="Open accessibility options"
        onClick={actions.togglePanel}
        sx={{
          position: 'fixed',
          bottom: { xs: 80, md: 20 },
          [state.panelPosition]: 20,
          zIndex: 1300,
          '&:focus-visible': {
            outline: '3px solid',
            outlineColor: 'secondary.main',
            outlineOffset: '2px'
          }
        }}
      >
        <Accessibility />
      </Fab>
    </Tooltip>
  );

  const PanelContent = () => (
    <Box sx={{ width: { xs: '100vw', md: 400 }, height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{ 
        p: 2, 
        borderBottom: '1px solid', 
        borderColor: 'divider',
        background: theme.palette.primary.main,
        color: theme.palette.primary.contrastText
      }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" component="h2">
            Accessibility Options
          </Typography>
          <Box>
            <Tooltip title="Reset all settings">
              <IconButton 
                onClick={actions.resetAll} 
                sx={{ color: 'inherit', mr: 1 }}
                aria-label="Reset all accessibility settings"
              >
                <Refresh />
              </IconButton>
            </Tooltip>
            <Tooltip title="Close accessibility panel">
              <IconButton 
                onClick={actions.togglePanel} 
                sx={{ color: 'inherit' }}
                aria-label="Close accessibility panel"
              >
                <Close />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>

      {/* Tab Navigation */}
      <Box sx={{ borderBottom: '1px solid', borderColor: 'divider', p: 1 }}>
        <Box sx={{ display: 'flex', overflowX: 'auto', gap: 1 }}>
          {[
            { id: 'visual', label: 'Visual', icon: <Visibility /> },
            { id: 'motor', label: 'Motor', icon: <Mouse /> },
            { id: 'cognitive', label: 'Cognitive', icon: <Psychology /> },
            { id: 'audio', label: 'Audio', icon: <VolumeUp /> }
          ].map((tab) => (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? 'contained' : 'outlined'}
              size="small"
              startIcon={tab.icon}
              onClick={() => setActiveTab(tab.id)}
              sx={{ 
                minWidth: 'auto',
                whiteSpace: 'nowrap',
                '&:focus-visible': {
                  outline: '2px solid',
                  outlineColor: 'secondary.main'
                }
              }}
            >
              {tab.label}
            </Button>
          ))}
        </Box>
      </Box>

      {/* Panel Content */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        {activeTab === 'visual' && (
          <Box>
            {/* Font Size */}
            <Typography variant="subtitle2" gutterBottom>
              Font Size
            </Typography>
            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
              <Select
                value={state.fontSize}
                onChange={(e) => actions.setFontSize(e.target.value)}
                aria-label="Select font size"
              >
                <MenuItem value="small">Small</MenuItem>
                <MenuItem value="normal">Normal</MenuItem>
                <MenuItem value="large">Large</MenuItem>
                <MenuItem value="extra-large">Extra Large</MenuItem>
              </Select>
            </FormControl>

            {/* Font Family */}
            <Typography variant="subtitle2" gutterBottom>
              Font Family
            </Typography>
            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
              <Select
                value={state.fontFamily}
                onChange={(e) => actions.setFontFamily(e.target.value)}
                aria-label="Select font family"
              >
                <MenuItem value="default">Default</MenuItem>
                <MenuItem value="dyslexia-friendly">Dyslexia Friendly</MenuItem>
                <MenuItem value="high-readability">High Readability</MenuItem>
              </Select>
            </FormControl>

            {/* Line Height */}
            <Typography variant="subtitle2" gutterBottom>
              Line Height
            </Typography>
            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
              <Select
                value={state.lineHeight}
                onChange={(e) => actions.setLineHeight(e.target.value)}
                aria-label="Select line height"
              >
                <MenuItem value="normal">Normal</MenuItem>
                <MenuItem value="increased">Increased</MenuItem>
                <MenuItem value="double">Double</MenuItem>
              </Select>
            </FormControl>

            {/* Letter Spacing */}
            <Typography variant="subtitle2" gutterBottom>
              Letter Spacing
            </Typography>
            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
              <Select
                value={state.letterSpacing}
                onChange={(e) => actions.setLetterSpacing(e.target.value)}
                aria-label="Select letter spacing"
              >
                <MenuItem value="normal">Normal</MenuItem>
                <MenuItem value="increased">Increased</MenuItem>
                <MenuItem value="wide">Wide</MenuItem>
              </Select>
            </FormControl>

            {/* Contrast */}
            <Typography variant="subtitle2" gutterBottom>
              Contrast
            </Typography>
            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
              <Select
                value={state.contrast}
                onChange={(e) => actions.setContrast(e.target.value)}
                aria-label="Select contrast level"
              >
                <MenuItem value="normal">Normal</MenuItem>
                <MenuItem value="high">High Contrast</MenuItem>
                <MenuItem value="inverted">Inverted</MenuItem>
                <MenuItem value="monochrome">Monochrome</MenuItem>
              </Select>
            </FormControl>

            <Divider sx={{ my: 2 }} />

            {/* Visual Toggles */}
            {[
              { key: 'highlightLinks', label: 'Highlight Links', action: actions.toggleHighlightLinks },
              { key: 'highlightHeadings', label: 'Highlight Headings', action: actions.toggleHighlightHeadings },
              { key: 'hideImages', label: 'Hide Images', action: actions.toggleHideImages },
              { key: 'altTextOverlay', label: 'Show Alt Text', action: actions.toggleAltTextOverlay }
            ].map((item) => (
              <Box key={item.key} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="body2">{item.label}</Typography>
                <Switch
                  checked={state[item.key]}
                  onChange={item.action}
                  size="small"
                  aria-label={item.label}
                />
              </Box>
            ))}
          </Box>
        )}

        {activeTab === 'motor' && (
          <Box>
            {[
              { key: 'largerClickTargets', label: 'Larger Click Targets', action: actions.toggleLargerClickTargets },
              { key: 'keyboardNavigation', label: 'Enhanced Keyboard Nav', action: actions.toggleKeyboardNavigation },
              { key: 'reduceMotion', label: 'Reduce Motion', action: actions.toggleReduceMotion },
              { key: 'pauseAnimations', label: 'Pause Animations', action: actions.togglePauseAnimations }
            ].map((item) => (
              <Box key={item.key} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                  <Typography variant="body2">{item.label}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.key === 'largerClickTargets' && 'Makes buttons and links easier to click'}
                    {item.key === 'keyboardNavigation' && 'Improves keyboard navigation experience'}
                    {item.key === 'reduceMotion' && 'Reduces animations for motion sensitivity'}
                    {item.key === 'pauseAnimations' && 'Pauses all ongoing animations'}
                  </Typography>
                </Box>
                <Switch
                  checked={state[item.key]}
                  onChange={item.action}
                  size="small"
                  aria-label={item.label}
                />
              </Box>
            ))}
          </Box>
        )}

        {activeTab === 'cognitive' && (
          <Box>
            {[
              { key: 'readingGuide', label: 'Reading Guide', action: actions.toggleReadingGuide, desc: 'Shows a horizontal line to help track reading' },
              { key: 'readingMask', label: 'Reading Mask', action: actions.toggleReadingMask, desc: 'Dims content except the reading area' },
              { key: 'simplifyInterface', label: 'Simplify Interface', action: actions.toggleSimplifyInterface, desc: 'Removes visual distractions' },
              { key: 'showTooltips', label: 'Show Helpful Tooltips', action: actions.toggleShowTooltips, desc: 'Shows extra context and help text' }
            ].map((item) => (
              <Box key={item.key} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ flex: 1, mr: 2 }}>
                  <Typography variant="body2">{item.label}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.desc}
                  </Typography>
                </Box>
                <Switch
                  checked={state[item.key]}
                  onChange={item.action}
                  size="small"
                  aria-label={item.label}
                />
              </Box>
            ))}
          </Box>
        )}

        {activeTab === 'audio' && (
          <Box>
            {[
              { key: 'textToSpeech', label: 'Text to Speech', action: actions.toggleTextToSpeech, desc: 'Click any text to hear it read aloud' },
              { key: 'ariaLive', label: 'Screen Reader Announcements', action: actions.toggleAriaLive, desc: 'Enhanced announcements for screen readers' }
            ].map((item) => (
              <Box key={item.key} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ flex: 1, mr: 2 }}>
                  <Typography variant="body2">{item.label}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.desc}
                  </Typography>
                </Box>
                <Switch
                  checked={state[item.key]}
                  onChange={item.action}
                  size="small"
                  aria-label={item.label}
                />
              </Box>
            ))}

            {state.textToSpeech && (
              <Box sx={{ mt: 2, p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="caption" display="block" gutterBottom>
                  Text-to-speech is active. Click on any text to hear it read aloud.
                </Typography>
                <Button
                  size="small"
                  onClick={() => speak('This is a test of the text to speech functionality. The voice synthesis is working properly.')}
                  variant="outlined"
                  fullWidth
                  sx={{ mt: 1 }}
                >
                  Test Voice
                </Button>
              </Box>
            )}
          </Box>
        )}

        {/* Quick Actions Section */}
        <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="subtitle2" gutterBottom>
            Quick Actions
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button
              size="small"
              variant="outlined"
              onClick={() => {
                actions.setFontSize('large');
                actions.toggleHighlightLinks();
                actions.toggleLargerClickTargets();
              }}
            >
              Vision Friendly
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => {
                actions.toggleReduceMotion();
                actions.toggleLargerClickTargets();
                actions.toggleKeyboardNavigation();
              }}
            >
              Motor Friendly
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => {
                actions.toggleReadingGuide();
                actions.toggleSimplifyInterface();
                actions.setLineHeight('increased');
              }}
            >
              Focus Mode
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Footer */}
      <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
        <Typography variant="caption" color="text.secondary" align="center" display="block" gutterBottom>
          Settings are automatically saved and will persist across sessions.
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: 1 }}>
          <Chip 
            label={`${Object.values(state).filter(Boolean).length} features active`} 
            size="small" 
            color="primary" 
            variant="outlined"
          />
        </Box>
      </Box>
    </Box>
  );

  return (
    <>
      <SkipLinks />
      {!state.panelOpen && <AccessibilityButton />}
      
      {state.panelOpen && (
        <>
          <AccessibilityButton />
          <Drawer
            anchor={state.panelPosition}
            open={state.panelOpen}
            onClose={actions.togglePanel}
            variant="temporary"
            ModalProps={{
              keepMounted: true, // Better mobile performance
            }}
            PaperProps={{
              sx: {
                backgroundColor: 'background.default',
                maxWidth: '100vw'
              }
            }}
          >
            <div ref={panelRef}>
              <PanelContent />
            </div>
          </Drawer>
        </>
      )}
    </>
  );
};