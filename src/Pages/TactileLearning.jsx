import React, { useState, useEffect } from 'react';
import {
  AppBar, Toolbar, Typography, Button, Container, Grid, Card,
  CardContent, Box, CssBaseline, InputBase, IconButton, Switch,
  TextField, Chip, Divider, Fade, Grow, Zoom, Avatar,
  Tabs, Tab, Paper, CardMedia, CardActionArea, CardActions,
  List, ListItem, ListItemText, ListItemIcon, Stepper, Step, StepLabel,
  Accordion, AccordionSummary, AccordionDetails, Tooltip, Breadcrumbs,
  Link as MuiLink, Pagination, CircularProgress, Snackbar, Alert, 
  Dialog, DialogContent, DialogTitle, DialogActions, Rating, Checkbox,
  FormControlLabel, FormGroup, Link, Slider, Stack, Menu, MenuItem, ListItemButton, Fab,
  Drawer, useMediaQuery
} from '@mui/material';
import { ThemeProvider, createTheme, alpha, useTheme } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import TranslateIcon from '@mui/icons-material/Translate';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import HomeIcon from '@mui/icons-material/Home';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import PanToolIcon from '@mui/icons-material/PanTool';
import ColorLensIcon from '@mui/icons-material/ColorLens';
import ShapesIcon from '@mui/icons-material/Category';
import SquareFootIcon from '@mui/icons-material/SquareFoot';
import ScienceIcon from '@mui/icons-material/Science';
import CalculateIcon from '@mui/icons-material/Calculate';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import GetAppIcon from '@mui/icons-material/GetApp';
import ShareIcon from '@mui/icons-material/Share';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import LanguageIcon from '@mui/icons-material/Language';
import MapIcon from '@mui/icons-material/Map';
import NatureIcon from '@mui/icons-material/Nature';
import BuildIcon from '@mui/icons-material/Build';
import FilterListIcon from '@mui/icons-material/FilterList';
import SortIcon from '@mui/icons-material/Sort';
import StarIcon from '@mui/icons-material/Star';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SchoolIcon from '@mui/icons-material/School';
import ChildCareIcon from '@mui/icons-material/ChildCare';
import GroupIcon from '@mui/icons-material/Group';
import ChatIcon from '@mui/icons-material/Chat';
import PublicIcon from '@mui/icons-material/Public';
import ImageIcon from '@mui/icons-material/Image';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import VerifiedIcon from '@mui/icons-material/Verified';
import EmojiObjectsIcon from '@mui/icons-material/EmojiObjects';
import OndemandVideoIcon from '@mui/icons-material/OndemandVideo';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import LocalPrintshopIcon from '@mui/icons-material/LocalPrintshop';
import PersonIcon from '@mui/icons-material/Person';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import MenuIcon from '@mui/icons-material/Menu';
import TuneIcon from '@mui/icons-material/Tune';

const TactileLearningPage = () => {
  // Theme and responsive state
  const [darkMode, setDarkMode] = useState(false);
  const [currentLang, setCurrentLang] = useState('EN');
  const [showSearch, setShowSearch] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  
  // Resource filtering state
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTab, setCurrentTab] = useState('all');
  const [favorites, setFavorites] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  const [ageFilter, setAgeFilter] = useState([]);
  const [subjectFilter, setSubjectFilter] = useState([]);
  const [disabilityFilter, setDisabilityFilter] = useState([]);
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [sortOption, setSortOption] = useState('featured');
  const [currentPage, setCurrentPage] = useState(1);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [videoDialogOpen, setVideoDialogOpen] = useState(false);
  const [currentVideo, setCurrentVideo] = useState(null);
  
  // Responsive breakpoints
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'lg'));
  
  // Constants for pagination
  const ITEMS_PER_PAGE = 9;

  // Trigger animations after component mounts
  useEffect(() => {
    setAnimateIn(true);
  }, []);

  // Create theme based on dark/light mode
  const customTheme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: { main: '#3a86ff' },
      secondary: { main: '#ff006e' },
      success: { main: '#2cb67d' },
      background: {
        default: darkMode ? '#121212' : '#f7f9fc',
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
        fontSize: '2.5rem',
        fontWeight: 600,
        letterSpacing: '-0.025em',
        marginBottom: '1.5rem'
      },
      h5: {
        fontSize: '1.25rem',
        fontWeight: 600,
        letterSpacing: '-0.015em'
      },
      body1: {
        fontSize: '1.125rem',
        lineHeight: 1.7
      },
      body2: {
        fontSize: '0.95rem',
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
      MuiAppBar: {
        defaultProps: {
          elevation: 0
        },
        styleOverrides: {
          root: {
            borderBottom: darkMode ? '1px solid #333' : '1px solid #eaeaea'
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
            transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: darkMode 
                ? '0 12px 20px -10px rgba(0,0,0,0.3)'
                : '0 12px 20px -10px rgba(0,0,0,0.1)'
            }
          }
        }
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            padding: '0.5rem 1.5rem'
          },
          contained: {
            boxShadow: 'none',
            '&:hover': {
              boxShadow: '0 6px 12px -6px rgba(58,134,255,0.3)'
            }
          }
        }
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 4
          }
        }
      },
      MuiPaper: {
        defaultProps: {
          elevation: 0
        },
        styleOverrides: {
          root: {
            borderRadius: 8
          }
        }
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            borderRight: darkMode ? '1px solid #333' : '1px solid #eaeaea'
          }
        }
      }
    }
  });

  // Categories for tactile learning resources
  const categories = [
    { id: 'all', label: 'All Resources', icon: <TouchAppIcon /> },
    { id: 'math', label: 'Mathematics', icon: <CalculateIcon /> },
    { id: 'science', label: 'Science', icon: <ScienceIcon /> },
    { id: 'language', label: 'Language & Literacy', icon: <AutoStoriesIcon /> },
    { id: 'geography', label: 'Geography', icon: <PublicIcon /> },
    { id: 'art', label: 'Art & Creativity', icon: <ColorLensIcon /> },
    { id: 'motor', label: 'Motor Skills', icon: <PanToolIcon /> },
    { id: 'biology', label: 'Biology & Nature', icon: <NatureIcon /> }
  ];

  // Age ranges
  const ageRanges = [
    { id: 'preschool', label: 'Preschool (3-5)', icon: <ChildCareIcon fontSize="small" /> },
    { id: 'elementary', label: 'Elementary (6-10)', icon: <SchoolIcon fontSize="small" /> },
    { id: 'middle', label: 'Middle School (11-13)', icon: <SchoolIcon fontSize="small" /> },
    { id: 'high', label: 'High School (14-18)', icon: <SchoolIcon fontSize="small" /> },
    { id: 'adult', label: 'Adult Education', icon: <PersonIcon fontSize="small" /> }
  ];

  // Disability considerations
  const disabilityConsiderations = [
    { id: 'visual', label: 'Visual Impairment', icon: <VisibilityIcon fontSize="small" /> },
    { id: 'cognitive', label: 'Cognitive Disabilities', icon: <EmojiObjectsIcon fontSize="small" /> },
    { id: 'motor', label: 'Motor Impairments', icon: <AccessibilityNewIcon fontSize="small" /> },
    { id: 'sensory', label: 'Sensory Processing', icon: <TouchAppIcon fontSize="small" /> },
    { id: 'learning', label: 'Learning Disabilities', icon: <TipsAndUpdatesIcon fontSize="small" /> }
  ];

  // Mock tactile learning resources
  const resourcesData = [
    {
      id: 1,
      title: "3D Printed Geometric Shapes Kit",
      category: "math",
      description: "A comprehensive set of 3D printed geometric shapes with varying textures to teach spatial concepts and geometry principles through tactile exploration.",
      shortDescription: "Tactile set of 3D printed shapes with diverse textures for teaching geometry concepts.",
      image: "https://via.placeholder.com/300x200?text=3D+Printed+Geometry",
      rating: 4.8,
      reviewCount: 156,
      price: 89.99,
      age: ['elementary', 'middle', 'high'],
      disability: ['visual', 'learning', 'sensory'],
      features: [
        "30 different geometric shapes with distinct tactile patterns",
        "Includes 3D shapes (cubes, spheres, pyramids) and 2D shapes (squares, circles)",
        "Braille and raised print labels",
        "Comprehensive teacher guide with lesson plans",
        "Storage container with compartments"
      ],
      materials: "Non-toxic PLA plastic, silicone textures",
      featured: true,
      new: false,
      downloadable: false,
      printable: false,
      creator: {
        name: "Dr. Sarah Johnson",
        role: "Math Education Specialist",
        verified: true
      },
      video: "https://example.com/videos/geometric-shapes-kit-tutorial"
    },
    {
      id: 2,
      title: "Texture-Coded World Map",
      category: "geography",
      description: "A large tactile world map with different textures representing continents, oceans, mountains, and deserts. Includes borders, major cities, and geographic features that can be explored through touch.",
      shortDescription: "Tactile world map with unique textures for each geographic feature.",
      image: "https://via.placeholder.com/300x200?text=Texture+World+Map",
      rating: 4.7,
      reviewCount: 93,
      price: 129.99,
      age: ['elementary', 'middle', 'high', 'adult'],
      disability: ['visual', 'learning'],
      features: [
        "36\" x 24\" raised relief map with distinct textures",
        "Color-coded with high contrast for low vision users",
        "Braille labels for countries and major cities",
        "Interactive QR codes linking to audio descriptions",
        "Mounted on durable backing with optional frame"
      ],
      materials: "Thermoformed plastic, varied textured materials, wood frame",
      featured: true,
      new: false,
      downloadable: false,
      printable: false,
      creator: {
        name: "Global Tactile Learning Initiative",
        role: "Educational Organization",
        verified: true
      }
    },
    {
      id: 3,
      title: "DIY Tactile Alphabet Cards",
      category: "language",
      description: "Printable templates for creating tactile alphabet cards using everyday materials. Each letter has a suggested texture that corresponds to a word beginning with that letter (e.g., 'S' with sandpaper for 'Sand').",
      shortDescription: "Printable templates for creating textured alphabet cards.",
      image: "https://via.placeholder.com/300x200?text=Tactile+Alphabet",
      rating: 4.9,
      reviewCount: 214,
      price: 0,
      age: ['preschool', 'elementary'],
      disability: ['visual', 'learning', 'sensory'],
      features: [
        "26 printable letter templates with texture suggestions",
        "Guide for creating multi-sensory learning experiences",
        "Extension activities for vocabulary development",
        "Available in upper and lowercase letters",
        "Print-ready PDF with material recommendations"
      ],
      materials: "Paper templates (user supplies textures)",
      featured: false,
      new: false,
      downloadable: true,
      printable: true,
      creator: {
        name: "Maria Rodriguez",
        role: "Special Education Teacher",
        verified: true
      }
    },
    {
      id: 4,
      title: "Molecule Model Building Kit",
      category: "science",
      description: "A tactile chemistry learning kit with textured atom pieces and connecting rods that snap together to create molecular structures. Each element has a unique shape and texture for identification.",
      shortDescription: "Tactile chemistry kit with textured atoms for building molecular models.",
      image: "https://via.placeholder.com/300x200?text=Tactile+Molecules",
      rating: 4.6,
      reviewCount: 78,
      price: 64.99,
      age: ['middle', 'high', 'adult'],
      disability: ['visual', 'learning'],
      features: [
        "120 atoms with distinct shapes and textures for different elements",
        "Flexible and rigid connecting rods",
        "Element cards with Braille and raised print",
        "Guidebook with 50 molecular structures",
        "Compatible with standard chemistry models"
      ],
      materials: "ABS plastic with silicone textures",
      featured: false,
      new: true,
      downloadable: false,
      printable: false,
      creator: {
        name: "Dr. Michael Chen",
        role: "Chemistry Professor",
        verified: true
      },
      video: "https://example.com/videos/tactile-molecule-kit-demo"
    },
    {
      id: 5,
      title: "Sensory Math Counting Board",
      category: "math",
      description: "A wooden board with textured number paths and corresponding quantity wells. Learners trace the tactile numbers while placing the correct number of counters in each well, reinforcing number sense through multiple sensory channels.",
      shortDescription: "Wooden board with textured numbers and quantity wells for counting practice.",
      image: "https://via.placeholder.com/300x200?text=Sensory+Math",
      rating: 4.8,
      reviewCount: 156,
      price: 45.99,
      age: ['preschool', 'elementary'],
      disability: ['visual', 'learning', 'sensory', 'cognitive'],
      features: [
        "Numbers 1-20 with raised, textured paths for finger tracing",
        "Corresponding wells for counter placement",
        "100 textured counting pieces in 5 distinct shapes",
        "Wooden storage box with compartments",
        "Activity guide with progressive learning exercises"
      ],
      materials: "Sustainable hardwood, non-toxic finishes, silicone texture elements",
      featured: true,
      new: false,
      downloadable: false,
      printable: false,
      creator: {
        name: "Sensory Learning Designs",
        role: "Educational Product Company",
        verified: true
      }
    },
    {
      id: 6,
      title: "Tactile Cell Biology Models",
      category: "biology",
      description: "A set of tactile 3D models representing animal and plant cells with textured components to differentiate organelles. Each cell part has a unique texture and shape for identification by touch.",
      shortDescription: "3D cell models with textured organelles for tactile learning of biology.",
      image: "https://via.placeholder.com/300x200?text=Tactile+Cell+Biology",
      rating: 4.5,
      reviewCount: 64,
      price: 79.99,
      age: ['middle', 'high', 'adult'],
      disability: ['visual', 'learning'],
      features: [
        "Large scale animal and plant cell models (8\" diameter each)",
        "Detachable organelles with distinct textures",
        "Braille and raised print labels",
        "Comparison guide for plant vs. animal cells",
        "Includes digital audio descriptions via QR codes"
      ],
      materials: "Medical-grade silicone, various textures",
      featured: false,
      new: true,
      downloadable: false,
      printable: false,
      creator: {
        name: "Inclusive Biology Learning Device",
        role: "Non-profit Organization",
        verified: true
      }
    },
    {
      id: 7,
      title: "Printable Tactile Story Cards",
      category: "language",
      description: "A collection of printable story scenes with outline designs that can be enhanced with various textures. Includes favorite fairy tales and modern stories with guidance for adding sensory elements.",
      shortDescription: "Printable story scene templates for creating tactile narrative materials.",
      image: "https://via.placeholder.com/300x200?text=Tactile+Stories",
      rating: 4.7,
      reviewCount: 132,
      price: 0,
      age: ['preschool', 'elementary'],
      disability: ['visual', 'learning', 'sensory', 'cognitive'],
      features: [
        "30 story scenes from 10 popular children's stories",
        "Texture suggestion guide for each element",
        "Sequential arrangement for narrative development",
        "Simplified and detailed versions for different abilities",
        "Compatible with screen readers when used digitally"
      ],
      materials: "Digital templates for printing",
      featured: false,
      new: false,
      downloadable: true,
      printable: true,
      creator: {
        name: "Inclusive Storytelling Device",
        role: "Literacy Initiative",
        verified: true
      }
    },
    {
      id: 8,
      title: "Textured Fraction Tiles",
      category: "math",
      description: "A set of mathematical fraction tiles where each fraction value has a distinct texture. The tiles are proportionally sized and textured to represent fractions from whole to twelfths.",
      shortDescription: "Proportional fraction tiles with unique textures for each denominator.",
      image: "https://via.placeholder.com/300x200?text=Textured+Fractions",
      rating: 4.9,
      reviewCount: 85,
      price: 49.99,
      age: ['elementary', 'middle', 'high'],
      disability: ['visual', 'learning'],
      features: [
        "Complete set of fractions from 1/1 to 1/12 with proportional sizing",
        "Each denominator has unique texture pattern",
        "Color-coded for visual learning integration",
        "Storage case with fraction labeled compartments",
        "Instruction manual with progressive activities"
      ],
      materials: "Durable polymer with textured surfaces",
      featured: true,
      new: false,
      downloadable: false,
      printable: false,
      creator: {
        name: "Dr. Emma Lewis",
        role: "Mathematics Education Researcher",
        verified: true
      },
      video: "https://example.com/videos/textured-fraction-tiles-tutorial"
    },
    {
      id: 9,
      title: "DIY Sensory Geography Kit",
      category: "geography",
      description: "Guidelines and templates for creating tactile maps and landforms using household materials. Includes instructions for making mountains, rivers, lakes, and various terrain types with different textures.",
      shortDescription: "Templates and guides for creating tactile geographical features at home.",
      image: "https://via.placeholder.com/300x200?text=DIY+Geography",
      rating: 4.4,
      reviewCount: 56,
      price: 0,
      age: ['elementary', 'middle', 'high'],
      disability: ['visual', 'learning', 'sensory'],
      features: [
        "Printable base maps of continents and countries",
        "Step-by-step guides for 15 geographical features",
        "Material suggestions from common household items",
        "Curriculum integration suggestions",
        "Video tutorials accessible via QR codes"
      ],
      materials: "Digital templates (user supplies materials)",
      featured: false,
      new: false,
      downloadable: true,
      printable: true,
      creator: {
        name: "Accessible Geography Collective",
        role: "Teacher Group",
        verified: true
      }
    },
    {
      id: 10,
      title: "Tactile Weather Pattern Cards",
      category: "science",
      description: "A set of cards depicting different weather patterns with raised lines and textured elements. Includes cards for various cloud formations, precipitation types, and weather systems.",
      shortDescription: "Weather pattern cards with tactile elements for science education.",
      image: "https://via.placeholder.com/300x200?text=Weather+Cards",
      rating: 4.6,
      reviewCount: 74,
      price: 34.99,
      age: ['elementary', 'middle', 'high'],
      disability: ['visual', 'learning'],
      features: [
        "40 textured weather pattern cards",
        "Raised line drawings with consistent texture coding",
        "Braille and large print labels",
        "Accompanying audio descriptions via app",
        "Sequential organization for weather cycles"
      ],
      materials: "Heavy-duty cardstock with various applied textures",
      featured: false,
      new: true,
      downloadable: false,
      printable: false,
      creator: {
        name: "Climate Learning Initiative",
        role: "Educational Non-profit",
        verified: true
      }
    },
    {
      id: 11,
      title: "Sensory Art Texture Boards",
      category: "art",
      description: "A collection of art exploration boards featuring textures found in famous paintings and art styles. Each board reproduces elements of well-known artworks through tactile means.",
      shortDescription: "Boards that recreate famous artwork through textural elements.",
      image: "https://via.placeholder.com/300x200?text=Art+Textures",
      rating: 4.7,
      reviewCount: 91,
      price: 59.99,
      age: ['elementary', 'middle', 'high', 'adult'],
      disability: ['visual', 'sensory', 'cognitive'],
      features: [
        "10 double-sided texture boards based on famous artworks",
        "Raised textural elements matching brushwork and styles",
        "Companion book with art history context",
        "Comparison guide between visual and tactile elements",
        "Extension activities for artistic creation"
      ],
      materials: "Mixed media with various textures and finishes",
      featured: true,
      new: false,
      downloadable: false,
      printable: false,
      creator: {
        name: "Inclusive Arts Foundation",
        role: "Arts Education Organization",
        verified: true
      }
    },
    {
      id: 12,
      title: "DIY Motor Skills Activity Board",
      category: "motor",
      description: "Printable templates and instructions for creating a motor skills development board with various fasteners, textures, and manipulatives. Great for fine motor practice and sensory exploration.",
      shortDescription: "Templates for building boards with various fasteners and textures.",
      image: "https://via.placeholder.com/300x200?text=Motor+Skills+Board",
      rating: 4.8,
      reviewCount: 113,
      price: 0,
      age: ['preschool', 'elementary'],
      disability: ['motor', 'sensory', 'cognitive'],
      features: [
        "Templates for 12 different activity stations",
        "Materials sourcing guide for various budgets",
        "Progressive skill development sequence",
        "Adaptations for different ability levels",
        "Visual and text instructions for assembly"
      ],
      materials: "Digital templates (user supplies materials)",
      featured: false,
      new: false,
      downloadable: true,
      printable: true,
      creator: {
        name: "Occupational Therapy Resources Group",
        role: "Therapy Professionals",
        verified: true
      },
      video: "https://example.com/videos/motor-skills-board-assembly"
    },
    {
      id: 13,
      title: "Tactile Periodic Table",
      category: "science",
      description: "A periodic table of elements where each element has a unique texture or surface treatment. Elements in the same group share similar texture patterns, helping to reinforce chemical properties through touch.",
      shortDescription: "Periodic table with unique textures for each element and group.",
      image: "https://via.placeholder.com/300x200?text=Tactile+Periodic+Table",
      rating: 4.7,
      reviewCount: 69,
      price: 89.99,
      age: ['middle', 'high', 'adult'],
      disability: ['visual', 'learning'],
      features: [
        "Complete periodic table with all elements",
        "Group-related texture patterns for classification",
        "Each element includes atomic number and symbol in Braille",
        "Color-coded for dual visual/tactile learning",
        "Includes reference guide with element properties"
      ],
      materials: "Durable composite material with applied textures",
      featured: false,
      new: true,
      downloadable: false,
      printable: false,
      creator: {
        name: "Dr. Robert Williams",
        role: "Chemistry Education Specialist",
        verified: true
      }
    },
    {
      id: 14,
      title: "Sensory Vocabulary Word Mats",
      category: "language",
      description: "A set of vocabulary development mats that incorporate textures related to word meanings. Each mat focuses on a different theme with words that can be explored through touch.",
      shortDescription: "Themed word mats with textures relating to word meanings.",
      image: "https://via.placeholder.com/300x200?text=Sensory+Vocabulary",
      rating: 4.5,
      reviewCount: 72,
      price: 39.99,
      age: ['preschool', 'elementary', 'middle'],
      disability: ['visual', 'learning', 'cognitive', 'sensory'],
      features: [
        "10 themed vocabulary mats (animals, food, weather, etc.)",
        "Each mat includes 8-12 textured word representations",
        "Words in print, Braille, and pictorial formats",
        "Laminated for durability and easy cleaning",
        "Activity guide for educators and parents"
      ],
      materials: "Laminated cardstock with various applied textures",
      featured: false,
      new: false,
      downloadable: false,
      printable: false,
      creator: {
        name: "Multi-Sensory Learning Center",
        role: "Educational Resource Provider",
        verified: true
      }
    },
    {
      id: 15,
      title: "Tactile Engineering Building System",
      category: "science",
      description: "An engineering learning kit with textured building elements that snap together in specific ways to teach principles of structures, forces, and mechanical systems through touch.",
      shortDescription: "Building system with textured elements for engineering concepts.",
      image: "https://via.placeholder.com/300x200?text=Tactile+Engineering",
      rating: 4.8,
      reviewCount: 93,
      price: 129.99,
      age: ['elementary', 'middle', 'high'],
      disability: ['visual', 'learning', 'motor'],
      features: [
        "250+ building pieces with direction-specific connections",
        "Textured surfaces indicate functional properties",
        "Progressive challenge cards from basic to complex",
        "Tactile diagram booklet showing completed structures",
        "Compatible with standard building systems"
      ],
      materials: "High-strength polymer with various textures",
      featured: true,
      new: false,
      downloadable: false,
      printable: false,
      creator: {
        name: "Inclusive STEM Collaborative",
        role: "Engineering Education Group",
        verified: true
      },
      video: "https://example.com/videos/tactile-engineering-system-demo"
    }
  ];

  // Mock testimonials
  const testimonials = [
    {
      id: 1,
      name: "Emily Johnson",
      role: "Special Education Teacher",
      content: "The textured fraction tiles have transformed how my students understand mathematical concepts. Being able to feel the proportional relationships makes abstract ideas concrete for them.",
      image: "https://i.pravatar.cc/150?img=32"
    },
    {
      id: 2,
      name: "Dr. Marcus Chen",
      role: "Neurodiversity Specialist",
      content: "I've seen remarkable progress in my patients who use these tactile learning materials. The multi-sensory approach bridges gaps in traditional learning methods and creates new neural pathways.",
      image: "https://i.pravatar.cc/150?img=60"
    },
    {
      id: 3,
      name: "Thomas Rodriguez",
      role: "Parent of Visually Impaired Child",
      content: "These tactile learning resources have opened up a world of understanding for my daughter. She can now independently explore concepts that were previously inaccessible to her.",
      image: "https://i.pravatar.cc/150?img=11"
    },
    {
      id: 4,
      name: "Sarah Williams, Ph.D.",
      role: "Inclusive Education Researcher",
      content: "In our studies, we've found that tactile learning tools benefit not just students with disabilities but all learners. The multi-sensory engagement leads to deeper understanding and better retention.",
      image: "https://i.pravatar.cc/150?img=23"
    }
  ];
  
  // Filter resources based on current filters
  const filteredResources = resourcesData.filter(resource => {
    // Category filtering
    if (currentTab !== 'all' && resource.category !== currentTab) {
      return false;
    }
    
    // Age range filtering
    if (ageFilter.length > 0 && !resource.age.some(age => ageFilter.includes(age))) {
      return false;
    }
    
    // Disability consideration filtering
    if (disabilityFilter.length > 0 && !resource.disability.some(d => disabilityFilter.includes(d))) {
      return false;
    }
    
    // Subject filtering (category is used as subject)
    if (subjectFilter.length > 0 && !subjectFilter.includes(resource.category)) {
      return false;
    }
    
    // Search query filtering
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      return (
        resource.title.toLowerCase().includes(searchLower) ||
        resource.description.toLowerCase().includes(searchLower) ||
        resource.shortDescription.toLowerCase().includes(searchLower) ||
        resource.category.toLowerCase().includes(searchLower)
      );
    }
    
    return true;
  });

  // Sort resources
  const sortedResources = [...filteredResources].sort((a, b) => {
    switch (sortOption) {
      case 'priceLow':
        return a.price - b.price;
      case 'priceHigh':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating;
      case 'newest':
        return b.new ? -1 : a.new ? 1 : 0;
      case 'featured':
      default:
        return b.featured ? -1 : a.featured ? 1 : 0;
    }
  });

  // Pagination
  const paginatedResources = sortedResources.slice(
    (currentPage - 1) * ITEMS_PER_PAGE, 
    currentPage * ITEMS_PER_PAGE
  );
  const pageCount = Math.ceil(sortedResources.length / ITEMS_PER_PAGE);

  // Handle resource selection
  const handleResourceClick = (resource) => {
    setSelectedResource(resource);
    setDetailDialogOpen(true);
  };

  // Handle favorite toggle
  const handleFavoriteToggle = (resourceId) => {
    let newFavorites = [...favorites];
    if (newFavorites.includes(resourceId)) {
      newFavorites = newFavorites.filter(id => id !== resourceId);
      setSnackbarMessage('Removed from favorites');
    } else {
      newFavorites.push(resourceId);
      setSnackbarMessage('Added to favorites');
    }
    setFavorites(newFavorites);
    setSnackbarOpen(true);
  };

  // Handle bookmark toggle
  const handleBookmarkToggle = (resourceId) => {
    let newBookmarks = [...bookmarks];
    if (newBookmarks.includes(resourceId)) {
      newBookmarks = newBookmarks.filter(id => id !== resourceId);
      setSnackbarMessage('Removed from saved resources');
    } else {
      newBookmarks.push(resourceId);
      setSnackbarMessage('Saved for later');
    }
    setBookmarks(newBookmarks);
    setSnackbarOpen(true);
  };

  // Handle video dialog
  const handleVideoClick = (videoUrl) => {
    setCurrentVideo(videoUrl);
    setVideoDialogOpen(true);
  };

  // Handle download
  const handleDownload = (resource) => {
    setSnackbarMessage(`Downloading ${resource.title}...`);
    setSnackbarOpen(true);
    // In a real application, this would initiate a download
  };

  // Reset filters
  const handleResetFilters = () => {
    setAgeFilter([]);
    setSubjectFilter([]);
    setDisabilityFilter([]);
    setSearchQuery('');
    setShowSearch(false);
    setCurrentPage(1);
  };

  // Sidebar filter component
  const FilterSidebar = ({ inDrawer = false }) => (
    <Box sx={{ width:  300  }}>
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2, border: customTheme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea' }}>
        <Typography variant="h6" gutterBottom>
          Resource Categories
        </Typography>
        <List dense sx={{ mb: 0 }}>
          {categories.map((category) => (
            <ListItem
              key={category.id}
              disablePadding
              sx={{ mb: 0.5 }}
            >
              <ListItemButton
                selected={currentTab === category.id}
                onClick={() => {
                  setCurrentTab(category.id);
                  setCurrentPage(1);
                  if (inDrawer) setFilterDrawerOpen(false);
                }}
                sx={{
                  borderRadius: 1,
                  py: 1,
                  '&.Mui-selected': {
                    backgroundColor: customTheme.palette.mode === 'dark' 
                      ? alpha(customTheme.palette.primary.main, 0.2)
                      : alpha(customTheme.palette.primary.main, 0.1),
                    '&:hover': {
                      backgroundColor: customTheme.palette.mode === 'dark' 
                        ? alpha(customTheme.palette.primary.main, 0.3)
                        : alpha(customTheme.palette.primary.main, 0.2),
                    }
                  }
                }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  {category.icon}
                </ListItemIcon>
                <ListItemText primary={category.label} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Paper>

      <Paper sx={{ p: 2, mb: 3, borderRadius: 2, border: customTheme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h6">
            Filters
          </Typography>
          <Button size="small" onClick={handleResetFilters}>
            Reset
          </Button>
        </Box>
        
        <Divider sx={{ my: 1.5 }} />
        
        <Accordion elevation={0} defaultExpanded sx={{ backgroundColor: 'transparent' }}>
          <AccordionSummary 
            expandIcon={<ExpandMoreIcon />}
            sx={{ px: 0 }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Age Range</Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ p: 0 }}>
            <FormGroup>
              {ageRanges.map((age) => (
                <FormControlLabel
                  key={age.id}
                  control={
                    <Checkbox 
                      size="small"
                      checked={ageFilter.includes(age.id)} 
                      onChange={() => {
                        if (ageFilter.includes(age.id)) {
                          setAgeFilter(ageFilter.filter(a => a !== age.id));
                        } else {
                          setAgeFilter([...ageFilter, age.id]);
                        }
                        setCurrentPage(1);
                      }}
                    />
                  }
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {age.icon}
                      <Typography variant="body2" sx={{ ml: 1 }}>
                        {age.label}
                      </Typography>
                    </Box>
                  }
                />
              ))}
            </FormGroup>
          </AccordionDetails>
        </Accordion>
        
        <Divider sx={{ my: 1 }} />
        
        <Accordion elevation={0} defaultExpanded sx={{ backgroundColor: 'transparent' }}>
          <AccordionSummary 
            expandIcon={<ExpandMoreIcon />}
            sx={{ px: 0 }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Accessibility Focus</Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ p: 0 }}>
            <FormGroup>
              {disabilityConsiderations.map((item) => (
                <FormControlLabel
                  key={item.id}
                  control={
                    <Checkbox 
                      size="small"
                      checked={disabilityFilter.includes(item.id)} 
                      onChange={() => {
                        if (disabilityFilter.includes(item.id)) {
                          setDisabilityFilter(disabilityFilter.filter(d => d !== item.id));
                        } else {
                          setDisabilityFilter([...disabilityFilter, item.id]);
                        }
                        setCurrentPage(1);
                      }}
                    />
                  }
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {item.icon}
                      <Typography variant="body2" sx={{ ml: 1 }}>
                        {item.label}
                      </Typography>
                    </Box>
                  }
                />
              ))}
            </FormGroup>
          </AccordionDetails>
        </Accordion>
        
        <Divider sx={{ my: 1 }} />
        
        <Accordion elevation={0} sx={{ backgroundColor: 'transparent' }}>
          <AccordionSummary 
            expandIcon={<ExpandMoreIcon />}
            sx={{ px: 0 }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Price Range</Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ p: 0, mt: 2 }}>
            <Slider
              marks={[
                { value: 0, label: 'Free' },
                { value: 50, label: '$50' },
                { value: 100, label: '$100' },
                { value: 150, label: '$150+' }
              ]}
              min={0}
              max={150}
              valueLabelDisplay="auto"
              valueLabelFormat={(value) => value === 0 ? 'Free' : `$${value}`}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
              <Button size="small" variant="outlined">
                Free Only
              </Button>
              <Button size="small" variant="outlined">
                All Prices
              </Button>
            </Box>
          </AccordionDetails>
        </Accordion>
        
        <Divider sx={{ my: 1 }} />
        
        <Accordion elevation={0} sx={{ backgroundColor: 'transparent' }}>
          <AccordionSummary 
            expandIcon={<ExpandMoreIcon />}
            sx={{ px: 0 }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Resource Type</Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ p: 0 }}>
            <FormGroup>
              <FormControlLabel
                control={<Checkbox size="small" />}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <GetAppIcon fontSize="small" />
                    <Typography variant="body2" sx={{ ml: 1 }}>
                      Downloadable
                    </Typography>
                  </Box>
                }
              />
              <FormControlLabel
                control={<Checkbox size="small" />}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <LocalPrintshopIcon fontSize="small" />
                    <Typography variant="body2" sx={{ ml: 1 }}>
                      Printable
                    </Typography>
                  </Box>
                }
              />
              <FormControlLabel
                control={<Checkbox size="small" />}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <BuildIcon fontSize="small" />
                    <Typography variant="body2" sx={{ ml: 1 }}>
                      DIY Devices
                    </Typography>
                  </Box>
                }
              />
              <FormControlLabel
                control={<Checkbox size="small" />}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <OndemandVideoIcon fontSize="small" />
                    <Typography variant="body2" sx={{ ml: 1 }}>
                      Video Tutorials
                    </Typography>
                  </Box>
                }
              />
            </FormGroup>
          </AccordionDetails>
        </Accordion>
      </Paper>
      
      {!inDrawer && (
        <Paper 
          sx={{ 
            p: 3, 
            borderRadius: 2,
            border: customTheme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea',
            display: { xs: 'none', md: 'block' }
          }}
        >
          <Typography variant="h6" gutterBottom>
            What Educators Say
          </Typography>
          <Box sx={{ display: 'flex', mb: 2 }}>
            <Avatar 
              src={testimonials[0].image} 
              alt={testimonials[0].name}
              sx={{ width: 48, height: 48, mr: 2 }}
            />
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {testimonials[0].name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {testimonials[0].role}
              </Typography>
            </Box>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
            "{testimonials[0].content}"
          </Typography>
        </Paper>
      )}
    </Box>
  );

  // A component for the mobile filter drawer
  const FilterDrawer = () => (
    <Drawer
      anchor="right"
      open={filterDrawerOpen}
      onClose={() => setFilterDrawerOpen(false)}
    >
      <Box sx={{ 
        p: 2, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        borderBottom: customTheme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea'
      }}>
        <Typography variant="h6">Filters & Categories</Typography>
        <IconButton onClick={() => setFilterDrawerOpen(false)}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Box sx={{ p: 2, overflowY: 'auto' }}>
        <FilterSidebar inDrawer={true} />
      </Box>
    </Drawer>
  );

  // Navigation drawer for mobile
  const NavDrawer = () => (
    <Drawer
      anchor="left"
      open={drawerOpen}
      onClose={() => setDrawerOpen(false)}
    >
      <Box sx={{ 
        width: 280,
        p: 2,
        display: 'flex',
        flexDirection: 'column',
        height: '100%'
      }}>
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          mb: 3,
          borderBottom: customTheme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea',
          pb: 2
        }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(90deg, #3a86ff, #ff006e)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            IATE
          </Typography>
          <IconButton onClick={() => setDrawerOpen(false)}>
            <CloseIcon />
          </IconButton>
        </Box>
        
        <List>
          {['Showcase', 'Forum', 'Resources', 'About'].map((item) => (
            <ListItem key={item} disablePadding>
              <ListItemButton>
                <ListItemText primary={item} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        
        <Divider sx={{ my: 2 }} />
        
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Typography variant="body2" sx={{ mr: 1 }}>Dark Mode</Typography>
          <Switch
            size="small"
            checked={darkMode}
            onChange={() => setDarkMode(!darkMode)}
          />
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography variant="body2" sx={{ mr: 1 }}>Language</Typography>
          <Button 
            size="small" 
            variant="outlined"
            startIcon={<TranslateIcon />}
            onClick={() => {
              const languages = ['EN', 'ES', 'FR', 'DE', 'ZH', 'JA', 'AR'];
              const nextIndex = (languages.indexOf(currentLang) + 1) % languages.length;
              setCurrentLang(languages[nextIndex]);
            }}
          >
            {currentLang}
          </Button>
        </Box>
        
        <Box sx={{ mt: 'auto', pt: 2, borderTop: customTheme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea' }}>
          <Button 
            fullWidth 
            variant="contained" 
            color="primary"
            startIcon={<TouchAppIcon />}
          >
            Learn About Tactile Learning
          </Button>
        </Box>
      </Box>
    </Drawer>
  );

  // Resource card component
  const ResourceCard = ({ resource }) => (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ position: 'relative' }}>
        <CardActionArea onClick={() => handleResourceClick(resource)}>
          <CardMedia
            component="img"
            height="180"
            image={resource.image}
            alt={resource.title}
          />
          {resource.featured && (
            <Chip
              label="Featured"
              size="small"
              color="primary"
              sx={{ 
                position: 'absolute', 
                top: 8, 
                left: 8,
                fontWeight: 500
              }}
            />
          )}
          {resource.new && (
            <Chip
              label="New"
              size="small"
              color="secondary"
              sx={{ 
                position: 'absolute', 
                top: 8, 
                right: 8,
                fontWeight: 500
              }}
            />
          )}
          {resource.video && (
            <IconButton
              sx={{ 
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                bgcolor: alpha('#000', 0.5),
                color: 'white',
                '&:hover': {
                  bgcolor: alpha('#000', 0.7),
                }
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleVideoClick(resource.video);
              }}
            >
              <PlayCircleOutlineIcon fontSize="large" />
            </IconButton>
          )}
        </CardActionArea>
      </Box>
      
      <CardContent sx={{ flexGrow: 1, pb: 1 }}>
        <Box sx={{ mb: 1 }}>
          <Chip
            size="small"
            label={categories.find(c => c.id === resource.category)?.label || resource.category}
            sx={{ 
              height: 24,
              backgroundColor: alpha(customTheme.palette.primary.main, 0.1),
              color: customTheme.palette.primary.main,
              textTransform: 'capitalize'
            }}
          />
          
          {resource.downloadable && (
            <Chip
              size="small"
              label="Downloadable"
              icon={<GetAppIcon fontSize="small" />}
              sx={{ 
                height: 24,
                ml: 0.5,
                backgroundColor: alpha(customTheme.palette.success.main, 0.1),
                color: customTheme.palette.success.main
              }}
            />
          )}
        </Box>
        
        <Typography 
          variant="h6" 
          component="h2" 
          gutterBottom
          sx={{ 
            fontWeight: 600,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical'
          }}
        >
          {resource.title}
        </Typography>
        
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Rating 
            value={resource.rating} 
            precision={0.1} 
            size="small" 
            readOnly 
          />
          <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
            ({resource.reviewCount})
          </Typography>
        </Box>
        
        <Typography 
          variant="body2" 
          color="text.secondary"
          sx={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            mb: 1,
            height: 60
          }}
        >
          {resource.shortDescription}
        </Typography>
        
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
          {resource.age.slice(0, 2).map((age) => (
            <Chip
              key={age}
              label={ageRanges.find(a => a.id === age)?.label}
              size="small"
              variant="outlined"
              sx={{ 
                height: 20, 
                fontSize: '0.7rem',
                borderColor: alpha(customTheme.palette.text.secondary, 0.3),
                color: customTheme.palette.text.secondary
              }}
            />
          ))}
          {resource.age.length > 2 && (
            <Chip
              label={`+${resource.age.length - 2} more`}
              size="small"
              variant="outlined"
              sx={{ 
                height: 20, 
                fontSize: '0.7rem',
                borderColor: alpha(customTheme.palette.text.secondary, 0.3),
                color: customTheme.palette.text.secondary
              }}
            />
          )}
        </Box>
      </CardContent>
      
      <Divider />
      
      <CardActions sx={{ p: 2, pt: 1, display: 'flex', justifyContent: 'space-between' }}>
        <Box>
          {resource.price === 0 ? (
            <Typography 
              variant="subtitle1" 
              color="success.main"
              sx={{ fontWeight: 600 }}
            >
              Free
            </Typography>
          ) : (
            <Typography 
              variant="subtitle1" 
              sx={{ fontWeight: 600 }}
            >
              ${resource.price.toFixed(2)}
            </Typography>
          )}
        </Box>
        
        <Box sx={{ display: 'flex' }}>
          <IconButton 
            size="small" 
            color={favorites.includes(resource.id) ? 'secondary' : 'default'}
            onClick={(e) => {
              e.stopPropagation();
              handleFavoriteToggle(resource.id);
            }}
          >
            {favorites.includes(resource.id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
          </IconButton>
          
          <IconButton 
            size="small"
            color={bookmarks.includes(resource.id) ? 'primary' : 'default'}
            onClick={(e) => {
              e.stopPropagation();
              handleBookmarkToggle(resource.id);
            }}
          >
            {bookmarks.includes(resource.id) ? <BookmarkIcon /> : <BookmarkBorderIcon />}
          </IconButton>
          
          <Button 
            variant="outlined" 
            size="small" 
            onClick={() => handleResourceClick(resource)}
          >
            Details
          </Button>
        </Box>
      </CardActions>
    </Card>
  );

  return (
    <ThemeProvider theme={customTheme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Header/Navbar */}
        <AppBar position="sticky" color="transparent">
          <Container maxWidth="lg">
            <Toolbar disableGutters sx={{ justifyContent: 'space-between' }}>
              {/* Mobile menu button */}
              {isMobile && (
                <IconButton 
                  edge="start" 
                  color="inherit" 
                  aria-label="menu"
                  onClick={() => setDrawerOpen(true)}
                >
                  <MenuIcon />
                </IconButton>
              )}
              
              {/* Logo */}
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  background: 'linear-gradient(90deg, #3a86ff, #ff006e)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                IATE
              </Typography>
              
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {/* Search component */}
                <Box sx={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  mr: 1
                }}>
                  <Fade in={showSearch}>
                    <InputBase
                      placeholder="Search resources..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentPage(1);
                      }}
                      sx={{
                        ml: showSearch ? 1 : 0,
                        width: showSearch ? 220 : 0,
                        transition: 'width 0.3s',
                        borderBottom: showSearch ? `1px solid ${customTheme.palette.text.secondary}` : 'none'
                      }}
                    />
                  </Fade>
                  <IconButton
                    size="small"
                    onClick={() => setShowSearch(!showSearch)}
                  >
                    <SearchIcon />
                  </IconButton>
                </Box>
                
                {/* Mobile filter button */}
                {isMobile && (
                  <IconButton 
                    color="inherit" 
                    onClick={() => setFilterDrawerOpen(true)}
                    sx={{ ml: 1 }}
                  >
                    <TuneIcon />
                  </IconButton>
                )}
                
                {/* Theme toggle */}
                <Box sx={{ display: 'flex', alignItems: 'center', mx: 1 }}>
                  <LightModeIcon sx={{ fontSize: 20, color: darkMode ? 'text.disabled' : 'warning.main' }} />
                  <Switch
                    size="small"
                    checked={darkMode}
                    onChange={() => setDarkMode(!darkMode)}
                  />
                  <DarkModeIcon sx={{ fontSize: 20, color: darkMode ? 'info.main' : 'text.disabled' }} />
                </Box>
                
                {/* Language selector */}
                <Box sx={{ position: 'relative', mx: 1 }}>
                  <Tooltip title="Change language">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        const languages = ['EN', 'ES', 'FR', 'DE', 'ZH', 'JA', 'AR'];
                        const nextIndex = (languages.indexOf(currentLang) + 1) % languages.length;
                        setCurrentLang(languages[nextIndex]);
                      }}
                    >
                      <TranslateIcon />
                      <Typography variant="caption" sx={{ ml: 0.5 }}>
                        {currentLang}
                      </Typography>
                    </IconButton>
                  </Tooltip>
                </Box>
                
                {/* Desktop Navigation */}
                <Box sx={{ display: { xs: 'none', md: 'flex' } }}>
                  {['Showcase', 'Forum', 'Resources', 'About'].map((item) => (
                    <Button
                      key={item}
                      color="inherit"
                      sx={{ ml: 2, fontSize: '0.95rem' }}
                    >
                      {item}
                    </Button>
                  ))}
                </Box>
              </Box>
            </Toolbar>
          </Container>
        </AppBar>

        {/* Mobile drawers */}
        <NavDrawer />
        <FilterDrawer />

        {/* Breadcrumbs */}
        <Container maxWidth="lg" sx={{ mt: 2, mb: 1 }}>
          <Breadcrumbs 
            separator={<NavigateNextIcon fontSize="small" />} 
            aria-label="breadcrumb"
          >
            <MuiLink 
              component="button" 
              variant="body2" 
              onClick={() => {}}
              sx={{ display: 'flex', alignItems: 'center' }}
              underline="hover"
              color="inherit"
            >
              <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
              Home
            </MuiLink>
            <Typography color="text.primary" sx={{ display: 'flex', alignItems: 'center' }}>
              <TouchAppIcon sx={{ mr: 0.5 }} fontSize="inherit" />
              Tactile Learning Resources
            </Typography>
          </Breadcrumbs>
        </Container>

        {/* Hero Banner */}
        <Container maxWidth="lg" sx={{ mt: 2, mb: 4 }}>
          <Paper 
            sx={{ 
              position: 'relative', 
              overflow: 'hidden',
              borderRadius: 2,
              p: { xs: 3, md: 6 },
              backgroundImage: `linear-gradient(135deg, ${alpha(customTheme.palette.primary.main, 0.8)}, ${alpha(customTheme.palette.secondary.main, 0.8)}), url('https://via.placeholder.com/1200x400?text=Banner')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              color: 'white',
              textShadow: '0 2px 4px rgba(0,0,0,0.5)',
              boxShadow: customTheme.palette.mode === 'dark' ? '0 8px 20px rgba(0,0,0,0.3)' : '0 8px 20px rgba(0,0,0,0.1)'
            }}
          >
            <Fade in={animateIn} timeout={1500}>
              <Box sx={{ maxWidth: 600 }}>
                <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
                  Tactile Learning Resources
                </Typography>
                <Typography variant="h6" gutterBottom>
                  Multi-sensory materials that make learning accessible for everyone
                </Typography>
                <Typography variant="body1" paragraph sx={{ mb: 3 }}>
                  Explore our curated collection of tactile learning resources designed to engage multiple senses and provide accessible education through touch-based experiences.
                </Typography>
                <Button 
                  variant="contained" 
                  color="secondary" 
                  size="large"
                  startIcon={<TouchAppIcon />}
                  sx={{ 
                    bgcolor: 'white', 
                    color: 'primary.main',
                    '&:hover': { bgcolor: alpha(customTheme.palette.grey[100], 0.9) }
                  }}
                >
                  Learn More About Tactile Learning
                </Button>
              </Box>
            </Fade>
          </Paper>
        </Container>

        {/* Main content with sidebar */}
        <Container maxWidth="lg" sx={{ my: 3, flexGrow: 1 }}>
          <Grid container spacing={3}>
            {/* Sidebar - Desktop only */}
            {!isMobile && (
              <Grid item xs={12} md={3} sx={{ display: { xs: 'none', md: 'block' } }}>
                <Box sx={{ position: 'sticky', top: 100 }}>
                  <FilterSidebar />
                </Box>
              </Grid>
            )}
            
            {/* Main content area */}
            <Grid item xs={12} md={9}>
              {/* Resource controls */}
              <Paper 
                sx={{ 
                  mb: 3, 
                  p: 2, 
                  display: 'flex', 
                  flexDirection: { xs: 'column', sm: 'row' },
                  justifyContent: 'space-between',
                  alignItems: { xs: 'stretch', sm: 'center' },
                  gap: 2,
                  borderRadius: 2,
                  border: customTheme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea'
                }}
              >
                {/* Resources count and filter indication */}
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography variant="body1" sx={{ mr: 1 }}>
                    {filteredResources.length} resources
                  </Typography>
                  {(ageFilter.length > 0 || disabilityFilter.length > 0 || subjectFilter.length > 0 || searchQuery) && (
                    <Button 
                      size="small" 
                      startIcon={<FilterListIcon />}
                      onClick={handleResetFilters}
                    >
                      Clear Filters
                    </Button>
                  )}
                </Box>
                
                {/* Mobile filter button for tablets */}
                {isTablet && !isMobile && (
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<TuneIcon />}
                    onClick={() => setFilterDrawerOpen(true)}
                    sx={{ display: { md: 'none' } }}
                  >
                    Filters
                  </Button>
                )}
                
                {/* Sort options */}
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<SortIcon />}
                    onClick={(e) => setSortAnchorEl(e.currentTarget)}
                  >
                    {sortOption === 'featured' && 'Featured'}
                    {sortOption === 'rating' && 'Highest Rated'}
                    {sortOption === 'newest' && 'Newest'}
                    {sortOption === 'priceLow' && 'Price: Low to High'}
                    {sortOption === 'priceHigh' && 'Price: High to Low'}
                  </Button>
                </Box>
              </Paper>
              
              {/* Horizontal category tabs for mobile/tablet */}
              {isMobile && (
                <Paper 
                  sx={{ 
                    mb: 3, 
                    overflowX: 'auto', 
                    borderRadius: 2,
                    border: customTheme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea'
                  }}
                >
                  <Tabs
                    value={currentTab}
                    onChange={(e, newValue) => {
                      setCurrentTab(newValue);
                      setCurrentPage(1);
                    }}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{ px: 1 }}
                  >
                    {categories.map((category) => (
                      <Tab 
                        key={category.id} 
                        value={category.id} 
                        label={category.label} 
                        icon={category.icon} 
                        iconPosition="start"
                      />
                    ))}
                  </Tabs>
                </Paper>
              )}
              
              {/* Resource grid */}
              {paginatedResources.length > 0 ? (
                <Grid container spacing={3}>
                  {paginatedResources.map((resource) => (
                    <Grid item xs={12} sm={6} md={4} key={resource.id}>
                      <Grow in={animateIn} timeout={800 + (resource.id * 100)} style={{ transformOrigin: '0 0 0' }}>
                        <Box>
                          <ResourceCard resource={resource} />
                        </Box>
                      </Grow>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Paper 
                  sx={{ 
                    p: 4, 
                    textAlign: 'center',
                    borderRadius: 2,
                    border: customTheme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea'
                  }}
                >
                  <TouchAppIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    No resources found
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {searchQuery 
                      ? "No results match your search. Try different keywords or clear your filters."
                      : "No resources match your selected filters. Try adjusting your criteria."
                    }
                  </Typography>
                  <Button 
                    variant="contained" 
                    onClick={handleResetFilters}
                  >
                    Clear Filters
                  </Button>
                </Paper>
              )}
              
              {/* Pagination */}
              {pageCount > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                  <Pagination 
                    count={pageCount} 
                    page={currentPage}
                    onChange={(e, value) => setCurrentPage(value)}
                    color="primary"
                    shape="rounded"
                  />
                </Box>
              )}
            </Grid>
          </Grid>
        </Container>
        
        {/* Testimonials section */}
        <Box 
          sx={{ 
            py: 6, 
            bgcolor: customTheme.palette.mode === 'dark' 
              ? alpha(customTheme.palette.primary.main, 0.1)
              : alpha(customTheme.palette.primary.main, 0.05)
          }}
        >
          <Container maxWidth="lg">
            <Typography 
              variant="h4" 
              align="center" 
              gutterBottom
              sx={{ 
                mb: 4,
                fontWeight: 600
              }}
            >
              Experiences with Tactile Learning
            </Typography>
            
            <Grid container spacing={3}>
              {testimonials.map((testimonial) => (
                <Grid item xs={12} md={6} lg={3} key={testimonial.id}>
                  <Fade in={animateIn} timeout={1000 + (testimonial.id * 300)}>
                    <Card sx={{ height: '100%' }}>
                      <CardContent sx={{ p: 3 }}>
                        <Box 
                          sx={{ 
                            color: customTheme.palette.primary.main,
                            fontSize: '2.5rem',
                            height: '1.5rem',
                            lineHeight: 1,
                            mb: 2
                          }}
                        >
                          "
                        </Box>
                        <Typography 
                          variant="body2" 
                          paragraph
                          sx={{
                            fontStyle: 'italic',
                            height: 120,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 5,
                            WebkitBoxOrient: 'vertical'
                          }}
                        >
                          {testimonial.content}
                        </Typography>
                        <Divider sx={{ my: 2 }} />
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Avatar 
                            src={testimonial.image} 
                            alt={testimonial.name}
                            sx={{ width: 40, height: 40, mr: 2 }}
                          />
                          <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                              {testimonial.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {testimonial.role}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Fade>
                </Grid>
              ))}
            </Grid>
          </Container>
        </Box>
        
        {/* Teaching approaches section */}
        <Container maxWidth="lg" sx={{ py: 6 }}>
          <Typography 
            variant="h4" 
            align="center" 
            gutterBottom
            sx={{ mb: 5, fontWeight: 600 }}
          >
            Tactile Learning Approaches
          </Typography>
          
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Zoom in={animateIn} timeout={800}>
                <Box 
                  sx={{ 
                    textAlign: 'center',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  <Box 
                    sx={{
                      bgcolor: alpha(customTheme.palette.primary.main, 0.1),
                      borderRadius: '50%',
                      width: 80,
                      height: 80,
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      mx: 'auto',
                      mb: 2,
                      color: customTheme.palette.primary.main
                    }}
                  >
                    <TouchAppIcon sx={{ fontSize: 40 }} />
                  </Box>
                  <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                    Multi-Sensory Learning
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    Engage multiple senses simultaneously to create stronger neural connections and improve information retention. Tactile resources complement visual and auditory learning.
                  </Typography>
                  <Button 
                    variant="outlined" 
                    color="primary"
                    endIcon={<ArrowForwardIcon />}
                    sx={{ mt: 'auto', alignSelf: 'center' }}
                  >
                    Learn More
                  </Button>
                </Box>
              </Zoom>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Zoom in={animateIn} timeout={1200}>
                <Box 
                  sx={{ 
                    textAlign: 'center',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  <Box 
                    sx={{
                      bgcolor: alpha(customTheme.palette.secondary.main, 0.1),
                      borderRadius: '50%',
                      width: 80,
                      height: 80,
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      mx: 'auto',
                      mb: 2,
                      color: customTheme.palette.secondary.main
                    }}
                  >
                    <AccessibilityNewIcon sx={{ fontSize: 40 }} />
                  </Box>
                  <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                    Universal Design
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    Create learning environments that are accessible to all students, regardless of ability or learning style. Tactile resources make abstract concepts concrete for diverse learners.
                  </Typography>
                  <Button 
                    variant="outlined" 
                    color="secondary"
                    endIcon={<ArrowForwardIcon />}
                    sx={{ mt: 'auto', alignSelf: 'center' }}
                  >
                    Learn More
                  </Button>
                </Box>
              </Zoom>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Zoom in={animateIn} timeout={1600}>
                <Box 
                  sx={{ 
                    textAlign: 'center',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  <Box 
                    sx={{
                      bgcolor: alpha(customTheme.palette.success.main, 0.1),
                      borderRadius: '50%',
                      width: 80,
                      height: 80,
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      mx: 'auto',
                      mb: 2,
                      color: customTheme.palette.success.main
                    }}
                  >
                    <GroupIcon sx={{ fontSize: 40 }} />
                  </Box>
                  <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                    Collaborative Exploration
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    Facilitate shared learning experiences where students can explore tactile materials together, discussing concepts and building understanding through physical interaction.
                  </Typography>
                  <Button 
                    variant="outlined" 
                    color="success"
                    endIcon={<ArrowForwardIcon />}
                    sx={{ mt: 'auto', alignSelf: 'center' }}
                  >
                    Learn More
                  </Button>
                </Box>
              </Zoom>
            </Grid>
          </Grid>
        </Container>
        
        {/* Getting started guide - 2 column layout */}
        <Box 
          sx={{ 
            py: 6, 
            bgcolor: customTheme.palette.mode === 'dark' 
              ? alpha(customTheme.palette.background.default, 0.4)
              : alpha(customTheme.palette.grey[100], 0.8)
          }}
        >
          <Container maxWidth="lg">
            <Grid container spacing={4} alignItems="center">
              <Grid item xs={12} md={6}>
                <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
                  Getting Started with Tactile Learning
                </Typography>
                <Typography variant="body1" paragraph>
                  Integrating tactile learning resources into your classroom or home environment is easier than you might think. Follow these steps to create an engaging multi-sensory learning experience.
                </Typography>
                
                <Stepper orientation="vertical" sx={{ mt: 4 }}>
                  <Step active>
                    <StepLabel>
                      <Typography variant="h6">Assess Learning Needs</Typography>
                    </StepLabel>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2, ml: 3 }}>
                      Identify the specific concepts that students find challenging and could benefit from tactile reinforcement.
                    </Typography>
                  </Step>
                  
                  <Step active>
                    <StepLabel>
                      <Typography variant="h6">Select Appropriate Resources</Typography>
                    </StepLabel>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2, ml: 3 }}>
                      Choose tactile learning materials that match your curriculum goals and address student needs.
                    </Typography>
                  </Step>
                  
                  <Step active>
                    <StepLabel>
                      <Typography variant="h6">Introduce Gradually</Typography>
                    </StepLabel>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2, ml: 3 }}>
                      Begin with simple tactile activities and progressively introduce more complex materials as students develop familiarity.
                    </Typography>
                  </Step>
                  
                  <Step active>
                    <StepLabel>
                      <Typography variant="h6">Connect with Other Modalities</Typography>
                    </StepLabel>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2, ml: 3 }}>
                      Integrate tactile learning with visual and auditory methods to create comprehensive multi-sensory experiences.
                    </Typography>
                  </Step>
                </Stepper>
                
                <Button 
                  variant="contained" 
                  size="large"
                  endIcon={<ArrowForwardIcon />}
                  sx={{ mt: 2 }}
                >
                  Download Complete Guide
                </Button>
              </Grid>
              
              <Grid item xs={12} md={6} sx={{ textAlign: 'center' }}>
                <Fade in={animateIn} timeout={1500}>
                  <Box 
                    component="img"
                    src="https://via.placeholder.com/600x400?text=Tactile+Learning+Guide"
                    alt="Tactile Learning Guide"
                    sx={{ 
                      maxWidth: '100%',
                      height: 'auto',
                      borderRadius: 2,
                      boxShadow: customTheme.palette.mode === 'dark' 
                        ? '0 12px 24px rgba(0,0,0,0.4)'
                        : '0 12px 24px rgba(0,0,0,0.1)'
                    }}
                  />
                </Fade>
              </Grid>
            </Grid>
          </Container>
        </Box>
        
        {/* Newsletter signup */}
        <Container maxWidth="md" sx={{ py: 6 }}>
          <Paper 
            sx={{ 
              p: 4, 
              textAlign: 'center',
              borderRadius: 2,
              border: customTheme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea',
              boxShadow: customTheme.palette.mode === 'dark' 
                ? '0 8px 20px rgba(0,0,0,0.2)'
                : '0 8px 20px rgba(0,0,0,0.05)'
            }}
          >
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
              Stay Updated with New Tactile Resources
            </Typography>
            <Typography variant="body1" paragraph sx={{ mb: 3 }}>
              Join our newsletter to receive the latest updates on tactile learning resources, teaching strategies, and research findings.
            </Typography>
            
            <Box 
              component="form" 
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                gap: 2,
                maxWidth: 600,
                mx: 'auto'
              }}
            >
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Your email address"
                size="small"
              />
              <Button
                variant="contained"
                disableElevation
                sx={{ px: 4, whiteSpace: 'nowrap' }}
              >
                Subscribe
              </Button>
            </Box>
          </Paper>
        </Container>
        
        {/* Chat support button */}
        <Box sx={{ position: 'fixed', bottom: 20, right: 20, zIndex: 1000 }}>
          <Tooltip title="Need help with tactile learning?" placement="left">
            <Fab color="primary" aria-label="chat">
              <ChatIcon />
            </Fab>
          </Tooltip>
        </Box>
        
        {/* Resource detail dialog */}
        <Dialog
          open={detailDialogOpen}
          onClose={() => setDetailDialogOpen(false)}
          maxWidth="md"
          fullWidth
          scroll="paper"
        >
          {selectedResource && (
            <>
              <DialogContent sx={{ p: 0 }}>
                <Grid container>
                  <Grid item xs={12} md={6}>
                    <Box 
                      component="img"
                      src={selectedResource.image}
                      alt={selectedResource.title}
                      sx={{ 
                        width: '100%',
                        height: { xs: 200, md: '100%' },
                        objectFit: 'cover'
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Box sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box>
                          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                            {selectedResource.title}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Rating value={selectedResource.rating} precision={0.1} size="small" readOnly />
                            <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                              ({selectedResource.reviewCount} reviews)
                            </Typography>
                          </Box>
                        </Box>
                        <IconButton onClick={() => setDetailDialogOpen(false)}>
                          <CloseIcon />
                        </IconButton>
                      </Box>
                      
                      <Typography variant="body1" paragraph>
                        {selectedResource.description}
                      </Typography>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                        Key Features
                      </Typography>
                      <List dense>
                        {selectedResource.features.map((feature, index) => (
                          <ListItem key={index} disablePadding sx={{ py: 0.5 }}>
                            <ListItemIcon sx={{ minWidth: 32 }}>
                              <CheckCircleIcon color="primary" fontSize="small" />
                            </ListItemIcon>
                            <ListItemText primary={feature} />
                          </ListItem>
                        ))}
                      </List>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            Materials
                          </Typography>
                          <Typography variant="body2" paragraph>
                            {selectedResource.materials}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            Creator
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Typography variant="body2">
                              {selectedResource.creator.name}
                            </Typography>
                            {selectedResource.creator.verified && (
                              <VerifiedIcon 
                                sx={{ 
                                  fontSize: 16, 
                                  ml: 0.5, 
                                  color: 'primary.main' 
                                }}
                              />
                            )}
                          </Box>
                          <Typography variant="body2" color="text.secondary">
                            {selectedResource.creator.role}
                          </Typography>
                        </Grid>
                      </Grid>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, width: '100%', mb: 1 }}>
                          Suitable For:
                        </Typography>
                        {selectedResource.age.map((age) => (
                          <Chip
                            key={age}
                            label={ageRanges.find(a => a.id === age)?.label}
                            size="small"
                            variant="outlined"
                          />
                        ))}
                      </Box>
                      
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, width: '100%', mb: 1 }}>
                          Accessibility Features:
                        </Typography>
                        {selectedResource.disability.map((disability) => (
                          <Chip
                            key={disability}
                            label={disabilityConsiderations.find(d => d.id === disability)?.label}
                            size="small"
                            variant="outlined"
                          />
                        ))}
                      </Box>
                      
                      <Box sx={{ 
                        mt: 3, 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center'
                      }}>
                        <Typography variant="h5" component="div" sx={{ fontWeight: 600, color: 'primary.main' }}>
                          {selectedResource.price === 0 ? 'Free' : `$${selectedResource.price.toFixed(2)}`}
                        </Typography>
                        
                        <Box>
                          {selectedResource.downloadable && (
                            <Button 
                              variant="outlined" 
                              startIcon={<FileDownloadIcon />}
                              onClick={() => handleDownload(selectedResource)}
                              sx={{ mr: 1 }}
                            >
                              Download
                            </Button>
                          )}
                          
                          <Button 
                            variant="contained"
                            startIcon={<ShoppingCartIcon />}
                            disabled={selectedResource.price === 0}
                          >
                            {selectedResource.price === 0 ? 'Get Free Resource' : 'Add to Cart'}
                          </Button>
                        </Box>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ px: 3, py: 2 }}>
                <Button 
                  startIcon={bookmarks.includes(selectedResource.id) ? <BookmarkIcon /> : <BookmarkBorderIcon />}
                  onClick={() => handleBookmarkToggle(selectedResource.id)}
                >
                  {bookmarks.includes(selectedResource.id) ? 'Saved' : 'Save for Later'}
                </Button>
                <Button startIcon={<ShareIcon />}>
                  Share
                </Button>
                <Button 
                  variant="outlined"
                  onClick={() => setDetailDialogOpen(false)}
                >
                  Continue Browsing
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
        
        {/* Video dialog */}
        <Dialog
          open={videoDialogOpen}
          onClose={() => setVideoDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">Video Tutorial</Typography>
              <IconButton onClick={() => setVideoDialogOpen(false)}>
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            <Box sx={{ position: 'relative', paddingTop: '56.25%', width: '100%' }}>
              <Box 
                component="iframe"
                src={currentVideo || "https://www.youtube.com/embed/dQw4w9WgXcQ"}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  borderRadius: 1
                }}
              />
            </Box>
          </DialogContent>
        </Dialog>
        
        {/* Sort menu */}
        <Menu
          anchorEl={sortAnchorEl}
          open={Boolean(sortAnchorEl)}
          onClose={() => setSortAnchorEl(null)}
        >
          <MenuItem 
            selected={sortOption === 'featured'} 
            onClick={() => {
              setSortOption('featured');
              setSortAnchorEl(null);
            }}
          >
            <StarIcon fontSize="small" sx={{ mr: 1 }} />
            Featured
          </MenuItem>
          <MenuItem 
            selected={sortOption === 'rating'} 
            onClick={() => {
              setSortOption('rating');
              setSortAnchorEl(null);
            }}
          >
            <StarIcon fontSize="small" sx={{ mr: 1 }} />
            Highest Rated
          </MenuItem>
          <MenuItem 
            selected={sortOption === 'newest'} 
            onClick={() => {
              setSortOption('newest');
              setSortAnchorEl(null);
            }}
          >
            <StarIcon fontSize="small" sx={{ mr: 1 }} />
            Newest
          </MenuItem>
          <MenuItem 
            selected={sortOption === 'priceLow'} 
            onClick={() => {
              setSortOption('priceLow');
              setSortAnchorEl(null);
            }}
          >
            <StarIcon fontSize="small" sx={{ mr: 1 }} />
            Price: Low to High
          </MenuItem>
          <MenuItem 
            selected={sortOption === 'priceHigh'} 
            onClick={() => {
              setSortOption('priceHigh');
              setSortAnchorEl(null);
            }}
          >
            <StarIcon fontSize="small" sx={{ mr: 1 }} />
            Price: High to Low
          </MenuItem>
        </Menu>
        
        {/* Snackbar notifications */}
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
        
        {/* Footer */}
        <Box
          component="footer"
          sx={{
            py: 4,
            textAlign: 'center',
            borderTop: '1px solid',
            borderColor: darkMode ? '#333' : '#eaeaea',
            mt: 'auto'
          }}
        >
          <Container maxWidth="lg">
            <Grid container spacing={4}>
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  IATE
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Empowering inclusion through assistive technology and educational resources since 2021.
                </Typography>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                  Quick Links
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {['About Us', 'Contact', 'Accessibility', 'Privacy Policy'].map(link => (
                    <Button key={link} sx={{ p: 0, justifyContent: 'flex-start' }}>
                      {link}
                    </Button>
                  ))}
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                  Connect With Us
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: { xs: 'center', md: 'flex-start' }, gap: 2, mt: 1 }}>
                  {['Twitter', 'LinkedIn', 'Facebook', 'Instagram'].map(social => (
                    <IconButton key={social} size="small">
                      {/* Social icons would go here */}
                      <Box sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: 'primary.main'
                      }} />
                    </IconButton>
                  ))}
                </Box>
              </Grid>
            </Grid>
            <Divider sx={{ my: 3 }} />
            <Typography variant="body2" color="text.secondary">
              © 2025 IATE. All rights reserved.
            </Typography>
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default TactileLearningPage;