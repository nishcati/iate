


import React, { useState, useEffect } from 'react';
import {
  AppBar, Toolbar, Typography, Button, Container, Grid, Card,
  CardContent, Box, CssBaseline, InputBase, IconButton, Switch,
  TextField, Chip, Divider, Fade, Grow, Zoom, Avatar,
    Paper, CardMedia, CardActionArea, CardActions,
  List, ListItem, ListItemText, ListItemIcon, 
  Accordion, AccordionSummary, AccordionDetails, Tooltip, Breadcrumbs,
  Link as MuiLink, Pagination,  Snackbar, Alert, 
  Dialog, DialogContent, DialogTitle, DialogActions, Rating, Checkbox,
  FormControlLabel, FormGroup, Menu, MenuItem,
  Badge, Drawer, useMediaQuery, Fab, InputAdornment, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, ListItemButton, ButtonGroup,FormControl,
  InputLabel,Select,
} from '@mui/material';
import { ThemeProvider, createTheme, alpha } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import TranslateIcon from '@mui/icons-material/Translate';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import HomeIcon from '@mui/icons-material/Home';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import SchoolIcon from '@mui/icons-material/School';
import DescriptionIcon from '@mui/icons-material/Description';
import VideocamIcon from '@mui/icons-material/Videocam';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import CodeIcon from '@mui/icons-material/Code';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import GetAppIcon from '@mui/icons-material/GetApp';
import ShareIcon from '@mui/icons-material/Share';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import LanguageIcon from '@mui/icons-material/Language';
import FilterListIcon from '@mui/icons-material/FilterList';
import SortIcon from '@mui/icons-material/Sort';
import StarIcon from '@mui/icons-material/Star';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ChatIcon from '@mui/icons-material/Chat';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import VerifiedIcon from '@mui/icons-material/Verified';
import LaunchIcon from '@mui/icons-material/Launch';
import SlowMotionVideoIcon from '@mui/icons-material/SlowMotionVideo';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import ArticleIcon from '@mui/icons-material/Article';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import ImageIcon from '@mui/icons-material/Image';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import OndemandVideoIcon from '@mui/icons-material/OndemandVideo';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import LinkIcon from '@mui/icons-material/Link';
import AppsIcon from '@mui/icons-material/Apps';
import ViewListIcon from '@mui/icons-material/ViewList';
import HearingIcon from '@mui/icons-material/Hearing';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import PsychologyIcon from '@mui/icons-material/Psychology';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import CampaignIcon from '@mui/icons-material/Campaign';
import PersonIcon from '@mui/icons-material/Person';
import GroupIcon from '@mui/icons-material/Group';
import DateRangeIcon from '@mui/icons-material/DateRange';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';

const DigitalResourcesPage = () => {
  // State for dark/light mode toggle
  const [darkMode, setDarkMode] = useState(false);
  const [currentLang, setCurrentLang] = useState('EN');
  const [showSearch, setShowSearch] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTab, setCurrentTab] = useState('all');
  const [viewType, setViewType] = useState('grid');
  const [favorites, setFavorites] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [resourceDialogOpen, setResourceDialogOpen] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [filterOptions, setFilterOptions] = useState({
    formats: [],
    topics: [],
    audiences: [],
    accessibility: []
  });
  const [sortOption, setSortOption] = useState('recent');
  const [currentPage, setCurrentPage] = useState(1);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [requestFormOpen, setRequestFormOpen] = useState(false);
  const [suggestResourceOpen, setSuggestResourceOpen] = useState(false);
  const [videoPlayerOpen, setVideoPlayerOpen] = useState(false);
  const [currentVideo, setCurrentVideo] = useState(null);
  
  // Constants for pagination
  const ITEMS_PER_PAGE = viewType === 'grid' ? 12 : 10;
  const isMobile = useMediaQuery('(max-width:900px)');

  // Trigger animations after component mounts
  useEffect(() => {
    setAnimateIn(true);
  }, []);

  // Create theme based on dark/light mode
  const theme = createTheme({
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
      }
    }
  });

  // Resource categories
  const resourceCategories = [
    { id: 'all', label: 'All Resources', icon: <MenuBookIcon /> },
    { id: 'guides', label: 'Guides & Manuals', icon: <DescriptionIcon /> },
    { id: 'courses', label: 'Online Courses', icon: <SchoolIcon /> },
    { id: 'videos', label: 'Video Tutorials', icon: <VideocamIcon /> },
    { id: 'templates', label: 'Templates & Tools', icon: <ArticleIcon /> },
    { id: 'research', label: 'Research Papers', icon: <MenuBookIcon /> },
    { id: 'software', label: 'Software & Apps', icon: <CodeIcon /> }
  ];

  // Resource formats
  const resourceFormats = [
    { id: 'pdf', label: 'PDF Documents', icon: <PictureAsPdfIcon fontSize="small" /> },
    { id: 'video', label: 'Video Content', icon: <OndemandVideoIcon fontSize="small" /> },
    { id: 'interactive', label: 'Interactive', icon: <TouchAppIcon fontSize="small" /> },
    { id: 'webinar', label: 'Webinar Recordings', icon: <SlowMotionVideoIcon fontSize="small" /> },
    { id: 'slides', label: 'Slide Decks', icon: <ImageIcon fontSize="small" /> }
  ];

  // Accessibility features
  const accessibilityFeatures = [
    { id: 'caption', label: 'Closed Captions', icon: <HearingIcon fontSize="small" /> },
    { id: 'alt-text', label: 'Alt Text/Image Descriptions', icon: <VisibilityOffIcon fontSize="small" /> },
    { id: 'screenReader', label: 'Screen Reader Compatible', icon: <VisibilityIcon fontSize="small" /> },
    { id: 'transcripts', label: 'Text Transcripts', icon: <ArticleIcon fontSize="small" /> },
    { id: 'simplified', label: 'Plain Language', icon: <PsychologyIcon fontSize="small" /> }
  ];

  // Topics
  const topics = [
    { id: 'education', label: 'Education', icon: <SchoolIcon fontSize="small" /> },
    { id: 'design', label: 'Inclusive Design', icon: <AutoAwesomeIcon fontSize="small" /> },
    { id: 'technology', label: 'Assistive Technology', icon: <AccessibilityNewIcon fontSize="small" /> },
    { id: 'implementation', label: 'Implementation', icon: <CheckCircleIcon fontSize="small" /> },
    { id: 'communication', label: 'Communication', icon: <CampaignIcon fontSize="small" /> }
  ];

  // Target audiences
  const audiences = [
    { id: 'educators', label: 'Educators', icon: <PersonIcon fontSize="small" /> },
    { id: 'developers', label: 'Developers', icon: <CodeIcon fontSize="small" /> },
    { id: 'parents', label: 'Parents & Caregivers', icon: <GroupIcon fontSize="small" /> },
    { id: 'professionals', label: 'Professionals', icon: <PersonIcon fontSize="small" /> },
    { id: 'students', label: 'Students', icon: <SchoolIcon fontSize="small" /> }
  ];

  // Mock resources data
  const resourcesData = [
    {
      id: 1,
      title: "Universal Design for Learning: Comprehensive Guide",
      category: "guides",
      format: "pdf",
      description: "A detailed guide explaining Universal Design for Learning principles and implementation strategies for creating inclusive educational experiences. Includes practical examples, case studies, and assessment tools to help educators design learning environments that support diverse learners.",
      image: "https://nearpod.com/blog/wp-content/uploads/2024/08/A-Guide-to-Universal-Design-for-Learning-UDL-with-Examples-Blog-image.png",
      author: {
        name: "Dr. Emily Chen",
        organization: "Inclusive Education Institute",
        avatar: "https://i.pravatar.cc/150?img=32",
        verified: true
      },
      dateAdded: "2025-02-12",
      lastUpdated: "2025-02-25",
      fileSize: "4.8 MB",
      pages: 86,
      duration: null,
      url: "https://example.com/udl-guide",
      downloadUrl: "https://example.com/downloads/udl-guide.pdf",
      views: 3428,
      downloads: 1845,
      rating: 4.8,
      reviewCount: 124,
      topics: ["education", "design", "implementation"],
      audiences: ["educators", "professionals"],
      accessibility: ["screenReader", "alt-text"],
      languages: ["English", "Spanish", "French"],
      featured: true,
      new: false
    },
    {
      id: 2,
      title: "Introduction to Assistive Technology: Video Course",
      category: "courses",
      format: "video",
      description: "A comprehensive video course introducing the fundamentals of assistive technology. This 10-part series covers the types of assistive technology, assessment methods, implementation strategies, and evaluating effectiveness. Designed for educators and professionals new to the field.",
      image: "https://i.ytimg.com/vi/tgP8Wx8fGcc/maxresdefault.jpg",
      author: {
        name: "Taylor Washington",
        organization: "Adaptive Learning Solutions",
        avatar: "https://i.pravatar.cc/150?img=42",
        verified: true
      },
      dateAdded: "2025-01-05",
      lastUpdated: "2025-01-05",
      fileSize: null,
      pages: null,
      duration: "5 hours 20 minutes",
      url: "https://example.com/assistive-tech-course",
      downloadUrl: null,
      views: 1256,
      downloads: 0,
      rating: 4.9,
      reviewCount: 87,
      topics: ["technology", "education", "implementation"],
      audiences: ["educators", "professionals", "parents"],
      accessibility: ["caption", "transcripts", "screenReader"],
      languages: ["English"],
      featured: true,
      new: false,
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ" // Example video embed URL
    },
    {
      id: 3,
      title: "Accessible Document Creation Templates",
      category: "templates",
      format: "pdf",
      description: "A collection of pre-formatted document templates designed for maximum accessibility. Includes Word, PowerPoint, and PDF templates with proper heading structures, alt text placeholders, color contrast compliance, and other accessibility features.",
      image: "https://venngage-wordpress.s3.amazonaws.com/uploads/2023/08/blog-header.png",
      author: {
        name: "Jordan Smith",
        organization: "Digital Accessibility Group",
        avatar: "https://i.pravatar.cc/150?img=22",
        verified: false
      },
      dateAdded: "2025-03-01",
      lastUpdated: "2025-03-05",
      fileSize: "12.4 MB",
      pages: 42,
      duration: null,
      url: "https://example.com/accessible-templates",
      downloadUrl: "https://example.com/downloads/accessible-templates.zip",
      views: 894,
      downloads: 621,
      rating: 4.6,
      reviewCount: 45,
      topics: ["design", "implementation", "communication"],
      audiences: ["educators", "professionals", "developers"],
      accessibility: ["screenReader", "alt-text", "simplified"],
      languages: ["English", "German"],
      featured: false,
      new: true
    },
    {
      id: 4,
      title: "Assistive Technology Assessment Toolkit",
      category: "guides",
      format: "pdf",
      description: "A comprehensive toolkit for conducting assistive technology assessments with individuals who have diverse learning needs. Includes interview protocols, observation checklists, trial documentation forms, and decision-making matrices to help determine the most appropriate technology solutions.",
      image: "https://cdn.mos.cms.futurecdn.net/CHkupzJNWaekSayX7ruAaV-1200-80.jpeg",
      author: {
        name: "Dr. Morgan Lee",
        organization: "Inclusive Technology Research Center",
        avatar: "https://i.pravatar.cc/150?img=15",
        verified: true
      },
      dateAdded: "2024-12-10",
      lastUpdated: "2025-02-28",
      fileSize: "8.2 MB",
      pages: 120,
      duration: null,
      url: "https://example.com/at-assessment-toolkit",
      downloadUrl: "https://example.com/downloads/at-assessment-toolkit.pdf",
      views: 1756,
      downloads: 1203,
      rating: 4.9,
      reviewCount: 92,
      topics: ["technology", "implementation", "education"],
      audiences: ["professionals", "educators"],
      accessibility: ["screenReader", "alt-text"],
      languages: ["English", "Spanish"],
      featured: true,
      new: false
    },
    {
      id: 5,
      title: "Introduction to WCAG 2.2: Webinar",
      category: "videos",
      format: "webinar",
      description: "A recorded webinar explaining the Web Content Accessibility Guidelines (WCAG) 2.2, including all new success criteria. This presentation breaks down complex standards into understandable requirements with examples of implementation and common compliance issues.",
      image: "https://i.vimeocdn.com/video/1952978983-3adc1e4262c4ca6c03d0e86c5c36bf3086bdbca8fcecab50dafcae58ab01c1d7-d?f=webp",
      author: {
        name: "Alex Rodriguez",
        organization: "WebA11y Partners",
        avatar: "https://i.pravatar.cc/150?img=61",
        verified: true
      },
      dateAdded: "2025-01-15",
      lastUpdated: "2025-01-15",
      fileSize: null,
      pages: null,
      duration: "1 hour 45 minutes",
      url: "https://example.com/wcag-webinar",
      downloadUrl: "https://example.com/downloads/wcag-slides.pdf",
      views: 2145,
      downloads: 872,
      rating: 4.7,
      reviewCount: 68,
      topics: ["technology", "design", "implementation"],
      audiences: ["developers", "professionals"],
      accessibility: ["caption", "transcripts"],
      languages: ["English"],
      featured: false,
      new: false,
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ" // Example video embed URL
    },
    {
      id: 6,
      title: "Alternative Access Methods: Research Review",
      category: "research",
      format: "pdf",
      description: "A comprehensive review of recent research on alternative access methods for individuals with motor disabilities. This paper examines eye tracking, switch access, voice control, and brain-computer interfaces, comparing effectiveness for different use cases and user populations.",
      image: "https://covers.tandf.co.uk/og/IAAC.png",
      author: {
        name: "Dr. Jamie Taylor",
        organization: "Accessibility Research Institute",
        avatar: "https://i.pravatar.cc/150?img=33",
        verified: true
      },
      dateAdded: "2024-11-20",
      lastUpdated: "2024-11-20",
      fileSize: "3.6 MB",
      pages: 42,
      duration: null,
      url: "https://example.com/alternative-access-research",
      downloadUrl: "https://example.com/downloads/alternative-access-research.pdf",
      views: 876,
      downloads: 542,
      rating: 4.5,
      reviewCount: 23,
      topics: ["technology", "research"],
      audiences: ["professionals", "developers"],
      accessibility: ["screenReader", "alt-text", "simplified"],
      languages: ["English"],
      featured: false,
      new: false
    },
    {
      id: 7,
      title: "Inclusive Classroom Strategies: Video Series",
      category: "videos",
      format: "video",
      description: "A series of video tutorials demonstrating practical strategies for creating inclusive classroom environments. Each video focuses on specific techniques for adapting instruction, materials, and assessments to meet diverse learner needs.",
      image: "https://res.cloudinary.com/everfi/images/f_auto,q_auto/v1729180036/5-Inclusive-Classroom-Strategies-_109376759b49/5-Inclusive-Classroom-Strategies-_109376759b49.png?_i=AA",
      author: {
        name: "Robin Nguyen",
        organization: "Inclusive Teaching Collaborative",
        avatar: "https://i.pravatar.cc/150?img=24",
        verified: true
      },
      dateAdded: "2025-03-10",
      lastUpdated: "2025-03-10",
      fileSize: null,
      pages: null,
      duration: "4 hours 30 minutes",
      url: "https://example.com/inclusive-classroom-videos",
      downloadUrl: null,
      views: 1458,
      downloads: 0,
      rating: 4.8,
      reviewCount: 76,
      topics: ["education", "implementation"],
      audiences: ["educators", "professionals"],
      accessibility: ["caption", "transcripts", "screenReader"],
      languages: ["English", "Spanish"],
      featured: false,
      new: true,
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ" // Example video embed URL
    },
    {
      id: 8,
      title: "Accessibility Evaluation Checklist",
      category: "templates",
      format: "pdf",
      description: "A comprehensive checklist for evaluating digital content accessibility. Organized by WCAG principles and success criteria, this document provides a structured approach to identifying accessibility issues in websites, documents, and applications.",
      image: "https://browserstack.wpenginepowered.com/wp-content/uploads/2022/01/Quick-Website-Accessibility-Testing-Checklist.png",
      author: {
        name: "Sam Johnson",
        organization: "Accessible Design Consultants",
        avatar: "https://i.pravatar.cc/150?img=53",
        verified: false
      },
      dateAdded: "2025-02-05",
      lastUpdated: "2025-02-20",
      fileSize: "1.2 MB",
      pages: 18,
      duration: null,
      url: "https://example.com/accessibility-checklist",
      downloadUrl: "https://example.com/downloads/accessibility-checklist.pdf",
      views: 2341,
      downloads: 1879,
      rating: 4.7,
      reviewCount: 105,
      topics: ["design", "implementation", "technology"],
      audiences: ["developers", "professionals", "educators"],
      accessibility: ["screenReader", "alt-text", "simplified"],
      languages: ["English", "French", "German", "Japanese"],
      featured: true,
      new: false
    },
    {
      id: 9,
      title: "Text-to-Speech Implementation Guide",
      category: "guides",
      format: "pdf",
      description: "A guide to implementing text-to-speech technology in educational settings. Covers selection criteria, setup procedures, integration with existing systems, and best practices for introducing the technology to users. Includes case studies from various educational environments.",
      image: "https://miro.medium.com/v2/resize:fit:1400/1*EELKzdnnRztRdRm_T1Me3A.jpeg",
      author: {
        name: "Casey Lee",
        organization: "EdTech Accessibility Initiative",
        avatar: "https://i.pravatar.cc/150?img=29",
        verified: true
      },
      dateAdded: "2025-01-30",
      lastUpdated: "2025-02-15",
      fileSize: "5.3 MB",
      pages: 62,
      duration: null,
      url: "https://example.com/tts-guide",
      downloadUrl: "https://example.com/downloads/tts-guide.pdf",
      views: 987,
      downloads: 745,
      rating: 4.6,
      reviewCount: 37,
      topics: ["technology", "implementation", "education"],
      audiences: ["educators", "professionals", "parents"],
      accessibility: ["screenReader", "alt-text", "simplified"],
      languages: ["English"],
      featured: false,
      new: false
    },
    {
      id: 10,
      title: "Designing for Cognitive Accessibility",
      category: "courses",
      format: "interactive",
      description: "An interactive online course exploring cognitive accessibility principles and practices. This self-paced learning experience covers designing for users with various cognitive and learning differences, including ADHD, dyslexia, autism, and memory impairments.",
      image: "https://media.licdn.com/dms/image/v2/D4E12AQG_BywLWmf7ww/article-cover_image-shrink_720_1280/article-cover_image-shrink_720_1280/0/1730208429312?e=2147483647&v=beta&t=XFOOJf24aFr1Xh7L226TlpLIga8Ws6b7QRz9lf4ILMQ",
      author: {
        name: "Dr. Taylor Washington",
        organization: "Inclusive Design Academy",
        avatar: "https://i.pravatar.cc/150?img=42",
        verified: true
      },
      dateAdded: "2025-02-28",
      lastUpdated: "2025-03-01",
      fileSize: null,
      pages: null,
      duration: "8 hours",
      url: "https://example.com/cognitive-accessibility-course",
      downloadUrl: null,
      views: 642,
      downloads: 0,
      rating: 4.9,
      reviewCount: 28,
      topics: ["design", "implementation", "education"],
      audiences: ["developers", "professionals", "educators"],
      accessibility: ["screenReader", "caption", "simplified"],
      languages: ["English"],
      featured: false,
      new: true
    },
    {
      id: 11,
      title: "Accessible Social Media Toolkit",
      category: "templates",
      format: "pdf",
      description: "A comprehensive toolkit for creating accessible social media content. Includes templates for image descriptions, caption formats, accessible hashtags, and color contrast compliance. Also provides platform-specific guidance for major social networks.",
      image: "https://www.edf-feph.org/content/uploads/2021/09/3.png",
      author: {
        name: "Jordan Smith",
        organization: "Digital Accessibility Group",
        avatar: "https://i.pravatar.cc/150?img=22",
        verified: false
      },
      dateAdded: "2025-01-20",
      lastUpdated: "2025-02-10",
      fileSize: "9.7 MB",
      pages: 38,
      duration: null,
      url: "https://example.com/social-media-toolkit",
      downloadUrl: "https://example.com/downloads/social-media-toolkit.zip",
      views: 1765,
      downloads: 1321,
      rating: 4.7,
      reviewCount: 82,
      topics: ["communication", "design", "implementation"],
      audiences: ["professionals", "educators"],
      accessibility: ["screenReader", "alt-text", "simplified"],
      languages: ["English", "Spanish"],
      featured: true,
      new: false
    },
    {
      id: 12,
      title: "Screen Reader Basics: Video Tutorial",
      category: "videos",
      format: "video",
      description: "A step-by-step video tutorial introducing the fundamentals of screen reader technology. This tutorial demonstrates how to use popular screen readers, explains common commands, and provides guidance on testing digital content for screen reader compatibility.",
      image: "https://i.ytimg.com/vi/AOkkLzNgXhU/hq720.jpg?sqp=-oaymwEhCK4FEIIDSFryq4qpAxMIARUAAAAAGAElAADIQj0AgKJD&rs=AOn4CLBtNfYCylQvdhLuDEYguv7OBd1ePQ",
      author: {
        name: "Alex Rodriguez",
        organization: "WebA11y Partners",
        avatar: "https://i.pravatar.cc/150?img=61",
        verified: true
      },
      dateAdded: "2025-02-18",
      lastUpdated: "2025-02-18",
      fileSize: null,
      pages: null,
      duration: "2 hours 15 minutes",
      url: "https://example.com/screen-reader-tutorial",
      downloadUrl: "https://example.com/downloads/screen-reader-tutorial-resources.zip",
      views: 2130,
      downloads: 876,
      rating: 4.8,
      reviewCount: 94,
      topics: ["technology", "implementation"],
      audiences: ["developers", "educators", "professionals"],
      accessibility: ["caption", "transcripts"],
      languages: ["English"],
      featured: false,
      new: false,
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ" // Example video embed URL
    },
    {
      id: 13,
      title: "Assistive Technology App Directory",
      category: "software",
      format: "pdf",
      description: "A comprehensive directory of assistive technology applications organized by function, platform, and user need. Each entry includes app features, pricing, compatibility information, and user experience considerations. Updated quarterly with new applications.",
      image: "https://disabilitycreditcanada.com/wp-content/uploads/droptask.png",
      author: {
        name: "Robin Nguyen",
        organization: "Inclusive Teaching Collaborative",
        avatar: "https://i.pravatar.cc/150?img=24",
        verified: true
      },
      dateAdded: "2025-01-15",
      lastUpdated: "2025-03-01",
      fileSize: "7.2 MB",
      pages: 104,
      duration: null,
      url: "https://example.com/at-app-directory",
      downloadUrl: "https://example.com/downloads/at-app-directory.pdf",
      views: 1458,
      downloads: 1024,
      rating: 4.5,
      reviewCount: 63,
      topics: ["technology", "implementation"],
      audiences: ["educators", "professionals", "parents"],
      accessibility: ["screenReader", "alt-text", "simplified"],
      languages: ["English"],
      featured: false,
      new: false
    },
    {
      id: 14,
      title: "Accessible Presentation Design: Slide Deck",
      category: "templates",
      format: "slides",
      description: "A template slide deck with built-in accessibility features for creating presentations that work for all audience members. Includes guidance on color contrast, font selection, alt text, and content organization to maximize accessibility.",
      image: "https://accessibe.com/media/blog/slide-decks-blog/cover-decks.png",
      author: {
        name: "Sam Johnson",
        organization: "Accessible Design Consultants",
        avatar: "https://i.pravatar.cc/150?img=53",
        verified: false
      },
      dateAdded: "2025-03-05",
      lastUpdated: "2025-03-05",
      fileSize: "15.6 MB",
      pages: 32,
      duration: null,
      url: "https://example.com/accessible-presentations",
      downloadUrl: "https://example.com/downloads/accessible-presentation-templates.pptx",
      views: 724,
      downloads: 432,
      rating: 4.6,
      reviewCount: 28,
      topics: ["design", "communication"],
      audiences: ["educators", "professionals"],
      accessibility: ["alt-text", "simplified"],
      languages: ["English", "French"],
      featured: false,
      new: true
    },
    {
      id: 15,
      title: "Inclusive Education Policy Development Guide",
      category: "guides",
      format: "pdf",
      description: "A comprehensive guide for developing inclusive education policies at institutional and system levels. Covers legal requirements, best practices, stakeholder engagement strategies, and implementation frameworks with case studies from successful policy initiatives.",
      image: "https://www.cedefop.europa.eu/files/inline-images/09_professional%20development%20for%20inclusive%20teaching%20and%20training.png",
      author: {
        name: "Dr. Morgan Lee",
        organization: "Inclusive Technology Research Center",
        avatar: "https://i.pravatar.cc/150?img=15",
        verified: true
      },
      dateAdded: "2025-01-08",
      lastUpdated: "2025-02-20",
      fileSize: "6.8 MB",
      pages: 78,
      duration: null,
      url: "https://example.com/inclusive-policy-guide",
      downloadUrl: "https://example.com/downloads/inclusive-policy-guide.pdf",
      views: 932,
      downloads: 687,
      rating: 4.7,
      reviewCount: 42,
      topics: ["education", "implementation"],
      audiences: ["professionals", "educators"],
      accessibility: ["screenReader", "alt-text", "simplified"],
      languages: ["English", "Spanish", "Portuguese"],
      featured: false,
      new: false
    },
    {
      id: 16,
      title: "Accessible Math Content Creation Webinar",
      category: "videos",
      format: "webinar",
      description: "A recorded webinar on creating accessible mathematical content for digital platforms. Covers MathML, LaTeX with appropriate markup, image descriptions for equations, and accessible interactive math tools. Includes demonstration of common authoring environments.",
      image: "https://i.ytimg.com/vi/SQenYMwsNkI/hq720.jpg?sqp=-oaymwEhCK4FEIIDSFryq4qpAxMIARUAAAAAGAElAADIQj0AgKJD&rs=AOn4CLA45Ur2eKuge7FNXBnIHIK5_dqEeg",
      author: {
        name: "Dr. Jamie Taylor",
        organization: "Accessibility Research Institute",
        avatar: "https://i.pravatar.cc/150?img=33",
        verified: true
      },
      dateAdded: "2025-02-25",
      lastUpdated: "2025-02-25",
      fileSize: null,
      pages: null,
      duration: "1 hour 30 minutes",
      url: "https://example.com/math-accessibility-webinar",
      downloadUrl: "https://example.com/downloads/math-accessibility-slides.pdf",
      views: 568,
      downloads: 321,
      rating: 4.8,
      reviewCount: 24,
      topics: ["education", "technology", "design"],
      audiences: ["educators", "developers"],
      accessibility: ["caption", "transcripts"],
      languages: ["English"],
      featured: false,
      new: true,
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ" // Example video embed URL
    },
    {
      id: 17,
      title: "Web Accessibility Testing Tools Comparison",
      category: "research",
      format: "pdf",
      description: "A detailed comparison of automated web accessibility testing tools, examining features, accuracy, compliance standards, reporting capabilities, and integration options. Includes methodology for selecting appropriate tools based on device requirements.",
      image: "https://advancedbytez.com/wp-content/uploads/2024/07/List-of-Web-Accessibility-Testing-Tools-for-Websites.png",
      author: {
        name: "Casey Lee",
        organization: "EdTech Accessibility Initiative",
        avatar: "https://i.pravatar.cc/150?img=29",
        verified: true
      },
      dateAdded: "2024-12-15",
      lastUpdated: "2025-01-10",
      fileSize: "3.2 MB",
      pages: 45,
      duration: null,
      url: "https://example.com/testing-tools-comparison",
      downloadUrl: "https://example.com/downloads/testing-tools-comparison.pdf",
      views: 1247,
      downloads: 876,
      rating: 4.5,
      reviewCount: 36,
      topics: ["technology", "implementation"],
      audiences: ["developers", "professionals"],
      accessibility: ["screenReader", "alt-text"],
      languages: ["English"],
      featured: false,
      new: false
    },
    {
      id: 18,
      title: "Accessibility for Learning Management Systems",
      category: "courses",
      format: "interactive",
      description: "An interactive course focused on implementing accessibility in learning management systems. Covers content creation, system configuration, design choices, and testing procedures to ensure that online courses meet accessibility standards.",
      image: "https://www.cypherlearning.com/hubfs/blog/cypher%20learning%20news/2024/CYPHER-Learning-Blog-2024-accessible-e-learning-courses.png",
      author: {
        name: "Robin Nguyen",
        organization: "Inclusive Teaching Collaborative",
        avatar: "https://i.pravatar.cc/150?img=24",
        verified: true
      },
      dateAdded: "2025-02-10",
      lastUpdated: "2025-03-01",
      fileSize: null,
      pages: null,
      duration: "6 hours",
      url: "https://example.com/lms-accessibility",
      downloadUrl: null,
      views: 782,
      downloads: 0,
      rating: 4.7,
      reviewCount: 31,
      topics: ["education", "technology", "implementation"],
      audiences: ["educators", "developers"],
      accessibility: ["screenReader", "caption", "simplified"],
      languages: ["English", "Spanish"],
      featured: true,
      new: false
    }
  ];

  // Filter resources based on current filters
  const filteredResources = resourcesData.filter(resource => {
    // Category filtering
    if (currentTab !== 'all' && resource.category !== currentTab) {
      return false;
    }
    
    // Format filtering
    if (filterOptions.formats.length > 0 && !filterOptions.formats.includes(resource.format)) {
      return false;
    }
    
    // Topic filtering
    if (filterOptions.topics.length > 0 && !resource.topics.some(topic => filterOptions.topics.includes(topic))) {
      return false;
    }
    
    // Audience filtering
    if (filterOptions.audiences.length > 0 && !resource.audiences.some(audience => filterOptions.audiences.includes(audience))) {
      return false;
    }
    
    // Accessibility filtering
    if (filterOptions.accessibility.length > 0 && !resource.accessibility.some(feature => filterOptions.accessibility.includes(feature))) {
      return false;
    }
    
    // Search query filtering
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      return (
        resource.title.toLowerCase().includes(searchLower) ||
        resource.description.toLowerCase().includes(searchLower) ||
        resource.category.toLowerCase().includes(searchLower) ||
        resource.author.name.toLowerCase().includes(searchLower) ||
        resource.topics.some(topic => topic.toLowerCase().includes(searchLower)) ||
        resource.audiences.some(audience => audience.toLowerCase().includes(searchLower))
      );
    }
    
    return true;
  });

  // Sort resources
  const sortedResources = [...filteredResources].sort((a, b) => {
    switch (sortOption) {
      case 'recent':
        // Sort by date added, most recent first
        return new Date(b.dateAdded) - new Date(a.dateAdded);
      case 'popular':
        // Sort by views
        return b.views - a.views;
      case 'downloads':
        // Sort by downloads
        return b.downloads - a.downloads;
      case 'rating':
        // Sort by rating
        return b.rating - a.rating;
      case 'title':
        // Sort alphabetically by title
        return a.title.localeCompare(b.title);
      default:
        // Default to recent
        return new Date(b.dateAdded) - new Date(a.dateAdded);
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
    setResourceDialogOpen(true);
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
      setSnackbarMessage('Resource saved for later');
    }
    setBookmarks(newBookmarks);
    setSnackbarOpen(true);
  };

  // Handle download
  const handleDownload = (resource) => {
    setSnackbarMessage(`Downloading ${resource.title}...`);
    setSnackbarOpen(true);
    // In a real application, this would initiate a download
  };

  // Handle video play
  const handleVideoPlay = (videoUrl) => {
    setCurrentVideo(videoUrl);
    setVideoPlayerOpen(true);
  };

  // Reset filters
  const handleResetFilters = () => {
    setFilterOptions({
      formats: [],
      topics: [],
      audiences: [],
      accessibility: []
    });
    setSearchQuery('');
    setShowSearch(false);
    setCurrentPage(1);
  };

  // Handle format filter changes
  const handleFormatFilterChange = (formatId) => {
    const newFormats = [...filterOptions.formats];
    if (newFormats.includes(formatId)) {
      // Remove filter if already selected
      const index = newFormats.indexOf(formatId);
      newFormats.splice(index, 1);
    } else {
      // Add filter if not already selected
      newFormats.push(formatId);
    }
    setFilterOptions({ ...filterOptions, formats: newFormats });
    setCurrentPage(1);
  };

  // Handle topic filter changes
  const handleTopicFilterChange = (topicId) => {
    const newTopics = [...filterOptions.topics];
    if (newTopics.includes(topicId)) {
      // Remove filter if already selected
      const index = newTopics.indexOf(topicId);
      newTopics.splice(index, 1);
    } else {
      // Add filter if not already selected
      newTopics.push(topicId);
    }
    setFilterOptions({ ...filterOptions, topics: newTopics });
    setCurrentPage(1);
  };

  // Handle audience filter changes
  const handleAudienceFilterChange = (audienceId) => {
    const newAudiences = [...filterOptions.audiences];
    if (newAudiences.includes(audienceId)) {
      // Remove filter if already selected
      const index = newAudiences.indexOf(audienceId);
      newAudiences.splice(index, 1);
    } else {
      // Add filter if not already selected
      newAudiences.push(audienceId);
    }
    setFilterOptions({ ...filterOptions, audiences: newAudiences });
    setCurrentPage(1);
  };

  // Handle accessibility filter changes
  const handleAccessibilityFilterChange = (featureId) => {
    const newAccessibility = [...filterOptions.accessibility];
    if (newAccessibility.includes(featureId)) {
      // Remove filter if already selected
      const index = newAccessibility.indexOf(featureId);
      newAccessibility.splice(index, 1);
    } else {
      // Add filter if not already selected
      newAccessibility.push(featureId);
    }
    setFilterOptions({ ...filterOptions, accessibility: newAccessibility });
    setCurrentPage(1);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <AppBar position="sticky" color="transparent">
          <Container maxWidth="lg">
            <Toolbar disableGutters sx={{ justifyContent: 'space-between' }}>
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
                        borderBottom: showSearch ? `1px solid ${theme.palette.text.secondary}` : 'none'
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
                
                {/* Navigation */}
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
              <MenuBookIcon sx={{ mr: 0.5 }} fontSize="inherit" />
              Digital Resources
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
              backgroundImage: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.8)}, ${alpha(theme.palette.secondary.main, 0.8)}), url('https://via.placeholder.com/1200x400?text=Digital+Resources')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              color: 'white',
              textShadow: '0 2px 4px rgba(0,0,0,0.5)',
              boxShadow: theme.palette.mode === 'dark' ? '0 8px 20px rgba(0,0,0,0.3)' : '0 8px 20px rgba(0,0,0,0.1)'
            }}
          >
            <Fade in={animateIn} timeout={1000}>
              <Box sx={{ maxWidth: 700 }}>
                <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
                  Digital Resources Library
                </Typography>
                <Typography variant="h6" gutterBottom>
                  Educational materials for inclusive learning and accessibility
                </Typography>
                <Typography variant="body1" paragraph sx={{ mb: 3 }}>
                  Explore our collection of guides, templates, courses, and tools designed to help educators, developers, and professionals create accessible learning experiences for all.
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 4 }}>
                  <Button 
                    variant="contained" 
                    color="secondary" 
                    size="large"
                    startIcon={<FilterListIcon />}
                    onClick={() => setFilterDrawerOpen(true)}
                    sx={{ 
                      bgcolor: 'white', 
                      color: 'primary.main',
                      '&:hover': { bgcolor: alpha(theme.palette.grey[100], 0.9) }
                    }}
                  >
                    Browse Resources
                  </Button>
                  <Button 
                    variant="outlined" 
                    color="inherit"
                    size="large"
                    startIcon={<DescriptionIcon />}
                    onClick={() => setSuggestResourceOpen(true)}
                    sx={{ 
                      borderColor: 'white',
                      '&:hover': { borderColor: alpha(theme.palette.grey[100], 0.9) }
                    }}
                  >
                    Suggest a Resource
                  </Button>
                </Box>
              </Box>
            </Fade>
          </Paper>
        </Container>

        {/* Featured Resources */}
        <Container maxWidth="lg" sx={{ mb: 6 }}>
          <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
            Featured Resources
          </Typography>
          <Grid container spacing={3}>
            {resourcesData
              .filter(resource => resource.featured)
              .slice(0, 3)
              .map((resource) => (
                <Grid item xs={12} md={4} key={resource.id}>
                  <Zoom in={animateIn} timeout={800 + (resource.id * 100)} style={{ transformOrigin: '0 0 0' }}>
                    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                      <CardActionArea onClick={() => handleResourceClick(resource)}>
                        <CardMedia
                          component="img"
                          height="180"
                          image={resource.image}
                          alt={resource.title}
                        />
                        <Box 
                          sx={{ 
                            position: 'absolute', 
                            top: 12, 
                            left: 12, 
                            display: 'flex',
                            gap: 1
                          }}
                        >
                          <Chip
                            label="Featured"
                            size="small"
                            color="secondary"
                            sx={{ height: 24 }}
                          />
                          {resource.new && (
                            <Chip
                              label="New"
                              size="small"
                              color="primary"
                              sx={{ height: 24 }}
                            />
                          )}
                        </Box>
                        <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                          <Box sx={{ mb: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <Chip
                              label={resourceCategories.find(c => c.id === resource.category)?.label || resource.category}
                              size="small"
                              sx={{ 
                                height: 24,
                                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                color: theme.palette.primary.main,
                                textTransform: 'capitalize'
                              }}
                            />
                            
                            <Chip
                              icon={resourceFormats.find(f => f.id === resource.format)?.icon}
                              label={resourceFormats.find(f => f.id === resource.format)?.label || resource.format}
                              size="small"
                              variant="outlined"
                              sx={{ 
                                height: 24,
                                textTransform: 'capitalize'
                              }}
                            />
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
                              WebkitBoxOrient: 'vertical',
                              minHeight: 48
                            }}
                          >
                            {resource.title}
                          </Typography>
                          
                          <Typography 
                            variant="body2" 
                            color="text.secondary"
                            sx={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              display: '-webkit-box',
                              WebkitLineClamp: 3,
                              WebkitBoxOrient: 'vertical',
                              mb: 2,
                              minHeight: 60
                            }}
                          >
                            {resource.description.split(' ').slice(0, 25).join(' ')}...
                          </Typography>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Avatar 
                              src={resource.author.avatar} 
                              alt={resource.author.name}
                              sx={{ width: 24, height: 24, mr: 1 }}
                            />
                            <Typography variant="caption" color="text.secondary">
                              {resource.author.name}
                              {resource.author.verified && (
                                <VerifiedIcon 
                                  sx={{ 
                                    fontSize: 12, 
                                    ml: 0.5, 
                                    color: 'primary.main' 
                                  }}
                                />
                              )}
                            </Typography>
                          </Box>
                        </CardContent>
                      </CardActionArea>
                      <Divider />
                      <CardActions sx={{ p: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Rating 
                            value={resource.rating} 
                            precision={0.1} 
                            size="small" 
                            readOnly 
                          />
                          <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                            ({resource.reviewCount})
                          </Typography>
                        </Box>
                        <Box sx={{ ml: 'auto', display: 'flex', gap: 0.5 }}>
                          <IconButton 
                            size="small" 
                            color={favorites.includes(resource.id) ? 'secondary' : 'default'}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleFavoriteToggle(resource.id);
                            }}
                          >
                            {favorites.includes(resource.id) ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
                          </IconButton>
                          <IconButton 
                            size="small"
                            color={bookmarks.includes(resource.id) ? 'primary' : 'default'}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBookmarkToggle(resource.id);
                            }}
                          >
                            {bookmarks.includes(resource.id) ? <BookmarkIcon fontSize="small" /> : <BookmarkBorderIcon fontSize="small" />}
                          </IconButton>
                        </Box>
                      </CardActions>
                    </Card>
                  </Zoom>
                </Grid>
              ))}
          </Grid>
        </Container>

        {/* Main content */}
        <Container maxWidth="lg" sx={{ py: 4, flexGrow: 1 }}>
          <Grid container spacing={3}>
            {/* Sidebar - Desktop */}
            <Grid item xs={12} md={3} sx={{ display: { xs: 'none', md: 'block' } }}>
              <Box sx={{ position: 'sticky', top: 100 }}>
                {/* Categories */}
                <Paper sx={{ p: 2, mb: 3, borderRadius: 2, border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea' }}>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                    Resource Types
                  </Typography>
                  <List dense sx={{ mb: 0 }}>
                    {resourceCategories.map((category) => (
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
                          }}
                          sx={{
                            borderRadius: 1,
                            py: 1,
                            '&.Mui-selected': {
                              backgroundColor: theme.palette.mode === 'dark' 
                                ? alpha(theme.palette.primary.main, 0.2)
                                : alpha(theme.palette.primary.main, 0.1),
                              '&:hover': {
                                backgroundColor: theme.palette.mode === 'dark' 
                                  ? alpha(theme.palette.primary.main, 0.3)
                                  : alpha(theme.palette.primary.main, 0.2),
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

                {/* Filters */}
                <Paper sx={{ p: 2, mb: 3, borderRadius: 2, border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Filters
                    </Typography>
                    {/* Only show reset button if there are active filters */}
                    {(filterOptions.formats.length > 0 || filterOptions.topics.length > 0 || 
                      filterOptions.audiences.length > 0 || filterOptions.accessibility.length > 0) && (
                      <Button size="small" onClick={handleResetFilters}>
                        Reset
                      </Button>
                    )}
                  </Box>
                  
                  <Divider sx={{ my: 1.5 }} />
                  
                  <Accordion elevation={0} defaultExpanded sx={{ backgroundColor: 'transparent' }}>
                  <AccordionSummary 
                      expandIcon={<ExpandMoreIcon />}
                      sx={{ px: 0 }}
                    >
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        Format
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ p: 0 }}>
                      <FormGroup>
                        {resourceFormats.map((format) => (
                          <FormControlLabel
                            key={format.id}
                            control={
                              <Checkbox 
                                size="small"
                                checked={filterOptions.formats.includes(format.id)} 
                                onChange={() => handleFormatFilterChange(format.id)}
                              />
                            }
                            label={
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                {format.icon}
                                <Typography variant="body2" sx={{ ml: 1 }}>
                                  {format.label}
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
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        Topics
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ p: 0 }}>
                      <FormGroup>
                        {topics.map((topic) => (
                          <FormControlLabel
                            key={topic.id}
                            control={
                              <Checkbox 
                                size="small"
                                checked={filterOptions.topics.includes(topic.id)} 
                                onChange={() => handleTopicFilterChange(topic.id)}
                              />
                            }
                            label={
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                {topic.icon}
                                <Typography variant="body2" sx={{ ml: 1 }}>
                                  {topic.label}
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
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        Audience
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ p: 0 }}>
                      <FormGroup>
                        {audiences.map((audience) => (
                          <FormControlLabel
                            key={audience.id}
                            control={
                              <Checkbox 
                                size="small"
                                checked={filterOptions.audiences.includes(audience.id)} 
                                onChange={() => handleAudienceFilterChange(audience.id)}
                              />
                            }
                            label={
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                {audience.icon}
                                <Typography variant="body2" sx={{ ml: 1 }}>
                                  {audience.label}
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
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        Accessibility Features
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ p: 0 }}>
                      <FormGroup>
                        {accessibilityFeatures.map((feature) => (
                          <FormControlLabel
                            key={feature.id}
                            control={
                              <Checkbox 
                                size="small"
                                checked={filterOptions.accessibility.includes(feature.id)} 
                                onChange={() => handleAccessibilityFilterChange(feature.id)}
                              />
                            }
                            label={
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                {feature.icon}
                                <Typography variant="body2" sx={{ ml: 1 }}>
                                  {feature.label}
                                </Typography>
                              </Box>
                            }
                          />
                        ))}
                      </FormGroup>
                    </AccordionDetails>
                  </Accordion>
                </Paper>
                
                {/* Request resource box */}
                <Paper 
                  sx={{ 
                    p: 3, 
                    borderRadius: 2,
                    border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea',
                    textAlign: 'center'
                  }}
                >
                  <Box 
                    sx={{
                      width: 60,
                      height: 60,
                      borderRadius: '50%',
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      color: theme.palette.primary.main,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 16px auto'
                    }}
                  >
                    <MenuBookIcon sx={{ fontSize: 30 }} />
                  </Box>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                    Can't find what you need?
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    Request a specific resource or suggest a topic that you'd like us to cover in future materials.
                  </Typography>
                  <Button 
                    variant="outlined" 
                    fullWidth
                    onClick={() => setRequestFormOpen(true)}
                  >
                    Request a Resource
                  </Button>
                </Paper>
              </Box>
            </Grid>
            
            {/* Main resources content */}
            <Grid item xs={12} md={9}>
              {/* Controls */}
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
                  border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography variant="body1" sx={{ mr: 1 }}>
                    {filteredResources.length} resources
                  </Typography>
                  
                  {/* Mobile filter button */}
                  <Box sx={{ display: { xs: 'block', md: 'none' } }}>
                    <Button 
                      size="small" 
                      startIcon={<FilterAltIcon />}
                      onClick={() => setFilterDrawerOpen(true)}
                      variant="outlined"
                      sx={{ mr: 1 }}
                    >
                      Filters
                    </Button>
                  </Box>
                  
                  {/* Only show reset button if there are active filters */}
                  {(filterOptions.formats.length > 0 || filterOptions.topics.length > 0 || 
                    filterOptions.audiences.length > 0 || filterOptions.accessibility.length > 0 || 
                    searchQuery) && (
                    <Button 
                      size="small" 
                      onClick={handleResetFilters}
                    >
                      Clear Filters
                    </Button>
                  )}
                </Box>
                
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {/* View type toggle */}
                  <ButtonGroup size="small" sx={{ mr: 1 }}>
                    <Button
                      variant={viewType === 'grid' ? 'contained' : 'outlined'}
                      onClick={() => setViewType('grid')}
                    >
                      <AppsIcon fontSize="small" />
                    </Button>
                    <Button
                      variant={viewType === 'list' ? 'contained' : 'outlined'}
                      onClick={() => setViewType('list')}
                    >
                      <ViewListIcon fontSize="small" />
                    </Button>
                  </ButtonGroup>
                  
                  {/* Sort button */}
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<SortIcon />}
                    onClick={(e) => setSortAnchorEl(e.currentTarget)}
                  >
                    {sortOption === 'recent' && 'Recent'}
                    {sortOption === 'popular' && 'Popular'}
                    {sortOption === 'downloads' && 'Downloads'}
                    {sortOption === 'rating' && 'Rating'}
                    {sortOption === 'title' && 'Title'}
                  </Button>
                </Box>
              </Paper>
              
              {/* Active filters display */}
              {(filterOptions.formats.length > 0 || filterOptions.topics.length > 0 || 
                filterOptions.audiences.length > 0 || filterOptions.accessibility.length > 0 || 
                searchQuery) && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3, alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Active filters:
                  </Typography>
                  
                  {searchQuery && (
                    <Chip 
                      size="small"
                      label={`Search: ${searchQuery}`}
                      onDelete={() => setSearchQuery('')}
                    />
                  )}
                  
                  {filterOptions.formats.map(format => (
                    <Chip
                      key={format}
                      size="small"
                      icon={resourceFormats.find(f => f.id === format)?.icon}
                      label={resourceFormats.find(f => f.id === format)?.label}
                      onDelete={() => handleFormatFilterChange(format)}
                    />
                  ))}
                  
                  {filterOptions.topics.map(topic => (
                    <Chip
                      key={topic}
                      size="small"
                      icon={topics.find(t => t.id === topic)?.icon}
                      label={topics.find(t => t.id === topic)?.label}
                      onDelete={() => handleTopicFilterChange(topic)}
                    />
                  ))}
                  
                  {filterOptions.audiences.map(audience => (
                    <Chip
                      key={audience}
                      size="small"
                      icon={audiences.find(a => a.id === audience)?.icon}
                      label={audiences.find(a => a.id === audience)?.label}
                      onDelete={() => handleAudienceFilterChange(audience)}
                    />
                  ))}
                  
                  {filterOptions.accessibility.map(feature => (
                    <Chip
                      key={feature}
                      size="small"
                      icon={accessibilityFeatures.find(f => f.id === feature)?.icon}
                      label={accessibilityFeatures.find(f => f.id === feature)?.label}
                      onDelete={() => handleAccessibilityFilterChange(feature)}
                    />
                  ))}
                </Box>
              )}
              
              {/* Resources display - Grid view */}
              {viewType === 'grid' && paginatedResources.length > 0 && (
                <Grid container spacing={3}>
                  {paginatedResources.map((resource) => (
                    <Grid item xs={12} sm={6} md={4} key={resource.id}>
                      <Fade in={true} timeout={300}>
                        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                          <CardActionArea onClick={() => handleResourceClick(resource)}>
                            <CardMedia
                              component="img"
                              height="160"
                              image={resource.image}
                              alt={resource.title}
                            />
                            {resource.format === 'video' && (
                              <Box 
                                sx={{ 
                                  position: 'absolute',
                                  top: 0,
                                  left: 0,
                                  width: '100%',
                                  height: 160,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  backgroundColor: 'rgba(0, 0, 0, 0.4)',
                                  opacity: 0,
                                  transition: 'opacity 0.2s',
                                  '&:hover': {
                                    opacity: 1
                                  }
                                }}
                              >
                                <IconButton
                                  sx={{ 
                                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                    color: 'white',
                                    '&:hover': {
                                      backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                    }
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleVideoPlay(resource.videoUrl);
                                  }}
                                >
                                  <PlayArrowIcon sx={{ fontSize: 40 }} />
                                </IconButton>
                              </Box>
                            )}
                            <Box 
                              sx={{ 
                                position: 'absolute', 
                                top: 12, 
                                left: 12, 
                                display: 'flex',
                                gap: 1
                              }}
                            >
                              {resource.new && (
                                <Chip
                                  label="New"
                                  size="small"
                                  color="primary"
                                  sx={{ height: 24 }}
                                />
                              )}
                            </Box>
                            <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                              <Box sx={{ mb: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <Chip
                                  label={resourceCategories.find(c => c.id === resource.category)?.label || resource.category}
                                  size="small"
                                  sx={{ 
                                    height: 24,
                                    backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                    color: theme.palette.primary.main,
                                    textTransform: 'capitalize'
                                  }}
                                />
                                
                                <Chip
                                  icon={resourceFormats.find(f => f.id === resource.format)?.icon}
                                  label={resourceFormats.find(f => f.id === resource.format)?.label || resource.format}
                                  size="small"
                                  variant="outlined"
                                  sx={{ 
                                    height: 24,
                                    textTransform: 'capitalize'
                                  }}
                                />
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
                                  WebkitBoxOrient: 'vertical',
                                  minHeight: 48
                                }}
                              >
                                {resource.title}
                              </Typography>
                              
                              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <Avatar 
                                  src={resource.author.avatar} 
                                  alt={resource.author.name}
                                  sx={{ width: 24, height: 24, mr: 1 }}
                                />
                                <Typography variant="caption" color="text.secondary">
                                  {resource.author.name}
                                  {resource.author.verified && (
                                    <VerifiedIcon 
                                      sx={{ 
                                        fontSize: 12, 
                                        ml: 0.5, 
                                        color: 'primary.main' 
                                      }}
                                    />
                                  )}
                                </Typography>
                              </Box>
                              
                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                                {resource.topics.slice(0, 2).map((topic) => (
                                  <Chip
                                    key={topic}
                                    label={topics.find(t => t.id === topic)?.label}
                                    size="small"
                                    variant="outlined"
                                    sx={{ 
                                      height: 20, 
                                      fontSize: '0.7rem'
                                    }}
                                  />
                                ))}
                                {resource.topics.length > 2 && (
                                  <Chip
                                    label={`+${resource.topics.length - 2}`}
                                    size="small"
                                    variant="outlined"
                                    sx={{ 
                                      height: 20, 
                                      fontSize: '0.7rem'
                                    }}
                                  />
                                )}
                              </Box>
                            </CardContent>
                          </CardActionArea>
                          <Divider />
                          <CardActions sx={{ p: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Rating 
                                value={resource.rating} 
                                precision={0.1} 
                                size="small" 
                                readOnly 
                              />
                              <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                ({resource.reviewCount})
                              </Typography>
                            </Box>
                            <Box sx={{ ml: 'auto', display: 'flex', gap: 0.5 }}>
                              <Tooltip title="Save">
                                <IconButton 
                                  size="small"
                                  color={bookmarks.includes(resource.id) ? 'primary' : 'default'}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleBookmarkToggle(resource.id);
                                  }}
                                >
                                  {bookmarks.includes(resource.id) ? <BookmarkIcon fontSize="small" /> : <BookmarkBorderIcon fontSize="small" />}
                                </IconButton>
                              </Tooltip>
                              
                              {resource.downloadUrl && (
                                <Tooltip title="Download">
                                  <IconButton 
                                    size="small"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDownload(resource);
                                    }}
                                  >
                                    <GetAppIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              )}
                            </Box>
                          </CardActions>
                        </Card>
                      </Fade>
                    </Grid>
                  ))}
                </Grid>
              )}
              
              {/* Resources display - List view */}
              {viewType === 'list' && paginatedResources.length > 0 && (
                <TableContainer component={Paper} sx={{ border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea' }}>
                  <Table sx={{ minWidth: 650 }} aria-label="resources table">
                    <TableHead>
                      <TableRow>
                        <TableCell>Resource</TableCell>
                        <TableCell>Format</TableCell>
                        <TableCell>Author</TableCell>
                        <TableCell>Date</TableCell>
                        <TableCell align="right">Rating</TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {paginatedResources.map((resource) => (
                        <TableRow
                          key={resource.id}
                          sx={{ 
                            '&:last-child td, &:last-child th': { border: 0 },
                            cursor: 'pointer',
                            '&:hover': {
                              backgroundColor: theme.palette.mode === 'dark' 
                                ? alpha(theme.palette.primary.main, 0.1)
                                : alpha(theme.palette.primary.main, 0.05)
                            }
                          }}
                          onClick={() => handleResourceClick(resource)}
                        >
                          <TableCell component="th" scope="row">
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Box
                                component="img"
                                src={resource.image}
                                alt={resource.title}
                                sx={{
                                  width: 60,
                                  height: 40,
                                  borderRadius: 1,
                                  objectFit: 'cover',
                                  mr: 2
                                }}
                              />
                              <Box>
                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                  {resource.title}
                                  {resource.new && (
                                    <Chip
                                      label="New"
                                      size="small"
                                      color="primary"
                                      sx={{ ml: 1, height: 20, fontSize: '0.7rem' }}
                                    />
                                  )}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {resourceCategories.find(c => c.id === resource.category)?.label}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip
                              icon={resourceFormats.find(f => f.id === resource.format)?.icon}
                              label={resourceFormats.find(f => f.id === resource.format)?.label}
                              size="small"
                              variant="outlined"
                              sx={{ height: 24 }}
                            />
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Avatar 
                                src={resource.author.avatar} 
                                alt={resource.author.name}
                                sx={{ width: 24, height: 24, mr: 1 }}
                              />
                              <Typography variant="caption">
                                {resource.author.name}
                                {resource.author.verified && (
                                  <VerifiedIcon 
                                    sx={{ 
                                      fontSize: 12, 
                                      ml: 0.5, 
                                      color: 'primary.main' 
                                    }}
                                  />
                                )}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption">
                              {new Date(resource.dateAdded).toLocaleDateString('en-US', 
                                { year: 'numeric', month: 'short', day: 'numeric' }
                              )}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                              <Rating 
                                value={resource.rating} 
                                precision={0.1} 
                                size="small" 
                                readOnly 
                              />
                              <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                ({resource.reviewCount})
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell align="right">
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                              <IconButton 
                                size="small"
                                color={bookmarks.includes(resource.id) ? 'primary' : 'default'}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleBookmarkToggle(resource.id);
                                }}
                              >
                                {bookmarks.includes(resource.id) ? <BookmarkIcon fontSize="small" /> : <BookmarkBorderIcon fontSize="small" />}
                              </IconButton>
                              
                              {resource.downloadUrl && (
                                <IconButton 
                                  size="small"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDownload(resource);
                                  }}
                                >
                                  <GetAppIcon fontSize="small" />
                                </IconButton>
                              )}
                              
                              <IconButton
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleResourceClick(resource);
                                }}
                              >
                                <LaunchIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
              
              {/* Empty state */}
              {paginatedResources.length === 0 && (
                <Paper 
                  sx={{ 
                    p: 4, 
                    textAlign: 'center',
                    borderRadius: 2,
                    border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea'
                  }}
                >
                  <MenuBookIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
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

        {/* Recently Added Resources */}
        <Box sx={{ bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.background.paper, 0.5) : alpha(theme.palette.grey[100], 0.5), py: 6 }}>
          <Container maxWidth="lg">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h4" sx={{ fontWeight: 600 }}>
                Recently Added
              </Typography>
              <Button 
                variant="outlined" 
                endIcon={<ArrowForwardIcon />}
                onClick={() => {
                  setSortOption('recent');
                  setCurrentTab('all');
                  handleResetFilters();
                }}
              >
                View All
              </Button>
            </Box>
            <Grid container spacing={3}>
              {resourcesData
                .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded))
                .slice(0, 3)
                .map((resource) => (
                  <Grid item xs={12} md={4} key={resource.id}>
                    <Fade in={animateIn} timeout={300}>
                      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <CardActionArea onClick={() => handleResourceClick(resource)}>
                          <CardMedia
                            component="img"
                            height="160"
                            image={resource.image}
                            alt={resource.title}
                          />
                          <Box 
                            sx={{ 
                              position: 'absolute', 
                              top: 12, 
                              right: 12
                            }}
                          >
                            <Chip
                              label={new Date(resource.dateAdded).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              size="small"
                              sx={{ 
                                height: 24,
                                bgcolor: 'rgba(0, 0, 0, 0.6)',
                                color: 'white'
                              }}
                            />
                          </Box>
                          <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                            <Box sx={{ mb: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <Chip
                                label={resourceCategories.find(c => c.id === resource.category)?.label || resource.category}
                                size="small"
                                sx={{ 
                                  height: 24,
                                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                  color: theme.palette.primary.main,
                                  textTransform: 'capitalize'
                                }}
                              />
                              
                              <Chip
                                icon={resourceFormats.find(f => f.id === resource.format)?.icon}
                                label={resourceFormats.find(f => f.id === resource.format)?.label || resource.format}
                                size="small"
                                variant="outlined"
                                sx={{ 
                                  height: 24,
                                  textTransform: 'capitalize'
                                }}
                              />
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
                                WebkitBoxOrient: 'vertical',
                                minHeight: 48
                              }}
                            >
                              {resource.title}
                            </Typography>
                            
                            <Typography 
                              variant="body2" 
                              color="text.secondary"
                              sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                mb: 1,
                                minHeight: 40
                              }}
                            >
                              {resource.description.split(' ').slice(0, 20).join(' ')}...
                            </Typography>
                          </CardContent>
                        </CardActionArea>
                        <Divider />
                        <CardActions sx={{ p: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <VisibilityIcon fontSize="small" sx={{ color: 'text.secondary', mr: 0.5 }} />
                            <Typography variant="caption" color="text.secondary">
                              {resource.views}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', ml: 2 }}>
                            <GetAppIcon fontSize="small" sx={{ color: 'text.secondary', mr: 0.5 }} />
                            <Typography variant="caption" color="text.secondary">
                              {resource.downloads}
                            </Typography>
                          </Box>
                          <Box sx={{ ml: 'auto', display: 'flex', gap: 0.5 }}>
                            <IconButton 
                              size="small"
                              color={bookmarks.includes(resource.id) ? 'primary' : 'default'}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleBookmarkToggle(resource.id);
                              }}
                            >
                              {bookmarks.includes(resource.id) ? <BookmarkIcon fontSize="small" /> : <BookmarkBorderIcon fontSize="small" />}
                            </IconButton>
                            <IconButton 
                              size="small"
                              onClick={() => handleResourceClick(resource)}
                            >
                              <LaunchIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        </CardActions>
                      </Card>
                    </Fade>
                  </Grid>
                ))}
            </Grid>
          </Container>
        </Box>

        {/* Popular topics section */}
        <Container maxWidth="lg" sx={{ py: 6 }}>
          <Typography variant="h4" align="center" gutterBottom sx={{ mb: 5, fontWeight: 600 }}>
            Explore by Topic
          </Typography>
          
          <Grid container spacing={4}>
            {topics.map((topic) => (
              <Grid item xs={12} sm={6} md={4} lg={2.4} key={topic.id}>
                <Grow in={animateIn} timeout={800 + topics.indexOf(topic) * 200}>
                  <Paper
                    sx={{
                      p: 3,
                      textAlign: 'center',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      cursor: 'pointer',
                      border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: theme.palette.mode === 'dark' 
                          ? '0 12px 20px -10px rgba(0,0,0,0.3)'
                          : '0 12px 20px -10px rgba(0,0,0,0.1)',
                        transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
                      }
                    }}
                    onClick={() => {
                      handleTopicFilterChange(topic.id);
                      setCurrentTab('all');
                    }}
                  >
                    <Box
                      sx={{
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        color: theme.palette.primary.main,
                        width: 60,
                        height: 60,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 16px auto'
                      }}
                    >
                      {React.cloneElement(topic.icon, { sx: { fontSize: 30 } })}
                    </Box>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      {topic.label}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {resourcesData.filter(resource => resource.topics.includes(topic.id)).length} resources
                    </Typography>
                    <Button
                      variant="outlined"
                      size="small"
                      endIcon={<ArrowForwardIcon />}
                      sx={{ mt: 'auto' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTopicFilterChange(topic.id);
                        setCurrentTab('all');
                      }}
                    >
                      Browse
                    </Button>
                  </Paper>
                </Grow>
              </Grid>
            ))}
          </Grid>
        </Container>

        {/* Newsletter signup */}
        <Box sx={{ bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.primary.main, 0.1) : alpha(theme.palette.primary.main, 0.05), py: 6 }}>
          <Container maxWidth="md">
            <Paper 
              sx={{ 
                p: 4, 
                textAlign: 'center',
                borderRadius: 2,
                border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea',
                boxShadow: theme.palette.mode === 'dark' ? '0 8px 20px rgba(0,0,0,0.2)' : '0 8px 20px rgba(0,0,0,0.05)'
              }}
            >
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Stay Updated with New Resources
              </Typography>
              <Typography variant="body1" paragraph sx={{ mb: 3 }}>
                Subscribe to our newsletter to receive notifications when new educational resources are added to our library.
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
        </Box>
        
        {/* Chat support button */}
        <Box sx={{ position: 'fixed', bottom: 20, right: 20 }}>
          <Tooltip title="Need help finding resources?" placement="left">
            <Fab color="primary" aria-label="chat">
              <ChatIcon />
            </Fab>
          </Tooltip>
        </Box>

        {/* Filter drawer (mobile) */}
        <Drawer
          anchor="left"
          open={filterDrawerOpen}
          onClose={() => setFilterDrawerOpen(false)}
          sx={{
            '& .MuiDrawer-paper': {
              width: { xs: '85%', sm: 360 },
            },
          }}
        >
          <Box sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Filters
              </Typography>
              <IconButton onClick={() => setFilterDrawerOpen(false)}>
                <CloseIcon />
              </IconButton>
            </Box>
            
            <Divider sx={{ mb: 2 }} />
            
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
              Resource Type
            </Typography>
            <List dense>
              {resourceCategories.map((category) => (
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
                      setFilterDrawerOpen(false);
                    }}
                    sx={{
                      borderRadius: 1,
                      py: 1,
                      '&.Mui-selected': {
                        backgroundColor: theme.palette.mode === 'dark' 
                          ? alpha(theme.palette.primary.main, 0.2)
                          : alpha(theme.palette.primary.main, 0.1),
                        '&:hover': {
                          backgroundColor: theme.palette.mode === 'dark' 
                            ? alpha(theme.palette.primary.main, 0.3)
                            : alpha(theme.palette.primary.main, 0.2),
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
            
            <Divider sx={{ my: 2 }} />
            
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
              Format
            </Typography>
            <FormGroup sx={{ ml: 2, mb: 2 }}>
              {resourceFormats.map((format) => (
                <FormControlLabel
                  key={format.id}
                  control={
                    <Checkbox 
                      size="small"
                      checked={filterOptions.formats.includes(format.id)} 
                      onChange={() => handleFormatFilterChange(format.id)}
                    />
                  }
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {format.icon}
                      <Typography variant="body2" sx={{ ml: 1 }}>
                        {format.label}
                      </Typography>
                    </Box>
                  }
                />
              ))}
            </FormGroup>
            
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
              Topics
            </Typography>
            <FormGroup sx={{ ml: 2, mb: 2 }}>
              {topics.map((topic) => (
                <FormControlLabel
                  key={topic.id}
                  control={
                    <Checkbox 
                      size="small"
                      checked={filterOptions.topics.includes(topic.id)} 
                      onChange={() => handleTopicFilterChange(topic.id)}
                    />
                  }
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {topic.icon}
                      <Typography variant="body2" sx={{ ml: 1 }}>
                        {topic.label}
                      </Typography>
                    </Box>
                  }
                />
              ))}
            </FormGroup>
            
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
              Audience
            </Typography>
            <FormGroup sx={{ ml: 2, mb: 2 }}>
              {audiences.map((audience) => (
                <FormControlLabel
                  key={audience.id}
                  control={
                    <Checkbox 
                      size="small"
                      checked={filterOptions.audiences.includes(audience.id)} 
                      onChange={() => handleAudienceFilterChange(audience.id)}
                    />
                  }
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {audience.icon}
                      <Typography variant="body2" sx={{ ml: 1 }}>
                        {audience.label}
                      </Typography>
                    </Box>
                  }
                />
              ))}
            </FormGroup>
            
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
              Accessibility Features
            </Typography>
            <FormGroup sx={{ ml: 2, mb: 3 }}>
              {accessibilityFeatures.map((feature) => (
                <FormControlLabel
                  key={feature.id}
                  control={
                    <Checkbox 
                      size="small"
                      checked={filterOptions.accessibility.includes(feature.id)} 
                      onChange={() => handleAccessibilityFilterChange(feature.id)}
                    />
                  }
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {feature.icon}
                      <Typography variant="body2" sx={{ ml: 1 }}>
                        {feature.label}
                      </Typography>
                    </Box>
                  }
                />
              ))}
            </FormGroup>
            
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <Button
                variant="outlined"
                fullWidth
                onClick={handleResetFilters}
              >
                Reset Filters
              </Button>
              <Button
                variant="contained"
                fullWidth
                onClick={() => setFilterDrawerOpen(false)}
              >
                Apply Filters
              </Button>
            </Box>
          </Box>
        </Drawer>

        {/* Resource detail dialog */}
        <Dialog
          open={resourceDialogOpen}
          onClose={() => setResourceDialogOpen(false)}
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
                      sx={{ 
                        position: 'relative',
                        height: '100%',
                        minHeight: { xs: 200, md: '100%' }
                      }}
                    >
                      <Box 
                        component="img"
                        src={selectedResource.image}
                        alt={selectedResource.title}
                        sx={{ 
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }}
                      />
                      {selectedResource.format === 'video' && (
                        <Box 
                          sx={{ 
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: 'rgba(0, 0, 0, 0.5)'
                          }}
                        >
                          <IconButton
                            sx={{ 
                              backgroundColor: 'rgba(0, 0, 0, 0.6)',
                              color: 'white',
                              '&:hover': {
                                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                              }
                            }}
                            onClick={() => handleVideoPlay(selectedResource.videoUrl)}
                          >
                            <PlayArrowIcon sx={{ fontSize: 60 }} />
                          </IconButton>
                        </Box>
                      )}
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Box sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          <Chip
                            label={resourceCategories.find(c => c.id === selectedResource.category)?.label || selectedResource.category}
                            size="small"
                            sx={{ 
                              height: 24,
                              backgroundColor: alpha(theme.palette.primary.main, 0.1),
                              color: theme.palette.primary.main,
                              textTransform: 'capitalize'
                            }}
                          />
                          
                          <Chip
                            icon={resourceFormats.find(f => f.id === selectedResource.format)?.icon}
                            label={resourceFormats.find(f => f.id === selectedResource.format)?.label || selectedResource.format}
                            size="small"
                            variant="outlined"
                            sx={{ 
                              height: 24,
                              textTransform: 'capitalize'
                            }}
                          />
                          
                          {selectedResource.new && (
                            <Chip
                              label="New"
                              size="small"
                              color="primary"
                              sx={{ height: 24 }}
                            />
                          )}
                        </Box>
                        <IconButton onClick={() => setResourceDialogOpen(false)}>
                          <CloseIcon />
                        </IconButton>
                      </Box>
                      
                      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mt: 1 }}>
                        {selectedResource.title}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Avatar 
                          src={selectedResource.author.avatar} 
                          alt={selectedResource.author.name}
                          sx={{ width: 32, height: 32, mr: 1 }}
                        />
                        <Box>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                              {selectedResource.author.name}
                            </Typography>
                            {selectedResource.author.verified && (
                              <VerifiedIcon 
                                sx={{ 
                                  fontSize: 16, 
                                  ml: 0.5, 
                                  color: 'primary.main' 
                                }}
                              />
                            )}
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            {selectedResource.author.organization}
                          </Typography>
                        </Box>
                      </Box>
                      
                      <Typography variant="body1" paragraph>
                        {selectedResource.description}
                      </Typography>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                            Details
                          </Typography>
                          <List dense disablePadding>
                            <ListItem disablePadding sx={{ py: 0.5 }}>
                              <ListItemIcon sx={{ minWidth: 40 }}>
                                <DateRangeIcon fontSize="small" />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Date Added" 
                                secondary={new Date(selectedResource.dateAdded).toLocaleDateString('en-US', 
                                  { year: 'numeric', month: 'long', day: 'numeric' }
                                )}
                                primaryTypographyProps={{ variant: 'body2' }}
                                secondaryTypographyProps={{ variant: 'body2' }}
                              />
                            </ListItem>
                            
                            <ListItem disablePadding sx={{ py: 0.5 }}>
                              <ListItemIcon sx={{ minWidth: 40 }}>
                                <DateRangeIcon fontSize="small" />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Last Updated" 
                                secondary={new Date(selectedResource.lastUpdated).toLocaleDateString('en-US', 
                                  { year: 'numeric', month: 'long', day: 'numeric' }
                                )}
                                primaryTypographyProps={{ variant: 'body2' }}
                                secondaryTypographyProps={{ variant: 'body2' }}
                              />
                            </ListItem>
                            
                            {selectedResource.fileSize && (
                              <ListItem disablePadding sx={{ py: 0.5 }}>
                                <ListItemIcon sx={{ minWidth: 40 }}>
                                  <InsertDriveFileIcon fontSize="small" />
                                </ListItemIcon>
                                <ListItemText 
                                  primary="File Size" 
                                  secondary={selectedResource.fileSize}
                                  primaryTypographyProps={{ variant: 'body2' }}
                                  secondaryTypographyProps={{ variant: 'body2' }}
                                />
                              </ListItem>
                            )}
                            
                            {selectedResource.pages && (
                              <ListItem disablePadding sx={{ py: 0.5 }}>
                                <ListItemIcon sx={{ minWidth: 40 }}>
                                  <MenuBookIcon fontSize="small" />
                                </ListItemIcon>
                                <ListItemText 
                                  primary="Pages" 
                                  secondary={selectedResource.pages}
                                  primaryTypographyProps={{ variant: 'body2' }}
                                  secondaryTypographyProps={{ variant: 'body2' }}
                                />
                              </ListItem>
                            )}
                            
                            {selectedResource.duration && (
                              <ListItem disablePadding sx={{ py: 0.5 }}>
                                <ListItemIcon sx={{ minWidth: 40 }}>
                                  <VideocamIcon fontSize="small" />
                                </ListItemIcon>
                                <ListItemText 
                                  primary="Duration" 
                                  secondary={selectedResource.duration}
                                  primaryTypographyProps={{ variant: 'body2' }}
                                  secondaryTypographyProps={{ variant: 'body2' }}
                                />
                              </ListItem>
                            )}
                          </List>
                        </Grid>
                        
                        <Grid item xs={12} sm={6}>
                          <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                            Topics
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                            {selectedResource.topics.map((topic) => (
                              <Chip
                                key={topic}
                                label={topics.find(t => t.id === topic)?.label}
                                size="small"
                                icon={topics.find(t => t.id === topic)?.icon}
                              />
                            ))}
                          </Box>
                          
                          <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600, mt: 2 }}>
                            Target Audience
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                            {selectedResource.audiences.map((audience) => (
                              <Chip
                                key={audience}
                                label={audiences.find(a => a.id === audience)?.label}
                                size="small"
                                icon={audiences.find(a => a.id === audience)?.icon}
                                variant="outlined"
                              />
                            ))}
                          </Box>
                          
                          <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600, mt: 2 }}>
                            Accessibility Features
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {selectedResource.accessibility.map((feature) => (
                              <Chip
                                key={feature}
                                label={accessibilityFeatures.find(f => f.id === feature)?.label}
                                size="small"
                                icon={accessibilityFeatures.find(f => f.id === feature)?.icon}
                                variant="outlined"
                              />
                            ))}
                          </Box>
                        </Grid>
                      </Grid>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                        Available Languages
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
                        {selectedResource.languages.map((language) => (
                          <Chip
                            key={language}
                            label={language}
                            size="small"
                            icon={<LanguageIcon fontSize="small" />}
                            variant="outlined"
                          />
                        ))}
                      </Box>
                      
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                        {selectedResource.url && (
                          <Button 
                            variant="outlined"
                            startIcon={<LinkIcon />}
                            href={selectedResource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View Resource
                          </Button>
                        )}
                        
                        {selectedResource.downloadUrl && (
                          <Button
                            variant="contained"
                            startIcon={<CloudDownloadIcon />}
                            onClick={() => handleDownload(selectedResource)}
                          >
                            Download
                          </Button>
                        )}
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ px: 3, py: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mr: 'auto' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
                    <VisibilityIcon fontSize="small" sx={{ color: 'text.secondary', mr: 0.5 }} />
                    <Typography variant="body2" color="text.secondary">
                      {selectedResource.views} views
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <GetAppIcon fontSize="small" sx={{ color: 'text.secondary', mr: 0.5 }} />
                    <Typography variant="body2" color="text.secondary">
                      {selectedResource.downloads} downloads
                    </Typography>
                  </Box>
                </Box>
                <Button 
                  startIcon={bookmarks.includes(selectedResource.id) ? <BookmarkIcon /> : <BookmarkBorderIcon />}
                  onClick={() => handleBookmarkToggle(selectedResource.id)}
                >
                  {bookmarks.includes(selectedResource.id) ? 'Saved' : 'Save'}
                </Button>
                <Button startIcon={<ShareIcon />}>
                  Share
                </Button>
                <Button 
                  variant="outlined"
                  onClick={() => setResourceDialogOpen(false)}
                >
                  Close
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
        
        {/* Video player dialog */}
        <Dialog
          open={videoPlayerOpen}
          onClose={() => setVideoPlayerOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              {selectedResource && selectedResource.format === 'video' && (
                <Typography variant="h6">{selectedResource.title}</Typography>
              )}
              <IconButton onClick={() => setVideoPlayerOpen(false)}>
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
        
        {/* Request resource dialog */}
        <Dialog
          open={requestFormOpen}
          onClose={() => setRequestFormOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Request a Resource
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" paragraph>
              Let us know what educational resources you need. Our team will work to develop or find materials that meet your specific requirements.
            </Typography>
            
            <TextField
              label="Resource Topic"
              fullWidth
              margin="normal"
              variant="outlined"
              size="small"
              placeholder="E.g., Accessible Math Content, Screen Reader Best Practices"
            />
            
            <TextField
              label="Description of Need"
              fullWidth
              margin="normal"
              variant="outlined"
              size="small"
              multiline
              rows={4}
              placeholder="Please describe in detail what you're looking for and how it would be used"
            />
            
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Preferred Format</InputLabel>
                  <Select label="Preferred Format">
                    {resourceFormats.map(format => (
                      <MenuItem key={format.id} value={format.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {format.icon}
                          <Typography sx={{ ml: 1 }}>{format.label}</Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Target Audience</InputLabel>
                  <Select label="Target Audience">
                    {audiences.map(audience => (
                      <MenuItem key={audience.id} value={audience.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {audience.icon}
                          <Typography sx={{ ml: 1 }}>{audience.label}</Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            
            <Box sx={{ mt: 2 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Accessibility Requirements</InputLabel>
                <Select
                  multiple
                  label="Accessibility Requirements"
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip 
                          key={value} 
                          size="small"
                          label={accessibilityFeatures.find(f => f.id === value)?.label} 
                        />
                      ))}
                    </Box>
                  )}
                >
                  {accessibilityFeatures.map(feature => (
                    <MenuItem key={feature.id} value={feature.id}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {feature.icon}
                        <Typography sx={{ ml: 1 }}>{feature.label}</Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Your Name"
                  fullWidth
                  margin="normal"
                  variant="outlined"
                  size="small"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Email"
                  fullWidth
                  margin="normal"
                  variant="outlined"
                  size="small"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRequestFormOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="contained"
              onClick={() => {
                setRequestFormOpen(false);
                setSnackbarMessage('Your resource request has been submitted. Our team will review it shortly.');
                setSnackbarOpen(true);
              }}
            >
              Submit Request
            </Button>
          </DialogActions>
        </Dialog>
        
        {/* Suggest resource dialog */}
        <Dialog
          open={suggestResourceOpen}
          onClose={() => setSuggestResourceOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Suggest a Resource
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" paragraph>
              Have a valuable educational resource to share? Submit it for our review team to consider adding to the library.
            </Typography>
            
            <TextField
              label="Resource Title"
              fullWidth
              margin="normal"
              variant="outlined"
              size="small"
            />
            
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Resource Type</InputLabel>
                  <Select label="Resource Type">
                    {resourceCategories.filter(c => c.id !== 'all').map(category => (
                      <MenuItem key={category.id} value={category.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {category.icon}
                          <Typography sx={{ ml: 1 }}>{category.label}</Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Format</InputLabel>
                  <Select label="Format">
                    {resourceFormats.map(format => (
                      <MenuItem key={format.id} value={format.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {format.icon}
                          <Typography sx={{ ml: 1 }}>{format.label}</Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            
            <TextField
              label="Resource URL"
              fullWidth
              margin="normal"
              variant="outlined"
              size="small"
              placeholder="Link to the resource"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LinkIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            
            <TextField
              label="Description"
              fullWidth
              margin="normal"
              variant="outlined"
              size="small"
              multiline
              rows={3}
              placeholder="Briefly describe the resource and its value for accessibility and inclusive education"
            />
            
            <Box sx={{ mt: 2 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Topics Covered</InputLabel>
                <Select
                  multiple
                  label="Topics Covered"
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip 
                          key={value} 
                          size="small"
                          label={topics.find(t => t.id === value)?.label} 
                        />
                      ))}
                    </Box>
                  )}
                >
                  {topics.map(topic => (
                    <MenuItem key={topic.id} value={topic.id}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {topic.icon}
                        <Typography sx={{ ml: 1 }}>{topic.label}</Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Your Name"
                  fullWidth
                  margin="normal"
                  variant="outlined"
                  size="small"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Email"
                  fullWidth
                  margin="normal"
                  variant="outlined"
                  size="small"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setSuggestResourceOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="contained"
              onClick={() => {
                setSuggestResourceOpen(false);
                setSnackbarMessage('Thank you for your suggestion! Our team will review the resource.');
                setSnackbarOpen(true);
              }}
            >
              Submit Suggestion
            </Button>
          </DialogActions>
        </Dialog>
        
        {/* Sort menu */}
        <Menu
          anchorEl={sortAnchorEl}
          open={Boolean(sortAnchorEl)}
          onClose={() => setSortAnchorEl(null)}
        >
          <MenuItem 
            selected={sortOption === 'recent'} 
            onClick={() => {
              setSortOption('recent');
              setSortAnchorEl(null);
            }}
          >
            <DateRangeIcon fontSize="small" sx={{ mr: 1 }} />
            Most Recent
          </MenuItem>
          <MenuItem 
            selected={sortOption === 'popular'} 
            onClick={() => {
              setSortOption('popular');
              setSortAnchorEl(null);
            }}
          >
            <VisibilityIcon fontSize="small" sx={{ mr: 1 }} />
            Most Viewed
          </MenuItem>
          <MenuItem 
            selected={sortOption === 'downloads'} 
            onClick={() => {
              setSortOption('downloads');
              setSortAnchorEl(null);
            }}
          >
            <GetAppIcon fontSize="small" sx={{ mr: 1 }} />
            Most Downloaded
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
            selected={sortOption === 'title'} 
            onClick={() => {
              setSortOption('title');
              setSortAnchorEl(null);
            }}
          >
            <ArrowUpwardIcon fontSize="small" sx={{ mr: 1 }} />
            Title (A-Z)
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

export default DigitalResourcesPage;