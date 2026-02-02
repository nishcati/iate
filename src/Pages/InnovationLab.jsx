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
  FormControlLabel, FormGroup, Link, Slider, Stack, Menu, MenuItem,
  LinearProgress, Backdrop, Fab, Badge, ListItemButton, ListSubheader, InputLabel, 
  Select, FormControl, 
} from '@mui/material'; 
import { ThemeProvider, createTheme, alpha } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import TranslateIcon from '@mui/icons-material/Translate';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import HomeIcon from '@mui/icons-material/Home';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import CodeIcon from '@mui/icons-material/Code';
import GroupsIcon from '@mui/icons-material/Groups';
import EventIcon from '@mui/icons-material/Event';
import PsychologyIcon from '@mui/icons-material/Psychology';
import LanguageIcon from '@mui/icons-material/Language';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ScheduleIcon from '@mui/icons-material/Schedule';
import GetAppIcon from '@mui/icons-material/GetApp';
import ShareIcon from '@mui/icons-material/Share';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import DevicesIcon from '@mui/icons-material/Devices';
import BarChartIcon from '@mui/icons-material/BarChart';
import FilterListIcon from '@mui/icons-material/FilterList';
import SortIcon from '@mui/icons-material/Sort';
import StarIcon from '@mui/icons-material/Star';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SchoolIcon from '@mui/icons-material/School';
import ChatIcon from '@mui/icons-material/Chat';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PeopleIcon from '@mui/icons-material/People';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import VerifiedIcon from '@mui/icons-material/Verified';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import LaunchIcon from '@mui/icons-material/Launch';
import ConstructionIcon from '@mui/icons-material/Construction';
import EmojiObjectsIcon from '@mui/icons-material/EmojiObjects';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import AddIcon from '@mui/icons-material/Add';
import CampaignIcon from '@mui/icons-material/Campaign';
import PersonIcon from '@mui/icons-material/Person';
import GitHub from '@mui/icons-material/GitHub';
import VisibilityIcon from '@mui/icons-material/Visibility';
import LinkIcon from '@mui/icons-material/Link';
import BuildCircleIcon from '@mui/icons-material/BuildCircle';
import BiotechIcon from '@mui/icons-material/Biotech';

const InnovationLabPage = () => {
  // State for dark/light mode toggle
  const [darkMode, setDarkMode] = useState(false);
  const [currentLang, setCurrentLang] = useState('EN');
  const [showSearch, setShowSearch] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTab, setCurrentTab] = useState('all');
  const [favorites, setFavorites] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [deviceDialogOpen, setProjectDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [challengeFilter, setChallengeFilter] = useState([]);
  const [techFilter, setTechFilter] = useState([]);
  const [statusFilter, setStatusFilter] = useState([]);
  const [sortOption, setSortOption] = useState('recent');
  const [currentPage, setCurrentPage] = useState(1);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [joinTeamDialogOpen, setJoinTeamDialogOpen] = useState(false);
  const [submitIdeaDialogOpen, setSubmitIdeaDialogOpen] = useState(false);
  const [registerEventDialogOpen, setRegisterEventDialogOpen] = useState(false);
  
  // Constants for pagination
  const ITEMS_PER_PAGE = 6;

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

  // Device categories
  const deviceCategories = [
    { id: 'all', label: 'All Devices', icon: <LightbulbIcon /> },
    { id: 'hardware', label: 'Hardware Solutions', icon: <ConstructionIcon /> },
    { id: 'software', label: 'Software Applications', icon: <CodeIcon /> },
    { id: 'research', label: 'Research Devices', icon: <BiotechIcon /> },
    { id: 'prototypes', label: 'Prototypes', icon: <BuildCircleIcon /> },
    { id: 'workshops', label: 'Workshops', icon: <GroupsIcon /> }
  ];

  // Challenge areas
  const challengeAreas = [
    { id: 'mobility', label: 'Mobility', icon: <AccessibilityNewIcon fontSize="small" /> },
    { id: 'vision', label: 'Visual Accessibility', icon: <VisibilityIcon fontSize="small" /> },
    { id: 'cognitive', label: 'Cognitive Support', icon: <PsychologyIcon fontSize="small" /> },
    { id: 'education', label: 'Educational Tools', icon: <SchoolIcon fontSize="small" /> },
    { id: 'communication', label: 'Communication', icon: <CampaignIcon fontSize="small" /> }
  ];

  // Technology categories
  const technologies = [
    { id: 'ai', label: 'AI & Machine Learning', icon: <PsychologyIcon fontSize="small" /> },
    { id: 'mobile', label: 'Mobile Applications', icon: <DevicesIcon fontSize="small" /> },
    { id: 'web', label: 'Web Accessibility', icon: <LanguageIcon fontSize="small" /> },
    { id: 'sensors', label: 'Sensors & IoT', icon: <BiotechIcon fontSize="small" /> },
    { id: '3d', label: '3D Printing', icon: <ConstructionIcon fontSize="small" /> }
  ];

  // Device statuses
  const deviceStatuses = [
    { id: 'concept', label: 'Concept', color: theme.palette.info.main },
    { id: 'inProgress', label: 'In Progress', color: theme.palette.warning.main },
    { id: 'prototype', label: 'Prototype', color: theme.palette.secondary.main },
    { id: 'completed', label: 'Completed', color: theme.palette.success.main },
    { id: 'seeking', label: 'Seeking Collaborators', color: theme.palette.primary.main }
  ];

  // Mock innovation devices
  const innovationProjects = [
    {
      id: 1,
      title: "Adaptive Game Controller",
      category: "hardware",
      shortDescription: "Customizable game controller for users with limited hand mobility, featuring modular inputs and pressure sensitivity.",
      fullDescription: "The Adaptive Game Controller is designed to make digital gaming accessible for individuals with limited hand mobility or dexterity challenges. The controller features a modular design with interchangeable input mechanisms that can be positioned according to the user's specific needs. Pressure sensitivity can be calibrated for each user, allowing for precise control with minimal physical exertion. The system integrates with all major gaming platforms through standard protocols and includes an open API for custom extensions.",
      image: "https://enabled.in/wp/wp-content/uploads/2018/05/Xbox-Adaptive-Controller-Caption-1-1600x1167.png",
      team: [
        { name: "Jamie Chen", role: "Hardware Engineer", avatar: "https://i.pravatar.cc/150?img=32" },
        { name: "Taylor Washington", role: "Accessibility Specialist", avatar: "https://i.pravatar.cc/150?img=28" },
        { name: "Alex Rodriguez", role: "Software Developer", avatar: "https://i.pravatar.cc/150?img=15" }
      ],
      challenges: ["mobility", "cognitive"],
      technologies: ["sensors", "ai"],
      status: "prototype",
      progress: 70,
      startDate: "2024-11-15",
      githubLink: "https://github.com/example/adaptive-controller",
      demoLink: "https://example.com/demo/adaptive-controller",
      featured: true,
      likes: 126,
      contributors: 5,
      updates: [
        { date: "2025-01-15", content: "Finalized the pressure sensitivity calibration algorithm." },
        { date: "2025-02-10", content: "Completed first round of user testing with 12 participants." },
        { date: "2025-03-01", content: "Redesigned modular components based on user feedback." }
      ]
    },
    {
      id: 2,
      title: "Tactile Navigation App",
      category: "software",
      shortDescription: "Mobile application that provides haptic feedback for navigation, designed for users with visual impairments.",
      fullDescription: "The Tactile Navigation App transforms how visually impaired individuals navigate their environments by leveraging haptic feedback technology. Using a smartphone's vibration capabilities, the app creates distinctive patterns that indicate directions, obstacles, and points of interest. Integration with mapping services provides real-time route calculation, while machine learning algorithms continuously improve obstacle detection from the camera feed. The app also includes audio descriptions that can be accessed through earphones, offering a multi-sensory navigation experience that adapts to the user's preferences.",
      image: "https://touch-mapper.org/images/og_image.jpg",
      team: [
        { name: "Dr. Morgan Lee", role: "Device Lead", avatar: "https://i.pravatar.cc/150?img=23" },
        { name: "Jordan Smith", role: "Mobile Developer", avatar: "https://i.pravatar.cc/150?img=42" },
        { name: "Sam Rodriguez", role: "UX Researcher", avatar: "https://i.pravatar.cc/150?img=61" }
      ],
      challenges: ["vision", "mobility"],
      technologies: ["mobile", "ai"],
      status: "inProgress",
      progress: 60,
      startDate: "2024-12-05",
      githubLink: "https://github.com/example/tactile-nav",
      demoLink: "https://example.com/demo/tactile-nav",
      featured: true,
      likes: 84,
      contributors: 7,
      updates: [
        { date: "2025-01-10", content: "Completed haptic pattern library for 15 common navigation scenarios." },
        { date: "2025-02-20", content: "Integrated with OpenStreetMap for improved accessibility information." }
      ]
    },
    {
      id: 3,
      title: "AAC Symbol Standardization Device",
      category: "research",
      shortDescription: "Research initiative to develop standardized, culturally inclusive symbols for augmentative and alternative communication devices.",
      fullDescription: "The AAC Symbol Standardization Device addresses the fragmentation and cultural limitations in current augmentative and alternative communication (AAC) symbol systems. Through collaborative research with AAC users, speech-language pathologists, and designers from diverse backgrounds, we're developing a comprehensive symbol set that is intuitive across cultures and adaptable to various cognitive abilities. Our methodology includes rigorous testing for recognition, learning curve, and emotional response. The resulting symbol library will be open-sourced with comprehensive implementation guidelines for AAC device manufacturers and app developers.",
      image: "https://resizer.myboardmaker.com/thumbnails/7BEEA2A87114B0965CBF215CD2102F0F.jpg?h=393&w=491",
      team: [
        { name: "Dr. Emily Patel", role: "Research Director", avatar: "https://i.pravatar.cc/150?img=33" },
        { name: "Marcus Johnson", role: "Linguistics Specialist", avatar: "https://i.pravatar.cc/150?img=12" },
        { name: "Olivia Chen", role: "Graphic Designer", avatar: "https://i.pravatar.cc/150?img=45" }
      ],
      challenges: ["communication", "cognitive"],
      technologies: ["ai"],
      status: "inProgress",
      progress: 40,
      startDate: "2024-10-20",
      githubLink: "https://github.com/example/aac-symbols",
      demoLink: "",
      featured: false,
      likes: 52,
      contributors: 12,
      updates: [
        { date: "2025-01-05", content: "Completed first round of symbol design for 200 core concepts." },
        { date: "2025-02-15", content: "Initiated cross-cultural testing with partner organizations in 5 countries." }
      ]
    },
    {
      id: 4,
      title: "Adaptive Learning Environment Toolkit",
      category: "software",
      shortDescription: "Open-source framework for creating educational software that dynamically adapts to diverse learning needs and abilities.",
      fullDescription: "The Adaptive Learning Environment Toolkit provides educators and developers with a comprehensive framework for creating truly inclusive digital learning experiences. At its core is an assessment engine that continuously evaluates learner interactions and adapts content presentation, complexity, and pacing accordingly. The toolkit includes modules for content simplification, multi-modal presentation options, attention support tools, and personalized scaffolding. Built on web standards, it can be integrated into existing learning management systems or used to develop standalone applications. A visual configuration interface makes adaptation parameters accessible to educators without technical expertise.",
      image: "https://pub.mdpi-res.com/applsci/applsci-10-07016/article_deploy/html/images/applsci-10-07016-g003.png?1607053450",
      team: [
        { name: "Robin Nguyen", role: "Lead Developer", avatar: "https://i.pravatar.cc/150?img=24" },
        { name: "Dr. Taylor Washington", role: "Education Researcher", avatar: "https://i.pravatar.cc/150?img=28" }
      ],
      challenges: ["education", "cognitive"],
      technologies: ["web", "ai"],
      status: "completed",
      progress: 100,
      startDate: "2024-09-15",
      completionDate: "2025-02-28",
      githubLink: "https://github.com/example/adaptive-learning-toolkit",
      demoLink: "https://example.com/demo/adaptive-learning",
      featured: true,
      likes: 187,
      contributors: 15,
      updates: [
        { date: "2024-11-10", content: "Completed core adaptation engine with 8 parameter settings." },
        { date: "2024-12-22", content: "Released beta version with documentation to testing partners." },
        { date: "2025-02-28", content: "Version 1.0 released with MIT license." }
      ]
    },
    {
      id: 5,
      title: "Sensory-Friendly Space Design Workshop",
      category: "workshops",
      shortDescription: "Hands-on workshop series teaching principles of sensory-friendly space design for schools, healthcare, and public buildings.",
      fullDescription: "The Sensory-Friendly Space Design Workshop provides architects, interior designers, educators, and facility managers with practical knowledge and tools for creating environments that accommodate sensory sensitivities. Participants engage in sensory simulation exercises to better understand diverse perceptual experiences, learn to conduct accessibility audits, and develop modification plans for existing spaces. The curriculum covers acoustic adaptations, lighting considerations, visual simplification, tactile elements, and olfactory management. Each workshop culminates in a collaborative design challenge addressing real-world spaces in the community.",
      image: "https://static.parentingspecialneeds.org/uploads/2017/03/Sensory-Wall.jpg",
      team: [
        { name: "Alex Chen", role: "Workshop Facilitator", avatar: "https://i.pravatar.cc/150?img=11" },
        { name: "Jordan Lee", role: "Environmental Psychologist", avatar: "https://i.pravatar.cc/150?img=31" }
      ],
      challenges: ["cognitive"],
      technologies: [],
      status: "seeking",
      progress: 25,
      startDate: "2025-01-20",
      githubLink: "",
      demoLink: "https://example.com/sensory-workshop",
      featured: false,
      likes: 41,
      contributors: 2,
      updates: [
        { date: "2025-01-20", content: "Curriculum framework completed and reviewed by advisory panel." },
        { date: "2025-02-15", content: "Secured first partner location for pilot workshop series." }
      ]
    },
    {
      id: 6,
      title: "Smart Cane Enhancement Module",
      category: "hardware",
      shortDescription: "Add-on device for white canes that provides environmental information through haptic feedback and audio cues.",
      fullDescription: "The Smart Cane Enhancement Module transforms traditional white canes into intelligent navigation tools without altering their familiar form and function. The lightweight attachment uses ultrasonic sensors to detect obstacles at head height, cameras with computer vision for environmental analysis, and GPS for location awareness. Information is conveyed through subtle haptic patterns in the handle and optional audio feedback via Bluetooth earphones. The system identifies common urban features such as crosswalks, stairs, and doorways, providing relevant guidance. A companion smartphone app allows for personalization of feedback types and intensities based on user preference and environmental conditions.",
      image: "https://www.techeblog.com/wp-content/uploads/2023/05/wewalk-smart-cane-google-maps.jpg",
      team: [
        { name: "Thomas Rodriguez", role: "Product Designer", avatar: "https://i.pravatar.cc/150?img=21" },
        { name: "Dr. Sarah Williams", role: "Electronics Engineer", avatar: "https://i.pravatar.cc/150?img=26" },
        { name: "Jamie Taylor", role: "Software Developer", avatar: "https://i.pravatar.cc/150?img=18" }
      ],
      challenges: ["mobility", "vision"],
      technologies: ["sensors", "ai", "mobile"],
      status: "prototype",
      progress: 65,
      startDate: "2024-08-10",
      githubLink: "https://github.com/example/smart-cane",
      demoLink: "",
      featured: false,
      likes: 108,
      contributors: 6,
      updates: [
        { date: "2024-10-05", content: "Completed miniaturization of sensor array to reduce weight by 40%." },
        { date: "2024-12-12", content: "Improved object detection algorithm accuracy to 94% in outdoor environments." },
        { date: "2025-02-05", content: "Initiated field testing with 15 participants from local vision impairment community." }
      ]
    },
    {
      id: 7,
      title: "Accessible Makerspace Blueprint",
      category: "research",
      shortDescription: "Comprehensive guidelines and specifications for creating fully accessible makerspaces and fabrication labs.",
      fullDescription: "The Accessible Makerspace Blueprint provides a detailed framework for establishing creative spaces that are truly accessible to makers of all abilities. Beyond basic physical accessibility, this research device addresses the adaptation of tools, workspaces, and instructional methods to accommodate diverse needs. The blueprint includes specifications for adjustable-height workstations, tool modifications, alternative input methods for digital fabrication equipment, and multi-modal instruction approaches. The accompanying implementation guide offers phased approaches for retrofitting existing spaces or designing new facilities, with emphasis on solutions at various budget levels. Case studies document successful applications in schools, libraries, and community centers.",
      image: "https://mspdesign.com/wp-content/uploads/2017/07/ideas-makerspace-plan.jpg",
      team: [
        { name: "Casey Johnson", role: "Accessibility Specialist", avatar: "https://i.pravatar.cc/150?img=14" },
        { name: "Morgan Smith", role: "Architect", avatar: "https://i.pravatar.cc/150?img=29" }
      ],
      challenges: ["education", "mobility"],
      technologies: ["3d"],
      status: "completed",
      progress: 100,
      startDate: "2024-06-15",
      completionDate: "2025-01-30",
      githubLink: "https://github.com/example/accessible-makerspace",
      demoLink: "https://example.com/accessible-makerspace",
      featured: false,
      likes: 93,
      contributors: 8,
      updates: [
        { date: "2024-09-20", content: "Completed survey of 35 makerspaces to identify common accessibility barriers." },
        { date: "2024-11-15", content: "Finalized tool adaptation specifications with input from occupational therapists." },
        { date: "2025-01-30", content: "Published complete blueprint documentation and launched online resource hub." }
      ]
    },
    {
      id: 8,
      title: "Cognitive Assistance AR Glasses",
      category: "hardware",
      shortDescription: "Augmented reality glasses that provide cognitive support through visual cues, reminders, and environmental information.",
      fullDescription: "The Cognitive Assistance AR Glasses combine lightweight augmented reality display technology with AI-driven cognitive support features for individuals with memory impairments, executive function challenges, or developmental disabilities. The system uses front-facing cameras to identify objects, people, and text in the environment, providing contextual reminders and information through subtle visual overlays in the user's field of view. Features include facial recognition with name reminders, navigation guidance, task sequence prompting, and object identification with relevant information. The companion app allows caregivers or users to program custom reminders and information priorities while maintaining user independence and dignity.",
      image: "https://media.licdn.com/dms/image/v2/D5612AQEFcoIU47-VTg/article-cover_image-shrink_720_1280/article-cover_image-shrink_720_1280/0/1728923247038?e=2147483647&v=beta&t=RykCunOxy8_bg0UvOZ29bZ72kSRDCdgE1sFFeAAvm7E",
      team: [
        { name: "Dr. Alex Rodriguez", role: "Device Lead", avatar: "https://i.pravatar.cc/150?img=15" },
        { name: "Jamie Chen", role: "Hardware Engineer", avatar: "https://i.pravatar.cc/150?img=32" },
        { name: "Taylor Washington", role: "AI Specialist", avatar: "https://i.pravatar.cc/150?img=28" },
        { name: "Jordan Smith", role: "UX Designer", avatar: "https://i.pravatar.cc/150?img=42" }
      ],
      challenges: ["cognitive", "vision"],
      technologies: ["ai", "sensors"],
      status: "inProgress",
      progress: 45,
      startDate: "2024-11-01",
      githubLink: "https://github.com/example/cognitive-ar",
      demoLink: "",
      featured: true,
      likes: 165,
      contributors: 9,
      updates: [
        { date: "2024-12-20", content: "Completed initial prototype with basic object recognition capabilities." },
        { date: "2025-02-15", content: "Improved display readability in varied lighting conditions." }
      ]
    },
    {
      id: 9,
      title: "Open Source Braille Display",
      category: "hardware",
      shortDescription: "Low-cost, modular refreshable braille display with open hardware specifications and software interfaces.",
      fullDescription: "The Open Source Braille Display aims to dramatically reduce the cost barrier to refreshable braille technology through innovative design and community-driven development. The core technology uses a novel approach to pin movement that reduces mechanical complexity while maintaining tactile clarity. The modular design allows for displays of varying sizes, from single-line portable units to multi-line desktop configurations. Complete hardware specifications, software interface documentation, and assembly instructions are open-sourced to enable local production and customization. The standard firmware includes compatibility with screen readers, direct USB connectivity to computers and mobile devices, and Bluetooth capabilities for wireless use.",
      image: "https://pub-f8c0307ce82b4885975558b04e13a858.r2.dev/sites/5/2018/05/Aj-Using-Braille-Display_rs.jpg",
      team: [
        { name: "Morgan Lee", role: "Hardware Designer", avatar: "https://i.pravatar.cc/150?img=23" },
        { name: "Sam Rodriguez", role: "Software Engineer", avatar: "https://i.pravatar.cc/150?img=61" }
      ],
      challenges: ["vision"],
      technologies: ["3d", "sensors"],
      status: "prototype",
      progress: 75,
      startDate: "2024-07-10",
      githubLink: "https://github.com/example/open-braille",
      demoLink: "https://example.com/open-braille",
      featured: false,
      likes: 129,
      contributors: 11,
      updates: [
        { date: "2024-09-25", content: "Reduced production cost by 60% through redesigned actuator mechanism." },
        { date: "2024-11-15", content: "Released firmware v0.8 with improved screen reader compatibility." },
        { date: "2025-01-20", content: "Completed testing of 20-cell prototype with durability exceeding 1 million refresh cycles." }
      ]
    },
    {
      id: 10,
      title: "Inclusive Design Hackathon Series",
      category: "workshops",
      shortDescription: "Regular hackathon events focused on developing innovative accessibility solutions with diverse teams.",
      fullDescription: "The Inclusive Design Hackathon Series brings together technologists, designers, accessibility experts, and individuals with disabilities for intensive collaborative problem-solving events. Each hackathon focuses on specific accessibility challenges identified through community input. Participants form cross-functional teams that must include members with lived experience of the challenge being addressed. Over 48 hours, teams ideate, prototype, and present solutions that are evaluated for innovation, feasibility, and potential impact. Winning devices receive development grants and mentorship to continue their work. The series emphasizes knowledge sharing, with all concepts documented and published openly regardless of completion status.",
      image: "https://media.licdn.com/dms/image/v2/C5112AQHJmcmei9PLIQ/article-cover_image-shrink_600_2000/article-cover_image-shrink_600_2000/0/1520205526380?e=2147483647&v=beta&t=B9U_EWkj7zFYzWydp0bQvyt1LMiUCSTI-2UUXKwMh8A",
      team: [
        { name: "Dr. Robin Nguyen", role: "Organizer", avatar: "https://i.pravatar.cc/150?img=24" },
        { name: "Casey Johnson", role: "Community Liaison", avatar: "https://i.pravatar.cc/150?img=14" }
      ],
      challenges: ["mobility", "vision", "cognitive", "communication", "education"],
      technologies: ["web", "mobile", "ai", "3d", "sensors"],
      status: "seeking",
      progress: 30,
      startDate: "2025-03-15",
      githubLink: "https://github.com/example/inclusive-hackathon",
      demoLink: "https://example.com/inclusive-hackathon",
      featured: false,
      likes: 76,
      contributors: 4,
      updates: [
        { date: "2025-01-10", content: "Secured venue and initial sponsorship for first event in series." },
        { date: "2025-02-20", content: "Opened registration for participants and team formation online platform." }
      ]
    },
    {
      id: 11,
      title: "Personalized Text Simplification API",
      category: "software",
      shortDescription: "API service that adapts text complexity based on individual reading profiles and cognitive accessibility needs.",
      fullDescription: "The Personalized Text Simplification API transforms complex content into accessible formats tailored to individual reading profiles. Unlike one-size-fits-all simplification tools, this system maintains a persistent user model that adapts to specific cognitive and linguistic needs. The API includes functions for vocabulary substitution, sentence restructuring, concept explanation, and information prioritization. Machine learning algorithms continuously refine the simplification parameters based on user interactions and feedback. Integration options include browser extensions, content management systems, e-readers, and learning platforms. The system supports multiple languages and includes specific optimizations for readers with dyslexia, autism spectrum conditions, and second-language learners.",
      image: "https://cdn.prod.website-files.com/6565737286e587567248583f/673cce017fbbb14969f15649_SMS%20API%20Hero%20v2.webp",
      team: [
        { name: "Jordan Lee", role: "NLP Specialist", avatar: "https://i.pravatar.cc/150?img=31" },
        { name: "Dr. Olivia Chen", role: "Cognitive Scientist", avatar: "https://i.pravatar.cc/150?img=45" }
      ],
      challenges: ["cognitive", "education"],
      technologies: ["ai", "web"],
      status: "inProgress",
      progress: 55,
      startDate: "2024-10-15",
      githubLink: "https://github.com/example/text-simplification",
      demoLink: "https://example.com/text-simplification",
      featured: false,
      likes: 67,
      contributors: 5,
      updates: [
        { date: "2024-12-10", content: "Completed language models for English and Spanish simplification." },
        { date: "2025-01-25", content: "Released documentation for developer integration and early access program." },
        { date: "2025-03-05", content: "Implemented dyslexia-specific simplification patterns based on research findings." }
      ]
    },
    {
      id: 12,
      title: "3D Printable Assistive Device Library",
      category: "prototypes",
      shortDescription: "Collection of customizable 3D models for printing assistive devices, with parameter-based adaptation tools.",
      fullDescription: "The 3D Printable Assistive Device Library provides a comprehensive collection of open-source designs for everyday assistive technologies that can be produced with consumer-grade 3D printers. What sets this library apart is its parametric design approach—each model includes customization parameters such as size, grip diameter, angle adjustments, and attachment methods that can be modified through a simple web interface without requiring CAD expertise. The collection includes eating utensils, writing aids, button pushers, jar openers, key turners, and numerous other daily living tools. Each design undergoes rigorous testing for durability, usability, and printability on various 3D printer models. The library also includes detailed print settings recommendations and assembly instructions where applicable.",
      image: "https://cdn.shopify.com/s/files/1/0380/5149/files/A7BB390E-D9AE-42C0-8072-3110A038E07E.jpg",
      team: [
        { name: "Thomas Rodriguez", role: "Industrial Designer", avatar: "https://i.pravatar.cc/150?img=21" },
        { name: "Alex Chen", role: "Occupational Therapist", avatar: "https://i.pravatar.cc/150?img=11" },
        { name: "Jamie Smith", role: "3D Printing Specialist", avatar: "https://i.pravatar.cc/150?img=18" }
      ],
      challenges: ["mobility"],
      technologies: ["3d"],
      status: "completed",
      progress: 100,
      startDate: "2024-05-10",
      completionDate: "2024-12-15",
      githubLink: "https://github.com/example/assistive-3d-library",
      demoLink: "https://example.com/assistive-3d-library",
      featured: true,
      likes: 204,
      contributors: 17,
      updates: [
        { date: "2024-07-20", content: "Released initial collection of 25 parametric models." },
        { date: "2024-09-30", content: "Added comprehensive testing data for multiple filament types." },
        { date: "2024-11-15", content: "Implemented web-based customization interface for non-technical users." },
        { date: "2024-12-15", content: "Completed device with 50+ fully tested and documented models." }
      ]
    }
  ];

  // Mock upcoming events
  const upcomingEvents = [
    {
      id: 1,
      title: "Accessibility Hackathon 2025",
      date: "April 15-17, 2025",
      time: "9:00 AM - 6:00 PM",
      location: "Innovation Center & Online",
      format: "Hybrid",
      category: "Hackathon",
      image: "https://www.the420.in/wp-content/uploads/2024/12/Hackathon-2025.jpg",
      description: "Join our three-day hackathon focused on creating innovative solutions for accessibility challenges. Form diverse teams to ideate, prototype, and present your devices to a panel of experts. This year's themes include mobility solutions, cognitive assistance technologies, and accessible education tools.",
      agenda: [
        { day: "Day 1", activities: ["Opening keynote", "Challenge presentations", "Team formation", "Ideation workshops"] },
        { day: "Day 2", activities: ["Full-day development", "Mentor sessions", "User testing opportunities"] },
        { day: "Day 3", activities: ["Final development", "Device presentations", "Judging", "Awards ceremony"] }
      ],
      speakers: [
        { name: "Dr. Emily Patel", role: "Accessibility Researcher", organization: "Tech Inclusion Institute" },
        { name: "Marcus Johnson", role: "Lead Designer", organization: "Adaptive Solutions" },
        { name: "Jamie Chen", role: "Engineer", organization: "Assistive Technology Innovations" }
      ],
      registrationLink: "https://example.com/hackathon-registration",
      featured: true
    },
    {
      id: 2,
      title: "Inclusive Design Workshop Series",
      date: "Every Thursday in May 2025",
      time: "2:00 PM - 4:00 PM",
      location: "Online",
      format: "Virtual",
      category: "Workshop",
      image: "https://cdn.prod.website-files.com/604f1209aca4e58eb9739846/6745be16b924d9309f511081_64a46bacb2865e4fe525ebe3_Banner.jpeg",
      description: "A four-part workshop series covering principles and practices of inclusive design. Each session combines theoretical foundations with practical exercises to build your skills in creating accessible products and experiences. Suitable for designers, developers, product managers, and anyone interested in accessibility.",
      agenda: [
        { day: "Week 1", activities: ["Foundations of inclusive design", "Accessibility standards overview", "User experience considerations"] },
        { day: "Week 2", activities: ["Visual design accessibility", "Color theory", "Typography best practices"] },
        { day: "Week 3", activities: ["Interaction design", "Input methods", "Feedback mechanisms"] },
        { day: "Week 4", activities: ["Testing methodologies", "User research", "Implementation strategies"] }
      ],
      speakers: [
        { name: "Taylor Washington", role: "Design Director", organization: "Universal Design Collaborative" },
        { name: "Jordan Smith", role: "Accessibility Specialist", organization: "Digital Inclusion Partners" }
      ],
      registrationLink: "https://example.com/workshop-registration",
      featured: false
    },
    {
      id: 3,
      title: "Assistive Technology Demo Day",
      date: "June 10, 2025",
      time: "10:00 AM - 4:00 PM",
      location: "Technology Center",
      format: "In-Person",
      category: "Showcase",
      image: "https://atinnovatenow.com/wp-content/uploads/2022/08/IMG-20220802-WA00051.jpg",
      description: "Experience the latest innovations in assistive technology at our hands-on Demo Day. Meet creators, try prototypes, and learn about emerging solutions across various accessibility domains. The event includes scheduled demonstrations, open exploration time, and networking opportunities.",
      agenda: [
        { time: "10:00 AM", activity: "Opening and exhibition hall opens" },
        { time: "11:00 AM", activity: "Scheduled demonstrations begin" },
        { time: "1:00 PM", activity: "Panel discussion: Future of Assistive Technology" },
        { time: "2:30 PM", activity: "Innovation awards presentation" },
        { time: "3:00 PM", activity: "Open networking and final exploration" }
      ],
      speakers: [
        { name: "Robin Nguyen", role: "Technology Advocate", organization: "Accessibility Innovation Hub" },
        { name: "Dr. Morgan Lee", role: "Research Director", organization: "Institute for Inclusive Technology" }
      ],
      registrationLink: "https://example.com/demo-day-registration",
      featured: true
    }
  ];

  // Filter devices based on current filters
  const filteredProjects = innovationProjects.filter(device => {
    // Category filtering
    if (currentTab !== 'all' && device.category !== currentTab) {
      return false;
    }
    
    // Challenge area filtering
    if (challengeFilter.length > 0 && !device.challenges.some(c => challengeFilter.includes(c))) {
      return false;
    }
    
    // Technology filtering
    if (techFilter.length > 0 && !device.technologies.some(t => techFilter.includes(t))) {
      return false;
    }
    
    // Status filtering
    if (statusFilter.length > 0 && !statusFilter.includes(device.status)) {
      return false;
    }
    
    // Search query filtering
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      return (
        device.title.toLowerCase().includes(searchLower) ||
        device.shortDescription.toLowerCase().includes(searchLower) ||
        device.fullDescription.toLowerCase().includes(searchLower) ||
        device.category.toLowerCase().includes(searchLower) ||
        device.team.some(member => member.name.toLowerCase().includes(searchLower) || 
                                  member.role.toLowerCase().includes(searchLower))
      );
    }
    
    return true;
  });

  // Sort devices
  const sortedProjects = [...filteredProjects].sort((a, b) => {
    switch (sortOption) {
      case 'recent':
        // Sort by start date, most recent first
        return new Date(b.startDate) - new Date(a.startDate);
      case 'popular':
        // Sort by likes
        return b.likes - a.likes;
      case 'contributors':
        // Sort by number of contributors
        return b.contributors - a.contributors;
      case 'progress':
        // Sort by progress percentage
        return b.progress - a.progress;
      default:
        // Default to recent
        return new Date(b.startDate) - new Date(a.startDate);
    }
  });

  // Pagination
  const paginatedProjects = sortedProjects.slice(
    (currentPage - 1) * ITEMS_PER_PAGE, 
    currentPage * ITEMS_PER_PAGE
  );
  const pageCount = Math.ceil(sortedProjects.length / ITEMS_PER_PAGE);

  // Handle device selection
  const handleProjectClick = (device) => {
    setSelectedProject(device);
    setProjectDialogOpen(true);
  };

  // Handle event selection
  const handleEventClick = (event) => {
    setSelectedEvent(event);
    setEventDialogOpen(true);
  };

  // Handle favorite toggle
  const handleFavoriteToggle = (deviceId) => {
    let newFavorites = [...favorites];
    if (newFavorites.includes(deviceId)) {
      newFavorites = newFavorites.filter(id => id !== deviceId);
      setSnackbarMessage('Removed from favorites');
    } else {
      newFavorites.push(deviceId);
      setSnackbarMessage('Added to favorites');
    }
    setFavorites(newFavorites);
    setSnackbarOpen(true);
  };

  // Handle bookmark toggle
  const handleBookmarkToggle = (deviceId) => {
    let newBookmarks = [...bookmarks];
    if (newBookmarks.includes(deviceId)) {
      newBookmarks = newBookmarks.filter(id => id !== deviceId);
      setSnackbarMessage('Removed from saved devices');
    } else {
      newBookmarks.push(deviceId);
      setSnackbarMessage('Device saved');
    }
    setBookmarks(newBookmarks);
    setSnackbarOpen(true);
  };

  // Reset filters
  const handleResetFilters = () => {
    setChallengeFilter([]);
    setTechFilter([]);
    setStatusFilter([]);
    setSearchQuery('');
    setShowSearch(false);
    setCurrentPage(1);
  };

  // Handle challenge filter changes
  const handleChallengeFilterChange = (challengeId) => {
    const newFilters = [...challengeFilter];
    if (newFilters.includes(challengeId)) {
      // Remove filter if already selected
      const index = newFilters.indexOf(challengeId);
      newFilters.splice(index, 1);
    } else {
      // Add filter if not already selected
      newFilters.push(challengeId);
    }
    setChallengeFilter(newFilters);
    setCurrentPage(1);
  };

  // Handle technology filter changes
  const handleTechFilterChange = (techId) => {
    const newFilters = [...techFilter];
    if (newFilters.includes(techId)) {
      // Remove filter if already selected
      const index = newFilters.indexOf(techId);
      newFilters.splice(index, 1);
    } else {
      // Add filter if not already selected
      newFilters.push(techId);
    }
    setTechFilter(newFilters);
    setCurrentPage(1);
  };

  // Handle status filter changes
  const handleStatusFilterChange = (statusId) => {
    const newFilters = [...statusFilter];
    if (newFilters.includes(statusId)) {
      // Remove filter if already selected
      const index = newFilters.indexOf(statusId);
      newFilters.splice(index, 1);
    } else {
      // Add filter if not already selected
      newFilters.push(statusId);
    }
    setStatusFilter(newFilters);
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
                      placeholder="Search devices..."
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
              <LightbulbIcon sx={{ mr: 0.5 }} fontSize="inherit" />
              Innovation Lab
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
              backgroundImage: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.8)}, ${alpha(theme.palette.secondary.main, 0.8)}), url('https://via.placeholder.com/1200x400?text=Innovation+Lab')`,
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
                  Innovation Lab
                </Typography>
                <Typography variant="h6" gutterBottom>
                  Creating the future of accessibility together
                </Typography>
                <Typography variant="body1" paragraph sx={{ mb: 3 }}>
                  Explore our collaborative innovation space where designers, developers, researchers, and users come together to create cutting-edge accessibility solutions. Discover ongoing devices, join our events, or start your own innovation journey.
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 4 }}>
                  <Button 
                    variant="contained" 
                    color="secondary" 
                    size="large"
                    startIcon={<GroupsIcon />}
                    onClick={() => setJoinTeamDialogOpen(true)}
                    sx={{ 
                      bgcolor: 'white', 
                      color: 'primary.main',
                      '&:hover': { bgcolor: alpha(theme.palette.grey[100], 0.9) }
                    }}
                  >
                    Join a Device Team
                  </Button>
                  <Button 
                    variant="outlined" 
                    color="inherit"
                    size="large"
                    startIcon={<LightbulbIcon />}
                    onClick={() => setSubmitIdeaDialogOpen(true)}
                    sx={{ 
                      borderColor: 'white',
                      '&:hover': { borderColor: alpha(theme.palette.grey[100], 0.9) }
                    }}
                  >
                    Submit Your Idea
                  </Button>
                </Box>
              </Box>
            </Fade>
          </Paper>
        </Container>

        {/* Featured Devices Carousel */}
        <Container maxWidth="lg" sx={{ mb: 6 }}>
          <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
            Featured Devices
          </Typography>
          <Grid container spacing={3}>
            {innovationProjects
              .filter(device => device.featured)
              .slice(0, 3)
              .map((device) => (
                <Grid item xs={12} md={4} key={device.id}>
                  <Zoom in={animateIn} timeout={800 + (device.id * 100)} style={{ transformOrigin: '0 0 0' }}>
                    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                      <CardActionArea onClick={() => handleProjectClick(device)}>
                        <CardMedia
                          component="img"
                          height="180"
                          image={device.image}
                          alt={device.title}
                        />
                        <CardContent sx={{ flexGrow: 1, pb: 1 }}>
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
                            {device.title}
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
                              height: 60
                            }}
                          >
                            {device.shortDescription}
                          </Typography>
                          
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                            <Chip
                              label={deviceCategories.find(c => c.id === device.category)?.label || device.category}
                              size="small"
                              sx={{ 
                                height: 24,
                                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                color: theme.palette.primary.main,
                                textTransform: 'capitalize'
                              }}
                            />
                            
                            <Chip
                              label={deviceStatuses.find(s => s.id === device.status)?.label || device.status}
                              size="small"
                              sx={{ 
                                height: 24,
                                backgroundColor: alpha(deviceStatuses.find(s => s.id === device.status)?.color || theme.palette.grey[500], 0.1),
                                color: deviceStatuses.find(s => s.id === device.status)?.color || theme.palette.grey[500],
                                textTransform: 'capitalize'
                              }}
                            />
                          </Box>
                        </CardContent>
                      </CardActionArea>
                      <Box sx={{ p: 2, pt: 0 }}>
                        <LinearProgress 
                          variant="determinate" 
                          value={device.progress} 
                          sx={{ 
                            height: 6, 
                            borderRadius: 3,
                            mb: 1,
                            bgcolor: alpha(theme.palette.grey[500], 0.1),
                            '& .MuiLinearProgress-bar': {
                              bgcolor: deviceStatuses.find(s => s.id === device.status)?.color || theme.palette.primary.main
                            }
                          }}
                        />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" color="text.secondary">
                            Progress: {device.progress}%
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
                              <PersonIcon fontSize="small" sx={{ mr: 0.5, fontSize: 14 }} />
                              {device.contributors}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                              <FavoriteIcon fontSize="small" sx={{ mr: 0.5, fontSize: 14 }} />
                              {device.likes}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                      <Divider />
                      <CardActions sx={{ p: 1 }}>
                        <Button 
                          size="small" 
                          startIcon={<LaunchIcon />}
                          onClick={() => handleProjectClick(device)}
                        >
                          View Details
                        </Button>
                        <Box sx={{ ml: 'auto', display: 'flex', gap: 0.5 }}>
                          <IconButton 
                            size="small" 
                            color={favorites.includes(device.id) ? 'secondary' : 'default'}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleFavoriteToggle(device.id);
                            }}
                          >
                            {favorites.includes(device.id) ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
                          </IconButton>
                          <IconButton 
                            size="small"
                            color={bookmarks.includes(device.id) ? 'primary' : 'default'}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBookmarkToggle(device.id);
                            }}
                          >
                            {bookmarks.includes(device.id) ? <BookmarkIcon fontSize="small" /> : <BookmarkBorderIcon fontSize="small" />}
                          </IconButton>
                        </Box>
                      </CardActions>
                    </Card>
                  </Zoom>
                </Grid>
              ))}
          </Grid>
        </Container>

        {/* Upcoming Events */}
        <Box sx={{ bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.background.paper, 0.5) : alpha(theme.palette.grey[100], 0.5), py: 6 }}>
          <Container maxWidth="lg">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h4" sx={{ fontWeight: 600 }}>
                Upcoming Events
              </Typography>
              <Button 
                variant="outlined" 
                endIcon={<ArrowForwardIcon />}
              >
                View All Events
              </Button>
            </Box>
            <Grid container spacing={3}>
              {upcomingEvents.map((event, index) => (
                <Grid item xs={12} md={4} key={event.id}>
                  <Fade in={animateIn} timeout={1000 + (index * 300)}>
                    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                      <CardActionArea onClick={() => handleEventClick(event)}>
                        <CardMedia
                          component="img"
                          height="160"
                          image={event.image}
                          alt={event.title}
                        />
                        <CardContent sx={{ flexGrow: 1 }}>
                          <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <Chip
                              label={event.category}
                              size="small"
                              color={event.category === 'Hackathon' ? 'secondary' : event.category === 'Workshop' ? 'primary' : 'default'}
                              sx={{ height: 24 }}
                            />
                            <Chip
                              label={event.format}
                              size="small"
                              variant="outlined"
                              sx={{ 
                                height: 24,
                                borderColor: event.format === 'Hybrid' 
                                  ? theme.palette.warning.main
                                  : event.format === 'Virtual'
                                    ? theme.palette.info.main
                                    : theme.palette.success.main,
                                color: event.format === 'Hybrid' 
                                  ? theme.palette.warning.main
                                  : event.format === 'Virtual'
                                    ? theme.palette.info.main
                                    : theme.palette.success.main
                              }}
                            />
                          </Box>
                          <Typography 
                            variant="h6" 
                            component="h3" 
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
                            {event.title}
                          </Typography>
                          
                          <Typography 
                            variant="body2" 
                            color="text.secondary"
                            paragraph
                            sx={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              display: '-webkit-box',
                              WebkitLineClamp: 3,
                              WebkitBoxOrient: 'vertical',
                              mb: 2
                            }}
                          >
                            {event.description.split(' ').slice(0, 25).join(' ')}...
                          </Typography>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <CalendarTodayIcon 
                              sx={{ 
                                fontSize: 16, 
                                color: 'text.secondary',
                                mr: 1
                              }}
                            />
                            <Typography variant="body2" color="text.secondary">
                              {event.date}
                            </Typography>
                          </Box>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <LocationOnIcon 
                              sx={{ 
                                fontSize: 16, 
                                color: 'text.secondary',
                                mr: 1
                              }}
                            />
                            <Typography variant="body2" color="text.secondary">
                              {event.location}
                            </Typography>
                          </Box>
                        </CardContent>
                      </CardActionArea>
                      <Divider />
                      <CardActions>
                        <Button 
                          size="small" 
                          startIcon={<LaunchIcon />}
                          onClick={() => handleEventClick(event)}
                        >
                          View Details
                        </Button>
                        <Button 
                          size="small"
                          variant="contained"
                          color="primary"
                          sx={{ ml: 'auto' }}
                          onClick={() => setRegisterEventDialogOpen(true)}
                        >
                          Register
                        </Button>
                      </CardActions>
                    </Card>
                  </Fade>
                </Grid>
              ))}
            </Grid>
          </Container>
        </Box>

        {/* Main content */}
        <Container maxWidth="lg" sx={{ py: 6 }}>
          <Grid container spacing={3}>
            {/* Sidebar */}
            <Grid item xs={12} md={3}>
              <Box sx={{ position: 'sticky', top: 100 }}>
                <Paper sx={{ p: 2, mb: 3, borderRadius: 2, border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea' }}>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                    Device Categories
                  </Typography>
                  <List dense sx={{ mb: 0 }}>
                    {deviceCategories.map((category) => (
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

                <Paper sx={{ p: 2, mb: 3, borderRadius: 2, border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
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
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        Challenge Areas
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ p: 0 }}>
                      <FormGroup>
                        {challengeAreas.map((challenge) => (
                          <FormControlLabel
                            key={challenge.id}
                            control={
                              <Checkbox 
                                size="small"
                                checked={challengeFilter.includes(challenge.id)} 
                                onChange={() => handleChallengeFilterChange(challenge.id)}
                              />
                            }
                            label={
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                {challenge.icon}
                                <Typography variant="body2" sx={{ ml: 1 }}>
                                  {challenge.label}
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
                        Technologies
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ p: 0 }}>
                      <FormGroup>
                        {technologies.map((tech) => (
                          <FormControlLabel
                            key={tech.id}
                            control={
                              <Checkbox 
                                size="small"
                                checked={techFilter.includes(tech.id)} 
                                onChange={() => handleTechFilterChange(tech.id)}
                              />
                            }
                            label={
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                {tech.icon}
                                <Typography variant="body2" sx={{ ml: 1 }}>
                                  {tech.label}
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
                        Device Status
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ p: 0 }}>
                      <FormGroup>
                        {deviceStatuses.map((status) => (
                          <FormControlLabel
                            key={status.id}
                            control={
                              <Checkbox 
                                size="small"
                                checked={statusFilter.includes(status.id)} 
                                onChange={() => handleStatusFilterChange(status.id)}
                              />
                            }
                            label={
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Box
                                  sx={{
                                    width: 12,
                                    height: 12,
                                    borderRadius: '50%',
                                    bgcolor: status.color,
                                    mr: 1
                                  }}
                                />
                                <Typography variant="body2">
                                  {status.label}
                                </Typography>
                              </Box>
                            }
                          />
                        ))}
                      </FormGroup>
                    </AccordionDetails>
                  </Accordion>
                </Paper>
                
                {/* Quick stats */}
                <Paper 
                  sx={{ 
                    p: 2, 
                    borderRadius: 2,
                    border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea'
                  }}
                >
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                    Lab Statistics
                  </Typography>
                  <List dense>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <LightbulbIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Active Devices" 
                        secondary={innovationProjects.filter(p => p.status === 'inProgress').length}
                      />
                    </ListItem>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <GroupsIcon color="secondary" />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Contributors" 
                        secondary={innovationProjects.reduce((total, device) => total + device.contributors, 0)}
                      />
                    </ListItem>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <BuildCircleIcon sx={{ color: theme.palette.success.main }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Completed Devices" 
                        secondary={innovationProjects.filter(p => p.status === 'completed').length}
                      />
                    </ListItem>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <EventIcon sx={{ color: theme.palette.info.main }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Upcoming Events" 
                        secondary={upcomingEvents.length}
                      />
                    </ListItem>
                  </List>
                </Paper>
              </Box>
            </Grid>
            
            {/* Main device list content */}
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
                    {filteredProjects.length} devices
                  </Typography>
                  {(challengeFilter.length > 0 || techFilter.length > 0 || statusFilter.length > 0 || searchQuery) && (
                    <Button 
                      size="small" 
                      startIcon={<FilterListIcon />}
                      onClick={handleResetFilters}
                    >
                      Clear Filters
                    </Button>
                  )}
                </Box>
                
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<SortIcon />}
                    onClick={(e) => setSortAnchorEl(e.currentTarget)}
                  >
                    {sortOption === 'recent' && 'Most Recent'}
                    {sortOption === 'popular' && 'Most Popular'}
                    {sortOption === 'contributors' && 'Most Contributors'}
                    {sortOption === 'progress' && 'Most Progress'}
                  </Button>
                </Box>
              </Paper>
              
              {/* Device list */}
              {paginatedProjects.length > 0 ? (
                <Grid container spacing={3}>
                  {paginatedProjects.map((device, index) => (
                    <Grid item xs={12} sm={6} key={device.id}>
                      <Fade in={animateIn} timeout={800 + (index * 100)}>
                        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                          <CardActionArea onClick={() => handleProjectClick(device)}>
                            <CardMedia
                              component="img"
                              height="180"
                              image={device.image}
                              alt={device.title}
                            />
                            <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                              <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <Chip
                                  label={deviceCategories.find(c => c.id === device.category)?.label || device.category}
                                  size="small"
                                  sx={{ 
                                    height: 24,
                                    backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                    color: theme.palette.primary.main,
                                    textTransform: 'capitalize'
                                  }}
                                />
                                
                                <Chip
                                  label={deviceStatuses.find(s => s.id === device.status)?.label || device.status}
                                  size="small"
                                  sx={{ 
                                    height: 24,
                                    backgroundColor: alpha(deviceStatuses.find(s => s.id === device.status)?.color || theme.palette.grey[500], 0.1),
                                    color: deviceStatuses.find(s => s.id === device.status)?.color || theme.palette.grey[500],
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
                                  WebkitBoxOrient: 'vertical'
                                }}
                              >
                                {device.title}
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
                                  height: 60
                                }}
                              >
                                {device.shortDescription}
                              </Typography>
                              
                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                                {device.challenges.slice(0, 2).map((challenge) => (
                                  <Chip
                                    key={challenge}
                                    label={challengeAreas.find(c => c.id === challenge)?.label}
                                    size="small"
                                    variant="outlined"
                                    sx={{ 
                                      height: 20, 
                                      fontSize: '0.7rem'
                                    }}
                                  />
                                ))}
                                {device.challenges.length > 2 && (
                                  <Chip
                                    label={`+${device.challenges.length - 2}`}
                                    size="small"
                                    variant="outlined"
                                    sx={{ 
                                      height: 20, 
                                      fontSize: '0.7rem'
                                    }}
                                  />
                                )}
                              </Box>
                              
                              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                {device.team.slice(0, 3).map((member, i) => (
                                  <Tooltip key={i} title={`${member.name}, ${member.role}`}>
                                    <Avatar 
                                      src={member.avatar} 
                                      alt={member.name}
                                      sx={{ 
                                        width: 28, 
                                        height: 28,
                                        border: '2px solid',
                                        borderColor: theme.palette.background.paper
                                      }}
                                    />
                                  </Tooltip>
                                ))}
                                {device.team.length > 3 && (
                                  <Avatar 
                                    sx={{ 
                                      width: 28, 
                                      height: 28, 
                                      bgcolor: 'transparent',
                                      border: '1px dashed',
                                      borderColor: 'text.disabled',
                                      color: 'text.secondary',
                                      fontSize: '0.75rem',
                                      fontWeight: 600
                                    }}
                                  >
                                    +{device.team.length - 3}
                                  </Avatar>
                                )}
                                <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>
                                  Started: {new Date(device.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                                </Typography>
                              </Box>
                            </CardContent>
                          </CardActionArea>
                          <Box sx={{ p: 2, pt: 0 }}>
                            <LinearProgress 
                              variant="determinate" 
                              value={device.progress} 
                              sx={{ 
                                height: 6, 
                                borderRadius: 3,
                                mb: 1,
                                bgcolor: alpha(theme.palette.grey[500], 0.1),
                                '& .MuiLinearProgress-bar': {
                                  bgcolor: deviceStatuses.find(s => s.id === device.status)?.color || theme.palette.primary.main
                                }
                              }}
                            />
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Typography variant="caption" color="text.secondary">
                                Progress: {device.progress}%
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
                                  <PersonIcon fontSize="small" sx={{ mr: 0.5, fontSize: 14 }} />
                                  {device.contributors}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                                  <FavoriteIcon fontSize="small" sx={{ mr: 0.5, fontSize: 14 }} />
                                  {device.likes}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                          <Divider />
                          <CardActions sx={{ p: 1 }}>
                            <Button 
                              size="small" 
                              startIcon={<LaunchIcon />}
                              onClick={() => handleProjectClick(device)}
                            >
                              View Details
                            </Button>
                            <Box sx={{ ml: 'auto', display: 'flex', gap: 0.5 }}>
                              <IconButton 
                                size="small" 
                                color={favorites.includes(device.id) ? 'secondary' : 'default'}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleFavoriteToggle(device.id);
                                }}
                              >
                                {favorites.includes(device.id) ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
                              </IconButton>
                              <IconButton 
                                size="small"
                                color={bookmarks.includes(device.id) ? 'primary' : 'default'}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleBookmarkToggle(device.id);
                                }}
                              >
                                {bookmarks.includes(device.id) ? <BookmarkIcon fontSize="small" /> : <BookmarkBorderIcon fontSize="small" />}
                              </IconButton>
                            </Box>
                          </CardActions>
                        </Card>
                      </Fade>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Paper 
                  sx={{ 
                    p: 4, 
                    textAlign: 'center',
                    borderRadius: 2,
                    border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea'
                  }}
                >
                  <LightbulbIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    No devices found
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {searchQuery 
                      ? "No results match your search. Try different keywords or clear your filters."
                      : "No devices match your selected filters. Try adjusting your criteria."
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

        {/* How to Get Involved section */}
        <Box sx={{ bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.primary.main, 0.1) : alpha(theme.palette.primary.main, 0.05), py: 6 }}>
          <Container maxWidth="lg">
            <Typography variant="h4" align="center" gutterBottom sx={{ mb: 4, fontWeight: 600 }}>
              How to Get Involved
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
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        borderRadius: '50%',
                        width: 80,
                        height: 80,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        mx: 'auto',
                        mb: 2,
                        color: theme.palette.primary.main
                      }}
                    >
                      <GroupsIcon sx={{ fontSize: 40 }} />
                    </Box>
                    <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                      Join a Team
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      Contribute your skills to existing devices. We're always looking for designers, developers, researchers, and subject matter experts to join our collaborative teams.
                    </Typography>
                    <Button 
                      variant="outlined" 
                      color="primary"
                      onClick={() => setJoinTeamDialogOpen(true)}
                      sx={{ mt: 'auto', alignSelf: 'center' }}
                    >
                      Find a Team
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
                        bgcolor: alpha(theme.palette.secondary.main, 0.1),
                        borderRadius: '50%',
                        width: 80,
                        height: 80,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        mx: 'auto',
                        mb: 2,
                        color: theme.palette.secondary.main
                      }}
                    >
                      <LightbulbIcon sx={{ fontSize: 40 }} />
                    </Box>
                    <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                      Submit an Idea
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      Have a concept for an accessibility solution? Submit your idea for review by our innovation committee. Selected proposals receive resources and support for development.
                    </Typography>
                    <Button 
                      variant="outlined" 
                      color="secondary"
                      onClick={() => setSubmitIdeaDialogOpen(true)}
                      sx={{ mt: 'auto', alignSelf: 'center' }}
                    >
                      Propose a Device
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
                        bgcolor: alpha(theme.palette.success.main, 0.1),
                        borderRadius: '50%',
                        width: 80,
                        height: 80,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        mx: 'auto',
                        mb: 2,
                        color: theme.palette.success.main
                      }}
                    >
                      <EventIcon sx={{ fontSize: 40 }} />
                    </Box>
                    <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                      Attend Events
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      Participate in our workshops, hackathons, and demo days. These events provide opportunities to learn, network, and collaborate on accessibility challenges.
                    </Typography>
                    <Button 
                      variant="outlined" 
                      color="success"
                      onClick={() => setRegisterEventDialogOpen(true)}
                      sx={{ mt: 'auto', alignSelf: 'center' }}
                    >
                      Explore Events
                    </Button>
                  </Box>
                </Zoom>
              </Grid>
            </Grid>
          </Container>
        </Box>

        {/* Testimonial section */}
        <Container maxWidth="md" sx={{ py: 6 }}>
          <Typography variant="h4" align="center" gutterBottom sx={{ mb: 5, fontWeight: 600 }}>
            From Our Innovation Community
          </Typography>
          
          <Paper 
            sx={{ 
              p: 4, 
              borderRadius: 2,
              position: 'relative',
              border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea',
              boxShadow: theme.palette.mode === 'dark' ? '0 8px 20px rgba(0,0,0,0.2)' : '0 8px 20px rgba(0,0,0,0.05)'
            }}
          >
            <FormatQuoteIcon 
              sx={{ 
                position: 'absolute',
                top: 24,
                left: 24,
                fontSize: 40,
                color: alpha(theme.palette.primary.main, 0.2)
              }}
            />
            <Typography 
              variant="h6" 
              align="center" 
              paragraph 
              sx={{ 
                fontStyle: 'italic',
                mx: 'auto',
                maxWidth: 800,
                pt: 3
              }}
            >
              "The Innovation Lab has been transformative for our Adaptive Game Controller device. By connecting us with users, accessibility experts, and fellow developers in a collaborative environment, we've been able to create something that truly addresses real-world needs rather than our assumptions. The structured support and resources have accelerated our progress far beyond what we could have achieved independently."
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mt: 3 }}>
              <Avatar 
                src="https://i.pravatar.cc/150?img=32"
                alt="Jamie Chen" 
                sx={{ width: 56, height: 56, mr: 2 }}
              />
              
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Jamie Chen
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Hardware Engineer, Adaptive Game Controller Device
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Container>
        
        {/* Newsletter signup */}
        <Container maxWidth="md" sx={{ py: 6 }}>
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
              Stay Updated on Innovation Lab Activities
            </Typography>
            <Typography variant="body1" paragraph sx={{ mb: 3 }}>
              Join our newsletter to receive updates on new devices, upcoming events, and opportunities to get involved.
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
        <Box sx={{ position: 'fixed', bottom: 20, right: 20 }}>
          <Tooltip title="Need help?" placement="left">
            <Fab color="primary" aria-label="chat">
              <ChatIcon />
            </Fab>
          </Tooltip>
        </Box>
        
        {/* Device detail dialog */}
        <Dialog
          open={deviceDialogOpen}
          onClose={() => setProjectDialogOpen(false)}
          maxWidth="lg"
          fullWidth
          scroll="paper"
        >
          {selectedProject && (
            <>
              <DialogContent sx={{ p: 0 }}>
                <Grid container>
                  <Grid item xs={12} md={5}>
                    <Box 
                      component="img"
                      src={selectedProject.image}
                      alt={selectedProject.title}
                      sx={{ 
                        width: '100%',
                        height: { xs: 200, md: '100%' },
                        objectFit: 'cover'
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={7}>
                    <Box sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          <Chip
                            label={deviceCategories.find(c => c.id === selectedProject.category)?.label || selectedProject.category}
                            size="small"
                            sx={{ 
                              height: 24,
                              backgroundColor: alpha(theme.palette.primary.main, 0.1),
                              color: theme.palette.primary.main,
                              textTransform: 'capitalize'
                            }}
                          />
                          
                          <Chip
                            label={deviceStatuses.find(s => s.id === selectedProject.status)?.label || selectedProject.status}
                            size="small"
                            sx={{ 
                              height: 24,
                              backgroundColor: alpha(deviceStatuses.find(s => s.id === selectedProject.status)?.color || theme.palette.grey[500], 0.1),
                              color: deviceStatuses.find(s => s.id === selectedProject.status)?.color || theme.palette.grey[500],
                              textTransform: 'capitalize'
                            }}
                          />
                        </Box>
                        <IconButton onClick={() => setProjectDialogOpen(false)}>
                          <CloseIcon />
                        </IconButton>
                      </Box>
                      
                      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mt: 1 }}>
                        {selectedProject.title}
                      </Typography>
                      
                      <Typography variant="body1" paragraph>
                        {selectedProject.fullDescription}
                      </Typography>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                            Device Team
                          </Typography>
                          <List dense disablePadding>
                            {selectedProject.team.map((member, index) => (
                              <ListItem key={index} disablePadding sx={{ mb: 1 }}>
                                <Avatar 
                                  src={member.avatar} 
                                  alt={member.name}
                                  sx={{ width: 32, height: 32, mr: 1.5 }}
                                />
                                <ListItemText 
                                  primary={member.name} 
                                  secondary={member.role}
                                  primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                                  secondaryTypographyProps={{ variant: 'caption' }}
                                />
                              </ListItem>
                            ))}
                          </List>
                        </Grid>
                        
                        <Grid item xs={12} sm={6}>
                          <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                            Challenge Areas
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                            {selectedProject.challenges.map((challenge) => (
                              <Chip
                                key={challenge}
                                label={challengeAreas.find(c => c.id === challenge)?.label}
                                size="small"
                                icon={challengeAreas.find(c => c.id === challenge)?.icon}
                              />
                            ))}
                          </Box>
                          
                          <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600, mt: 2 }}>
                            Technologies
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {selectedProject.technologies.map((tech) => (
                              <Chip
                                key={tech}
                                label={technologies.find(t => t.id === tech)?.label}
                                size="small"
                                icon={technologies.find(t => t.id === tech)?.icon}
                                variant="outlined"
                              />
                            ))}
                          </Box>
                        </Grid>
                      </Grid>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                        Device Progress
                      </Typography>
                      <Box sx={{ mb: 3 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="body2">
                            {new Date(selectedProject.startDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                          </Typography>
                          {selectedProject.completionDate && (
                            <Typography variant="body2">
                              {new Date(selectedProject.completionDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                            </Typography>
                          )}
                        </Box>
                        <LinearProgress 
                          variant="determinate" 
                          value={selectedProject.progress} 
                          sx={{ 
                            height: 8, 
                            borderRadius: 4,
                            bgcolor: alpha(theme.palette.grey[500], 0.1),
                            '& .MuiLinearProgress-bar': {
                              bgcolor: deviceStatuses.find(s => s.id === selectedProject.status)?.color || theme.palette.primary.main
                            }
                          }}
                        />
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                          <Typography variant="body2" color="text.secondary">
                            {selectedProject.progress}% Complete
                          </Typography>
                        </Box>
                      </Box>
                      
                      <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                        Recent Updates
                      </Typography>
                      <List dense>
                        {selectedProject.updates.map((update, index) => (
                          <ListItem key={index} sx={{ px: 0, py: 1 }}>
                            <ListItemIcon sx={{ minWidth: 36 }}>
                              <ArrowDropUpIcon color="primary" />
                            </ListItemIcon>
                            <ListItemText 
                              primary={update.content}
                              secondary={new Date(update.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                              primaryTypographyProps={{ variant: 'body2' }}
                              secondaryTypographyProps={{ variant: 'caption' }}
                            />
                          </ListItem>
                        ))}
                      </List>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                        {selectedProject.githubLink && (
                          <Button 
                            variant="outlined"
                            startIcon={<GitHub />}
                            href={selectedProject.githubLink}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            GitHub Repository
                          </Button>
                        )}
                        
                        {selectedProject.demoLink && (
                          <Button
                            variant="outlined"
                            startIcon={<VisibilityIcon />}
                            href={selectedProject.demoLink}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Live Demo
                          </Button>
                        )}
                        
                        {selectedProject.status === 'seeking' && (
                          <Button
                            variant="contained"
                            color="primary"
                            startIcon={<GroupsIcon />}
                            onClick={() => {
                              setProjectDialogOpen(false);
                              setJoinTeamDialogOpen(true);
                            }}
                          >
                            Join This Device
                          </Button>
                        )}
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ px: 3, py: 2 }}>
                <Button 
                  startIcon={favorites.includes(selectedProject.id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                  onClick={() => handleFavoriteToggle(selectedProject.id)}
                >
                  {favorites.includes(selectedProject.id) ? 'Liked' : 'Like'}
                </Button>
                <Button startIcon={<ShareIcon />}>
                  Share
                </Button>
                <Button 
                  variant="outlined"
                  onClick={() => setProjectDialogOpen(false)}
                >
                  Close
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
        
        {/* Event detail dialog */}
        <Dialog
          open={eventDialogOpen}
          onClose={() => setEventDialogOpen(false)}
          maxWidth="md"
          fullWidth
          scroll="paper"
        >
          {selectedEvent && (
            <>
              <DialogContent sx={{ p: 0 }}>
                <Grid container>
                  <Grid item xs={12}>
                    <Box 
                      component="img"
                      src={selectedEvent.image}
                      alt={selectedEvent.title}
                      sx={{ 
                        width: '100%',
                        height: 250,
                        objectFit: 'cover'
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Box sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Chip
                            label={selectedEvent.category}
                            size="small"
                            color={selectedEvent.category === 'Hackathon' ? 'secondary' : selectedEvent.category === 'Workshop' ? 'primary' : 'default'}
                          />
                          
                          <Chip
                            label={selectedEvent.format}
                            size="small"
                            variant="outlined"
                            sx={{ 
                              borderColor: selectedEvent.format === 'Hybrid' 
                                ? theme.palette.warning.main
                                : selectedEvent.format === 'Virtual'
                                  ? theme.palette.info.main
                                  : theme.palette.success.main,
                              color: selectedEvent.format === 'Hybrid' 
                                ? theme.palette.warning.main
                                : selectedEvent.format === 'Virtual'
                                  ? theme.palette.info.main
                                  : theme.palette.success.main
                            }}
                          />
                        </Box>
                        <IconButton onClick={() => setEventDialogOpen(false)}>
                          <CloseIcon />
                        </IconButton>
                      </Box>
                      
                      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mt: 1 }}>
                        {selectedEvent.title}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mb: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <CalendarTodayIcon 
                            sx={{ 
                              fontSize: 20, 
                              color: 'text.secondary',
                              mr: 1
                            }}
                          />
                          <Typography variant="body2">
                            {selectedEvent.date}
                          </Typography>
                        </Box>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <ScheduleIcon 
                            sx={{ 
                              fontSize: 20, 
                              color: 'text.secondary',
                              mr: 1
                            }}
                          />
                          <Typography variant="body2">
                            {selectedEvent.time}
                          </Typography>
                        </Box>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <LocationOnIcon 
                            sx={{ 
                              fontSize: 20, 
                              color: 'text.secondary',
                              mr: 1
                            }}
                          />
                          <Typography variant="body2">
                            {selectedEvent.location}
                          </Typography>
                        </Box>
                      </Box>
                      
                      <Typography variant="body1" paragraph>
                        {selectedEvent.description}
                      </Typography>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Grid container spacing={4}>
                        <Grid item xs={12} md={7}>
                          <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                            Event Agenda
                          </Typography>
                          {selectedEvent.agenda.map((item, index) => (
                            <Box key={index} sx={{ mb: 2 }}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                {item.day || item.time}
                              </Typography>
                              <List dense disablePadding>
                                {item.activities.map((activity, i) => (
                                  <ListItem key={i} sx={{ pl: 0 }}>
                                    <ListItemIcon sx={{ minWidth: 28 }}>
                                      <ArrowDropUpIcon color="primary" />
                                    </ListItemIcon>
                                    <ListItemText primary={activity} />
                                  </ListItem>
                                ))}
                              </List>
                            </Box>
                          ))}
                        </Grid>
                        
                        <Grid item xs={12} md={5}>
                          <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                            Speakers & Facilitators
                          </Typography>
                          <List dense disablePadding>
                            {selectedEvent.speakers.map((speaker, index) => (
                              <ListItem key={index} disablePadding sx={{ mb: 2 }}>
                                <Avatar 
                                  // Use a consistent avatar placeholder
                                  src={`https://i.pravatar.cc/150?img=${20 + index}`}
                                  alt={speaker.name}
                                  sx={{ width: 40, height: 40, mr: 2 }}
                                />
                                <ListItemText 
                                  primary={speaker.name} 
                                  secondary={`${speaker.role}, ${speaker.organization}`}
                                  primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                                  secondaryTypographyProps={{ variant: 'caption' }}
                                />
                              </ListItem>
                            ))}
                          </List>
                          
                          <Box sx={{ mt: 4 }}>
                            <Button
                              variant="contained"
                              fullWidth
                              size="large"
                              color={selectedEvent.format === 'Hybrid' ? 'warning' : selectedEvent.format === 'Virtual' ? 'info' : 'success'}
                              href={selectedEvent.registrationLink}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Register for This Event
                            </Button>
                          </Box>
                        </Grid>
                      </Grid>
                    </Box>
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ px: 3, py: 2 }}>
                <Button startIcon={<ShareIcon />}>
                  Share
                </Button>
                <Button 
                  startIcon={bookmarks.includes(selectedEvent?.id) ? <BookmarkIcon /> : <BookmarkBorderIcon />}
                  onClick={() => {
                    if (selectedEvent) {
                      handleBookmarkToggle(selectedEvent.id);
                    }
                  }}
                >
                  {bookmarks.includes(selectedEvent?.id) ? 'Saved' : 'Save'}
                </Button>
                <Button 
                  variant="outlined"
                  onClick={() => setEventDialogOpen(false)}
                >
                  Close
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
        
        {/* Join team dialog */}
        <Dialog
          open={joinTeamDialogOpen}
          onClose={() => setJoinTeamDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Join a Device Team
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" paragraph>
              Tell us about your interests and skills to help us match you with the right device team.
            </Typography>
            
            <TextField
              label="Name"
              fullWidth
              margin="normal"
              variant="outlined"
              size="small"
            />
            
            <TextField
              label="Email"
              fullWidth
              margin="normal"
              variant="outlined"
              size="small"
            />
            
            <TextField
              label="Skills & Expertise"
              fullWidth
              margin="normal"
              variant="outlined"
              size="small"
              multiline
              rows={2}
              placeholder="E.g., UX design, Python development, accessibility testing"
            />
            
            <FormControl fullWidth margin="normal" size="small">
              <InputLabel>Area of Interest</InputLabel>
              <Select label="Area of Interest">
                <MenuItem value="hardware">Hardware Solutions</MenuItem>
                <MenuItem value="software">Software Applications</MenuItem>
                <MenuItem value="research">Research Devices</MenuItem>
                <MenuItem value="any">Any Device Type</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              label="Availability"
              fullWidth
              margin="normal"
              variant="outlined"
              size="small"
              multiline
              rows={2}
              placeholder="Hours per week you can contribute, preferred meeting times, etc."
            />
            
            <FormControlLabel
              control={<Checkbox />}
              label="I'm open to being contacted about devices matching my skills"
              sx={{ mt: 2 }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setJoinTeamDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="contained"
              onClick={() => {
                setJoinTeamDialogOpen(false);
                setSnackbarMessage('Thank you! Your team application has been submitted.');
                setSnackbarOpen(true);
              }}
            >
              Submit
            </Button>
          </DialogActions>
        </Dialog>
        
        {/* Submit idea dialog */}
        <Dialog
          open={submitIdeaDialogOpen}
          onClose={() => setSubmitIdeaDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            Submit Your Device Idea
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" paragraph>
              Share your accessibility innovation concept. Our team reviews all submissions and will contact you to discuss potential development.
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Device Title"
                  fullWidth
                  margin="normal"
                  variant="outlined"
                  size="small"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth margin="normal" size="small">
                  <InputLabel>Device Category</InputLabel>
                  <Select label="Device Category">
                    {deviceCategories.filter(c => c.id !== 'all').map(category => (
                      <MenuItem key={category.id} value={category.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Box sx={{ mr: 1 }}>{category.icon}</Box>
                          {category.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Brief Description"
                  fullWidth
                  margin="normal"
                  variant="outlined"
                  size="small"
                  multiline
                  rows={2}
                  placeholder="Provide a short summary of your device idea (1-2 sentences)"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Detailed Description"
                  fullWidth
                  margin="normal"
                  variant="outlined"
                  size="small"
                  multiline
                  rows={5}
                  placeholder="Describe your idea in detail, including the problem it solves, how it works, and potential impact"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth margin="normal" size="small">
                  <InputLabel>Primary Challenge Area</InputLabel>
                  <Select label="Primary Challenge Area">
                    {challengeAreas.map(challenge => (
                      <MenuItem key={challenge.id} value={challenge.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Box sx={{ mr: 1 }}>{challenge.icon}</Box>
                          {challenge.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth margin="normal" size="small">
                  <InputLabel>Technology Focus</InputLabel>
                  <Select label="Technology Focus" multiple>
                    {technologies.map(tech => (
                      <MenuItem key={tech.id} value={tech.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Box sx={{ mr: 1 }}>{tech.icon}</Box>
                          {tech.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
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
              <Grid item xs={12}>
                <FormControlLabel
                  control={<Checkbox />}
                  label="I'm interested in leading or co-leading this device if selected"
                  sx={{ mt: 1 }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setSubmitIdeaDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="contained"
              onClick={() => {
                setSubmitIdeaDialogOpen(false);
                setSnackbarMessage('Thank you! Your device idea has been submitted for review.');
                setSnackbarOpen(true);
              }}
            >
              Submit Idea
            </Button>
          </DialogActions>
        </Dialog>
        
        {/* Register for event dialog */}
        <Dialog
          open={registerEventDialogOpen}
          onClose={() => setRegisterEventDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Register for Event
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" paragraph>
              Complete the form below to register for this event. You'll receive a confirmation email with details.
            </Typography>
            
            <FormControl fullWidth margin="normal" size="small">
              <InputLabel>Select Event</InputLabel>
              <Select label="Select Event">
                {upcomingEvents.map(event => (
                  <MenuItem key={event.id} value={event.id}>
                    {event.title} - {event.date}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <TextField
              label="Name"
              fullWidth
              margin="normal"
              variant="outlined"
              size="small"
            />
            
            <TextField
              label="Email"
              fullWidth
              margin="normal"
              variant="outlined"
              size="small"
            />
            
            <FormControl fullWidth margin="normal" size="small">
              <InputLabel>Attendance Format</InputLabel>
              <Select label="Attendance Format">
                <MenuItem value="inperson">In-Person</MenuItem>
                <MenuItem value="virtual">Virtual</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              label="Special Accommodations"
              fullWidth
              margin="normal"
              variant="outlined"
              size="small"
              multiline
              rows={2}
              placeholder="List any accessibility accommodations you require"
            />
            
            <FormControlLabel
              control={<Checkbox />}
              label="Send me updates about future events and innovation opportunities"
              sx={{ mt: 2 }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRegisterEventDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="contained"
              onClick={() => {
                setRegisterEventDialogOpen(false);
                setSnackbarMessage('Registration successful! Check your email for confirmation.');
                setSnackbarOpen(true);
              }}
            >
              Register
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
            <CalendarTodayIcon fontSize="small" sx={{ mr: 1 }} />
            Most Recent
          </MenuItem>
          <MenuItem 
            selected={sortOption === 'popular'} 
            onClick={() => {
              setSortOption('popular');
              setSortAnchorEl(null);
            }}
          >
            <FavoriteIcon fontSize="small" sx={{ mr: 1 }} />
            Most Popular
          </MenuItem>
          <MenuItem 
            selected={sortOption === 'contributors'} 
            onClick={() => {
              setSortOption('contributors');
              setSortAnchorEl(null);
            }}
          >
            <GroupsIcon fontSize="small" sx={{ mr: 1 }} />
            Most Contributors
          </MenuItem>
          <MenuItem 
            selected={sortOption === 'progress'} 
            onClick={() => {
              setSortOption('progress');
              setSortAnchorEl(null);
            }}
          >
            <BarChartIcon fontSize="small" sx={{ mr: 1 }} />
            Most Progress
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

export default InnovationLabPage;