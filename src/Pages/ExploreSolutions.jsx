import React, { useState, useEffect } from 'react';
import {
  Container, Box, Typography, Grid, Card, CardContent,
  Button, Chip, TextField, InputAdornment, Tabs, Tab,
  Divider, IconButton, Fade, Grow, Paper, useTheme,
  FormControl, InputLabel, Select, MenuItem, Pagination,
  Avatar, useMediaQuery
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import SchoolIcon from '@mui/icons-material/School';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import VisibilityIcon from '@mui/icons-material/Visibility';
import HearingIcon from '@mui/icons-material/Hearing';
import PsychologyIcon from '@mui/icons-material/Psychology';
import ChairIcon from '@mui/icons-material/Chair';
import DevicesIcon from '@mui/icons-material/Devices';
import HeadphonesIcon from '@mui/icons-material/Headphones';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import ViewListIcon from '@mui/icons-material/ViewList';
import StarIcon from '@mui/icons-material/Star';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';

const ExploreSolutions = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [view, setView] = useState('grid');
  const [filterTab, setFilterTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  const [animateIn, setAnimateIn] = useState(false);
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Colors - even more muted versions
  const primaryColor = '#3a86ff'; // Blue primary color
  const secondaryColor = '#ff006e'; // Muted secondary color

  useEffect(() => {
    // Start animations after component mounts
    setAnimateIn(true);
  }, []);

  // Categories for filtering
  const categories = [
    { value: 'all', label: 'All Solutions', icon: <FilterListIcon /> },
    { value: 'mobility', label: 'Mobility Solutions', icon: <AccessibilityNewIcon /> },
    { value: 'visual', label: 'Visual Impairment', icon: <VisibilityIcon /> },
    { value: 'hearing', label: 'Hearing Solutions', icon: <HearingIcon /> },
    { value: 'cognitive', label: 'Cognitive Support', icon: <PsychologyIcon /> },
    { value: 'learning', label: 'Learning Tools', icon: <SchoolIcon /> },
    { value: 'communication', label: 'Communication Aids', icon: <DevicesIcon /> },
  ];

  // Solution items data with significantly more muted colors - blue-focused
  const solutions = [
    {
      id: 1,
      title: 'CP Chair Configurator',
      category: 'mobility',
      description: 'Custom seating solution for children with cerebral palsy, designed with precise measurements for maximum comfort and support.',
      tags: ['Mobility', 'Custom Design', 'Support'],
      featured: true,
      icon: <ChairIcon />,
      route: '/cp/login',
      color: primaryColor // Main blue
    },
    {
      id: 2,
      title: 'Accessible FlashCard Creator',
      category: 'learning',
      description: 'Create customized flashcards with accessible features like larger text, high contrast options, and simplified language.',
      tags: ['Learning', 'Visual Aids', 'Customizable'],
      featured: true,
      icon: <SchoolIcon />,
      route: '/flashcard-platform',
      color: '#a13670' // Lighter blue
    },
    {
      id: 3,
      title: 'Tactile Learning Kits',
      category: 'visual',
      description: 'Hands-on learning materials designed for students with visual impairments to explore concepts through touch.',
      tags: ['Tactile', 'Educational', 'Sensory'],
      featured: false,
      icon: <TouchAppIcon />,
      route: '/tactile-learningkits',
      color: '#ec4176' // Deeper blue
    },
    {
      id: 4,
      title: 'Visual Contrast Reader',
      category: 'visual',
      description: 'Digital reader with adjustable contrast, text size, and spacing to make reading accessible for those with visual processing challenges.',
      tags: ['Visual', 'Reading', 'Adjustable'],
      featured: false,
      icon: <VisibilityIcon />,
      route: '/contrast-reader',
      color: '#186bcc' // Navy blue
    },
    {
      id: 5,
      title: 'Adaptive Communication Board',
      category: 'communication',
      description: 'Customizable communication board with symbols, pictures, and words to help non-verbal individuals express themselves.',
      tags: ['Communication', 'Non-verbal', 'Symbols'],
      featured: false,
      icon: <DevicesIcon />,
      route: '/communication-board',
      color: '#4a5568' // Gray-blue
    },
    {
      id: 6,
      title: 'Audio Learning Station',
      category: 'hearing',
      description: 'Audio-based learning platform with text-to-speech, variable speed playback, and closed captioning for inclusive education.',
      tags: ['Audio', 'Accessible', 'Learning'],
      featured: false,
      icon: <HeadphonesIcon />,
      route: '/audio-station',
      color: '#63a4ff' // Sky blue
    },
    {
      id: 7,
      title: 'Memory Skill Builder',
      category: 'cognitive',
      description: 'Adaptive games and exercises that build working memory and cognitive skills with customizable difficulty levels.',
      tags: ['Cognitive', 'Memory', 'Adaptive'],
      featured: false,
      icon: <PsychologyIcon />,
      route: '/memory-builder',
      color: '#2d4a8a' // Deep blue
    },
    {
      id: 8,
      title: 'Sensory Integration Kit',
      category: 'cognitive',
      description: 'Collection of tools and activities designed to help with sensory processing challenges in various environments.',
      tags: ['Sensory', 'Processing', 'Integration'],
      featured: false,
      icon: <AccessibilityNewIcon />,
      route: '/sensory-kit',
      color: '#ffa45e' // Indigo blue
    },
  ];

  // Filter solutions based on category and search query
  const filteredSolutions = solutions.filter(solution => {
    const matchesCategory = category === 'all' || solution.category === category;
    const matchesSearch = solution.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      solution.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      solution.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    if (filterTab === 0) return matchesCategory && matchesSearch;
    if (filterTab === 1) return matchesCategory && matchesSearch && solution.featured;
    return matchesCategory && matchesSearch;
  });

  // Pagination logic
  const itemsPerPage = 6;
  const pageCount = Math.ceil(filteredSolutions.length / itemsPerPage);
  const displayedSolutions = filteredSolutions.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const handlePageChange = (event, value) => {
    setPage(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategoryChange = (event) => {
    setCategory(event.target.value);
    setPage(1);
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
    setPage(1);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      {/* Page Header */}
      <Box sx={{ mb: 6 }}>
        <Fade in={animateIn} timeout={800}>
          <Box>
            <Typography
              variant="h3"
              component="h1"
              gutterBottom
              sx={{
                fontWeight: 600,
                color: theme.palette.text.primary
              }}
            >
              Explore Solutions
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 'md' }}>
              Discover our range of assistive technology tools designed to promote inclusion, independence,
              and improved quality of life for individuals with diverse needs.
            </Typography>
          </Box>
        </Fade>
      </Box>

      {/* Category Pills */}
      <Fade in={animateIn} timeout={900}>
        <Box
          sx={{
            mb: 4,
            display: 'flex',
            flexWrap: { xs: 'nowrap', sm: 'wrap' }, // horizontal scroll on mobile, wrap on larger screens
            overflowX: { xs: 'auto', sm: 'visible' },
            pb: 1,
            px: 1,
            gap: 1.5, // space between pills, cleaner than mr
          }}
        >
          {categories.map((cat) => (
            <Button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              variant={category === cat.value ? 'contained' : 'outlined'}
              startIcon={cat.icon}
              sx={{
                flexShrink: 0, // prevent shrinking in horizontal scroll
                borderRadius: '24px',
                px: 2,
                py: 0.75,
                color: category === cat.value ? '#ffffff' : 'text.primary',
                borderColor:
                  category === cat.value
                    ? 'transparent'
                    : (theme) => alpha(theme.palette.text.primary, 0.2),
                boxShadow: category === cat.value ? 1 : 'none',
                whiteSpace: 'nowrap',
                textTransform: 'none',
              }}
            >
              {cat.label}
            </Button>
          ))}
        </Box>
      </Fade>


      {/* Filters and Search */}
      <Grow in={animateIn} timeout={1000}>
        <Paper
          elevation={0}
          sx={{
            p: 3,
            mb: 4,
            borderRadius: 2,
            border: `1px solid ${theme.palette.divider}`
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={5}>
              <TextField
                fullWidth
                placeholder="Search solutions..."
                value={searchQuery}
                onChange={handleSearchChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                  sx: {
                    borderRadius: 2
                  }
                }}
                variant="outlined"
                size="medium"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth variant="outlined">
                <InputLabel id="category-select-label">Category</InputLabel>
                <Select
                  labelId="category-select-label"
                  id="category-select"
                  value={category}
                  onChange={handleCategoryChange}
                  label="Category"
                  sx={{
                    borderRadius: 2
                  }}
                >
                  {categories.map((cat) => (
                    <MenuItem key={cat.value} value={cat.value}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ mr: 1, color: 'primary.main' }}>{cat.icon}</Box>
                        {cat.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} md={2}>
              <Tabs
                value={filterTab}
                onChange={(e, newValue) => {
                  setFilterTab(newValue);
                  setPage(1);
                }}
                variant="fullWidth"
                sx={{ minHeight: 0 }}
              >
                <Tab label="All" icon={<FilterListIcon />} iconPosition="start" />
                <Tab label="Featured" icon={<StarIcon />} iconPosition="start" />
              </Tabs>
            </Grid>
            {/* <Grid item xs={6} md={2}>
              <Box display="flex" justifyContent="flex-end">
                <Paper
                  elevation={0}
                  sx={{
                    display: 'flex',
                    p: 0.5,
                    borderRadius: 1,
                    bgcolor: alpha(primaryColor, 0.05),
                    border: `1px solid ${theme.palette.divider}`
                  }}
                >
                  <IconButton
                    onClick={() => setView('grid')}
                    color={view === 'grid' ? 'primary' : 'default'}
                    size="small"
                  >
                    <ViewModuleIcon />
                  </IconButton>
                  <IconButton
                    onClick={() => setView('list')}
                    color={view === 'list' ? 'primary' : 'default'}
                    size="small"
                  >
                    <ViewListIcon />
                  </IconButton>
                </Paper>
              </Box>
            </Grid> */}
          </Grid>
        </Paper>
      </Grow>

      {/* Results Summary */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="body2" color="text.secondary">
          Showing {displayedSolutions.length} of {filteredSolutions.length} solutions
        </Typography>
        <Box>
          {category !== 'all' && (
            <Chip
              label={categories.find(cat => cat.value === category)?.label}
              onDelete={() => setCategory('all')}
              size="small"
              sx={{
                mr: 1,
                borderRadius: '16px'
              }}
            />
          )}
          {searchQuery && (
            <Chip
              label={`"${searchQuery}"`}
              onDelete={() => setSearchQuery('')}
              size="small"
              sx={{
                borderRadius: '16px'
              }}
            />
          )}
        </Box>
      </Box>

      {/* Solutions Grid/List */}
      {displayedSolutions.length > 0 ? (
        <Grid container spacing={2} justifyContent="center" flexWrap="wrap">
  {displayedSolutions.map((solution) => (
    <Grid item key={solution.id} sx={{ width: '100%', maxWidth: 500, flexGrow: 1 }}>
  <Card 
    elevation={3} 
    sx={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column', 
      justifyContent: 'space-between',
      borderLeft: `6px solid ${solution.color}`,
      borderRadius: 2
    }}
  >
    <CardContent>
      <Box display="flex" alignItems="center" mb={2}>
        <Avatar sx={{ bgcolor: solution.color, mr: 2 }}>
          {solution.icon}
        </Avatar>
        <Typography variant="h6" fontWeight="bold">
          {solution.title}
        </Typography>
      </Box>
      <Typography variant="body2" color="text.secondary" mb={2}>
        {solution.description}
      </Typography>
      <Box display="flex" flexWrap="wrap" gap={1}>
        {solution.tags.map((tag, idx) => (
          <Chip key={idx} label={tag} size="small" variant="outlined" />
        ))}
      </Box>
    </CardContent>
    <Box p={2} display="flex" justifyContent="flex-end">
      <Button
        size="small"
        endIcon={<ArrowForwardIcon />}
        onClick={() => navigate(solution.route)}
      >
        Learn More
      </Button>
    </Box>
  </Card>
</Grid>

  ))}
</Grid>

      ) : (
<Box
  sx={{
    py: 8,
    textAlign: 'center',
    borderRadius: 2,
    backgroundColor: alpha(theme.palette.background.paper, 0.6),
    border: `1px dashed ${theme.palette.divider}`,
    width: '100%',
    maxWidth: 600, // or theme.breakpoints.values.sm for Material-UI breakpoints
    mx: 'auto', // centers the Box
    px: 2, // adds horizontal padding for small screens
  }}
>
  <Typography variant="h6" gutterBottom color="text.secondary">
    No solutions found matching your criteria
  </Typography>
  <Button
    variant="outlined"
    onClick={() => {
      setSearchQuery('');
      setCategory('all');
      setFilterTab(0);
    }}
    sx={{ mt: 2 }}
  >
    Reset Filters
  </Button>
</Box>

      )}

      {/* Pagination */}
      {pageCount > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}>
          <Pagination
            count={pageCount}
            page={page}
            onChange={handlePageChange}
            color="primary"
            size="large"
          />
        </Box>
      )}

      {/* Need Help Section */}
      <Fade in={animateIn} timeout={1500}>
        <Paper
          elevation={0}
          sx={{
            mt: 8,
            p: isMobile ? 3 : 4,
            borderRadius: 2,
            bgcolor: alpha(theme.palette.primary.main, 0.05),
            border: `1px solid ${theme.palette.divider}`
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={2} sx={{ textAlign: 'center' }}>
              <Avatar
                sx={{
                  width: 64,
                  height: 64,
                  mx: 'auto',
                  bgcolor: primaryColor,
                  '& svg': {
                    fontSize: 32,
                    color: '#ffffff'
                  }
                }}
              >
                <SupportAgentIcon />
              </Avatar>
            </Grid>
            <Grid item xs={12} md={7} sx={{ textAlign: { xs: 'center', md: 'left' } }}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Need help finding the right solution?
              </Typography>
              <Typography color="text.secondary">
                Our team of specialists can provide personalized recommendations based on specific needs and requirements.
              </Typography>
            </Grid>
            <Grid item xs={12} md={3} sx={{ textAlign: { xs: 'center', md: 'right' } }}>
              <Button
                variant="contained"
                size="large"
                sx={{
                  borderRadius: '24px',
                  px: 3
                }}
              >
                Contact a Specialist
              </Button>
            </Grid>
          </Grid>
        </Paper>
      </Fade>
    </Container>
  );
};

export default ExploreSolutions;