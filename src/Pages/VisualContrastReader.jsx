import React, { useState, useEffect } from 'react';
import {
  Container, Box, Typography, Grid, Card, CardContent,
  Button, Chip, Divider, IconButton, Fade, Grow, Paper, useTheme,
  List, ListItem, ListItemIcon, ListItemText, Avatar, Accordion,
  AccordionSummary, AccordionDetails, Rating, useMediaQuery, Breadcrumbs,
  Switch, FormControlLabel, Slider
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AccessibilityIcon from '@mui/icons-material/Accessibility';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import PaletteIcon from '@mui/icons-material/Palette';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import GetAppIcon from '@mui/icons-material/GetApp';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import InfoIcon from '@mui/icons-material/Info';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import SettingsIcon from '@mui/icons-material/Settings';
import ContrastIcon from '@mui/icons-material/Contrast';
import FormatSizeIcon from '@mui/icons-material/FormatSize';
import SpaceBarIcon from '@mui/icons-material/SpaceBar';
import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import SearchIcon from '@mui/icons-material/Search';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import HeadphonesIcon from '@mui/icons-material/Headphones';
import TouchAppIcon from '@mui/icons-material/TouchApp';

const VisualContrastReader = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [animateIn, setAnimateIn] = useState(false);
  const [demoSettings, setDemoSettings] = useState({
    fontSize: 16,
    contrast: 75,
    lineSpacing: 1.5,
    darkMode: false
  });
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Product color from the original component
  const productColor = '#186bcc'; // Navy blue
  const primaryColor = '#3a86ff';

  useEffect(() => {
    setAnimateIn(true);
    window.scrollTo(0, 0);
  }, []);

  // Key features
  const keyFeatures = [
    {
      title: "Adaptive Contrast Control",
      description: "Dynamically adjust text and background contrast for optimal readability",
      icon: <ContrastIcon />
    },
    {
      title: "Flexible Text Sizing",
      description: "Scale text from 50% to 300% without breaking layout or losing clarity",
      icon: <FormatSizeIcon />
    },
    {
      title: "Smart Line Spacing",
      description: "Adjustable line height and paragraph spacing for comfortable reading",
      icon: <SpaceBarIcon />
    },
    {
      title: "Voice Integration",
      description: "Built-in text-to-speech with natural-sounding voices and speed control",
      icon: <RecordVoiceOverIcon />
    }
  ];

  // Product versions
  const productVersions = [
    {
      id: 1,
      title: "Essential Reader",
      description: "Basic contrast and text size adjustments for everyday reading",
      price: "Free",
      features: ["Basic contrast control", "Text size adjustment", "Simple themes", "Basic bookmarks"],
      recommended: false
    },
    {
      id: 2,
      title: "Professional Reader",
      description: "Advanced features for students and professionals with visual processing needs",
      price: "$29.99/year",
      features: ["Advanced contrast controls", "Custom color schemes", "Text-to-speech", "Reading analytics", "Cloud sync", "Priority support"],
      recommended: true
    },
    {
      id: 3,
      title: "Enterprise Edition",
      description: "Full-featured solution for schools and organizations",
      price: "Contact us",
      features: ["All Professional features", "Multi-user management", "Custom branding", "API integration", "Training sessions", "24/7 support"],
      recommended: false
    }
  ];

  // Reading features demonstration
  const readingFeatures = [
    { title: "High Contrast Themes", icon: <PaletteIcon />, description: "Multiple pre-built themes optimized for different visual needs" },
    { title: "Reading Guides", icon: <MenuBookIcon />, description: "Visual guides and rulers to help track reading progress" },
    { title: "Smart Search", icon: <SearchIcon />, description: "Find and highlight text with visual emphasis" },
    { title: "Audio Playback", icon: <PlayArrowIcon />, description: "Listen while reading with synchronized highlighting" }
  ];

  // Testimonials
  const testimonials = [
    {
      quote: "This reader has been a game-changer for my students with dyslexia. The contrast controls help them focus on text without strain.",
      author: "Jennifer K.",
      role: "Special Education Teacher",
      rating: 5
    },
    {
      quote: "As someone with low vision, I can finally read digital documents comfortably. The text-to-speech feature is incredibly natural.",
      author: "Michael R.",
      role: "Graduate Student",
      rating: 5
    },
    {
      quote: "We've implemented this across our library system. The accessibility improvements have been remarkable for our patrons.",
      author: "Sarah P.",
      role: "Library Director",
      rating: 4
    }
  ];

  // FAQ items
  const faqItems = [
    {
      question: "What file formats does the Visual Contrast Reader support?",
      answer: "Our reader supports PDF, EPUB, TXT, DOCX, and HTML files. We're continuously adding support for additional formats based on user feedback."
    },
    {
      question: "Can I use this with screen readers?",
      answer: "Yes, the Visual Contrast Reader is fully compatible with popular screen readers like JAWS, NVDA, and VoiceOver. It also includes its own high-quality text-to-speech engine."
    },
    {
      question: "Is there a mobile version available?",
      answer: "Yes, we offer native apps for both iOS and Android that sync your settings and reading progress across all your devices."
    },
    {
      question: "How does the text-to-speech feature work?",
      answer: "Our text-to-speech uses advanced AI voices with natural intonation. You can adjust speed, pitch, and choose from multiple voice options while following along with synchronized text highlighting."
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Breadcrumb Navigation */}
      <Fade in={animateIn} timeout={600}>
        <Box sx={{ mb: 2 }}>
          <Breadcrumbs 
            separator={<NavigateNextIcon fontSize="small" />}
            aria-label="breadcrumb"
          >
            <Button
              component={RouterLink}
              to="/"
              size="small"
              startIcon={<ArrowBackIcon />}
              sx={{ textTransform: 'none' }}
            >
              Home
            </Button>
            <Button
              component={RouterLink}
              to="/explore-solutions"
              size="small"
              sx={{ textTransform: 'none' }}
            >
              Explore Solutions
            </Button>
            <Typography color="text.primary">Visual Contrast Reader</Typography>
          </Breadcrumbs>
        </Box>
      </Fade>

      {/* Hero Section */}
      <Fade in={animateIn} timeout={800}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 3 },
            mb: 4,
            borderRadius: 2,
            backgroundColor: alpha(productColor, 0.05),
            border: `1px solid ${alpha(productColor, 0.2)}`,
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <Box 
            sx={{ 
              position: 'absolute', 
              top: 0, 
              left: 0, 
              right: 0, 
              height: '3px', 
              background: `linear-gradient(90deg, ${productColor} 0%, #2196f3 100%)` 
            }} 
          />
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography 
                    variant="overline" 
                    sx={{ 
                      color: productColor,
                      fontWeight: 600,
                      letterSpacing: 1,
                      fontSize: '0.7rem'
                    }}
                  >
                    Visual Processing Solutions
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {['Visual', 'Reading', 'Adjustable'].map((tag, idx) => (
                      <Chip
                        key={idx}
                        label={tag}
                        size="small"
                        sx={{
                          backgroundColor: alpha(productColor, 0.1),
                          color: productColor,
                          fontWeight: 500,
                          height: 20,
                          '& .MuiChip-label': { px: 1 }
                        }}
                      />
                    ))}
                  </Box>
                </Box>
                
                <Typography
                  variant="h4"
                  component="h1"
                  sx={{
                    fontWeight: 700,
                    color: theme.palette.text.primary,
                    lineHeight: 1.2
                  }}
                >
                  Visual Contrast Reader
                </Typography>
                
                <Typography variant="body1" color="text.secondary">
                  Digital reader with adjustable contrast, text size, and spacing to make reading accessible for those with visual processing challenges.
                </Typography>
                
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mt: 1 }}>
                  <Button
                    variant="contained"
                    size="medium"
                    startIcon={<GetAppIcon />}
                    sx={{
                      bgcolor: productColor,
                      '&:hover': { bgcolor: alpha(productColor, 0.8) },
                      borderRadius: '20px',
                      px: 2
                    }}
                  >
                    Download Free
                  </Button>
                  <Button
                    variant="outlined"
                    size="medium"
                    startIcon={<PlayArrowIcon />}
                    sx={{
                      color: productColor,
                      borderColor: productColor,
                      '&:hover': {
                        borderColor: productColor,
                        backgroundColor: alpha(productColor, 0.05)
                      },
                      borderRadius: '20px',
                      px: 2
                    }}
                  >
                    Watch Demo
                  </Button>
                </Box>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={4} sx={{ display: 'flex', justifyContent: 'center' }}>
              <Avatar
                sx={{
                  width: { xs: 120, md: 160 },
                  height: { xs: 120, md: 160 },
                  backgroundColor: alpha(productColor, 0.1),
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)',
                  border: `3px solid ${alpha(productColor, 0.2)}`,
                  '& svg': {
                    fontSize: { xs: 60, md: 80 },
                    color: productColor
                  }
                }}
              >
                <VisibilityIcon />
              </Avatar>
            </Grid>
          </Grid>
        </Paper>
      </Fade>

      {/* Interactive Demo Section */}
      <Grow in={animateIn} timeout={900}>
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 4,
            borderRadius: 2,
            border: `1px solid ${theme.palette.divider}`,
            bgcolor: alpha('#f5f5f5', 0.3)
          }}
        >
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            Try the Interactive Demo
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box>
                  <Typography variant="subtitle2" gutterBottom>Font Size</Typography>
                  <Slider
                    value={demoSettings.fontSize}
                    onChange={(e, val) => setDemoSettings({...demoSettings, fontSize: val})}
                    min={10}
                    max={32}
                    marks={[{value: 16, label: 'Default'}]}
                    valueLabelDisplay="auto"
                    sx={{ color: productColor }}
                  />
                </Box>
                
                <Box>
                  <Typography variant="subtitle2" gutterBottom>Contrast</Typography>
                  <Slider
                    value={demoSettings.contrast}
                    onChange={(e, val) => setDemoSettings({...demoSettings, contrast: val})}
                    min={0}
                    max={100}
                    valueLabelDisplay="auto"
                    sx={{ color: productColor }}
                  />
                </Box>
                
                <Box>
                  <Typography variant="subtitle2" gutterBottom>Line Spacing</Typography>
                  <Slider
                    value={demoSettings.lineSpacing}
                    onChange={(e, val) => setDemoSettings({...demoSettings, lineSpacing: val})}
                    min={1}
                    max={3}
                    step={0.1}
                    valueLabelDisplay="auto"
                    sx={{ color: productColor }}
                  />
                </Box>
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={demoSettings.darkMode}
                      onChange={(e) => setDemoSettings({...demoSettings, darkMode: e.target.checked})}
                      sx={{ '& .MuiSwitch-thumb': { bgcolor: productColor } }}
                    />
                  }
                  label="Dark Mode"
                />
              </Box>
            </Grid>
            
            <Grid item xs={12} md={8}>
              <Paper
                sx={{
                  p: 2,
                  height: 200,
                  overflow: 'auto',
                  bgcolor: demoSettings.darkMode ? '#1a1a1a' : '#ffffff',
                  color: demoSettings.darkMode ? '#ffffff' : '#000000',
                  border: `1px solid ${alpha(productColor, 0.2)}`,
                  borderRadius: 1,
                  filter: `contrast(${demoSettings.contrast}%)`
                }}
              >
                <Typography
                  sx={{
                    fontSize: `${demoSettings.fontSize}px`,
                    lineHeight: demoSettings.lineSpacing,
                    transition: 'all 0.3s ease'
                  }}
                >
                  <strong>Sample Text for Visual Contrast Reader</strong>
                  <br /><br />
                  This interactive demo shows how the Visual Contrast Reader adapts text to your specific visual needs. 
                  You can adjust font size, contrast levels, line spacing, and color themes to create the perfect 
                  reading environment for your eyes.
                  <br /><br />
                  The software automatically remembers your preferences and applies them to any document you open, 
                  ensuring a consistent and comfortable reading experience every time.
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Paper>
      </Grow>

      {/* Key Benefits */}
      <Grow in={animateIn} timeout={1000}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
            Key Features
          </Typography>
          <Grid container spacing={2} sx={{ width: '100%' }}>
            {keyFeatures.map((feature, index) => {
              const colors = [
                productColor,
                '#2196f3',
                '#1976d2',
                '#0d47a1'
              ];
              const cardColor = colors[index % colors.length];
              
              return (
                <Grid item xs={12} sm={6} key={index} sx={{ width: '50%' }}>
                  <Card
                    elevation={0}
                    sx={{
                      height: '100%',
                      border: `1px solid ${alpha(cardColor, 0.3)}`,
                      borderLeft: `4px solid ${cardColor}`,
                      borderRadius: 2,
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      backgroundColor: alpha(cardColor, 0.03),
                      '&:hover': {
                        transform: 'translateY(-3px)',
                        boxShadow: `0 6px 16px ${alpha(cardColor, 0.2)}`
                      }
                    }}
                  >
                    <CardContent sx={{ p: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Avatar
                          sx={{
                            bgcolor: alpha(cardColor, 0.15),
                            color: cardColor,
                            width: 36,
                            height: 36,
                            mr: 1.5,
                            '& .MuiSvgIcon-root': {
                              fontSize: '1.2rem'
                            }
                          }}
                        >
                          {feature.icon}
                        </Avatar>
                        <Typography variant="subtitle1" fontWeight={600} sx={{ color: alpha(cardColor, 0.9) }}>
                          {feature.title}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {feature.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      </Grow>

      {/* Pricing Plans */}
      <Fade in={animateIn} timeout={1200}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            Choose Your Plan
          </Typography>
          <Grid container spacing={2} sx={{ width: '100%' }}>
            {productVersions.map((version, index) => {
              const planColors = [
                '#4caf50',  // Green for free
                productColor, // Navy for recommended
                '#ff9800'   // Orange for enterprise
              ];
              const planColor = planColors[index];
              
              return (
                <Grid item xs={12} md={4} key={version.id}>
                  <Card
                    elevation={version.recommended ? 2 : 0}
                    sx={{
                      height: '100%',
                      border: version.recommended 
                        ? `2px solid ${planColor}` 
                        : `1px solid ${alpha(planColor, 0.2)}`,
                      borderRadius: 2,
                      position: 'relative',
                      bgcolor: version.recommended ? alpha(planColor, 0.02) : 'transparent',
                      transition: 'transform 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: `0 8px 24px ${alpha(planColor, 0.15)}`
                      }
                    }}
                  >
                    {version.recommended && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: -10,
                          right: 20,
                          bgcolor: planColor,
                          color: 'white',
                          px: 2,
                          py: 0.5,
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          fontWeight: 600
                        }}
                      >
                        RECOMMENDED
                      </Box>
                    )}
                    
                    <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', height: '100%' }}>
                      <Box sx={{ textAlign: 'center', mb: 2 }}>
                        <Typography variant="h6" fontWeight={600} sx={{ color: planColor }}>
                          {version.title}
                        </Typography>
                        <Typography variant="h4" fontWeight={700} sx={{ color: planColor, my: 1 }}>
                          {version.price}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {version.description}
                        </Typography>
                      </Box>
                      
                      <Box sx={{ flexGrow: 1 }}>
                        {version.features.map((feature, idx) => (
                          <Box key={idx} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <CheckCircleOutlineIcon sx={{ color: planColor, fontSize: '1rem', mr: 1 }} />
                            <Typography variant="body2">{feature}</Typography>
                          </Box>
                        ))}
                      </Box>
                      
                      <Button
                        variant={version.recommended ? "contained" : "outlined"}
                        fullWidth
                        sx={{
                          mt: 2,
                          bgcolor: version.recommended ? planColor : 'transparent',
                          color: version.recommended ? 'white' : planColor,
                          borderColor: planColor,
                          '&:hover': {
                            bgcolor: version.recommended ? alpha(planColor, 0.8) : alpha(planColor, 0.05)
                          }
                        }}
                      >
                        {version.price === "Free" ? "Download" : version.price === "Contact us" ? "Contact Sales" : "Get Started"}
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      </Fade>

      {/* Reading Features */}
      <Grow in={animateIn} timeout={1400}>
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 4,
            borderRadius: 2,
            border: `1px solid ${theme.palette.divider}`,
            position: 'relative',
            overflow: 'hidden',
            background: `linear-gradient(to right, ${alpha(productColor, 0.03)} 0%, ${alpha('#f8f9fa', 0.8)} 100%)`
          }}
        >
          <Box 
            sx={{ 
              position: 'absolute', 
              left: 0,
              top: 0,
              bottom: 0,
              width: '4px', 
              background: `linear-gradient(to bottom, ${productColor} 0%, #2196f3 100%)` 
            }} 
          />
          
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
            <MenuBookIcon sx={{ color: productColor, mr: 1.5, fontSize: '1.5rem' }} />
            <Typography variant="h6" fontWeight={600}>
              Advanced Reading Tools
            </Typography>
          </Box>
          
          <Typography variant="body2" sx={{ mb: 2, ml: 0.5 }}>
            Comprehensive tools designed to enhance reading comprehension and reduce visual fatigue for all users.
          </Typography>
          
          <Grid container spacing={1}>
            {readingFeatures.map((item, index) => {
              const colors = [productColor, '#2196f3', '#1976d2', '#0d47a1'];
              return (
                <Grid item xs={12} sm={6} key={index}>
                  <Box 
                    sx={{ 
                      display: 'flex', 
                      alignItems: 'flex-start', 
                      p: 1,
                      borderRadius: 1,
                      bgcolor: alpha(colors[index], 0.05),
                      '&:hover': { bgcolor: alpha(colors[index], 0.08) }
                    }}
                  >
                    <Box sx={{ 
                      color: colors[index], 
                      mr: 1,
                      mt: 0.25,
                      bgcolor: alpha(colors[index], 0.1),
                      p: 0.5,
                      borderRadius: '50%'
                    }}>
                      {item.icon}
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" fontWeight={600} sx={{ color: alpha(colors[index], 0.9) }}>
                        {item.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.description}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        </Paper>
      </Grow>

      {/* Testimonials */}
      <Fade in={animateIn} timeout={1600}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            What Users Say
          </Typography>
          <Grid container spacing={2}>
            {testimonials.map((testimonial, index) => {
              const testimonialColors = [
                productColor,
                '#2196f3',
                '#1976d2'
              ];
              const testimonialColor = testimonialColors[index % testimonialColors.length];
              
              return (
                <Grid item xs={12} md={4} key={index}>
                  <Card
                    elevation={0}
                    sx={{
                      height: '100%',
                      position: 'relative',
                      borderRadius: 2,
                      border: `1px solid ${alpha(testimonialColor, 0.2)}`,
                      borderTop: `3px solid ${testimonialColor}`,
                      p: 2,
                      background: `linear-gradient(180deg, ${alpha(testimonialColor, 0.02)} 0%, ${alpha(testimonialColor, 0.05)} 100%)`,
                      transition: 'transform 0.2s ease-in-out',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: `0 8px 24px ${alpha(testimonialColor, 0.15)}`
                      }
                    }}
                  >
                    <Box sx={{ position: 'absolute', top: 15, right: 15 }}>
                      <FormatQuoteIcon sx={{ fontSize: 30, color: alpha(testimonialColor, 0.2) }} />
                    </Box>
                    <Rating value={testimonial.rating} readOnly size="small" sx={{ 
                      mb: 1.5, 
                      '& .MuiRating-iconFilled': { color: testimonialColor }
                    }} />
                    <Typography variant="body2" paragraph sx={{ mb: 2, zIndex: 1, position: 'relative' }}>
                      "{testimonial.quote}"
                    </Typography>
                    <Box>
                      <Typography variant="subtitle2" fontWeight={600} sx={{ color: alpha(testimonialColor, 0.9) }}>
                        {testimonial.author}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {testimonial.role}
                      </Typography>
                    </Box>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      </Fade>

      {/* FAQ Section */}
      <Grow in={animateIn} timeout={1800}>
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 4,
            borderRadius: 2,
            border: `1px solid ${theme.palette.divider}`
          }}
        >
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            Frequently Asked Questions
          </Typography>
          {faqItems.map((item, index) => (
            <Accordion
              key={index}
              elevation={0}
              disableGutters
              sx={{
                border: `1px solid ${alpha(productColor, 0.1)}`,
                borderRadius: 1,
                mb: 1,
                '&:before': { display: 'none' },
                '&.Mui-expanded': {
                  bgcolor: alpha(productColor, 0.02)
                }
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon sx={{ color: productColor }} />}
                sx={{
                  '& .MuiAccordionSummary-content': {
                    margin: '12px 0 !important',
                  },
                }}
              >
                <Typography variant="subtitle1" fontWeight={600}>
                  {item.question}
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" color="text.secondary">
                  {item.answer}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Paper>
      </Grow>

      {/* CTA Section */}
      <Fade in={animateIn} timeout={2000}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            mb: 3,
            borderRadius: 2,
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: `linear-gradient(135deg, ${alpha(productColor, 0.07)} 0%, ${alpha('#2196f3', 0.05)} 100%)`,
              zIndex: 0
            }}
          />
          <Box 
            sx={{ 
              position: 'absolute', 
              bottom: 0, 
              left: 0, 
              right: 0, 
              height: '4px', 
              background: `linear-gradient(90deg, ${productColor} 0%, #2196f3 100%)` 
            }}
          />
          <Grid container spacing={3} alignItems="center" justifyContent="space-between" sx={{ position: 'relative', zIndex: 1 }}>
            <Grid item xs={12} md={8}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Ready to transform your reading experience?
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                Download Visual Contrast Reader today and discover how personalized text settings can make reading comfortable and enjoyable again.
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<CloudDownloadIcon />}
                  sx={{
                    background: `linear-gradient(45deg, ${productColor} 0%, ${alpha('#2196f3', 0.9)} 100%)`,
                    '&:hover': {
                      background: `linear-gradient(45deg, ${productColor} 20%, ${alpha('#2196f3', 0.9)} 100%)`
                    },
                    borderRadius: '28px',
                    px: 3,
                    py: 1
                  }}
                >
                  Download Free Version
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  sx={{
                    color: productColor,
                    borderColor: productColor,
                    '&:hover': {
                      borderColor: productColor,
                      backgroundColor: alpha(productColor, 0.05)
                    },
                    borderRadius: '28px',
                    px: 3,
                    py: 1
                  }}
                >
                  Upgrade to Pro
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: productColor, fontWeight: 700 }}>
                  50,000+
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Active users worldwide
                </Typography>
                <Typography variant="h6" sx={{ color: productColor, mt: 1 }}>
                  4.8★
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Average rating
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Fade>

      {/* Related Products */}
      <Fade in={animateIn} timeout={2200}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            Related Solutions
          </Typography>
          <Grid container spacing={2}>
            {[
              {
                title: "Tactile Learning Kits",
                description: "Hands-on learning materials for students with visual impairments.",
                icon: <TouchAppIcon />,
                color: '#ec4176'
              },
              {
                title: "Audio Learning Station",
                description: "Audio-based learning platform with text-to-speech and variable speed playback.",
                icon: <HeadphonesIcon />,
                color: '#63a4ff'
              },
              {
                title: "Memory Skill Builder",
                description: "Adaptive games and exercises that build working memory and cognitive skills.",
                icon: <SettingsIcon />,
                color: '#2d4a8a'
              }
            ].map((product, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Card
                  elevation={0}
                  sx={{
                    height: '100%',
                    border: `1px solid ${theme.palette.divider}`,
                    borderLeft: `6px solid ${product.color}`,
                    borderRadius: 2,
                    transition: 'transform 0.3s, box-shadow 0.3s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)'
                    }
                  }}
                >
                  <CardContent sx={{ p: 2 }}>
                    <Box display="flex" alignItems="center" mb={1}>
                      <Avatar sx={{ bgcolor: alpha(product.color, 0.1), color: product.color, mr: 1.5, width: 32, height: 32 }}>
                        {product.icon}
                      </Avatar>
                      <Typography variant="subtitle1" fontWeight="bold">
                        {product.title}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      {product.description}
                    </Typography>
                  </CardContent>
                  <Box p={1.5} display="flex" justifyContent="flex-end">
                    <Button
                      size="small"
                      sx={{ color: product.color }}
                    >
                      Learn More
                    </Button>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Fade>
    </Container>
  );
};

export default VisualContrastReader;