import React, { useState, useEffect } from 'react';
import {
  Container, Box, Typography, Grid, Card, CardContent,
  Button, Chip, Divider, IconButton, Fade, Grow, Paper, useTheme,
  List, ListItem, ListItemIcon, ListItemText, Avatar, Accordion,
  AccordionSummary, AccordionDetails, Rating, useMediaQuery, Breadcrumbs,
  Slider, FormControlLabel, Switch, LinearProgress, CircularProgress
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import PsychologyIcon from '@mui/icons-material/Psychology';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TimerIcon from '@mui/icons-material/Timer';
import ExtensionIcon from '@mui/icons-material/Extension';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import RefreshIcon from '@mui/icons-material/Refresh';
import BarChartIcon from '@mui/icons-material/BarChart';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import PersonIcon from '@mui/icons-material/Person';
import GroupIcon from '@mui/icons-material/Group';
import SchoolIcon from '@mui/icons-material/School';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import BrainIcon from '@mui/icons-material/Psychology';
import GamepadIcon from '@mui/icons-material/Gamepad';
import AssessmentIcon from '@mui/icons-material/Assessment';
import SettingsIcon from '@mui/icons-material/Settings';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import InfoIcon from '@mui/icons-material/Info';
import SupportIcon from '@mui/icons-material/Support';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import StarIcon from '@mui/icons-material/Star';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import MemoryIcon from '@mui/icons-material/Memory';
import FlashOnIcon from '@mui/icons-material/FlashOn';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import VisibilityIcon from '@mui/icons-material/Visibility';
import HeadphonesIcon from '@mui/icons-material/Headphones';
const MemorySkillBuilder = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [animateIn, setAnimateIn] = useState(false);
  const [gameInProgress, setGameInProgress] = useState(false);
  const [currentLevel, setCurrentLevel] = useState(3);
  const [gameScore, setGameScore] = useState(0);
  const [gameProgress, setGameProgress] = useState(0);
  const [selectedSequence, setSelectedSequence] = useState([]);
  const [targetSequence] = useState([1, 3, 2, 4]); // Demo sequence
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Product color from the original component
  const productColor = '#2d4a8a'; // Deep blue
  const primaryColor = '#3a86ff';

  useEffect(() => {
    setAnimateIn(true);
    window.scrollTo(0, 0);
  }, []);

  // Simulate game progress
  useEffect(() => {
    let interval;
    if (gameInProgress) {
      interval = setInterval(() => {
        setGameProgress(prev => {
          if (prev >= 100) {
            setGameInProgress(false);
            return 0;
          }
          return prev + 2;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [gameInProgress]);

  // Key features
  const keyFeatures = [
    {
      title: "Adaptive Difficulty",
      description: "AI-powered system adjusts challenge level based on performance and learning pace",
      icon: <TrendingUpIcon />
    },
    {
      title: "Cognitive Assessment",
      description: "Real-time analysis of working memory, attention span, and processing speed",
      icon: <AssessmentIcon />
    },
    {
      title: "Personalized Training",
      description: "Custom exercise routines tailored to individual cognitive strengths and challenges",
      icon: <PersonIcon />
    },
    {
      title: "Progress Tracking",
      description: "Detailed analytics and reports to monitor cognitive improvement over time",
      icon: <BarChartIcon />
    }
  ];

  // Game categories
  const gameCategories = [
    {
      id: 1,
      title: "Working Memory Games",
      description: "Exercises that challenge temporary information storage and manipulation",
      icon: <MemoryIcon />,
      difficulty: "Beginner to Advanced",
      duration: "5-15 minutes per session",
      skills: ["Short-term memory", "Information processing", "Mental manipulation"],
      gameCount: 12
    },
    {
      id: 2,
      title: "Attention Training",
      description: "Activities designed to improve focus, concentration, and selective attention",
      icon: <FlashOnIcon />,
      difficulty: "All levels",
      duration: "3-10 minutes per game",
      skills: ["Sustained attention", "Selective focus", "Divided attention"],
      gameCount: 8
    },
    {
      id: 3,
      title: "Processing Speed",
      description: "Fast-paced exercises to enhance cognitive processing and reaction time",
      icon: <TimerIcon />,
      difficulty: "Intermediate to Expert",
      duration: "2-8 minutes per round",
      skills: ["Quick thinking", "Pattern recognition", "Rapid decision making"],
      gameCount: 10
    },
    {
      id: 4,
      title: "Brain Fitness",
      description: "Comprehensive cognitive workouts combining multiple skill areas",
      icon: <FitnessCenterIcon />,
      difficulty: "Adaptive",
      duration: "10-30 minutes per workout",
      skills: ["Multi-tasking", "Executive function", "Cognitive flexibility"],
      gameCount: 15
    }
  ];

  // Training programs
  const trainingPrograms = [
    {
      id: 1,
      title: "Student Success Program",
      description: "Designed for students with learning differences and attention challenges",
      duration: "8-week program",
      sessions: "3 sessions per week",
      targetAge: "Ages 6-18",
      features: ["School integration", "Teacher dashboard", "Parent reports", "IEP support"],
      color: productColor
    },
    {
      id: 2,
      title: "Adult Cognitive Wellness",
      description: "Maintain and improve cognitive health for adults and seniors",
      duration: "12-week program",
      sessions: "4-5 sessions per week",
      targetAge: "Ages 25+",
      features: ["Flexible scheduling", "Health tracking", "Social challenges", "Expert guidance"],
      color: '#4a5c96'
    },
    {
      id: 3,
      title: "Professional Enhancement",
      description: "Cognitive training for professionals requiring peak mental performance",
      duration: "6-week intensive",
      sessions: "Daily micro-sessions",
      targetAge: "Working adults",
      features: ["Workplace integration", "Performance metrics", "Team challenges", "Productivity insights"],
      color: '#5d6eaa'
    }
  ];

  // Demo game sequence
  const gameGrid = [1, 2, 3, 4];

  const handleGridClick = (number) => {
    if (!gameInProgress) {
      const newSequence = [...selectedSequence, number];
      setSelectedSequence(newSequence);
      
      if (newSequence.length === targetSequence.length) {
        const isCorrect = newSequence.every((num, idx) => num === targetSequence[idx]);
        if (isCorrect) {
          setGameScore(gameScore + 100);
        }
        setTimeout(() => {
          setSelectedSequence([]);
        }, 1000);
      }
    }
  };

  // Testimonials
  const testimonials = [
    {
      quote: "Our son with ADHD has shown remarkable improvement in focus and attention after using Memory Skill Builder for just 6 weeks. His teachers have noticed the difference too.",
      author: "Lisa Martinez",
      role: "Parent",
      rating: 5
    },
    {
      quote: "As an occupational therapist, I recommend Memory Skill Builder to many of my clients. The adaptive difficulty and detailed progress tracking make it invaluable for cognitive rehabilitation.",
      author: "Dr. James Richardson",
      role: "Occupational Therapist",
      rating: 5
    },
    {
      quote: "The gamification keeps our students engaged while building essential cognitive skills. We've seen significant improvements in working memory assessments.",
      author: "Rebecca Thompson",
      role: "Special Education Coordinator",
      rating: 4
    }
  ];

  // FAQ items
  const faqItems = [
    {
      question: "How does the adaptive difficulty system work?",
      answer: "Our AI algorithm continuously monitors your performance across multiple cognitive domains and adjusts exercise difficulty in real-time. If you're excelling, challenges increase; if you're struggling, the system provides more foundational practice while maintaining engagement."
    },
    {
      question: "Is this suitable for children with learning disabilities?",
      answer: "Absolutely. Memory Skill Builder is designed with input from special education experts and cognitive scientists. It's particularly effective for children with ADHD, dyslexia, and other learning differences, with customizable settings for various needs."
    },
    {
      question: "How long before I see results?",
      answer: "Many users report noticeable improvements in focus and memory within 2-3 weeks of consistent training. Significant cognitive gains typically occur after 6-8 weeks of regular practice, with continued improvement over longer periods."
    },
    {
      question: "Can multiple family members use one account?",
      answer: "Yes! Our family plans support up to 6 individual profiles, each with personalized training programs, progress tracking, and difficulty settings. Perfect for families wanting to build cognitive skills together."
    },
    {
      question: "Does it work on tablets and smartphones?",
      answer: "Memory Skill Builder is available on all major platforms including iOS, Android, Windows, and web browsers. Your progress syncs across all devices, so you can train anywhere, anytime."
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
            <Typography color="text.primary">Memory Skill Builder</Typography>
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
              background: `linear-gradient(90deg, ${productColor} 0%, #4a5c96 100%)` 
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
                    Cognitive Support Solutions
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {['Cognitive', 'Memory', 'Adaptive'].map((tag, idx) => (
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
                  Memory Skill Builder
                </Typography>
                
                <Typography variant="body1" color="text.secondary">
                  Adaptive games and exercises that build working memory and cognitive skills with customizable difficulty levels.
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
                    Start Training
                  </Button>
                  <Button
                    variant="outlined"
                    size="medium"
                    startIcon={<AssessmentIcon />}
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
                    Take Assessment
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
                <PsychologyIcon />
              </Avatar>
            </Grid>
          </Grid>
        </Paper>
      </Fade>

      {/* Interactive Memory Game Demo */}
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
            Try the Interactive Memory Challenge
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
                <Box sx={{ textAlign: 'center', mb: 2 }}>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    Sequence Memory Challenge - Level {currentLevel}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Watch the sequence, then click the squares in the same order
                  </Typography>
                  
                  {!gameInProgress && (
                    <Typography variant="body2" sx={{ mb: 2, color: productColor }}>
                      Target sequence: {targetSequence.join(' → ')}
                    </Typography>
                  )}
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                  <Grid container spacing={1} sx={{ maxWidth: 200 }}>
                    {gameGrid.map((num) => (
                      <Grid item xs={6} key={num}>
                        <Button
                          variant="outlined"
                          onClick={() => handleGridClick(num)}
                          sx={{
                            width: '100%',
                            height: 60,
                            fontSize: '1.5rem',
                            fontWeight: 'bold',
                            borderColor: selectedSequence.includes(num) ? productColor : theme.palette.divider,
                            bgcolor: selectedSequence.includes(num) ? alpha(productColor, 0.1) : 'transparent',
                            color: selectedSequence.includes(num) ? productColor : 'text.primary',
                            '&:hover': {
                              borderColor: productColor,
                              bgcolor: alpha(productColor, 0.05)
                            }
                          }}
                        >
                          {num}
                        </Button>
                      </Grid>
                    ))}
                  </Grid>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mb: 2 }}>
                  <Button
                    variant="contained"
                    onClick={() => {
                      setGameInProgress(true);
                      setSelectedSequence([]);
                    }}
                    disabled={gameInProgress}
                    sx={{ bgcolor: productColor }}
                  >
                    {gameInProgress ? 'Playing...' : 'Start Game'}
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      setSelectedSequence([]);
                      setGameProgress(0);
                      setGameInProgress(false);
                    }}
                    sx={{ color: productColor, borderColor: productColor }}
                  >
                    Reset
                  </Button>
                </Box>

                {gameInProgress && (
                  <LinearProgress 
                    variant="determinate" 
                    value={gameProgress} 
                    sx={{ 
                      height: 6, 
                      borderRadius: 3,
                      bgcolor: alpha(productColor, 0.1),
                      '& .MuiLinearProgress-bar': {
                        bgcolor: productColor
                      }
                    }} 
                  />
                )}
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Paper sx={{ p: 2, textAlign: 'center', bgcolor: alpha(productColor, 0.05) }}>
                  <Typography variant="h4" sx={{ color: productColor, fontWeight: 700 }}>
                    {gameScore}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Current Score
                  </Typography>
                </Paper>
                
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h5" sx={{ color: productColor, fontWeight: 600 }}>
                    Level {currentLevel}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Difficulty
                  </Typography>
                </Paper>
                
                <Box>
                  <Typography variant="subtitle2" gutterBottom>Cognitive Skills Trained</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {[
                      { skill: 'Working Memory', level: 85 },
                      { skill: 'Attention Span', level: 72 },
                      { skill: 'Pattern Recognition', level: 90 }
                    ].map((item, index) => (
                      <Box key={index}>
                        <Typography variant="caption">{item.skill}</Typography>
                        <LinearProgress 
                          variant="determinate" 
                          value={item.level}
                          sx={{ 
                            height: 4, 
                            borderRadius: 2,
                            bgcolor: alpha(productColor, 0.1),
                            '& .MuiLinearProgress-bar': { bgcolor: productColor }
                          }}
                        />
                      </Box>
                    ))}
                  </Box>
                </Box>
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
                '#4a5c96',
                '#5d6eaa',
                '#7081be'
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

      {/* Game Categories */}
      <Fade in={animateIn} timeout={1200}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            Training Categories
          </Typography>
          <Grid container spacing={2} sx={{ width: '100%' }}>
            {gameCategories.map((category, index) => {
              const categoryColors = [
                productColor,
                '#4a5c96',
                '#5d6eaa',
                '#7081be'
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
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="h6" fontWeight={600} sx={{ color: alpha(categoryColor, 0.9) }}>
                            {category.title}
                          </Typography>
                          <Chip
                            label={`${category.gameCount} Games`}
                            size="small"
                            sx={{
                              height: 18,
                              fontSize: '0.7rem',
                              color: categoryColor,
                              bgcolor: alpha(categoryColor, 0.1)
                            }}
                          />
                        </Box>
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                        {category.description}
                      </Typography>
                      
                      <Grid container spacing={1} sx={{ mb: 1 }}>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            Difficulty
                          </Typography>
                          <Typography variant="body2" fontWeight={500}>
                            {category.difficulty}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            Duration
                          </Typography>
                          <Typography variant="body2" fontWeight={500}>
                            {category.duration}
                          </Typography>
                        </Grid>
                      </Grid>
                      
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {category.skills.map((skill, idx) => (
                          <Chip
                            key={idx}
                            label={skill}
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

      {/* Training Programs */}
      <Grow in={animateIn} timeout={1400}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            Specialized Training Programs
          </Typography>
          <Grid container spacing={2}>
            {trainingPrograms.map((program) => (
              <Grid item xs={12} md={4} key={program.id}>
                <Card
                  elevation={0}
                  sx={{
                    height: '100%',
                    border: `1px solid ${alpha(program.color, 0.2)}`,
                    borderTop: `3px solid ${program.color}`,
                    borderRadius: 2,
                    backgroundColor: alpha(program.color, 0.02),
                    transition: 'transform 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: `0 8px 24px ${alpha(program.color, 0.15)}`
                    }
                  }}
                >
                  <CardContent sx={{ p: 2 }}>
                    <Typography variant="h6" fontWeight={600} sx={{ color: alpha(program.color, 0.9), mb: 1 }}>
                      {program.title}
                    </Typography>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {program.description}
                    </Typography>
                    
                    <Box sx={{ mb: 2 }}>
                      <Grid container spacing={1}>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="text.secondary">Duration</Typography>
                          <Typography variant="body2" fontWeight={500} sx={{ display: 'block' }}>
                            {program.duration}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="text.secondary">Sessions</Typography>
                          <Typography variant="body2" fontWeight={500} sx={{ display: 'block' }}>
                            {program.sessions}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Box>
                    
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary">Target Age</Typography>
                      <Typography variant="body2" fontWeight={500} sx={{ color: program.color }}>
                        {program.targetAge}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      {program.features.map((feature, idx) => (
                        <Box key={idx} sx={{ display: 'flex', alignItems: 'center' }}>
                          <CheckCircleOutlineIcon sx={{ color: program.color, fontSize: '0.9rem', mr: 0.5 }} />
                          <Typography variant="caption">{feature}</Typography>
                        </Box>
                      ))}
                    </Box>
                  </CardContent>
                  
                  <Box sx={{ p: 1.5, pt: 1 }}>
                    <Button
                      variant="outlined"
                      fullWidth
                      sx={{
                        color: program.color,
                        borderColor: program.color,
                        '&:hover': {
                          borderColor: program.color,
                          backgroundColor: alpha(program.color, 0.05)
                        }
                      }}
                    >
                      Learn More
                    </Button>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Grow>

      {/* Progress Tracking */}
      <Fade in={animateIn} timeout={1500}>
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
              background: `linear-gradient(to bottom, ${productColor} 0%, #4a5c96 100%)` 
            }} 
          />
          
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
            <BarChartIcon sx={{ color: productColor, mr: 1.5, fontSize: '1.5rem' }} />
            <Typography variant="h6" fontWeight={600}>
              Advanced Progress Tracking
            </Typography>
          </Box>
          
          <Typography variant="body2" sx={{ mb: 2, ml: 0.5 }}>
            Monitor cognitive improvement with detailed analytics, personalized insights, and achievement tracking.
          </Typography>
          
          <Grid container spacing={1}>
            {[
              { title: "Performance Analytics", icon: <AssessmentIcon />, description: "Detailed graphs showing improvement over time" },
              { title: "Skill Assessment", icon: <ExtensionIcon />, description: "Regular evaluation of cognitive abilities" },
              { title: "Achievement System", icon: <EmojiEventsIcon />, description: "Motivational badges and milestones" },
              { title: "Progress Reports", icon: <BarChartIcon />, description: "Shareable reports for parents and teachers" }
            ].map((item, index) => {
              const colors = [productColor, '#4a5c96', '#5d6eaa', '#7081be'];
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
      </Fade>

      {/* Testimonials */}
      <Fade in={animateIn} timeout={1600}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            Success Stories
          </Typography>
          <Grid container spacing={2}>
            {testimonials.map((testimonial, index) => {
              const testimonialColors = [
                productColor,
                '#4a5c96',
                '#5d6eaa'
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
              background: `linear-gradient(135deg, ${alpha(productColor, 0.07)} 0%, ${alpha('#4a5c96', 0.05)} 100%)`,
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
              background: `linear-gradient(90deg, ${productColor} 0%, #4a5c96 100%)` 
            }}
          />
          <Grid container spacing={3} alignItems="center" justifyContent="space-between" sx={{ position: 'relative', zIndex: 1 }}>
            <Grid item xs={12} md={7}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Ready to boost cognitive performance?
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                Start your journey to improved memory, focus, and cognitive skills with personalized training that adapts to your needs.
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<PlayArrowIcon />}
                  sx={{
                    background: `linear-gradient(45deg, ${productColor} 0%, ${alpha('#4a5c96', 0.9)} 100%)`,
                    '&:hover': {
                      background: `linear-gradient(45deg, ${productColor} 20%, ${alpha('#4a5c96', 0.9)} 100%)`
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
                  startIcon={<AssessmentIcon />}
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
                  Take Assessment
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {[
                  {
                    icon: <LocalShippingIcon />,
                    title: "7-Day Free Trial",
                    text: "Full access to all features",
                    color: primaryColor
                  },
                  {
                    icon: <SupportIcon />,
                    title: "Expert Guidance",
                    text: "Cognitive training specialists",
                    color: '#4a5c96'
                  },
                  {
                    icon: <InfoIcon />,
                    title: "Family Plans",
                    text: "Up to 6 individual profiles",
                    color: '#5d6eaa'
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
                title: "Audio Learning Station",
                description: "Audio-based learning platform with text-to-speech and variable speed playback.",
                icon: <HeadphonesIcon />,
                color: '#63a4ff'
              },
              {
                title: "Accessible FlashCard Creator",
                description: "Create customized flashcards with accessible features and high contrast options.",
                icon: <SchoolIcon />,
                color: '#a13670'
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

export default MemorySkillBuilder;