import React, { useState, useEffect } from 'react';
import {
  AppBar, Toolbar, Typography, Button, Container, Grid, Card,
  CardContent, Box, CssBaseline, InputBase, IconButton, Switch,
  TextField, Chip, Divider, Fade, Grow, Zoom, Avatar,
  Tabs, Tab, Paper, List, ListItem, ListItemText, ListItemAvatar,
  ListItemIcon, ListItemButton, Menu, MenuItem, Badge, Breadcrumbs,
  Link as MuiLink, Pagination, Dialog, DialogTitle, DialogContent,
  DialogContentText, DialogActions, Tooltip, Accordion, AccordionSummary,
  AccordionDetails, FormControl, InputLabel, Select, OutlinedInput, CircularProgress,
  Popper, Snackbar, Alert, Drawer, useMediaQuery, Stack, Autocomplete, Collapse, Fab
} from '@mui/material';
import { ThemeProvider, createTheme, alpha } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import TranslateIcon from '@mui/icons-material/Translate';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import HomeIcon from '@mui/icons-material/Home';
import ForumIcon from '@mui/icons-material/Forum';
import PeopleIcon from '@mui/icons-material/People';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import PersonIcon from '@mui/icons-material/Person';
import NotificationsIcon from '@mui/icons-material/Notifications';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import SettingsIcon from '@mui/icons-material/Settings';
import ChatIcon from '@mui/icons-material/Chat';
import QuestionMarkIcon from '@mui/icons-material/QuestionMark';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import SchoolIcon from '@mui/icons-material/School';
import FeedbackIcon from '@mui/icons-material/Feedback';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import VerifiedIcon from '@mui/icons-material/Verified';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ReplyIcon from '@mui/icons-material/Reply';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined';
import FilterListIcon from '@mui/icons-material/FilterList';
import SortIcon from '@mui/icons-material/Sort';
import StarIcon from '@mui/icons-material/Star';
import StarOutlineIcon from '@mui/icons-material/StarOutline';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import BarChartIcon from '@mui/icons-material/BarChart';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import GroupsIcon from '@mui/icons-material/Groups';
import WhatshotIcon from '@mui/icons-material/Whatshot';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EventIcon from '@mui/icons-material/Event';
import AddIcon from '@mui/icons-material/Add';
import FiberNewIcon from '@mui/icons-material/FiberNew';
import PhoneIcon from '@mui/icons-material/Phone';
import VisibilityIcon from '@mui/icons-material/Visibility';


const CommunityForumPage = () => {
  // State for dark/light mode toggle
  const [darkMode, setDarkMode] = useState(false);
  const [currentLang, setCurrentLang] = useState('EN');
  const [showSearch, setShowSearch] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTab, setCurrentTab] = useState('discussions');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [createPostOpen, setCreatePostOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [userMenuAnchorEl, setUserMenuAnchorEl] = useState(null);
  const [notificationMenuAnchorEl, setNotificationMenuAnchorEl] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedPost, setExpandedPost] = useState(null);
  const [likedPosts, setLikedPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [sortOption, setSortOption] = useState('recent');
  const [categoryFilter, setCategoryFilter] = useState([]);

  // Responsive handling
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
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 6,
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

  // Sidebar navigation items
  const sidebarItems = [
    { id: 'discussions', label: 'All Discussions', icon: <ForumIcon />, count: 324 },
    { id: 'questions', label: 'Questions & Answers', icon: <QuestionAnswerIcon />, count: 156 },
    { id: 'ideas', label: 'Ideas & Innovations', icon: <LightbulbIcon />, count: 89 },
    { id: 'assistive-tech', label: 'Assistive Technologies', icon: <AccessibilityNewIcon />, count: 142 },
    { id: 'teaching', label: 'Teaching Strategies', icon: <SchoolIcon />, count: 97 },
    { id: 'resources', label: 'Shared Resources', icon: <BookmarkIcon />, count: 73 },
    { divider: true },
    { id: 'saved', label: 'Saved Posts', icon: <BookmarkIcon />, count: savedPosts.length },
    { id: 'my-discussions', label: 'My Discussions', icon: <PersonIcon />, count: 12 },
  ];
  
  // Forum categories
  const categories = [
    { id: 'general', label: 'General Discussion', color: '#3a86ff', icon: <ForumIcon fontSize="small" /> },
    { id: 'questions', label: 'Questions', color: '#ff006e', icon: <QuestionMarkIcon fontSize="small" /> },
    { id: 'tips', label: 'Tips & Tricks', color: '#2cb67d', icon: <TipsAndUpdatesIcon fontSize="small" /> },
    { id: 'resources', label: 'Resources', color: '#fb5607', icon: <SchoolIcon fontSize="small" /> },
    { id: 'feedback', label: 'Feedback', color: '#ffbe0b', icon: <FeedbackIcon fontSize="small" /> },
    { id: 'events', label: 'Events', color: '#8338ec', icon: <EventIcon fontSize="small" /> },
    { id: 'research', label: 'Research', color: '#3a5a40', icon: <BarChartIcon fontSize="small" /> },
    { id: 'support', label: 'Support', color: '#ef233c', icon: <PhoneIcon fontSize="small" /> }
  ];

  // Mock user data
  const currentUser = {
    id: 'user123',
    name: 'Alex Chen',
    avatar: 'https://i.pravatar.cc/150?img=11',
    role: 'Educator',
    joinDate: 'Member since Jan 2023',
    reputation: 856,
    isVerified: true
  };

  // Mock forum posts
  const forumPosts = [
    {
      id: 'post1',
      title: 'Adaptive Learning Technology for Students with Dyslexia',
      content: 'I\'ve been working with several students who have dyslexia, and I\'m looking for recommendations on adaptive learning technologies specifically designed for reading challenges. Has anyone had success with particular apps or software that help with text-to-speech, visual processing, or other accommodations?',
      author: {
        id: 'user456',
        name: 'Jamie Taylor',
        avatar: 'https://i.pravatar.cc/150?img=32',
        role: 'Special Ed Teacher',
        isVerified: true
      },
      category: 'questions',
      tags: ['dyslexia', 'adaptive-tech', 'reading'],
      timestamp: '2 hours ago',
      views: 127,
      replies: 12,
      lastActivity: '5 minutes ago',
      isPinned: false,
      isSolved: false,
      isNew: true
    },
    {
      id: 'post2',
      title: 'Announcing Our Spring Workshop Series on Inclusive Education',
      content: 'We\'re excited to announce our Spring Workshop Series focusing on practical strategies for inclusive education! Join us for six weekly online sessions covering topics from classroom accommodations to assistive technology integration. Registration is open now and free for all IATE members.',
      author: {
        id: 'admin1',
        name: 'Robin Nguyen',
        avatar: 'https://i.pravatar.cc/150?img=23',
        role: 'Community Manager',
        isAdmin: true
      },
      category: 'events',
      tags: ['workshop', 'professional-development', 'inclusive-education'],
      timestamp: '1 day ago',
      views: 432,
      replies: 24,
      lastActivity: '30 minutes ago',
      isPinned: true,
      isNew: false
    },
    {
      id: 'post3',
      title: 'DIY Tactile Learning Materials for Math Concepts',
      content: 'I\'ve been creating my own tactile learning materials for teaching math concepts to students with visual impairments. Using simple materials like foam sheets, cardboard, and textured fabrics, I\'ve made geometric shapes, number lines, and fraction models that students can feel. Would anyone be interested in a detailed tutorial with pictures?',
      author: {
        id: 'user789',
        name: 'Sam Rodriguez',
        avatar: 'https://i.pravatar.cc/150?img=41',
        role: 'Math Teacher',
        isVerified: true
      },
      category: 'tips',
      tags: ['tactile-learning', 'math', 'DIY', 'visual-impairment'],
      timestamp: '3 days ago',
      views: 287,
      replies: 31,
      lastActivity: '2 hours ago',
      isPinned: false,
      isSolved: false,
      isNew: false
    },
    {
      id: 'post4',
      title: 'Research on Effectiveness of Speech-to-Text for Nonverbal Students',
      content: 'I\'m conducting research on the effectiveness of speech-to-text technologies for nonverbal students who use AAC devices. Looking for existing studies or educators willing to share their observations and experiences in a brief survey. Any pointers to relevant literature would also be greatly appreciated!',
      author: {
        id: 'user321',
        name: 'Dr. Morgan Lee',
        avatar: 'https://i.pravatar.cc/150?img=15',
        role: 'Researcher',
        isVerified: true
      },
      category: 'research',
      tags: ['AAC', 'speech-to-text', 'research', 'nonverbal-communication'],
      timestamp: '4 days ago',
      views: 201,
      replies: 18,
      lastActivity: '1 day ago',
      isPinned: false,
      isSolved: false,
      isNew: false
    },
    {
      id: 'post5',
      title: 'Success Story: Using CP Chair in My Classroom',
      content: 'I wanted to share my experience using the IATE CP Chair for one of my students with cerebral palsy. The customized design has made a tremendous difference in her comfort level and ability to engage in classroom activities. Her posture has improved, and she\'s able to focus for longer periods without discomfort.',
      author: {
        id: 'user123',
        name: 'Alex Chen',
        avatar: 'https://i.pravatar.cc/150?img=11',
        role: 'Educator',
        isVerified: true
      },
      category: 'general',
      tags: ['success-story', 'cp-chair', 'classroom-implementation'],
      timestamp: '1 week ago',
      views: 345,
      replies: 28,
      lastActivity: '2 days ago',
      isPinned: false,
      isSolved: false,
      isNew: false
    },
    {
      id: 'post6',
      title: 'Feature Request: Simplified UI Mode for FlashCard Platform',
      content: 'The FlashCard Platform has been incredibly useful, but I\'m working with students who have ADHD and find the current interface a bit overwhelming. Could we consider adding a simplified UI mode with fewer visual elements and a more focused learning experience?',
      author: {
        id: 'user654',
        name: 'Jordan Smith',
        avatar: 'https://i.pravatar.cc/150?img=53',
        role: 'Special Education Coordinator',
        isVerified: false
      },
      category: 'feedback',
      tags: ['feature-request', 'flashcard-platform', 'ADHD', 'UI-design'],
      timestamp: '1 week ago',
      views: 187,
      replies: 21,
      lastActivity: '3 days ago',
      isPinned: false,
      isSolved: true,
      isNew: false
    },
    {
      id: 'post7',
      title: 'New Resources for Teaching Science to Students with Learning Disabilities',
      content: 'I\'ve just uploaded a collection of science lesson plans specifically designed for students with learning disabilities. The materials include multi-modal presentations, simplified language options, and hands-on activities for key concepts in biology, chemistry, and physics at the middle school level.',
      author: {
        id: 'user987',
        name: 'Taylor Washington',
        avatar: 'https://i.pravatar.cc/150?img=62',
        role: 'Science Teacher',
        isVerified: true
      },
      category: 'resources',
      tags: ['science', 'lesson-plans', 'learning-disabilities'],
      timestamp: '2 weeks ago',
      views: 412,
      replies: 34,
      lastActivity: '1 day ago',
      isPinned: false,
      isSolved: false,
      isNew: false
    },
    {
      id: 'post8',
      title: 'Troubleshooting Audio Issues with VisualAssist Pro',
      content: 'I\'ve been using the VisualAssist Pro screen reader with my students, but we\'re encountering some audio dropouts when using certain applications. Has anyone else experienced this issue, and if so, how did you resolve it? We\'re using the latest version on Windows 11 computers.',
      author: {
        id: 'user456',
        name: 'Casey Johnson',
        avatar: 'https://i.pravatar.cc/150?img=37',
        role: 'IT Specialist',
        isVerified: false
      },
      category: 'support',
      tags: ['visualassist-pro', 'troubleshooting', 'audio', 'screen-reader'],
      timestamp: '2 weeks ago',
      views: 156,
      replies: 15,
      lastActivity: '3 days ago',
      isPinned: false,
      isSolved: true,
      isNew: false
    }
  ];
  
  // Mock post replies (expanded view)
  const postReplies = {
    'post1': [
      {
        id: 'reply1',
        author: {
          id: 'user789',
          name: 'Sam Rodriguez',
          avatar: 'https://i.pravatar.cc/150?img=41',
          role: 'Math Teacher',
          isVerified: true
        },
        content: 'I\'ve had great success with ReadEasy for my students with dyslexia. The text-to-speech quality is excellent, and the highlighting feature helps them track along with the reading. They also have specific fonts designed for dyslexia that many of my students find helpful.',
        timestamp: '1 hour ago',
        likes: 12,
        isLiked: false
      },
      {
        id: 'reply2',
        author: {
          id: 'user321',
          name: 'Dr. Morgan Lee',
          avatar: 'https://i.pravatar.cc/150?img=15',
          role: 'Researcher',
          isVerified: true
        },
        content: 'In addition to specialized software, I\'d recommend looking into color overlays for physical reading materials. Many of my dyslexic students find that specific colors (often blue or yellow) can reduce visual stress and make text more manageable. You can get these as transparent sheets or as browser extensions for digital content.',
        timestamp: '45 minutes ago',
        likes: 8,
        isLiked: false
      },
      {
        id: 'reply3',
        author: {
          id: 'admin1',
          name: 'Robin Nguyen',
          avatar: 'https://i.pravatar.cc/150?img=23',
          role: 'Community Manager',
          isAdmin: true
        },
        content: 'We actually have a comprehensive guide on assistive technology for dyslexia in our resources section. It was updated last month and includes software recommendations, hardware tools, and implementation strategies. Here\'s the direct link: [Assistive Technology for Dyslexia Guide - IATE Resources]',
        timestamp: '30 minutes ago',
        likes: 15,
        isLiked: false
      }
    ]
  };

  // Mock trending topics
  const trendingTopics = [
    { id: 'trend1', title: 'AI tools for accessibility assessment', count: 28 },
    { id: 'trend2', title: 'New federal funding opportunities', count: 24 },
    { id: 'trend3', title: 'Inclusive remote learning strategies', count: 19 },
    { id: 'trend4', title: 'iOS 18 accessibility features', count: 16 },
    { id: 'trend5', title: 'Universal Design for Learning examples', count: 12 }
  ];

  // Mock upcoming events
  const upcomingEvents = [
    { 
      id: 'event1', 
      title: 'Assistive Tech Workshop', 
      date: 'April 15, 2025', 
      type: 'Virtual',
      url: '#'
    },
    { 
      id: 'event2', 
      title: 'Inclusive Education Conference', 
      date: 'May 3-5, 2025', 
      type: 'In-Person',
      url: '#'
    },
    { 
      id: 'event3', 
      title: 'Accessibility Hackathon', 
      date: 'May 22-23, 2025', 
      type: 'Hybrid',
      url: '#'
    }
  ];

  // Mock active users
  const activeUsers = [
    { id: 'active1', name: 'Robin Nguyen', avatar: 'https://i.pravatar.cc/150?img=23', role: 'Community Manager' },
    { id: 'active2', name: 'Jamie Taylor', avatar: 'https://i.pravatar.cc/150?img=32', role: 'Special Ed Teacher' },
    { id: 'active3', name: 'Sam Rodriguez', avatar: 'https://i.pravatar.cc/150?img=41', role: 'Math Teacher' },
    { id: 'active4', name: 'Dr. Morgan Lee', avatar: 'https://i.pravatar.cc/150?img=15', role: 'Researcher' },
    { id: 'active5', name: 'Jordan Smith', avatar: 'https://i.pravatar.cc/150?img=53', role: 'Special Education Coordinator' }
  ];

  // Filter and sort forum posts
  const filteredPosts = forumPosts.filter(post => {
    // Category filtering
    if (categoryFilter.length > 0 && !categoryFilter.includes(post.category)) {
      return false;
    }
    
    // Search query filtering
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      return (
        post.title.toLowerCase().includes(searchLower) ||
        post.content.toLowerCase().includes(searchLower) ||
        post.author.name.toLowerCase().includes(searchLower) ||
        post.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }
    
    return true;
  });

  // Sort posts
  const sortedPosts = [...filteredPosts].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    
    switch (sortOption) {
      case 'recent':
        // Simplified sort by timestamp (most recent first)
        return a.timestamp > b.timestamp ? -1 : 1;
      case 'active':
        // Sort by most recent activity
        return a.lastActivity > b.lastActivity ? -1 : 1;
      case 'popular':
        // Sort by most views
        return b.views - a.views;
      case 'replies':
        // Sort by most replies
        return b.replies - a.replies;
      default:
        return 0;
    }
  });

  // Handle category filter changes
  const handleCategoryFilterChange = (categoryId) => {
    const newFilters = [...categoryFilter];
    if (newFilters.includes(categoryId)) {
      // Remove filter if already selected
      const index = newFilters.indexOf(categoryId);
      newFilters.splice(index, 1);
    } else {
      // Add filter if not already selected
      newFilters.push(categoryId);
    }
    setCategoryFilter(newFilters);
  };

  // Handle post expansion
  const handleExpandPost = (postId) => {
    setExpandedPost(expandedPost === postId ? null : postId);
  };

  // Handle reply submission
  const handleSubmitReply = (postId, replyContent) => {
    console.log(`Reply to post ${postId}: ${replyContent}`);
    setSnackbarMessage('Your reply has been posted');
    setSnackbarOpen(true);
  };

  // Handle like/unlike post
  const handleLikePost = (postId) => {
    const newLikedPosts = [...likedPosts];
    if (newLikedPosts.includes(postId)) {
      // Unlike post
      const index = newLikedPosts.indexOf(postId);
      newLikedPosts.splice(index, 1);
      setSnackbarMessage('Post unliked');
    } else {
      // Like post
      newLikedPosts.push(postId);
      setSnackbarMessage('Post liked');
    }
    setLikedPosts(newLikedPosts);
    setSnackbarOpen(true);
  };

  // Handle save/unsave post
  const handleSavePost = (postId) => {
    const newSavedPosts = [...savedPosts];
    if (newSavedPosts.includes(postId)) {
      // Unsave post
      const index = newSavedPosts.indexOf(postId);
      newSavedPosts.splice(index, 1);
      setSnackbarMessage('Post removed from saved');
    } else {
      // Save post
      newSavedPosts.push(postId);
      setSnackbarMessage('Post saved for later');
    }
    setSavedPosts(newSavedPosts);
    setSnackbarOpen(true);
  };

  // Sidebar content
  const sidebarContent = (
    <Box sx={{ p: 2, width: 280 }}>
      <Box sx={{ mb: 3, display: { xs: 'flex', md: 'none' }, justifyContent: 'flex-end' }}>
        <IconButton onClick={() => setMobileOpen(false)}>
          <CloseIcon />
        </IconButton>
      </Box>
      
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar 
            src={currentUser.avatar} 
            alt={currentUser.name}
            sx={{ width: 48, height: 48, mr: 2 }}
          />
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {currentUser.name}
              </Typography>
              {currentUser.isVerified && (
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
              {currentUser.role}
            </Typography>
          </Box>
        </Box>
        <Button
          variant="outlined"
          fullWidth
          size="small"
          sx={{ borderRadius: 4 }}
          onClick={() => {}}
        >
          View Profile
        </Button>
      </Box>
      
      <Typography variant="subtitle2" sx={{ mb: 1, px: 1, fontWeight: 600 }}>
        DISCUSSIONS
      </Typography>
      <List sx={{ mb: 3 }} dense>
        {sidebarItems.map((item, index) => (
          item.divider ? (
            <Divider key={`divider-${index}`} sx={{ my: 2 }} />
          ) : (
            <ListItem key={item.id} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                selected={currentTab === item.id}
                onClick={() => setCurrentTab(item.id)}
                sx={{
                  borderRadius: 1,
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
                <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={item.label} 
                  primaryTypographyProps={{ variant: 'body2' }}
                />
                <Chip 
                  label={item.count} 
                  size="small"
                  sx={{ 
                    height: 24, 
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    bgcolor: currentTab === item.id 
                      ? theme.palette.primary.main
                      : theme.palette.mode === 'dark' 
                        ? alpha(theme.palette.grey[700], 0.5)
                        : alpha(theme.palette.grey[200], 0.8),
                    color: currentTab === item.id 
                      ? '#fff'
                      : theme.palette.text.secondary
                  }}
                />
              </ListItemButton>
            </ListItem>
          )
        ))}
      </List>
      
      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle2" sx={{ mb: 1, px: 1, fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>TRENDING TOPICS</span>
          <TrendingUpIcon fontSize="small" sx={{ color: 'text.secondary' }} />
        </Typography>
        <List dense disablePadding>
          {trendingTopics.map((topic) => (
            <ListItem key={topic.id} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                sx={{ 
                  py: 0.5, 
                  borderRadius: 1,
                  '&:hover': { 
                    bgcolor: theme.palette.mode === 'dark' 
                      ? alpha(theme.palette.background.default, 0.3)
                      : alpha(theme.palette.background.default, 0.8)
                  }
                }}
              >
                <ListItemText 
                  primary={topic.title} 
                  primaryTypographyProps={{ 
                    variant: 'body2',
                    sx: { 
                      textOverflow: 'ellipsis',
                      overflow: 'hidden',
                      whiteSpace: 'nowrap'
                    }
                  }}
                />
                <Typography variant="caption" color="text.secondary">
                  {topic.count}
                </Typography>
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>
      
      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle2" sx={{ mb: 1, px: 1, fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>UPCOMING EVENTS</span>
          <EventIcon fontSize="small" sx={{ color: 'text.secondary' }} />
        </Typography>
        <List dense disablePadding>
          {upcomingEvents.map((event) => (
            <ListItem key={event.id} disablePadding sx={{ mb: 1 }}>
              <ListItemButton
                sx={{ 
                  py: 0.5, 
                  borderRadius: 1,
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  '&:hover': { 
                    bgcolor: theme.palette.mode === 'dark' 
                      ? alpha(theme.palette.background.default, 0.3)
                      : alpha(theme.palette.background.default, 0.8)
                  }
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 500, width: '100%' }}>
                  {event.title}
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', mt: 0.5 }}>
                  <Typography variant="caption" color="text.secondary">
                    {event.date}
                  </Typography>
                  <Chip 
                    label={event.type}
                    size="small"
                    sx={{ 
                      height: 20, 
                      fontSize: '0.6rem',
                      bgcolor: event.type === 'Virtual' 
                        ? alpha(theme.palette.info.main, 0.1)
                        : event.type === 'Hybrid'
                          ? alpha(theme.palette.warning.main, 0.1)
                          : alpha(theme.palette.success.main, 0.1),
                      color: event.type === 'Virtual' 
                        ? theme.palette.info.main
                        : event.type === 'Hybrid'
                          ? theme.palette.warning.main
                          : theme.palette.success.main,
                    }}
                  />
                </Box>
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        <Button 
          variant="text" 
          size="small" 
          sx={{ ml: 1 }}
          endIcon={<ArrowForwardIcon fontSize="small" />}
        >
          View Calendar
        </Button>
      </Box>
      
      <Box>
        <Typography variant="subtitle2" sx={{ mb: 1, px: 1, fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>ACTIVE MEMBERS</span>
          <GroupsIcon fontSize="small" sx={{ color: 'text.secondary' }} />
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, px: 1 }}>
          {activeUsers.map((user) => (
            <Tooltip key={user.id} title={`${user.name} - ${user.role}`}>
              <Avatar 
                src={user.avatar} 
                alt={user.name}
                sx={{ 
                  width: 36, 
                  height: 36,
                  border: '2px solid',
                  borderColor: theme.palette.background.paper
                }}
              />
            </Tooltip>
          ))}
          <Avatar 
            sx={{ 
              width: 36, 
              height: 36, 
              bgcolor: 'transparent',
              border: '1px dashed',
              borderColor: 'text.disabled',
              color: 'text.secondary',
              fontSize: '0.8rem',
              fontWeight: 600
            }}
          >
            +18
          </Avatar>
        </Box>
      </Box>
    </Box>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <AppBar position="sticky" color="transparent">
          <Container maxWidth="lg">
            <Toolbar disableGutters sx={{ justifyContent: 'space-between' }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <IconButton
                  color="inherit"
                  aria-label="open drawer"
                  edge="start"
                  onClick={() => setMobileOpen(true)}
                  sx={{ mr: 2, display: { md: 'none' } }}
                >
                  <MenuIcon />
                </IconButton>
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
              </Box>
              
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
                      placeholder="Search forum..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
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
                
                {/* Notifications */}
                <Tooltip title="Notifications">
                  <IconButton
                    size="small"
                    onClick={(e) => setNotificationMenuAnchorEl(e.currentTarget)}
                    sx={{ mx: 1 }}
                  >
                    <Badge badgeContent={3} color="error">
                      <NotificationsIcon />
                    </Badge>
                  </IconButton>
                </Tooltip>
                
                {/* User menu */}
                <Box sx={{ ml: 1 }}>
                  <IconButton
                    onClick={(e) => setUserMenuAnchorEl(e.currentTarget)}
                  >
                    <Avatar
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      sx={{ width: 32, height: 32 }}
                    />
                  </IconButton>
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
              <ForumIcon sx={{ mr: 0.5 }} fontSize="inherit" />
              Community Forum
            </Typography>
          </Breadcrumbs>
        </Container>

        {/* Main content */}
        <Container maxWidth="lg" sx={{ py: 2, flexGrow: 1 }}>
          <Grid container spacing={3}>
            {/* Sidebar - Desktop */}
            <Grid item md={3} sx={{ display: { xs: 'none', md: 'block' } }}>
              <Paper 
                sx={{ 
                  borderRadius: 2,
                  height: '100%',
                  border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea'
                }}
              >
                {sidebarContent}
              </Paper>
            </Grid>
            
            {/* Main forum content */}
            <Grid item xs={12} md={9}>
              {/* Forum header */}
              <Box 
                sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  mb: 3
                }}
              >
                <Typography variant="h4" component="h1">
                  Community Forum
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setCreatePostOpen(true)}
                >
                  New Post
                </Button>
              </Box>
              
              {/* Forum controls */}
              <Paper 
                sx={{ 
                  mb: 3, 
                  p: 2, 
                  display: 'flex', 
                  flexDirection: { xs: 'column', sm: 'row' },
                  justifyContent: 'space-between',
                  alignItems: { xs: 'stretch', sm: 'center' },
                  gap: 2,
                  border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea'
                }}
              >
                {/* Category chips */}
                <Box 
                  sx={{ 
                    display: 'flex', 
                    flexWrap: 'wrap',
                    gap: 1 
                  }}
                >
                  {categories.map((category) => (
                    <Chip
                      key={category.id}
                      icon={category.icon}
                      label={category.label}
                      size="small"
                      variant={categoryFilter.includes(category.id) ? "filled" : "outlined"}
                      onClick={() => handleCategoryFilterChange(category.id)}
                      sx={{
                        borderColor: alpha(category.color, 0.6),
                        bgcolor: categoryFilter.includes(category.id) 
                          ? alpha(category.color, 0.2)
                          : 'transparent',
                        color: categoryFilter.includes(category.id)
                          ? category.color
                          : theme.palette.text.primary,
                        '&:hover': {
                          bgcolor: alpha(category.color, 0.1)
                        }
                      }}
                    />
                  ))}
                </Box>
                
                {/* Sort and filter controls */}
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<SortIcon />}
                    onClick={(e) => setSortAnchorEl(e.currentTarget)}
                  >
                    {sortOption === 'recent' && 'Recent'}
                    {sortOption === 'active' && 'Active'}
                    {sortOption === 'popular' && 'Popular'}
                    {sortOption === 'replies' && 'Most Replies'}
                  </Button>
                </Box>
              </Paper>
              
              {/* Forum posts */}
              <Box sx={{ mb: 3 }}>
                {sortedPosts.length > 0 ? (
                  <Stack spacing={2}>
                    {sortedPosts.map((post) => (
                      <Grow 
                        key={post.id} 
                        in={animateIn} 
                        timeout={800} 
                        style={{ transformOrigin: '0 0 0' }}
                      >
                        <Paper 
                          sx={{ 
                            borderRadius: 2,
                            border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea',
                            overflow: 'hidden',
                            transition: 'box-shadow 0.3s ease-in-out',
                            '&:hover': {
                              boxShadow: theme.palette.mode === 'dark' 
                                ? '0 6px 16px rgba(0,0,0,0.3)'
                                : '0 6px 16px rgba(0,0,0,0.1)'
                            },
                            borderLeft: post.isPinned ? `4px solid ${theme.palette.secondary.main}` : 'none'
                          }}
                        >
                          <Box
                            sx={{
                              position: 'relative',
                              p: 2,
                              bgcolor: post.isPinned 
                                ? alpha(theme.palette.secondary.main, theme.palette.mode === 'dark' ? 0.1 : 0.05)
                                : 'transparent'
                            }}
                          >
                            {/* Post header */}
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                                {/* Category chip */}
                                <Chip
                                  icon={categories.find(c => c.id === post.category)?.icon}
                                  label={categories.find(c => c.id === post.category)?.label || post.category}
                                  size="small"
                                  sx={{
                                    borderColor: alpha(categories.find(c => c.id === post.category)?.color || '#666', 0.6),
                                    bgcolor: alpha(categories.find(c => c.id === post.category)?.color || '#666', 0.1),
                                    color: categories.find(c => c.id === post.category)?.color || 'inherit',
                                    height: 24
                                  }}
                                />
                                
                                {/* Status indicators */}
                                {post.isPinned && (
                                  <Chip
                                    label="Pinned"
                                    size="small"
                                    color="secondary"
                                    variant="outlined"
                                    sx={{ height: 24 }}
                                  />
                                )}
                                
                                {post.isSolved && (
                                  <Chip
                                    icon={<CheckCircleIcon fontSize="small" />}
                                    label="Solved"
                                    size="small"
                                    color="success"
                                    sx={{ height: 24 }}
                                  />
                                )}
                                
                                {post.isNew && (
                                  <Chip
                                    icon={<FiberNewIcon fontSize="small" />}
                                    label="New"
                                    size="small"
                                    sx={{ 
                                      height: 24,
                                      bgcolor: alpha(theme.palette.info.main, 0.1),
                                      color: theme.palette.info.main
                                    }}
                                  />
                                )}
                              </Box>
                              
                              <Box>
                                <IconButton 
                                  size="small" 
                                  onClick={() => handleSavePost(post.id)}
                                  color={savedPosts.includes(post.id) ? 'primary' : 'default'}
                                >
                                  <BookmarkIcon fontSize="small" />
                                </IconButton>
                                <IconButton size="small">
                                  <MoreVertIcon fontSize="small" />
                                </IconButton>
                              </Box>
                            </Box>
                            
                            {/* Post title and content */}
                            <Box sx={{ mb: 2 }}>
                              <Typography 
                                variant="h6" 
                                sx={{ 
                                  fontWeight: 600, 
                                  mb: 1, 
                                  color: post.isPinned ? theme.palette.secondary.main : 'inherit' 
                                }}
                              >
                                {post.title}
                              </Typography>
                              <Typography 
                                variant="body2" 
                                color="text.secondary"
                                sx={{
                                  display: '-webkit-box',
                                  WebkitLineClamp: expandedPost === post.id ? 'unset' : 3,
                                  WebkitBoxOrient: 'vertical',
                                  overflow: 'hidden',
                                  mb: 1
                                }}
                              >
                                {post.content}
                              </Typography>
                              {post.content.length > 300 && expandedPost !== post.id && (
                                <Button 
                                  size="small" 
                                  variant="text" 
                                  sx={{ p: 0, minWidth: 'auto' }}
                                  onClick={() => handleExpandPost(post.id)}
                                >
                                  Show more
                                </Button>
                              )}
                              
                              {/* Post tags */}
                              <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                {post.tags.map((tag) => (
                                  <Chip
                                    key={tag}
                                    label={`#${tag}`}
                                    size="small"
                                    variant="outlined"
                                    sx={{
                                      height: 22,
                                      fontSize: '0.7rem',
                                      borderColor: alpha(theme.palette.text.secondary, 0.3),
                                      color: theme.palette.text.secondary
                                    }}
                                  />
                                ))}
                              </Box>
                            </Box>
                            
                            {/* Post author and metadata */}
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Avatar 
                                  src={post.author.avatar} 
                                  alt={post.author.name}
                                  sx={{ width: 32, height: 32, mr: 1 }}
                                />
                                <Box>
                                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                      {post.author.name}
                                    </Typography>
                                    {post.author.isVerified && (
                                      <VerifiedIcon 
                                        sx={{ 
                                          fontSize: 14, 
                                          ml: 0.5, 
                                          color: 'primary.main' 
                                        }}
                                      />
                                    )}
                                    {post.author.isAdmin && (
                                      <Chip
                                        label="Admin"
                                        size="small"
                                        sx={{
                                          ml: 0.5,
                                          height: 16,
                                          fontSize: '0.6rem',
                                          bgcolor: theme.palette.secondary.main,
                                          color: '#fff'
                                        }}
                                      />
                                    )}
                                  </Box>
                                  <Typography variant="caption" color="text.secondary">
                                    {post.timestamp}
                                  </Typography>
                                </Box>
                              </Box>
                              
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
                                <Tooltip title="Views">
                                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <VisibilityIcon 
                                      fontSize="small"
                                      sx={{ 
                                        fontSize: 16, 
                                        color: 'text.secondary',
                                        mr: 0.5
                                      }}
                                    />
                                    <Typography 
                                      variant="caption" 
                                      color="text.secondary"
                                    >
                                      {post.views}
                                    </Typography>
                                  </Box>
                                </Tooltip>
                                
                                <Tooltip title="Replies">
                                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <ChatIcon 
                                      fontSize="small"
                                      sx={{ 
                                        fontSize: 16, 
                                        color: 'text.secondary',
                                        mr: 0.5
                                      }}
                                    />
                                    <Typography 
                                      variant="caption" 
                                      color="text.secondary"
                                    >
                                      {post.replies}
                                    </Typography>
                                  </Box>
                                </Tooltip>
                                
                                <Button 
                                  size="small" 
                                  variant="text"
                                  endIcon={<ArrowForwardIcon fontSize="small" />}
                                  onClick={() => handleExpandPost(post.id)}
                                  sx={{ display: { xs: 'none', sm: 'flex' } }}
                                >
                                  Read more
                                </Button>
                              </Box>
                            </Box>
                          </Box>
                          
                          {/* Expanded post view with replies */}
                          <Collapse in={expandedPost === post.id}>
                            <Divider />
                            <Box sx={{ p: 2, bgcolor: alpha(theme.palette.primary.main, 0.03) }}>
                              {/* Replies */}
                              {postReplies[post.id] ? (
                                <Box sx={{ mb: 3 }}>
                                  <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                                    Replies
                                  </Typography>
                                  
                                  <Stack spacing={2}>
                                    {postReplies[post.id].map((reply) => (
                                      <Box key={reply.id} sx={{ display: 'flex', gap: 2 }}>
                                        <Avatar 
                                          src={reply.author.avatar} 
                                          alt={reply.author.name}
                                          sx={{ width: 36, height: 36 }}
                                        />
                                        <Box sx={{ flexGrow: 1 }}>
                                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                              <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                                                {reply.author.name}
                                              </Typography>
                                              {reply.author.isVerified && (
                                                <VerifiedIcon 
                                                  sx={{ 
                                                    fontSize: 14, 
                                                    ml: 0.5, 
                                                    color: 'primary.main' 
                                                  }}
                                                />
                                              )}
                                              {reply.author.isAdmin && (
                                                <Chip
                                                  label="Admin"
                                                  size="small"
                                                  sx={{
                                                    ml: 0.5,
                                                    height: 16,
                                                    fontSize: '0.6rem',
                                                    bgcolor: theme.palette.secondary.main,
                                                    color: '#fff'
                                                  }}
                                                />
                                              )}
                                              <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                                {reply.timestamp}
                                              </Typography>
                                            </Box>
                                            <Box>
                                              <IconButton size="small">
                                                <MoreVertIcon fontSize="small" />
                                              </IconButton>
                                            </Box>
                                          </Box>
                                          
                                          <Typography variant="body2" paragraph sx={{ mt: 0 }}>
                                            {reply.content}
                                          </Typography>
                                          
                                          <Box sx={{ display: 'flex', gap: 1 }}>
                                            <Button
                                              size="small"
                                              variant="text"
                                              startIcon={likedPosts.includes(reply.id) ? <ThumbUpIcon fontSize="small" /> : <ThumbUpOutlinedIcon fontSize="small" />}
                                              onClick={() => handleLikePost(reply.id)}
                                              sx={{ 
                                                py: 0, 
                                                px: 1, 
                                                minWidth: 'auto', 
                                                color: likedPosts.includes(reply.id) ? 'primary.main' : 'text.secondary' 
                                              }}
                                            >
                                              {reply.likes + (likedPosts.includes(reply.id) ? 1 : 0)}
                                            </Button>
                                            
                                            <Button
                                              size="small"
                                              variant="text"
                                              startIcon={<ReplyIcon fontSize="small" />}
                                              sx={{ py: 0, px: 1, minWidth: 'auto', color: 'text.secondary' }}
                                            >
                                              Reply
                                            </Button>
                                          </Box>
                                        </Box>
                                      </Box>
                                    ))}
                                  </Stack>
                                </Box>
                              ) : (
                                <Box sx={{ textAlign: 'center', py: 3 }}>
                                  <Typography variant="body2" color="text.secondary">
                                    No replies yet. Be the first to respond!
                                  </Typography>
                                </Box>
                              )}
                              
                              {/* Reply form */}
                              <Box sx={{ mt: 2 }}>
                                <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                                  Post a Reply
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                  <Avatar 
                                    src={currentUser.avatar} 
                                    alt={currentUser.name}
                                    sx={{ width: 36, height: 36 }}
                                  />
                                  <Box sx={{ flexGrow: 1 }}>
                                    <TextField
                                      fullWidth
                                      multiline
                                      minRows={3}
                                      placeholder="Share your thoughts..."
                                      variant="outlined"
                                      size="small"
                                      sx={{ mb: 1 }}
                                    />
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                      <Button
                                        size="small"
                                        startIcon={<AttachFileIcon fontSize="small" />}
                                        variant="text"
                                      >
                                        Attach
                                      </Button>
                                      
                                      <Button
                                        variant="contained"
                                        size="small"
                                        startIcon={<ReplyIcon fontSize="small" />}
                                        onClick={() => handleSubmitReply(post.id, 'Sample reply content')}
                                      >
                                        Post Reply
                                        </Button>
                                    </Box>
                                  </Box>
                                </Box>
                              </Box>
                            </Box>
                          </Collapse>
                        </Paper>
                      </Grow>
                    ))}
                  </Stack>
                ) : (
                  <Paper 
                    sx={{ 
                      p: 4, 
                      textAlign: 'center',
                      border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eaeaea'
                    }}
                  >
                    <ForumIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                    <Typography variant="h6" gutterBottom>
                      No discussions found
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {searchQuery 
                        ? "No results match your search. Try different keywords or clear your filters."
                        : categoryFilter.length > 0
                          ? "No discussions found with the selected categories. Try selecting different categories."
                          : "Be the first to start a discussion in this forum!"
                      }
                    </Typography>
                    <Button 
                      variant="contained" 
                      onClick={() => setCreatePostOpen(true)}
                      startIcon={<AddIcon />}
                    >
                      Create New Post
                    </Button>
                  </Paper>
                )}
              </Box>
              
              {/* Pagination */}
              {sortedPosts.length > 10 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                  <Pagination 
                    count={Math.ceil(sortedPosts.length / 10)}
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
        
        {/* Mobile sidebar drawer */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{
            keepMounted: true, // Better open performance on mobile
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { width: 280 },
          }}
        >
          {sidebarContent}
        </Drawer>
        
        {/* Create post dialog */}
        <Dialog
          open={createPostOpen}
          onClose={() => setCreatePostOpen(false)}
          fullWidth
          maxWidth="md"
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              Create New Post
              <IconButton
                edge="end"
                color="inherit"
                onClick={() => setCreatePostOpen(false)}
                aria-label="close"
              >
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              id="post-title"
              label="Title"
              type="text"
              fullWidth
              variant="outlined"
              placeholder="Enter a descriptive title"
              sx={{ mb: 2 }}
            />
            
            <FormControl fullWidth margin="dense" sx={{ mb: 2 }}>
              <InputLabel id="category-select-label">Category</InputLabel>
              <Select
                labelId="category-select-label"
                id="category-select"
                label="Category"
                defaultValue="general"
              >
                {categories.map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {category.icon}
                      <Typography sx={{ ml: 1 }}>{category.label}</Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <TextField
              margin="dense"
              id="post-content"
              label="Content"
              multiline
              rows={8}
              fullWidth
              variant="outlined"
              placeholder="Share your thoughts, questions, or ideas..."
              sx={{ mb: 2 }}
            />
            
            <Autocomplete
              multiple
              id="tags-outlined"
              options={[]}
              freeSolo
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip 
                    label={option} 
                    size="small" 
                    {...getTagProps({ index })} 
                  />
                ))
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  variant="outlined"
                  label="Tags"
                  placeholder="Add relevant tags"
                  helperText="Press Enter to add tags (e.g. education, assistive-tech)"
                />
              )}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button 
              onClick={() => setCreatePostOpen(false)}
              variant="outlined"
            >
              Cancel
            </Button>
            <Button 
              onClick={() => {
                setCreatePostOpen(false);
                setSnackbarMessage('Your post has been created successfully!');
                setSnackbarOpen(true);
              }}
              variant="contained"
            >
              Post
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
            Most Recent
          </MenuItem>
          <MenuItem 
            selected={sortOption === 'active'} 
            onClick={() => {
              setSortOption('active');
              setSortAnchorEl(null);
            }}
          >
            Most Active
          </MenuItem>
          <MenuItem 
            selected={sortOption === 'popular'} 
            onClick={() => {
              setSortOption('popular');
              setSortAnchorEl(null);
            }}
          >
            Most Popular
          </MenuItem>
          <MenuItem 
            selected={sortOption === 'replies'} 
            onClick={() => {
              setSortOption('replies');
              setSortAnchorEl(null);
            }}
          >
            Most Replies
          </MenuItem>
        </Menu>
        
        {/* User menu */}
        <Menu
          anchorEl={userMenuAnchorEl}
          open={Boolean(userMenuAnchorEl)}
          onClose={() => setUserMenuAnchorEl(null)}
        >
          <Box sx={{ px: 2, py: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <Avatar 
                src={currentUser.avatar} 
                alt={currentUser.name}
                sx={{ width: 36, height: 36, mr: 1 }}
              />
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  {currentUser.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {currentUser.role}
                </Typography>
              </Box>
            </Box>
            <Divider sx={{ my: 1 }} />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Chip 
                icon={<StarIcon fontSize="small" />} 
                label={`${currentUser.reputation} reputation`}
                size="small"
                sx={{ bgcolor: alpha(theme.palette.warning.main, 0.1), color: theme.palette.warning.main }}
              />
              <Typography variant="caption" color="text.secondary">
                {currentUser.joinDate}
              </Typography>
            </Box>
          </Box>
          <Divider />
          <MenuItem onClick={() => setUserMenuAnchorEl(null)}>
            <ListItemIcon>
              <PersonIcon fontSize="small" />
            </ListItemIcon>
            My Profile
          </MenuItem>
          <MenuItem onClick={() => setUserMenuAnchorEl(null)}>
            <ListItemIcon>
              <BookmarkIcon fontSize="small" />
            </ListItemIcon>
            Saved Posts
          </MenuItem>
          <MenuItem onClick={() => setUserMenuAnchorEl(null)}>
            <ListItemIcon>
              <SettingsIcon fontSize="small" />
            </ListItemIcon>
            Settings
          </MenuItem>
          <Divider />
          <MenuItem onClick={() => setUserMenuAnchorEl(null)}>
            Logout
          </MenuItem>
        </Menu>
        
        {/* Notification menu */}
        <Menu
          anchorEl={notificationMenuAnchorEl}
          open={Boolean(notificationMenuAnchorEl)}
          onClose={() => setNotificationMenuAnchorEl(null)}
          sx={{ width: 320 }}
          PaperProps={{
            sx: { width: 320, maxWidth: '100%' }
          }}
        >
          <Box sx={{ px: 2, py: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Notifications
            </Typography>
            <Button size="small" sx={{ textTransform: 'none' }}>
              Mark all as read
            </Button>
          </Box>
          <Divider />
          <List dense sx={{ py: 0 }}>
            <ListItem
              secondaryAction={
                <Box sx={{ ml: 1 }}>
                  <IconButton edge="end" size="small">
                    <MoreVertIcon fontSize="small" />
                  </IconButton>
                </Box>
              }
              sx={{ 
                bgcolor: alpha(theme.palette.primary.main, 0.05),
                '&:hover': {
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                }
              }}
            >
              <ListItemAvatar>
                <Avatar src="https://i.pravatar.cc/150?img=23" />
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Typography variant="body2">
                    <Typography component="span" fontWeight={600}>Robin Nguyen</Typography>
                    {' replied to your post '}
                    <Typography component="span" fontWeight={500} color="primary.main">
                      "Success Story: Using CP Chair..."
                    </Typography>
                  </Typography>
                }
                secondary="5 minutes ago"
              />
            </ListItem>
            <ListItem
              secondaryAction={
                <Box sx={{ ml: 1 }}>
                  <IconButton edge="end" size="small">
                    <MoreVertIcon fontSize="small" />
                  </IconButton>
                </Box>
              }
            >
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'secondary.main' }}>
                  <EventIcon />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Typography variant="body2">
                    {'The event '}
                    <Typography component="span" fontWeight={500}>
                      Assistive Tech Workshop
                    </Typography>
                    {' is starting tomorrow'}
                  </Typography>
                }
                secondary="2 hours ago"
              />
            </ListItem>
            <ListItem
              secondaryAction={
                <Box sx={{ ml: 1 }}>
                  <IconButton edge="end" size="small">
                    <MoreVertIcon fontSize="small" />
                  </IconButton>
                </Box>
              }
            >
              <ListItemAvatar>
                <Avatar src="https://i.pravatar.cc/150?img=41" />
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Typography variant="body2">
                    <Typography component="span" fontWeight={600}>Sam Rodriguez</Typography>
                    {' mentioned you in a comment'}
                  </Typography>
                }
                secondary="1 day ago"
              />
            </ListItem>
          </List>
          <Divider />
          <Box sx={{ p: 1, textAlign: 'center' }}>
            <Button fullWidth size="small">
              View all notifications
            </Button>
          </Box>
        </Menu>
        
        {/* Support chat button */}
        <Box sx={{ position: 'fixed', bottom: 20, right: 20 }}>
          <Tooltip title="Need help?" placement="left">
            <Fab color="primary" aria-label="chat">
              <ChatIcon />
            </Fab>
          </Tooltip>
        </Box>
        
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
      </Box>
    </ThemeProvider>
  );
};

export default CommunityForumPage;