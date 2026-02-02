import React, { useState, useEffect } from 'react';
import {
  Container, Box, Typography, Grid, Card, CardContent,
  Button, Chip, Divider, IconButton, Fade, Grow, Paper, useTheme,
  List, ListItem, ListItemIcon, ListItemText, Avatar, Accordion,
  AccordionSummary, AccordionDetails, Rating, useMediaQuery, Breadcrumbs,
  Slider, FormControlLabel, Switch, LinearProgress
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import HeadphonesIcon from '@mui/icons-material/Headphones';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import SpeedIcon from '@mui/icons-material/Speed';
import ClosedCaptionIcon from '@mui/icons-material/ClosedCaption';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import SkipNextIcon from '@mui/icons-material/SkipNext';
import SkipPreviousIcon from '@mui/icons-material/SkipPrevious';
import VolumeDownIcon from '@mui/icons-material/VolumeDown';
import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver';
import TranslateIcon from '@mui/icons-material/Translate';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import QueueMusicIcon from '@mui/icons-material/QueueMusic';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import SchoolIcon from '@mui/icons-material/School';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import MicIcon from '@mui/icons-material/Mic';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import InfoIcon from '@mui/icons-material/Info';
import SupportIcon from '@mui/icons-material/Support';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import SettingsIcon from '@mui/icons-material/Settings';
import HearingIcon from '@mui/icons-material/Hearing';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import VisibilityIcon from '@mui/icons-material/Visibility';

const AudioLearningStation = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [animateIn, setAnimateIn] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(23);
  const [speed, setSpeed] = useState(1.0);
  const [volume, setVolume] = useState(75);
  const [captionsEnabled, setCaptionsEnabled] = useState(true);
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Product color from the original component
  const productColor = '#63a4ff'; // Sky blue
  const primaryColor = '#3a86ff';

  useEffect(() => {
    setAnimateIn(true);
    window.scrollTo(0, 0);
  }, []);

  // Simulate audio progress
  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        setProgress(prev => prev >= 100 ? 0 : prev + 0.5);
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Key features
  const keyFeatures = [
    {
      title: "Advanced Text-to-Speech",
      description: "Natural-sounding AI voices with multiple language options and pronunciation control",
      icon: <RecordVoiceOverIcon />
    },
    {
      title: "Variable Speed Playback",
      description: "Adjust playback speed from 0.5x to 3x without pitch distortion for optimal learning",
      icon: <SpeedIcon />
    },
    {
      title: "Smart Captions",
      description: "Synchronized closed captions with highlighting and customizable font sizes",
      icon: <ClosedCaptionIcon />
    },
    {
      title: "Multi-Format Support",
      description: "Compatible with PDFs, eBooks, web articles, and custom audio content",
      icon: <LibraryBooksIcon />
    }
  ];

  // Learning content categories
  const contentCategories = [
    {
      id: 1,
      title: "Academic Textbooks",
      description: "Convert textbooks to audio with chapter navigation and note-taking features",
      icon: <SchoolIcon />,
      duration: "2-6 hours per book",
      languages: "50+ languages",
      features: ["Chapter bookmarks", "Note synchronization", "Quiz integration"]
    },
    {
      id: 2,
      title: "Research Papers",
      description: "Listen to academic papers with citation tracking and reference audio",
      icon: <LibraryBooksIcon />,
      duration: "20-45 minutes per paper",
      languages: "Academic terminology",
      features: ["Citation audio", "Reference linking", "Technical pronunciation"]
    },
    {
      id: 3,
      title: "Language Learning",
      description: "Interactive audio lessons with pronunciation practice and conversation simulations",
      icon: <TranslateIcon />,
      duration: "15-60 minutes per lesson",
      languages: "25+ languages",
      features: ["Pronunciation feedback", "Conversation practice", "Cultural context"]
    },
    {
      id: 4,
      title: "Accessibility Training",
      description: "Specialized content for users with hearing impairments and learning differences",
      icon: <AccessibilityNewIcon />,
      duration: "30 minutes - 2 hours",
      languages: "Sign language support",
      features: ["Visual cues", "Tactile feedback", "Custom pacing"]
    }
  ];

  // Voice options
  const voiceOptions = [
    { name: "Sarah", type: "Neural", accent: "US English", sample: "Clear and professional" },
    { name: "James", type: "Neural", accent: "UK English", sample: "Warm and engaging" },
    { name: "Maria", type: "Neural", accent: "Spanish", sample: "Expressive and natural" },
    { name: "Kenji", type: "Neural", accent: "Japanese", sample: "Precise and articulate" }
  ];

  // Testimonials
  const testimonials = [
    {
      quote: "The Audio Learning Station has revolutionized how our students with dyslexia access course materials. The variable speed feature is a game-changer.",
      author: "Dr. Amanda Chen",
      role: "Special Education Director",
      rating: 5
    },
    {
      quote: "As a student with hearing loss, the synchronized captions and visual cues make audio content finally accessible to me. This tool is incredible.",
      author: "Marcus Johnson",
      role: "Graduate Student",
      rating: 5
    },
    {
      quote: "We've seen a 40% improvement in reading comprehension since implementing the Audio Learning Station in our inclusive classrooms.",
      author: "Elena Rodriguez",
      role: "Elementary Principal",
      rating: 4
    }
  ];

  // FAQ items
  const faqItems = [
    {
      question: "How does the text-to-speech technology work?",
      answer: "Our system uses advanced neural networks to convert text to natural-sounding speech. It can handle complex formatting, technical terms, and multiple languages while maintaining proper pronunciation and intonation."
    },
    {
      question: "Can students with hearing impairments use this platform?",
      answer: "Absolutely! The platform includes synchronized captions, visual progress indicators, vibration feedback, and can integrate with hearing aids and cochlear implants through bluetooth connectivity."
    },
    {
      question: "What file formats are supported?",
      answer: "We support PDF, EPUB, DOCX, TXT, HTML, and can even convert printed materials through our OCR scanning feature. Audio files in MP3, WAV, and other formats are also supported."
    },
    {
      question: "Is there offline access available?",
      answer: "Yes, you can download content for offline listening. The mobile apps allow you to sync your progress across devices when you're back online."
    },
    {
      question: "How does the platform help with language learning?",
      answer: "Our language learning modules include native speaker pronunciation, adjustable speed for beginners, phonetic breakdowns, and interactive conversation practice with AI tutors."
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
            <Typography color="text.primary">Audio Learning Station</Typography>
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
              background: `linear-gradient(90deg, ${productColor} 0%, #4fc3f7 100%)` 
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
                    Hearing & Audio Solutions
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {['Audio', 'Accessible', 'Learning'].map((tag, idx) => (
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
                  Audio Learning Station
                </Typography>
                
                <Typography variant="body1" color="text.secondary">
                  Audio-based learning platform with text-to-speech, variable speed playback, and closed captioning for inclusive education.
                </Typography>
                
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mt: 1 }}>
                  <Button
                    variant="contained"
                    size="medium"
                    startIcon={<PlayArrowIcon />}
                    sx={{
                      bgcolor: productColor,
                      '&:hover': { bgcolor: alpha(productColor, 0.8) },
                      borderRadius: '20px',
                      px: 2
                    }}
                  >
                    Try Free Demo
                  </Button>
                  <Button
                    variant="outlined"
                    size="medium"
                    startIcon={<CloudDownloadIcon />}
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
                    Download App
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
                <HeadphonesIcon />
              </Avatar>
            </Grid>
          </Grid>
        </Paper>
      </Fade>

      {/* Interactive Audio Player Demo */}
      <Grow in={animateIn} timeout={900}>
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 4,
            borderRadius: 2,
            border: `1px solid ${theme.palette.divider}`,
            bgcolor: alpha(productColor, 0.02)
          }}
        >
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            Interactive Audio Player Demo
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={12} md={8}>
              <Paper
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: theme.palette.background.paper,
                  border: `1px solid ${alpha(productColor, 0.2)}`
                }}
              >
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    "Introduction to Inclusive Education"
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={progress} 
                    sx={{ 
                      height: 6, 
                      borderRadius: 3,
                      bgcolor: alpha(productColor, 0.1),
                      '& .MuiLinearProgress-bar': {
                        bgcolor: productColor
                      }
                    }} 
                  />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                    <Typography variant="caption">
                      {Math.floor(progress / 100 * 180)}:{String(Math.floor((progress / 100 * 180) % 60)).padStart(2, '0')}
                    </Typography>
                    <Typography variant="caption">3:00</Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, mb: 2 }}>
                  <IconButton sx={{ color: productColor }}>
                    <SkipPreviousIcon />
                  </IconButton>
                  <IconButton 
                    onClick={() => setIsPlaying(!isPlaying)}
                    sx={{ 
                      bgcolor: productColor, 
                      color: 'white',
                      '&:hover': { bgcolor: alpha(productColor, 0.8) }
                    }}
                  >
                    {isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
                  </IconButton>
                  <IconButton sx={{ color: productColor }}>
                    <SkipNextIcon />
                  </IconButton>
                </Box>

                {captionsEnabled && (
                  <Paper
                    sx={{
                      p: 1.5,
                      bgcolor: alpha(productColor, 0.05),
                      border: `1px solid ${alpha(productColor, 0.1)}`,
                      borderRadius: 1
                    }}
                  >
                    <Typography variant="body2" sx={{ textAlign: 'center', fontStyle: 'italic' }}>
                      "Inclusive education benefits all students by creating diverse learning environments that accommodate different learning styles and abilities."
                    </Typography>
                  </Paper>
                )}
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box>
                  <Typography variant="subtitle2" gutterBottom>Playback Speed</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2">0.5x</Typography>
                    <Slider
                      value={speed}
                      onChange={(e, val) => setSpeed(val)}
                      min={0.5}
                      max={2.0}
                      step={0.1}
                      marks={[{value: 1.0, label: '1x'}]}
                      sx={{ color: productColor, flexGrow: 1 }}
                    />
                    <Typography variant="body2">2x</Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    Current: {speed}x
                  </Typography>
                </Box>
                
                <Box>
                  <Typography variant="subtitle2" gutterBottom>Volume</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <VolumeDownIcon sx={{ color: productColor }} />
                    <Slider
                      value={volume}
                      onChange={(e, val) => setVolume(val)}
                      min={0}
                      max={100}
                      sx={{ color: productColor, flexGrow: 1 }}
                    />
                    <VolumeUpIcon sx={{ color: productColor }} />
                  </Box>
                </Box>
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={captionsEnabled}
                      onChange={(e) => setCaptionsEnabled(e.target.checked)}
                      sx={{ '& .MuiSwitch-thumb': { bgcolor: productColor } }}
                    />
                  }
                  label="Closed Captions"
                />
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Grow>

      {/* Key Features */}
      <Grow in={animateIn} timeout={1000}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
            Key Features
          </Typography>
          <Grid container spacing={2} sx={{ width: '100%' }}>
            {keyFeatures.map((feature, index) => {
              const colors = [
                productColor,
                '#4fc3f7',
                '#29b6f6',
                '#0288d1'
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

      {/* Content Categories */}
      <Fade in={animateIn} timeout={1200}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            Learning Content Categories
          </Typography>
          <Grid container spacing={2} sx={{ width: '100%' }}>
            {contentCategories.map((category, index) => {
              const categoryColors = [
                productColor,
                '#4fc3f7',
                '#29b6f6',
                '#0288d1'
              ];
              const categoryColor = categoryColors[index % categoryColors.length];
              
              return (
                <Grid item xs={12} sm={6} key={category.id} sx={{ width: '50%' }}>
                  <Card
                    elevation={0}
                    sx={{
                      height: '100%',
                      border: `1px solid ${alpha(categoryColor, 0.2)}`,
                      borderLeft: `4px solid ${categoryColor}`,
                      borderRadius: 2,
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      backgroundColor: alpha(categoryColor, 0.02),
                      '&:hover': {
                        transform: 'translateY(-3px)',
                        boxShadow: `0 6px 16px ${alpha(categoryColor, 0.15)}`
                      }
                    }}
                  >
                    <CardContent sx={{ p: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Avatar
                          sx={{
                            bgcolor: alpha(categoryColor, 0.1),
                            color: categoryColor,
                            mr: 1.5
                          }}
                        >
                          {category.icon}
                        </Avatar>
                        <Typography variant="h6" fontWeight={600} sx={{ color: alpha(categoryColor, 0.9) }}>
                          {category.title}
                        </Typography>
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                        {category.description}
                      </Typography>
                      
                      <Grid container spacing={1} sx={{ mb: 1 }}>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            Duration
                          </Typography>
                          <Typography variant="body2" fontWeight={500}>
                            {category.duration}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            Languages
                          </Typography>
                          <Typography variant="body2" fontWeight={500}>
                            {category.languages}
                          </Typography>
                        </Grid>
                      </Grid>
                      
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {category.features.map((feature, idx) => (
                          <Chip
                            key={idx}
                            label={feature}
                            size="small"
                            sx={{ 
                              height: 20,
                              '& .MuiChip-label': { px: 1, py: 0, fontSize: '0.7rem' },
                              borderRadius: '10px',
                              color: categoryColor,
                              bgcolor: alpha(categoryColor, 0.05)
                            }}
                          />
                        ))}
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      </Fade>

      {/* Voice Options */}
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
              background: `linear-gradient(to bottom, ${productColor} 0%, #4fc3f7 100%)` 
            }} 
          />
          
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
            <MicIcon sx={{ color: productColor, mr: 1.5, fontSize: '1.5rem' }} />
            <Typography variant="h6" fontWeight={600}>
              Natural AI Voices
            </Typography>
          </Box>
          
          <Typography variant="body2" sx={{ mb: 2, ml: 0.5 }}>
            Choose from a diverse range of high-quality voices optimized for educational content and accessibility.
          </Typography>
          
          <Grid container spacing={1}>
            {voiceOptions.map((voice, index) => {
              const colors = [productColor, '#4fc3f7', '#29b6f6', '#0288d1'];
              return (
                <Grid item xs={12} sm={6} key={index}>
                  <Box 
                    sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      p: 1,
                      borderRadius: 1,
                      bgcolor: alpha(colors[index], 0.05),
                      '&:hover': { bgcolor: alpha(colors[index], 0.08) }
                    }}
                  >
                    <Avatar
                      sx={{
                        bgcolor: alpha(colors[index], 0.1),
                        color: colors[index],
                        width: 32,
                        height: 32,
                        mr: 1.5
                      }}
                    >
                      <GraphicEqIcon />
                    </Avatar>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="subtitle2" fontWeight={600} sx={{ color: alpha(colors[index], 0.9) }}>
                        {voice.name} ({voice.type})
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        {voice.accent} • {voice.sample}
                      </Typography>
                    </Box>
                    <IconButton size="small" sx={{ color: colors[index] }}>
                      <PlayArrowIcon />
                    </IconButton>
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
            What Educators Say
          </Typography>
          <Grid container spacing={2}>
            {testimonials.map((testimonial, index) => {
              const testimonialColors = [
                productColor,
                '#4fc3f7',
                '#29b6f6'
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
              background: `linear-gradient(135deg, ${alpha(productColor, 0.07)} 0%, ${alpha('#4fc3f7', 0.05)} 100%)`,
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
              background: `linear-gradient(90deg, ${productColor} 0%, #4fc3f7 100%)` 
            }}
          />
          <Grid container spacing={3} alignItems="center" justifyContent="space-between" sx={{ position: 'relative', zIndex: 1 }}>
            <Grid item xs={12} md={7}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Transform learning through audio accessibility
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                Join thousands of educators and students who are making learning more inclusive with our Audio Learning Station.
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<PlayArrowIcon />}
                  sx={{
                    background: `linear-gradient(45deg, ${productColor} 0%, ${alpha('#4fc3f7', 0.9)} 100%)`,
                    '&:hover': {
                      background: `linear-gradient(45deg, ${productColor} 20%, ${alpha('#4fc3f7', 0.9)} 100%)`
                    },
                    borderRadius: '28px',
                    px: 3,
                    py: 1
                  }}
                >
                  Start Free Trial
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
                  Request Demo
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {[
                  {
                    icon: <LocalShippingIcon />,
                    title: "Free 30-Day Trial",
                    text: "No credit card required",
                    color: primaryColor
                  },
                  {
                    icon: <SupportIcon />,
                    title: "24/7 Support",
                    text: "Dedicated accessibility team",
                    color: '#4fc3f7'
                  },
                  {
                    icon: <InfoIcon />,
                    title: "Educational Discounts",
                    text: "Special rates for schools",
                    color: '#29b6f6'
                  }
                ].map((feature, index) => (
                  <Paper
                    key={index}
                    elevation={0}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      bgcolor: alpha(feature.color, 0.05),
                      border: `1px solid ${alpha(feature.color, 0.1)}`,
                      display: 'flex',
                      alignItems: 'center',
                      transition: 'transform 0.2s',
                      '&:hover': {
                        transform: 'translateX(5px)',
                        bgcolor: alpha(feature.color, 0.08)
                      }
                    }}
                  >
                    <Box sx={{ 
                      color: feature.color, 
                      mr: 2,
                      bgcolor: alpha(feature.color, 0.1),
                      p: 1,
                      borderRadius: '50%'
                    }}>
                      {feature.icon}
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" fontWeight={600} sx={{ color: alpha(feature.color, 0.9) }}>
                        {feature.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {feature.text}
                      </Typography>
                    </Box>
                  </Paper>
                ))}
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
                title: "Visual Contrast Reader",
                description: "Digital reader with adjustable contrast, text size, and spacing for visual processing challenges.",
                icon: <VisibilityIcon />,
                color: '#186bcc'
              },
              {
                title: "Memory Skill Builder",
                description: "Adaptive games and exercises that build working memory and cognitive skills.",
                icon: <SettingsIcon />,
                color: '#2d4a8a'
              },
              {
                title: "Adaptive Communication Board",
                description: "Customizable communication board with symbols, pictures, and words.",
                icon: <HearingIcon />,
                color: '#4a5568'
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

export default AudioLearningStation;