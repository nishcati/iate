import React, { useState, useEffect } from 'react';
import {
  AppBar, Toolbar, Typography, Button, Container, Grid, Card,
  CardContent, Box, CssBaseline, InputBase, IconButton, Switch,
  TextField, Chip, Rating, Divider, Fade, Grow, Zoom,
  Tabs, Tab, Menu, MenuItem, FormControl, InputLabel, Select,
  Pagination, Dialog, DialogTitle, DialogContent, DialogActions,
  CardMedia, CardActionArea, CardActions, Snackbar, Alert,
  Breadcrumbs, Link as MuiLink, Tooltip, List, ListItem, ListItemIcon, 
  ListItemText, Collapse, Stack, Checkbox, Slider, Avatar, Badge, Fab,
  useMediaQuery, Drawer
} from '@mui/material';
import { ThemeProvider, createTheme, alpha } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import FilterListIcon from '@mui/icons-material/FilterList';
import SortIcon from '@mui/icons-material/Sort';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import HomeIcon from '@mui/icons-material/Home';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ShareIcon from '@mui/icons-material/Share';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import InfoIcon from '@mui/icons-material/Info';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VisibilityIcon from '@mui/icons-material/Visibility';
import HearingIcon from '@mui/icons-material/Hearing';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import ChatIcon from '@mui/icons-material/Chat';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import StarIcon from '@mui/icons-material/Star';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import SchoolIcon from '@mui/icons-material/School';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import CloseIcon from '@mui/icons-material/Close';
import MenuIcon from '@mui/icons-material/Menu';
import ForumIcon from '@mui/icons-material/Forum';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import BuildIcon from '@mui/icons-material/Build';

const ProductShowcasePage = () => {
  // State management
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [accessibilityFilter, setAccessibilityFilter] = useState([]);
  const [priceRangeFilter, setPriceRangeFilter] = useState([0, 500]);
  const [sortOption, setSortOption] = useState('featured');
  const [currentPage, setCurrentPage] = useState(1);
  const [productDetailOpen, setProductDetailOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [compareMode, setCompareMode] = useState(false);
  const [compareItems, setCompareItems] = useState([]);
  const [compareDialogOpen, setCompareDialogOpen] = useState(false);
  
  // Media queries
  const isMobile = useMediaQuery('(max-width:768px)');
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  
  // Items per page
  const ITEMS_PER_PAGE = 9;

  // Trigger animations after component mounts
  useEffect(() => {
    setAnimateIn(true);
  }, []);

  // IATE Theme
  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: { 
        main: '#8338ec',
        contrastText: '#ffffff'
      },
      secondary: { 
        main: '#ff006e',
        contrastText: '#ffffff'
      },
      success: { 
        main: '#2cb67d',
        contrastText: '#ffffff'
      },
      background: {
        default: darkMode ? '#121212' : '#ffffff',
        paper: darkMode ? '#1e1e1e' : '#ffffff'
      },
      text: {
        primary: darkMode ? '#f1f1f1' : '#2b2d42',
        secondary: darkMode ? '#b0b0b0' : '#8d99ae'
      },
    },
    typography: {
      fontFamily: '"Inter", "Roboto", sans-serif',
      h1: {
        fontSize: 'clamp(2rem, 4vw, 3rem)',
        fontWeight: 600,
        letterSpacing: '-0.025em',
        marginBottom: '1.5rem',
        lineHeight: 1.2
      },
      h2: {
        fontSize: 'clamp(1.5rem, 3vw, 2.5rem)',
        fontWeight: 600,
        letterSpacing: '-0.015em',
        marginBottom: '1rem'
      },
      h4: {
        fontSize: 'clamp(1.5rem, 3vw, 2.5rem)',
        fontWeight: 600,
        letterSpacing: '-0.015em'
      },
      h5: {
        fontSize: 'clamp(1.125rem, 2vw, 1.25rem)',
        fontWeight: 600,
        letterSpacing: '-0.015em'
      },
      h6: {
        fontSize: '1.125rem',
        fontWeight: 600
      },
      body1: {
        fontSize: 'clamp(1rem, 2vw, 1.125rem)',
        lineHeight: 1.7
      },
      body2: {
        fontSize: 'clamp(0.875rem, 1.5vw, 0.95rem)',
        lineHeight: 1.6
      },
      button: {
        textTransform: 'none',
        fontWeight: 500
      }
    },
    shape: {
      borderRadius: 8
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            padding: '0.5rem 1.5rem',
            '&:focus-visible': {
              outline: '3px solid',
              outlineColor: darkMode ? '#90caf9' : '#1976d2',
              outlineOffset: '2px'
            }
          },
          contained: {
            boxShadow: 'none',
            '&:hover': {
              boxShadow: '0 6px 12px -6px rgba(131,56,236,0.3)'
            }
          },
          outlined: {
            '&:focus-visible': {
              outline: '2px solid',
              outlineColor: 'primary.main',
              outlineOffset: '2px'
            }
          }
        }
      },
      MuiCard: {
        defaultProps: {
          elevation: 0
        },
        styleOverrides: {
          root: {
            border: darkMode ? '1px solid #333' : '1px solid #eaeaea',
            transition: prefersReducedMotion ? 'none' : 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
            '&:hover': {
              transform: prefersReducedMotion ? 'none' : 'translateY(-4px)',
              boxShadow: darkMode 
                ? '0 12px 20px -10px rgba(0,0,0,0.3)'
                : '0 12px 20px -10px rgba(0,0,0,0.1)'
            },
            '&:focus-within': {
              outline: '3px solid',
              outlineColor: darkMode ? '#90caf9' : '#1976d2',
              outlineOffset: '2px'
            }
          }
        }
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            '&:focus-visible': {
              outline: '3px solid',
              outlineColor: darkMode ? '#90caf9' : '#1976d2',
              outlineOffset: '2px'
            }
          }
        }
      },
      MuiAppBar: {
        defaultProps: {
          elevation: 0
        },
        styleOverrides: {
          root: {
            background: darkMode
              ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)'
              : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderBottom: darkMode ? '1px solid #333' : '1px solid #eaeaea'
          }
        }
      }
    }
  });

  // Navigation items
  const navigationItems = [
    { name: 'Home', path: '/', icon: <SchoolIcon /> },
    { name: 'About', path: '/about', icon: <ForumIcon /> },
    { name: 'Contact', path: '/contact', icon: <ForumIcon /> },
    { name: 'Demo Videos', path: '/digital-resources', icon: <MenuBookIcon /> },
    { name: 'Innovation Lab', path: '/innovation-lab', icon: <LightbulbIcon /> }
  ];

  // IATE Logo Component
  const IATELogo = () => (
    <Box 
      component="a"
      href="/"
      sx={{
        display: 'flex',
        alignItems: 'center',
        cursor: 'pointer',
        textDecoration: 'none',
        '&:focus-visible': {
          outline: '3px solid rgba(255,255,255,0.8)',
          outlineOffset: '2px',
          borderRadius: '4px'
        }
      }}
      aria-label="IATE - Inclusive Assistive Technology Ecosystem - Home"
    >
      <Typography
        variant="h4"
        component="span"
        sx={{
          fontWeight: 700,
          background: 'linear-gradient(90deg, #ffffff, #e0e0e0)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontSize: { xs: '1.5rem', md: '2rem' }
        }}
      >
        IATE
      </Typography>
    </Box>
  );

  // Mobile Navigation
  const MobileNavigation = () => (
    <Drawer
      anchor="right"
      open={mobileMenuOpen}
      onClose={() => setMobileMenuOpen(false)}
      PaperProps={{ sx: { width: 280, backgroundColor: 'background.paper' } }}
    >
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Menu</Typography>
          <IconButton 
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </Box>
      <List role="navigation" aria-label="Navigation menu">
        {navigationItems.map((item) => (
          <ListItem 
            button 
            key={item.name}
            component="a"
            href={item.path}
            onClick={() => setMobileMenuOpen(false)}
            sx={{
              '&:focus-visible': {
                backgroundColor: 'action.focus',
                outline: '2px solid',
                outlineColor: 'primary.main'
              }
            }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.name} />
          </ListItem>
        ))}
        <Divider sx={{ my: 1 }} />
        <ListItem>
          <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
            <LightModeIcon sx={{ fontSize: 20, color: darkMode ? 'text.disabled' : 'warning.main', mr: 1 }} />
            <Switch
              checked={darkMode}
              onChange={(e) => setDarkMode(e.target.checked)}
              aria-label="Toggle dark mode"
            />
            <DarkModeIcon sx={{ fontSize: 20, color: darkMode ? 'info.main' : 'text.disabled', ml: 1 }} />
          </Box>
        </ListItem>
      </List>
    </Drawer>
  );

  // Categories for IATE products
  const categories = [
    { id: 'all', label: 'All Products' },
    { id: 'visual', label: 'Visual Accessibility', icon: <VisibilityIcon fontSize="small" /> },
    { id: 'auditory', label: 'Auditory Accessibility', icon: <HearingIcon fontSize="small" /> },
    { id: 'motor', label: 'Motor Accessibility', icon: <TouchAppIcon fontSize="small" /> }, 
    { id: 'cognitive', label: 'Cognitive Accessibility', icon: <MenuBookIcon fontSize="small" /> },
    { id: 'education', label: 'Educational Tools', icon: <SchoolIcon fontSize="small" /> },
    { id: 'configuration', label: 'Device Configuration', icon: <BuildIcon fontSize="small" /> }
  ];

  // Accessibility features
  const accessibilityOptions = [
    { id: 'lowVision', label: 'Low Vision Support' },
    { id: 'screenReader', label: 'Screen Reader Compatible' },
    { id: 'colorBlind', label: 'Colorblind Accessible' },
    { id: 'motorControls', label: 'Alternative Motor Controls' },
    { id: 'simplifiedUI', label: 'Simplified Interface' },
    { id: 'textToSpeech', label: 'Text-to-Speech' },
    { id: 'closedCaptions', label: 'Closed Captions/Subtitles' },
    { id: 'keyboardNav', label: 'Full Keyboard Navigation' },
    { id: 'highContrast', label: 'High Contrast Mode' }
  ];

  // IATE-focused product data
  const products = [
    {
      id: 1,
      name: 'AdaptaKey Pro Keyboard',
      category: 'motor',
      description: 'Highly customizable keyboard designed for users with motor impairments, featuring adjustable key sensitivity, spacing, and programmable shortcuts to enhance typing accessibility.',
      shortDescription: 'Customizable keyboard for motor accessibility',
      price: 189.99,
      rating: 4.9,
      reviewCount: 156,
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      features: [
        'Adjustable key sensitivity and resistance',
        'Customizable key spacing and layout',
        'Magnetic detachable wrist support',
        'Programmable macro keys for common functions',
        'Compatible with all major operating systems',
        'Switch-accessible design options'
      ],
      specifications: {
        dimensions: '45 x 18 x 3 cm',
        weight: '950g',
        connection: 'USB-C and Bluetooth 5.0',
        battery: '72 hours continuous use',
        warranty: '3 years comprehensive',
        certification: 'ISO 14155 medical device'
      },
      accessibility: ['motorControls', 'keyboardNav', 'simplifiedUI'],
      inStock: true,
      featured: true,
      new: false
    },
    {
      id: 2,
      name: 'VisionAssist Pro Software',
      category: 'visual',
      description: 'Advanced screen reading and magnification software with AI-powered text recognition, customizable contrast settings, and adaptive reading speeds for users with visual impairments.',
      shortDescription: 'AI-powered screen reader and magnifier',
      price: 149.99,
      rating: 4.8,
      reviewCount: 203,
      image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      features: [
        'AI-driven text recognition and reading',
        'Customizable magnification up to 40x',
        'High contrast and color inversion modes',
        'Multi-language support (25+ languages)',
        'Voice navigation and control',
        'Integration with popular applications'
      ],
      specifications: {
        compatibility: 'Windows 10/11, macOS 12+, Linux',
        languages: '25+ supported languages',
        updates: 'Free lifetime updates',
        support: '24/7 accessibility assistance',
        license: 'Single user (family pack available)'
      },
      accessibility: ['lowVision', 'screenReader', 'colorBlind', 'textToSpeech', 'highContrast', 'keyboardNav'],
      inStock: true,
      featured: true,
      new: true
    },
    {
      id: 3,
      name: 'ClearSound Amplification System',
      category: 'auditory',
      description: 'Personal FM system with directional microphones and noise reduction technology, designed to enhance speech clarity for users with hearing impairments in various environments.',
      shortDescription: 'Personal FM amplification with noise reduction',
      price: 299.99,
      rating: 4.7,
      reviewCount: 89,
      image: 'https://images.unsplash.com/photo-1590736969955-71cc94901144?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      features: [
        'Directional microphone array',
        'Advanced noise reduction algorithms',
        'Multiple frequency channels',
        'Rechargeable battery system',
        'Smartphone app for settings',
        'Telecoil compatibility'
      ],
      specifications: {
        batteryLife: '20+ hours operation',
        range: '30-meter clear reception',
        weight: '85g transmitter, 45g receiver',
        charging: 'USB-C quick charge',
        waterResistant: 'IP65 rated'
      },
      accessibility: ['textToSpeech', 'closedCaptions', 'simplifiedUI'],
      inStock: true,
      featured: false,
      new: true
    },
    {
      id: 4,
      name: 'LearnEasy Flashcard Platform',
      category: 'cognitive',
      description: 'Adaptive digital flashcard system with AI-powered difficulty adjustment, multi-modal learning support, and progress tracking specifically designed for users with learning differences.',
      shortDescription: 'AI-adaptive flashcards for diverse learning needs',
      price: 79.99,
      rating: 4.6,
      reviewCount: 267,
      image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      features: [
        'AI-powered adaptive difficulty progression',
        'Visual, auditory, and kinesthetic learning modes',
        'Comprehensive progress tracking and analytics',
        'Pre-built content for various subjects',
        'Customizable card creation tools',
        'Spaced repetition algorithms'
      ],
      specifications: {
        platform: 'iOS, Android, Web, Windows, macOS',
        contents: '5000+ pre-made flashcard sets',
        customization: 'Unlimited custom card creation',
        sharing: 'Export and collaborate features',
        updates: 'Weekly new content additions'
      },
      accessibility: ['simplifiedUI', 'textToSpeech', 'highContrast', 'keyboardNav'],
      inStock: true,
      featured: true,
      new: false
    },
    {
      id: 5,
      name: 'StabilMouse Precision',
      category: 'motor',
      description: 'Ergonomic mouse with built-in tremor compensation, customizable sensitivity settings, and haptic feedback designed for users with limited fine motor control or hand tremors.',
      shortDescription: 'Tremor-compensating ergonomic mouse',
      price: 159.99,
      rating: 4.5,
      reviewCount: 94,
      image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      features: [
        'Tremor compensation algorithms',
        'Adjustable sensitivity and acceleration',
        'Ergonomic grip for various hand sizes',
        'Programmable button configuration',
        'Haptic feedback for confirmation',
        'Dwell-click functionality'
      ],
      specifications: {
        sensors: 'High-precision optical tracking',
        buttons: '8 fully programmable buttons',
        connection: 'USB and Bluetooth dual mode',
        compatibility: 'Windows, macOS, Linux, tablets',
        weight: '125g with adjustable weights'
      },
      accessibility: ['motorControls', 'simplifiedUI'],
      inStock: true,
      featured: false,
      new: false
    },
    {
      id: 6,
      name: 'ScanRead Portable Scanner',
      category: 'visual',
      description: 'Compact portable scanner that instantly converts printed text to digital format with immediate text-to-speech playback, perfect for users with dyslexia or visual impairments.',
      shortDescription: 'Portable text scanner with instant speech',
      price: 249.99,
      rating: 4.9,
      reviewCount: 178,
      image: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      features: [
        'Instant OCR text recognition',
        'Multi-language text-to-speech',
        'Built-in speaker and headphone jack',
        'Scan-to-translation capability',
        'Long-lasting rechargeable battery',
        'Cloud synchronization support'
      ],
      specifications: {
        scanArea: 'A4/Letter size documents',
        languages: '18 OCR languages, 12 TTS voices',
        storage: '64GB internal storage',
        battery: '12 hours continuous scanning',
        connectivity: 'Wi-Fi, Bluetooth, USB-C'
      },
      accessibility: ['lowVision', 'screenReader', 'textToSpeech', 'simplifiedUI'],
      inStock: true,
      featured: true,
      new: false
    },
    {
      id: 7,
      name: 'SignBridge Translator',
      category: 'auditory',
      description: 'Real-time sign language recognition and translation device using advanced computer vision to convert sign language to text and speech for improved communication accessibility.',
      shortDescription: 'Real-time sign language translator',
      price: 399.99,
      rating: 4.4,
      reviewCount: 67,
      image: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      features: [
        'Real-time sign language recognition',
        'Support for ASL, BSL, and other sign languages',
        'Bidirectional text-to-sign display',
        'Learning mode for sign language students',
        'Integration with video calling platforms',
        'Continuous machine learning updates'
      ],
      specifications: {
        camera: '4K wide-angle with depth sensing',
        processor: 'Dedicated AI processing unit',
        battery: '8 hours active translation',
        updates: 'Monthly AI model improvements',
        size: 'Tablet-sized portable device'
      },
      accessibility: ['textToSpeech', 'closedCaptions', 'simplifiedUI'],
      inStock: true,
      featured: false,
      new: true
    },
    {
      id: 8,
      name: 'FocusAssist Planner Pro',
      category: 'cognitive',
      description: 'Comprehensive digital planning tool with ADHD-friendly features, executive function support, time management assistance, and anxiety reduction tools for neurodivergent users.',
      shortDescription: 'ADHD-friendly digital planner with executive function support',
      price: 99.99,
      rating: 4.8,
      reviewCount: 145,
      image: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      features: [
        'Visual task breakdown and chunking',
        'Time blocking with visual cues',
        'Gentle reminder system with customizable alerts',
        'Gamification and reward tracking',
        'Mood and energy level monitoring',
        'Integration with popular calendar apps'
      ],
      specifications: {
        platform: 'iOS, Android, Web, Desktop apps',
        integration: 'Google Calendar, Outlook, Apple Calendar',
        offline: 'Full offline functionality',
        backup: 'Automatic cloud synchronization',
        support: 'In-app tutorials and coaching'
      },
      accessibility: ['simplifiedUI', 'highContrast', 'textToSpeech'],
      inStock: true,
      featured: false,
      new: false
    },
    {
      id: 9,
      name: 'InclusiveEd Curriculum Suite',
      category: 'education',
      description: 'Comprehensive adapted educational materials and assessment tools designed for K-12 inclusive education, supporting diverse learning needs and multiple accessibility requirements.',
      shortDescription: 'Adaptive K-12 curriculum for inclusive education',
      price: 199.99,
      rating: 4.9,
      reviewCount: 312,
      image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      features: [
        'Multi-modal content presentation',
        'Differentiated assessment alternatives',
        'Universal Design for Learning (UDL) principles',
        'Teacher resource guides and training',
        'Student progress tracking dashboard',
        'Collaboration tools for inclusive classrooms'
      ],
      specifications: {
        grades: 'K-12 comprehensive coverage',
        subjects: 'Core curriculum + specialist areas',
        formats: 'Digital, printable, tactile options',
        alignment: 'Common Core and state standards',
        updates: 'Quarterly content and feature updates'
      },
      accessibility: ['lowVision', 'screenReader', 'simplifiedUI', 'textToSpeech', 'highContrast', 'keyboardNav'],
      inStock: true,
      featured: true,
      new: false
    },
    {
      id: 10,
      name: 'NaviTouch Guidance System',
      category: 'visual',
      description: 'Wearable haptic navigation device that provides tactile guidance and obstacle detection for users with visual impairments, integrating with smartphone GPS and mapping services.',
      shortDescription: 'Haptic navigation wearable for visual guidance',
      price: 279.99,
      rating: 4.6,
      reviewCount: 123,
      image: 'https://images.unsplash.com/photo-1544117519-31a4b719223d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      features: [
        'GPS-integrated haptic navigation',
        'Real-time obstacle detection and alerts',
        'Customizable vibration patterns',
        'Voice command integration',
        'Emergency SOS functionality',
        'Weather-resistant design'
      ],
      specifications: {
        range: '10-meter obstacle detection radius',
        battery: '48 hours active navigation',
        waterproof: 'IP68 rating for all conditions',
        connectivity: 'Bluetooth 5.0 smartphone pairing',
        size: 'Adjustable wristband, 55g weight'
      },
      accessibility: ['lowVision', 'screenReader', 'simplifiedUI'],
      inStock: true,
      featured: false,
      new: true
    },
    {
      id: 11,
      name: 'CommuniCare AAC Pro',
      category: 'auditory',
      description: 'Advanced augmentative and alternative communication application with AI-powered symbol prediction, natural voice synthesis, and multi-user family support for complex communication needs.',
      shortDescription: 'Advanced AAC app with AI prediction',
      price: 159.99,
      rating: 4.9,
      reviewCount: 245,
      image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      features: [
        'AI-powered word and phrase prediction',
        'Extensive customizable symbol libraries',
        'Natural-sounding voice synthesis',
        'Quick phrase storage and categorization',
        'Multi-user profiles for families',
        'Switch and eye-gaze compatibility'
      ],
      specifications: {
        vocabulary: '50,000+ symbols and phrases',
        voices: '20+ natural-sounding voice options',
        export: 'Cross-device phrase synchronization',
        languages: '12 fully supported languages',
        accessibility: 'Full switch and eye-gaze support'
      },
      accessibility: ['textToSpeech', 'simplifiedUI', 'keyboardNav', 'motorControls'],
      inStock: true,
      featured: true,
      new: false
    },
    {
      id: 12,
      name: 'CodeBridge Learning Platform',
      category: 'cognitive',
      description: 'Specialized programming education platform designed for neurodivergent learners, featuring visual programming blocks, scaffolded learning paths, and sensory-friendly interface design.',
      shortDescription: 'Programming education for neurodivergent learners',
      price: 129.99,
      rating: 4.7,
      reviewCount: 156,
      image: 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      features: [
        'Visual block-to-text code progression',
        'Sensory-friendly interface design',
        'Scaffolded learning with clear milestones',
        'Pattern recognition reinforcement exercises',
        'Immediate feedback and encouragement system',
        'Peer collaboration in supportive environment'
      ],
      specifications: {
        languages: 'Python, JavaScript, Scratch foundation',
        projects: '100+ guided coding projects',
        platform: 'Web-based with offline mode',
        sharing: 'Safe project showcase community',
        support: 'Educator dashboard and resources'
      },
      accessibility: ['simplifiedUI', 'highContrast', 'textToSpeech'],
      inStock: true,
      featured: false,
      new: false
    },
    {
      id: 13,
      name: 'TactileMath Manipulative Kit',
      category: 'education',
      description: 'Comprehensive set of 3D-printed mathematical manipulatives with tactile coding, Braille labeling, and augmented reality integration for multi-sensory mathematics education.',
      shortDescription: 'Multi-sensory 3D mathematics manipulatives',
      price: 179.99,
      rating: 4.8,
      reviewCount: 198,
      image: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      features: [
        '3D-printed geometric and algebraic manipulatives',
        'Tactile texture coding for different concepts',
        'Braille and large print identification labels',
        'Augmented reality app integration',
        'Structured activity guide with lesson plans',
        'Durable, washable materials'
      ],
      specifications: {
        pieces: '300+ manipulative pieces',
        storage: 'Organized compartmentalized carrying case',
        topics: 'Algebra, geometry, statistics, calculus basics',
        age: 'Adaptable for grades 3-12',
        durability: 'High-strength, child-safe materials'
      },
      accessibility: ['lowVision', 'simplifiedUI', 'textToSpeech'],
      inStock: true,
      featured: false,
      new: false
    },
    {
      id: 14,
      name: 'AdaptaChair Designer Pro',
      category: 'configuration',
      description: 'Professional software for creating custom seating solutions and mobility device specifications, with precise measurement tools and manufacturing integration for assistive technology professionals.',
      shortDescription: 'Professional adaptive seating design software',
      price: 449.99,
      rating: 4.9,
      reviewCount: 87,
      image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      features: [
        '3D modeling with precise measurement input',
        'Posture optimization and pressure mapping',
        'Growth accommodation planning tools',
        'Material selection and durability guidance',
        'Direct export to manufacturing specifications',
        'Compliance checking for safety standards'
      ],
      specifications: {
        platform: 'Windows, macOS, Linux professional',
        output: 'CAD files, technical drawings, material lists',
        training: 'Comprehensive video tutorial library',
        updates: 'Professional support for 3 years',
        support: 'Expert consultation and troubleshooting'
      },
      accessibility: ['motorControls', 'keyboardNav', 'highContrast'],
      inStock: true,
      featured: true,
      new: false
    },
    {
      id: 15,
      name: 'SensorySpace Toolkit',
      category: 'cognitive',
      description: 'Portable sensory regulation toolkit for creating calming environments in classrooms, therapy spaces, and homes, designed to support users with sensory processing differences.',
      shortDescription: 'Portable sensory regulation and calming toolkit',
      price: 229.99,
      rating: 4.7,
      reviewCount: 167,
      image: 'https://images.unsplash.com/photo-1544027993-37dbfe43562a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      features: [
        'Adjustable lighting filters and dimmers',
        'Acoustic dampening and sound masking panels',
        'Weighted comfort items and fidget tools',
        'Visual schedule and routine support materials',
        'Sensory break activity guides',
        'Customizable environment setup instructions'
      ],
      specifications: {
        components: '25-piece comprehensive sensory kit',
        portability: 'Rolling carrying case for easy transport',
        setup: 'Tool-free assembly in under 10 minutes',
        cleaning: 'Hospital-grade washable materials',
        expandable: 'Modular system with additional components'
      },
      accessibility: ['simplifiedUI', 'highContrast'],
      inStock: false,
      featured: false,
      new: true
    }
  ];

  // Filter and sort functions (same logic as before)
  const filteredProducts = products.filter(product => {
    if (categoryFilter !== 'all' && product.category !== categoryFilter) return false;
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      if (!product.name.toLowerCase().includes(searchLower) && 
          !product.description.toLowerCase().includes(searchLower) &&
          !product.category.toLowerCase().includes(searchLower)) return false;
    }
    if (accessibilityFilter.length > 0) {
      const hasFeature = accessibilityFilter.some(feature => 
        product.accessibility.includes(feature)
      );
      if (!hasFeature) return false;
    }
    if (product.price < priceRangeFilter[0] || product.price > priceRangeFilter[1]) return false;
    return true;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortOption) {
      case 'priceLow': return a.price - b.price;
      case 'priceHigh': return b.price - a.price;
      case 'rating': return b.rating - a.rating;
      case 'newest': return b.new ? -1 : a.new ? 1 : 0;
      case 'featured':
      default: return b.featured ? -1 : a.featured ? 1 : 0;
    }
  });

  const pageCount = Math.ceil(sortedProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = sortedProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Event handlers (keeping the same logic from the original)
  const handleFilterClick = (event) => setFilterAnchorEl(event.currentTarget);
  const handleFilterClose = () => setFilterAnchorEl(null);
  const handleSortClick = (event) => setSortAnchorEl(event.currentTarget);
  const handleSortClose = () => setSortAnchorEl(null);

  const handleResetFilters = () => {
    setCategoryFilter('all');
    setAccessibilityFilter([]);
    setPriceRangeFilter([0, 500]);
    setSearchQuery('');
    setShowSearch(false);
    setCurrentPage(1);
  };

  const handleAccessibilityFilterChange = (filterId) => {
    const newFilters = [...accessibilityFilter];
    if (newFilters.includes(filterId)) {
      const index = newFilters.indexOf(filterId);
      newFilters.splice(index, 1);
    } else {
      newFilters.push(filterId);
    }
    setAccessibilityFilter(newFilters);
    setCurrentPage(1);
  };

  const handleProductClick = (product) => {
    setSelectedProduct(product);
    setProductDetailOpen(true);
  };

  const handleFavoriteToggle = (productId) => {
    let newFavorites = [...favorites];
    if (newFavorites.includes(productId)) {
      newFavorites = newFavorites.filter(id => id !== productId);
      setSnackbarMessage('Removed from favorites');
    } else {
      newFavorites.push(productId);
      setSnackbarMessage('Added to favorites');
    }
    setFavorites(newFavorites);
    setSnackbarOpen(true);
  };

  const handleCompareToggle = (product) => {
    let newCompareItems = [...compareItems];
    if (newCompareItems.some(item => item.id === product.id)) {
      newCompareItems = newCompareItems.filter(item => item.id !== product.id);
      setSnackbarMessage('Removed from comparison');
    } else {
      if (newCompareItems.length >= 3) {
        setSnackbarMessage('Maximum 3 items for comparison');
        setSnackbarOpen(true);
        return;
      }
      newCompareItems.push(product);
      setSnackbarMessage('Added to comparison');
    }
    setCompareItems(newCompareItems);
    setSnackbarOpen(true);
  };

  const handleShowComparison = () => {
    if (compareItems.length < 2) {
      setSnackbarMessage('Please select at least 2 items to compare');
      setSnackbarOpen(true);
      return;
    }
    setCompareDialogOpen(true);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Enhanced Header with IATE branding */}
        <AppBar position="sticky" component="header">
          <Container maxWidth="lg">
            <Toolbar disableGutters sx={{ 
              justifyContent: 'space-between', 
              py: { xs: 0.5, md: 1 },
              minHeight: { xs: 56, md: 64 }
            }}>
              <IATELogo />
              
              {/* Desktop Navigation */}
              <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center' }}>
                <nav role="navigation" aria-label="Main navigation">
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {navigationItems.map((item) => (
                      <Button
                        key={item.name}
                        color="inherit"
                        href={item.path}
                        sx={{ 
                          ml: 2, 
                          fontSize: '0.95rem', 
                          color: 'white',
                          '&:focus-visible': {
                            outline: '2px solid rgba(255,255,255,0.8)',
                            outlineOffset: '2px'
                          }
                        }}
                      >
                        {item.name}
                      </Button>
                    ))}
                    
                    {/* Search */}
                    <Box sx={{
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      ml: 2
                    }}>
                      <Fade in={showSearch}>
                        <InputBase
                          placeholder="Search products..."
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setCurrentPage(1);
                          }}
                          sx={{
                            ml: showSearch ? 1 : 0,
                            width: showSearch ? 220 : 0,
                            transition: 'width 0.3s',
                            color: 'white',
                            borderBottom: showSearch ? '1px solid rgba(255,255,255,0.7)' : 'none',
                            '&::placeholder': {
                              color: 'rgba(255,255,255,0.7)'
                            }
                          }}
                          inputProps={{
                            'aria-label': 'Search products'
                          }}
                        />
                      </Fade>
                      <IconButton
                        size="small"
                        onClick={() => setShowSearch(!showSearch)}
                        sx={{ color: 'white' }}
                        aria-label="Toggle search"
                      >
                        <SearchIcon />
                      </IconButton>
                    </Box>
                    
                    {/* Theme toggle */}
                    <Box sx={{ display: 'flex', alignItems: 'center', ml: 2 }}>
                      <LightModeIcon sx={{ fontSize: 20, color: darkMode ? 'text.disabled' : 'warning.main' }} />
                      <Switch
                        size="small"
                        checked={darkMode}
                        onChange={(e) => setDarkMode(e.target.checked)}
                        aria-label="Toggle dark mode"
                        sx={{ mx: 1 }}
                      />
                      <DarkModeIcon sx={{ fontSize: 20, color: darkMode ? 'info.main' : 'text.disabled' }} />
                    </Box>
                  </Box>
                </nav>
              </Box>

              {/* Mobile menu button */}
              <IconButton
                sx={{ display: { xs: 'flex', md: 'none' }, color: 'white' }}
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                <MenuIcon />
              </IconButton>
            </Toolbar>
          </Container>
        </AppBar>

        <MobileNavigation />

        {/* Main Content */}
        <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 }, flexGrow: 1 }}>
          {/* Breadcrumbs */}
          <Breadcrumbs 
            separator={<NavigateNextIcon fontSize="small" />} 
            aria-label="breadcrumb"
            sx={{ mb: 3 }}
          >
            <MuiLink 
              component="button" 
              variant="body2" 
              onClick={() => window.location.href = '/'}
              sx={{ 
                display: 'flex', 
                alignItems: 'center',
                textDecoration: 'none',
                '&:hover': { textDecoration: 'underline' },
                '&:focus-visible': {
                  outline: '2px solid',
                  outlineColor: 'primary.main',
                  outlineOffset: '2px'
                }
              }}
              color="inherit"
            >
              <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
              Home
            </MuiLink>
            <Typography color="text.primary" sx={{ display: 'flex', alignItems: 'center' }}>
              <AccessibilityNewIcon sx={{ mr: 0.5 }} fontSize="inherit" />
              Product Showcase
            </Typography>
          </Breadcrumbs>

          {/* Page heading */}
          <Fade in={animateIn} timeout={prefersReducedMotion ? 0 : 1000}>
            <Box sx={{ mb: { xs: 4, md: 6 }, textAlign: { xs: 'center', md: 'left' } }}>
              <Typography variant="h1" component="h1" gutterBottom>
                Assistive Technology Showcase
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ maxWidth: '800px', mx: { xs: 'auto', md: 0 } }}>
                Discover our comprehensive range of innovative assistive technology solutions designed to enhance 
                accessibility, support diverse learning needs, and empower independence for all users.
              </Typography>
            </Box>
          </Fade>

          {/* Filters and Controls */}
          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' }, 
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
            mb: 4,
            gap: 2
          }}>
            {/* Category tabs */}
            <Tabs 
              value={categoryFilter} 
              onChange={(e, newValue) => {
                setCategoryFilter(newValue);
                setCurrentPage(1);
              }}
              variant="scrollable"
              scrollButtons="auto"
              allowScrollButtonsMobile
              sx={{
                '& .MuiTab-root': {
                  minWidth: 'auto',
                  px: 2,
                  py: 1,
                  minHeight: 40,
                  textTransform: 'none',
                  fontSize: '0.95rem',
                  fontWeight: 500,
                  '&:focus-visible': {
                    outline: '2px solid',
                    outlineColor: 'primary.main',
                    outlineOffset: '2px'
                  }
                }
              }}
              aria-label="Product categories"
            >
              {categories.map(category => (
                <Tab 
                  key={category.id} 
                  value={category.id} 
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      {category.icon && <Box sx={{ display: { xs: 'none', sm: 'flex' } }}>{category.icon}</Box>}
                      <span>{category.label}</span>
                    </Box>
                  } 
                />
              ))}
            </Tabs>
            
            {/* Control buttons */}
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              {/* Compare mode indicator */}
              {compareItems.length > 0 && (
                <Button 
                  variant="outlined" 
                  size="small"
                  startIcon={<CompareArrowsIcon />}
                  onClick={handleShowComparison}
                  sx={{ 
                    borderRadius: 4,
                    px: 2,
                    py: 0.75,
                    borderColor: 'primary.main',
                    color: 'primary.main',
                    '&:hover': {
                      borderColor: 'primary.dark',
                      backgroundColor: alpha(theme.palette.primary.main, 0.04)
                    }
                  }}
                >
                  Compare ({compareItems.length})
                </Button>
              )}

              {/* Filter button */}
              <Button 
                variant="outlined" 
                size="small"
                startIcon={<FilterListIcon />}
                onClick={handleFilterClick}
                sx={{ 
                  borderRadius: 4,
                  px: 2,
                  py: 0.75
                }}
                aria-label="Open filter menu"
              >
                Filter
              </Button>
              
              {/* Sort button */}
              <Button 
                variant="outlined" 
                size="small"
                startIcon={<SortIcon />}
                onClick={handleSortClick}
                sx={{ 
                  borderRadius: 4,
                  px: 2,
                  py: 0.75
                }}
                aria-label="Open sort menu"
              >
                Sort
              </Button>
            </Box>
          </Box>

          {/* Active filters display */}
          {(accessibilityFilter.length > 0 || searchQuery || priceRangeFilter[0] > 0 || priceRangeFilter[1] < 500) && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3, alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Active filters:
              </Typography>
              
              {searchQuery && (
                <Chip 
                  size="small"
                  label={`Search: ${searchQuery}`}
                  onDelete={() => setSearchQuery('')}
                  aria-label={`Remove search filter: ${searchQuery}`}
                />
              )}
              
              {accessibilityFilter.map(filter => (
                <Chip
                  key={filter}
                  size="small"
                  label={accessibilityOptions.find(opt => opt.id === filter)?.label}
                  onDelete={() => handleAccessibilityFilterChange(filter)}
                  aria-label={`Remove filter: ${accessibilityOptions.find(opt => opt.id === filter)?.label}`}
                />
              ))}
              
              {(priceRangeFilter[0] > 0 || priceRangeFilter[1] < 500) && (
                <Chip
                  size="small"
                  label={`Price: $${priceRangeFilter[0]} - $${priceRangeFilter[1]}`}
                  onDelete={() => setPriceRangeFilter([0, 500])}
                  aria-label={`Remove price filter: $${priceRangeFilter[0]} to $${priceRangeFilter[1]}`}
                />
              )}
              
              <Button 
                size="small" 
                onClick={handleResetFilters}
                sx={{ textTransform: 'none', fontWeight: 'normal', ml: 1 }}
              >
                Clear all
              </Button>
            </Box>
          )}

          {/* Results count */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" color="text.secondary">
              Showing {paginatedProducts.length} of {filteredProducts.length} products
              {categoryFilter !== 'all' && ` in ${categories.find(c => c.id === categoryFilter)?.label}`}
            </Typography>
          </Box>

          {/* Product grid */}
          {paginatedProducts.length > 0 ? (
            <Grid container spacing={3}>
              {paginatedProducts.map((product, index) => (
                <Grid item xs={12} sm={6} md={4} key={product.id}>
                  <Grow 
                    in={animateIn} 
                    timeout={prefersReducedMotion ? 0 : 800 + (index * 100)} 
                    style={{ transformOrigin: '0 0 0' }}
                  >
                    <Card 
                      sx={{ 
                        height: '100%', 
                        display: 'flex', 
                        flexDirection: 'column',
                        position: 'relative'
                      }}
                      role="article"
                      aria-labelledby={`product-title-${product.id}`}
                    >
                      {/* Featured badge */}
                      {product.featured && (
                        <Chip 
                          label="Featured" 
                          size="small" 
                          color="primary"
                          sx={{ 
                            position: 'absolute', 
                            top: 8, 
                            left: 8, 
                            zIndex: 1,
                            fontSize: '0.7rem'
                          }}
                        />
                      )}
                      
                      {/* New badge */}
                      {product.new && (
                        <Chip 
                          label="NEW" 
                          size="small" 
                          color="secondary"
                          sx={{ 
                            position: 'absolute', 
                            top: 8, 
                            right: 8, 
                            zIndex: 1,
                            fontSize: '0.7rem'
                          }}
                        />
                      )}

                      <CardActionArea 
                        onClick={() => handleProductClick(product)}
                        sx={{ flexGrow: 1 }}
                      >
                        <CardMedia
                          component="img"
                          height="200"
                          image={product.image}
                          alt={`${product.name} - ${product.shortDescription}`}
                          sx={{ objectFit: 'cover' }}
                        />
                        <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                          <Typography 
                            variant="h6" 
                            component="h2" 
                            id={`product-title-${product.id}`}
                            gutterBottom
                            sx={{ 
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden'
                            }}
                          >
                            {product.name}
                          </Typography>

                          <Typography 
                            variant="body2" 
                            color="text.secondary" 
                            sx={{ 
                              mb: 2,
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden'
                            }}
                          >
                            {product.shortDescription}
                          </Typography>

                          {/* Rating */}
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Rating 
                              value={product.rating} 
                              precision={0.1} 
                              size="small" 
                              readOnly 
                              aria-label={`Rating: ${product.rating} out of 5 stars`}
                            />
                            <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                              ({product.reviewCount})
                            </Typography>
                          </Box>

                          {/* Accessibility features */}
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                            {product.accessibility.slice(0, 2).map(featureId => {
                              const feature = accessibilityOptions.find(opt => opt.id === featureId);
                              return feature ? (
                                <Chip
                                  key={featureId}
                                  label={feature.label}
                                  size="small"
                                  variant="outlined"
                                  sx={{ fontSize: '0.7rem', height: '20px' }}
                                />
                              ) : null;
                            })}
                            {product.accessibility.length > 2 && (
                              <Chip
                                label={`+${product.accessibility.length - 2} more`}
                                size="small"
                                variant="outlined"
                                sx={{ fontSize: '0.7rem', height: '20px' }}
                              />
                            )}
                          </Box>
                        </CardContent>
                      </CardActionArea>

                      {/* Price and stock */}
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2, pt: 0 }}>
                        <Typography 
                          variant="h6" 
                          component="div" 
                          sx={{ 
                            fontWeight: 600,
                            color: 'primary.main',
                            display: 'flex',
                            alignItems: 'center' 
                          }}
                        >
                          ${product.price.toFixed(2)}
                        </Typography>

                        <Box>
                          {!product.inStock && (
                            <Chip 
                              label="Out of Stock" 
                              size="small" 
                              color="error" 
                              sx={{ fontSize: '0.7rem' }}
                            />
                          )}
                        </Box>
                      </Box>

                      {/* Action buttons */}
                      <CardActions sx={{ p: 2, pt: 0, mt: 'auto' }}>
                        <IconButton 
                          size="small" 
                          color={favorites.includes(product.id) ? 'secondary' : 'default'}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFavoriteToggle(product.id);
                          }}
                          aria-label={favorites.includes(product.id) ? 'Remove from favorites' : 'Add to favorites'}
                        >
                          {favorites.includes(product.id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                        </IconButton>
                        
                        <IconButton 
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCompareToggle(product);
                          }}
                          color={compareItems.some(item => item.id === product.id) ? 'primary' : 'default'}
                          aria-label={compareItems.some(item => item.id === product.id) ? 'Remove from comparison' : 'Add to comparison'}
                        >
                          <CompareArrowsIcon />
                        </IconButton>
                        
                        <Button 
                          variant="contained" 
                          size="small" 
                          fullWidth
                          sx={{ ml: 'auto' }}
                          disabled={!product.inStock}
                          endIcon={<ArrowForwardIcon />}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleProductClick(product);
                          }}
                        >
                          {product.inStock ? 'View Details' : 'Out of Stock'}
                        </Button>
                      </CardActions>
                    </Card>
                  </Grow>
                </Grid>
              ))}
            </Grid>
          ) : (
            // No products message
            <Fade in={animateIn} timeout={prefersReducedMotion ? 0 : 1000}>
              <Box sx={{ 
                py: 8, 
                textAlign: 'center',
                border: '2px dashed',
                borderColor: 'divider',
                borderRadius: 2,
                bgcolor: 'background.paper'
              }}>
                <InfoIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                <Typography variant="h5" gutterBottom>
                  No products found
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: '500px', mx: 'auto' }}>
                  We couldn't find any products matching your current filters. 
                  Try adjusting your search criteria or browse our full catalog.
                </Typography>
                <Button 
                  variant="contained" 
                  onClick={handleResetFilters}
                  startIcon={<FilterListIcon />}
                >
                  Clear all filters
                </Button>
              </Box>
            </Fade>
          )}

          {/* Pagination */}
          {pageCount > 1 && (
            <Box sx={{ mt: 6, display: 'flex', justifyContent: 'center' }}>
              <Pagination 
                count={pageCount} 
                page={currentPage}
                onChange={(e, value) => setCurrentPage(value)}
                color="primary"
                shape="rounded"
                size={isMobile ? 'small' : 'medium'}
                showFirstButton
                showLastButton
                aria-label="Product pages navigation"
              />
            </Box>
          )}
        </Container>

        {/* Filter Menu */}
        <Menu
          anchorEl={filterAnchorEl}
          open={Boolean(filterAnchorEl)}
          onClose={handleFilterClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          sx={{ '& .MuiPaper-root': { width: 320, maxWidth: '90vw', p: 2 } }}
        >
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Filter Products
          </Typography>
          
          <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600, mt: 2 }}>
            Accessibility Features
          </Typography>
          <List dense sx={{ mb: 2 }}>
            {accessibilityOptions.map((option) => (
              <ListItem 
                key={option.id}
                dense
                disablePadding
                sx={{ py: 0.5 }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <Checkbox
                    edge="start"
                    checked={accessibilityFilter.includes(option.id)}
                    onChange={() => handleAccessibilityFilterChange(option.id)}
                    size="small"
                    inputProps={{ 'aria-label': `Filter by ${option.label}` }}
                  />
                </ListItemIcon>
                <ListItemText 
                  primary={option.label}
                  primaryTypographyProps={{ variant: 'body2' }}
                />
              </ListItem>
            ))}
          </List>

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
            Price Range
          </Typography>
          <Box sx={{ px: 2, mb: 3 }}>
            <Slider
              value={priceRangeFilter}
              onChange={(e, newValue) => setPriceRangeFilter(newValue)}
              valueLabelDisplay="auto"
              min={0}
              max={500}
              step={25}
              valueLabelFormat={(value) => `$${value}`}
              aria-label="Product price range"
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
              <Typography variant="body2" color="text.secondary">
                ${priceRangeFilter[0]}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ${priceRangeFilter[1]}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 3 }}>
            <Button size="small" onClick={handleResetFilters}>
              Reset All
            </Button>
            <Button size="small" variant="contained" onClick={handleFilterClose}>
              Apply Filters
            </Button>
          </Box>
        </Menu>

        {/* Sort Menu */}
        <Menu
          anchorEl={sortAnchorEl}
          open={Boolean(sortAnchorEl)}
          onClose={handleSortClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          sx={{ '& .MuiPaper-root': { width: 220, maxWidth: '100%' } }}
        >
          {[
            { value: 'featured', label: 'Featured Products', icon: <StarIcon fontSize="small" /> },
            { value: 'priceLow', label: 'Price: Low to High', icon: <AttachMoneyIcon fontSize="small" /> },
            { value: 'priceHigh', label: 'Price: High to Low', icon: <AttachMoneyIcon fontSize="small" /> },
            { value: 'rating', label: 'Highest Rated', icon: <StarIcon fontSize="small" /> },
            { value: 'newest', label: 'Newest Arrivals', icon: <StarIcon fontSize="small" /> }
          ].map((option) => (
            <MenuItem 
              key={option.value}
              selected={sortOption === option.value} 
              onClick={() => {
                setSortOption(option.value);
                handleSortClose();
              }}
            >
              {option.icon && <Box sx={{ mr: 1 }}>{option.icon}</Box>}
              {option.label}
            </MenuItem>
          ))}
        </Menu>

        {/* Product Detail Dialog - keeping the detailed version from original */}
        <Dialog 
          open={productDetailOpen} 
          onClose={() => setProductDetailOpen(false)}
          fullWidth
          maxWidth="lg"
          scroll="paper"
        >
          {selectedProduct && (
            <>
              <DialogTitle sx={{ pb: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="h4" component="h2">
                    {selectedProduct.name}
                  </Typography>
                  <IconButton 
                    onClick={() => setProductDetailOpen(false)}
                    aria-label="Close product details"
                  >
                    <CloseIcon />
                  </IconButton>
                </Box>
              </DialogTitle>
              <DialogContent dividers>
                <Grid container spacing={4}>
                  <Grid item xs={12} md={6}>
                    <Box 
                      component="img"
                      src={selectedProduct.image}
                      alt={selectedProduct.name}
                      sx={{ 
                        width: '100%', 
                        borderRadius: 2,
                        boxShadow: theme.palette.mode === 'dark' 
                          ? '0 8px 32px rgba(0,0,0,0.4)' 
                          : '0 8px 32px rgba(0,0,0,0.1)'
                      }}
                    />
                    
                    <Box sx={{ mt: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Rating 
                          value={selectedProduct.rating} 
                          precision={0.1} 
                          readOnly 
                          aria-label={`Rating: ${selectedProduct.rating} out of 5 stars`}
                        />
                        <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                          ({selectedProduct.reviewCount} reviews)
                        </Typography>
                      </Box>
                      
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {selectedProduct.featured && (
                          <Chip label="FEATURED" size="small" color="primary" />
                        )}
                        {selectedProduct.new && (
                          <Chip label="NEW" size="small" color="secondary" />
                        )}
                      </Box>
                    </Box>
                    
                    {/* Accessibility features */}
                    <Box sx={{ mt: 3 }}>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                        Accessibility Features
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {selectedProduct.accessibility.map(featureId => {
                          const feature = accessibilityOptions.find(opt => opt.id === featureId);
                          return feature ? (
                            <Chip
                              key={featureId}
                              label={feature.label}
                              size="small"
                              color="primary"
                              variant="outlined"
                              icon={<CheckCircleIcon />}
                            />
                          ) : null;
                        })}
                      </Box>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <Typography variant="body1" paragraph sx={{ lineHeight: 1.7 }}>
                      {selectedProduct.description}
                    </Typography>
                    
                    <Divider sx={{ my: 3 }} />
                    
                    {/* Price and availability */}
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
                      <Typography variant="h3" component="div" sx={{ fontWeight: 600, color: 'primary.main' }}>
                        ${selectedProduct.price.toFixed(2)}
                      </Typography>
                      
                      <Box>
                        {selectedProduct.inStock ? (
                          <Chip 
                            icon={<CheckCircleIcon />} 
                            label="In Stock" 
                            color="success" 
                            variant="outlined"
                          />
                        ) : (
                          <Chip 
                            label="Out of Stock" 
                            color="error" 
                            variant="outlined"
                          />
                        )}
                      </Box>
                    </Box>
                    
                    {/* Action buttons */}
                    <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
                      <Button 
                        variant="contained" 
                        size="large"
                        fullWidth
                        disabled={!selectedProduct.inStock}
                        startIcon={<ShoppingCartIcon />}
                      >
                        Request Quote
                      </Button>
                      
                      <Button
                        variant="outlined"
                        size="large"
                        onClick={() => handleFavoriteToggle(selectedProduct.id)}
                        startIcon={favorites.includes(selectedProduct.id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                        aria-label={favorites.includes(selectedProduct.id) ? 'Remove from favorites' : 'Add to favorites'}
                      >
                        {favorites.includes(selectedProduct.id) ? 'Saved' : 'Save'}
                      </Button>
                      
                      <IconButton aria-label="Share product">
                        <ShareIcon />
                      </IconButton>
                    </Box>
                    
                    {/* Key Features */}
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      Key Features
                    </Typography>
                    <List dense disablePadding sx={{ mb: 3 }}>
                      {selectedProduct.features.map((feature, index) => (
                        <ListItem key={index} disablePadding sx={{ py: 0.5 }}>
                          <ListItemIcon sx={{ minWidth: 32 }}>
                            <CheckCircleIcon color="primary" fontSize="small" />
                          </ListItemIcon>
                          <ListItemText 
                            primary={feature}
                            primaryTypographyProps={{ variant: 'body2' }}
                          />
                        </ListItem>
                      ))}
                    </List>
                    
                    <Divider sx={{ my: 3 }} />
                    
                    {/* Specifications */}
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      Specifications
                    </Typography>
                    <Grid container spacing={2}>
                      {Object.entries(selectedProduct.specifications).map(([key, value]) => (
                        <Grid item xs={12} sm={6} key={key}>
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500, textTransform: 'capitalize' }}>
                              {key.replace(/([A-Z])/g, ' $1').trim()}:
                            </Typography>
                            <Typography variant="body2">
                              {value}
                            </Typography>
                          </Box>
                        </Grid>
                      ))}
                    </Grid>
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ px: 3, py: 2 }}>
                <Button 
                  onClick={() => handleCompareToggle(selectedProduct)}
                  startIcon={<CompareArrowsIcon />}
                >
                  {compareItems.some(item => item.id === selectedProduct.id) 
                    ? 'Remove from Compare' 
                    : 'Add to Compare'
                  }
                </Button>
                <Button 
                  variant="contained" 
                  onClick={() => setProductDetailOpen(false)}
                >
                  Continue Browsing
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>

        {/* Compare Dialog - keeping the comparison functionality */}
        <Dialog
          open={compareDialogOpen}
          onClose={() => setCompareDialogOpen(false)}
          fullWidth
          maxWidth="xl"
          scroll="paper"
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h4" component="h2">
                Compare Products
              </Typography>
              <IconButton 
                onClick={() => setCompareDialogOpen(false)}
                aria-label="Close comparison"
              >
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent dividers>
            {compareItems.length >= 2 ? (
              <Grid container spacing={2}>
                {/* Comparison headers */}
                <Grid item xs={3}>
                  <Box sx={{ height: '200px', display: 'flex', alignItems: 'flex-end', pb: 2 }}>
                    <Typography variant="h6">Product</Typography>
                  </Box>
                  
                  <Box sx={{ my: 2 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Price</Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Category</Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Rating</Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Availability</Typography>
                  </Box>
                  
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, my: 2 }}>
                    Key Features
                  </Typography>
                  <Box sx={{ height: '200px' }}></Box>
                  
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, my: 2 }}>
                    Accessibility Features
                  </Typography>
                  <Box sx={{ height: '150px' }}></Box>
                  
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, my: 2 }}>
                    Actions
                  </Typography>
                </Grid>
                
                {/* Product comparison columns */}
                {compareItems.map(product => (
                  <Grid item xs={3} key={product.id}>
                    <Box sx={{ position: 'relative' }}>
                      <IconButton 
                        size="small" 
                        sx={{ position: 'absolute', top: 0, right: 0, zIndex: 1 }}
                        onClick={() => {
                          setCompareItems(compareItems.filter(item => item.id !== product.id));
                          if (compareItems.length <= 2) {
                            setCompareDialogOpen(false);
                          }
                        }}
                        aria-label={`Remove ${product.name} from comparison`}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                      
                      <Box sx={{ height: '200px', textAlign: 'center' }}>
                        <Box 
                          component="img" 
                          src={product.image} 
                          alt={product.name}
                          sx={{ 
                            height: '160px', 
                            objectFit: 'contain',
                            mb: 1,
                            borderRadius: 1
                          }}
                        />
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          {product.name}
                        </Typography>
                      </Box>
                      
                      <Box sx={{ my: 2 }}>
                        <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                          ${product.price.toFixed(2)}
                        </Typography>
                        <Typography variant="body1" sx={{ mb: 2, textTransform: 'capitalize' }}>
                          {categories.find(c => c.id === product.category)?.label}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <Rating value={product.rating} size="small" readOnly />
                          <Typography variant="body2" sx={{ ml: 1 }}>
                            ({product.reviewCount})
                          </Typography>
                        </Box>
                        <Typography variant="body1" sx={{ mb: 2 }}>
                          {product.inStock ? (
                            <Chip label="In Stock" color="success" size="small" />
                          ) : (
                            <Chip label="Out of Stock" color="error" size="small" />
                          )}
                        </Typography>
                      </Box>
                      
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, my: 2 }}>
                        Features
                      </Typography>
                      <List dense disablePadding sx={{ height: '200px', overflow: 'auto' }}>
                        {product.features.map((feature, idx) => (
                          <ListItem key={idx} dense disablePadding sx={{ py: 0.5 }}>
                            <ListItemIcon sx={{ minWidth: 24 }}>
                              <CheckCircleIcon color="primary" fontSize="small" />
                            </ListItemIcon>
                            <ListItemText 
                              primary={feature} 
                              primaryTypographyProps={{ variant: 'body2' }} 
                            />
                          </ListItem>
                        ))}
                      </List>
                      
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, my: 2 }}>
                        Accessibility
                      </Typography>
                      <Box sx={{ height: '150px', overflow: 'auto' }}>
                        <Stack spacing={1}>
                          {product.accessibility.map(featureId => {
                            const feature = accessibilityOptions.find(opt => opt.id === featureId);
                            return feature ? (
                              <Chip
                                key={featureId}
                                label={feature.label}
                                size="small"
                                variant="outlined"
                                color="primary"
                              />
                            ) : null;
                          })}
                        </Stack>
                      </Box>
                      
                      <Box sx={{ mt: 3 }}>
                        <Button 
                          variant="contained" 
                          fullWidth 
                          sx={{ mb: 1 }}
                          disabled={!product.inStock}
                          startIcon={<ShoppingCartIcon />}
                        >
                          Request Quote
                        </Button>
                        <Button
                          variant="outlined"
                          fullWidth
                          onClick={() => {
                            handleProductClick(product);
                            setCompareDialogOpen(false);
                          }}
                        >
                          View Details
                        </Button>
                      </Box>
                    </Box>
                  </Grid>
                ))}
                
                {/* Empty slots for comparison */}
                {Array.from({ length: 3 - compareItems.length }).map((_, index) => (
                  <Grid item xs={3} key={`empty-${index}`}>
                    <Box sx={{ 
                      height: '100%', 
                      border: '2px dashed',
                      borderColor: 'divider',
                      borderRadius: 2,
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      flexDirection: 'column',
                      p: 3,
                      textAlign: 'center',
                      minHeight: '500px'
                    }}>
                      <CompareArrowsIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                      <Typography variant="h6" gutterBottom>
                        Add Product
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Select "Add to Compare" on any product to include it here
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <CompareArrowsIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                <Typography variant="h5" gutterBottom>
                  Select Products to Compare
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Choose at least 2 products from our catalog to see a detailed comparison.
                </Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setCompareItems([])}>
              Clear All
            </Button>
            <Button 
              variant="contained" 
              onClick={() => setCompareDialogOpen(false)}
            >
              Continue Shopping
            </Button>
          </DialogActions>
        </Dialog>

        {/* Notifications */}
        <Snackbar
          open={snackbarOpen}
          autoHideDuration={4000}
          onClose={() => setSnackbarOpen(false)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert 
            onClose={() => setSnackbarOpen(false)} 
            severity="success" 
            variant="filled"
            sx={{ width: '100%' }}
          >
            {snackbarMessage}
          </Alert>
        </Snackbar>

        {/* Support FAB */}
        <Fab 
          color="primary" 
          aria-label="Contact support"
          href="/contact"
          sx={{
            position: 'fixed',
            bottom: { xs: 16, md: 24 },
            right: { xs: 16, md: 24 },
            '&:focus-visible': {
              outline: '3px solid',
              outlineColor: 'primary.light',
              outlineOffset: '2px'
            }
          }}
        >
          <ChatIcon />
        </Fab>

        {/* Enhanced Footer */}
        <Box
          component="footer"
          role="contentinfo"
          sx={{
            py: { xs: 4, md: 6 },
            borderTop: '1px solid',
            borderColor: darkMode ? '#333' : '#eaeaea',
            mt: 6,
            bgcolor: 'background.paper'
          }}
        >
          <Container maxWidth="lg">
            <Grid container spacing={4}>
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  IATE
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  Empowering inclusion through innovative assistive technology and educational resources since 2021.
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <strong>Need help choosing?</strong> Our accessibility experts are here to help you find the right solution.
                </Typography>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                  Quick Links
                </Typography>
                <Box component="nav" sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  {[
                    { name: 'About Us', path: '/about' },
                    { name: 'Contact Support', path: '/contact' },
                    { name: 'Accessibility Statement', path: '/accessibility' },
                    { name: 'Privacy Policy', path: '/privacy' },
                    { name: 'Product Training', path: '/training' }
                  ].map(link => (
                    <Button 
                      key={link.name} 
                      href={link.path}
                      sx={{ 
                        p: 0.5, 
                        justifyContent: 'flex-start',
                        fontSize: '0.875rem',
                        '&:focus-visible': {
                          outline: '2px solid',
                          outlineColor: 'primary.main',
                          outlineOffset: '2px'
                        }
                      }}
                    >
                      {link.name}
                    </Button>
                  ))}
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                  Support & Resources
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  Get personalized recommendations and technical support for all our assistive technology solutions.
                </Typography>
                <Button 
                  variant="outlined" 
                  href="/contact"
                  sx={{ mb: 2 }}
                >
                  Contact Our Experts
                </Button>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {['Twitter', 'LinkedIn', 'Facebook', 'YouTube'].map(social => (
                    <Button
                      key={social}
                      variant="outlined"
                      size="small"
                      href={`https://${social.toLowerCase()}.com/iate`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit our ${social} page (opens in new tab)`}
                      sx={{ minWidth: 'auto', px: 2 }}
                    >
                      {social}
                    </Button>
                  ))}
                </Box>
              </Grid>
            </Grid>
            <Divider sx={{ my: 4 }} />
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: 2
            }}>
              <Typography variant="body2" color="text.secondary">
                © 2025 IATE. All rights reserved.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Made with accessibility in mind ♿
              </Typography>
            </Box>
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default ProductShowcasePage;