import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  AppBar,
  Toolbar,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Stack
} from '@mui/material';
import {
  Quiz as FlashcardIcon,
  Settings as ConfigIcon,
  Accessibility as AccessibilityIcon,
  AutoAwesome as SparkleIcon
} from '@mui/icons-material';

const theme = createTheme({
  palette: {
    primary: {
      main: '#5B21B6',
      light: '#7C3AED',
      dark: '#4C1D95',
    },
    secondary: {
      main: '#BE185D',
      light: '#EC4899',
      dark: '#9D174D',
    },
    background: {
      default: '#F8FAFC',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1E293B',
      secondary: '#475569',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h3: {
      fontWeight: 600,
      letterSpacing: '-0.02em',
    },
    h4: {
      fontWeight: 500,
      letterSpacing: '-0.01em',
    },
    h6: {
      fontWeight: 600,
    },
    body1: {
      lineHeight: 1.6,
    },
  },
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: 'none',
          border: '2px solid #E2E8F0',
          borderRadius: 16,
          '&:hover': {
            borderColor: '#7C3AED',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: 'none',
          fontWeight: 600,
          padding: '10px 20px',
        },
      },
    },
  },
});

export default function IATELanding() {
  const navigate = useNavigate();

  // Navigation handlers
  const handleFlashcardNavigation = () => {
    navigate('/flashcard/login');
  };

  const handleConfiguratorNavigation = () => {
    navigate('/cp/login');
  };

  const handleGetStarted = () => {
    navigate('/dashboard');
  };

  const handleLearnMore = () => {
    navigate('/about');
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ height: '100vh', bgcolor: 'background.default', overflow: 'hidden', position: 'relative' }}>
        
        {/* Background Image Layer */}
        {/* <Box 
          sx={{ 
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: 'url("https://images.pexels.com/photos/17925153/pexels-photo-17925153.jpeg")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            backgroundAttachment: 'fixed',
            zIndex: 0
          }}
        /> */}

        {/* Background Overlay for Content Readability */}
        <Box 
          sx={{ 
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(248, 250, 252, 0.85)',
            backdropFilter: 'blur(2px)',
            zIndex: 0
          }}
        />

        {/* Gradient Overlay for Visual Enhancement */}
        <Box 
          sx={{ 
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: `
              radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.06) 0%, transparent 50%),
              radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.06) 0%, transparent 50%),
              linear-gradient(135deg, rgba(248, 250, 252, 0.3) 0%, rgba(241, 245, 249, 0.5) 100%)
            `,
            backgroundSize: '100% 100%, 100% 100%, 100% 100%',
            backgroundRepeat: 'no-repeat',
            zIndex: 0
          }}
        />

        {/* Geometric Pattern Overlay */}
        <Box 
          sx={{ 
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: `
              repeating-linear-gradient(
                45deg,
                transparent,
                transparent 40px,
                rgba(124, 58, 237, 0.015) 40px,
                rgba(124, 58, 237, 0.015) 42px
              )
            `,
            zIndex: 0
          }}
        />

        {/* Header */}
        <AppBar 
          position="static" 
          elevation={0} 
          sx={{ 
            bgcolor: 'rgba(255, 255, 255, 0.95)', 
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid #E2E8F0',
            minHeight: 64,
            position: 'relative',
            zIndex: 2
          }}
        >
          <Toolbar sx={{ py: 0.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
              <AccessibilityIcon sx={{ mr: 2, color: '#5B21B6', fontSize: 28 }} />
              <Typography 
                variant="h6" 
                component="div" 
                sx={{ 
                  fontWeight: 700, 
                  color: 'text.primary',
                  letterSpacing: '-0.5px'
                }}
              >
                iATE
              </Typography>
            </Box>
            <Stack direction="row" spacing={1}>
              <Chip 
                label="NCAHT NISH" 
                size="small" 
                variant="outlined" 
                sx={{ 
                  borderColor: 'primary.main',
                  color: 'primary.main',
                  fontWeight: 500
                }}
              />
              <Chip 
                label="v0.1" 
                size="small" 
                sx={{ 
                  bgcolor: 'primary.main',
                  color: 'white',
                  fontWeight: 600
                }}
              />
            </Stack>
          </Toolbar>
        </AppBar>

        {/* Background 3D Elements */}
        <Box 
          sx={{ 
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            overflow: 'hidden',
            zIndex: 1
          }}
        >
          {/* 3D Cubes */}
          <Box 
            sx={{ 
              position: 'absolute',
              top: '15%',
              right: '10%',
              width: 60,
              height: 60,
              transform: 'rotateX(45deg) rotateY(-45deg)',
              transformStyle: 'preserve-3d'
            }}
          >
            <Box 
              sx={{ 
                position: 'absolute',
                width: 60,
                height: 60,
                background: 'linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 100%)',
                border: '1px solid #CBD5E1',
                boxShadow: '0 8px 32px rgba(0,0,0,0.08)'
              }} 
            />
            <Box 
              sx={{ 
                position: 'absolute',
                width: 60,
                height: 60,
                background: 'linear-gradient(135deg, #E2E8F0 0%, #CBD5E1 100%)',
                transform: 'rotateY(90deg) translateZ(60px)',
                transformOrigin: 'right'
              }} 
            />
            <Box 
              sx={{ 
                position: 'absolute',
                width: 60,
                height: 60,
                background: 'linear-gradient(135deg, #CBD5E1 0%, #94A3B8 100%)',
                transform: 'rotateX(-90deg) translateZ(60px)',
                transformOrigin: 'bottom'
              }} 
            />
          </Box>

          {/* Floating 3D Elements */}
          <Box 
            sx={{ 
              position: 'absolute',
              top: '25%',
              right: '20%',
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #F1F5F9 0%, #E2E8F0 100%)',
              boxShadow: '0 12px 48px rgba(124, 58, 237, 0.15)',
              border: '2px solid rgba(124, 58, 237, 0.1)'
            }} 
          />

          {/* Large Background Shape */}
          <Box 
            sx={{ 
              position: 'absolute',
              top: '10%',
              right: '-5%',
              width: 200,
              height: 300,
              background: 'linear-gradient(135deg, rgba(248, 250, 252, 0.8) 0%, rgba(241, 245, 249, 0.6) 100%)',
              borderRadius: '24px',
              transform: 'rotate(15deg)',
              boxShadow: '0 20px 80px rgba(0,0,0,0.04)',
              border: '1px solid rgba(226, 232, 240, 0.5)'
            }} 
          />

          {/* Bottom Left 3D Box */}
          <Box 
            sx={{ 
              position: 'absolute',
              bottom: '20%',
              left: '5%',
              width: 80,
              height: 50,
              transform: 'rotateX(60deg) rotateY(-30deg)',
              transformStyle: 'preserve-3d'
            }}
          >
            <Box 
              sx={{ 
                position: 'absolute',
                width: 80,
                height: 50,
                background: 'linear-gradient(135deg, #FEFEFE 0%, #F1F5F9 100%)',
                border: '1px solid #E2E8F0',
                boxShadow: '0 8px 32px rgba(0,0,0,0.06)'
              }} 
            />
            <Box 
              sx={{ 
                position: 'absolute',
                width: 80,
                height: 30,
                background: 'linear-gradient(135deg, #E2E8F0 0%, #CBD5E1 100%)',
                transform: 'rotateX(-90deg) translateZ(50px)',
                transformOrigin: 'bottom'
              }} 
            />
          </Box>

          {/* Center Area 3D Elements */}
          <Box 
            sx={{ 
              position: 'absolute',
              top: '35%',
              left: '50%',
              transform: 'translateX(-50%)',
              width: 120,
              height: 80,
              background: 'linear-gradient(135deg, rgba(248, 250, 252, 0.6) 0%, rgba(241, 245, 249, 0.4) 100%)',
              borderRadius: '16px',
              transform: 'translateX(-50%) rotateX(45deg) rotateY(-20deg)',
              transformStyle: 'preserve-3d',
              border: '1px solid rgba(226, 232, 240, 0.3)',
              boxShadow: '0 16px 64px rgba(0,0,0,0.08)'
            }} 
          />

          {/* Central Floating Cubes */}
          <Box 
            sx={{ 
              position: 'absolute',
              top: '25%',
              left: '45%',
              width: 32,
              height: 32,
              transform: 'rotateX(45deg) rotateY(-45deg)',
              transformStyle: 'preserve-3d'
            }}
          >
            <Box 
              sx={{ 
                position: 'absolute',
                width: 32,
                height: 32,
                background: 'linear-gradient(135deg, #FEFEFE 0%, #F1F5F9 100%)',
                border: '1px solid #E2E8F0',
                boxShadow: '0 8px 32px rgba(124, 58, 237, 0.12)'
              }} 
            />
            <Box 
              sx={{ 
                position: 'absolute',
                width: 32,
                height: 32,
                background: 'linear-gradient(135deg, #F1F5F9 0%, #E2E8F0 100%)',
                transform: 'rotateY(90deg) translateZ(32px)',
                transformOrigin: 'right'
              }} 
            />
          </Box>

          <Box 
            sx={{ 
              position: 'absolute',
              top: '55%',
              left: '55%',
              width: 28,
              height: 28,
              transform: 'rotateX(60deg) rotateY(-30deg)',
              transformStyle: 'preserve-3d'
            }}
          >
            <Box 
              sx={{ 
                position: 'absolute',
                width: 28,
                height: 28,
                background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.08) 0%, rgba(244, 114, 182, 0.04) 100%)',
                border: '1px solid rgba(236, 72, 153, 0.15)',
                borderRadius: '4px'
              }} 
            />
          </Box>

          {/* Central Geometric Patterns */}
          <Box 
            sx={{ 
              position: 'absolute',
              top: '45%',
              left: '40%',
              width: 20,
              height: 20,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.15) 0%, rgba(167, 139, 250, 0.08) 100%)',
              border: '2px solid rgba(124, 58, 237, 0.1)',
              boxShadow: '0 8px 24px rgba(124, 58, 237, 0.08)'
            }} 
          />

          <Box 
            sx={{ 
              position: 'absolute',
              top: '65%',
              left: '48%',
              width: 36,
              height: 24,
              background: 'linear-gradient(135deg, rgba(248, 250, 252, 0.8) 0%, rgba(226, 232, 240, 0.4) 100%)',
              borderRadius: '8px',
              transform: 'rotate(-12deg)',
              border: '1px solid rgba(203, 213, 225, 0.3)',
              boxShadow: '0 12px 48px rgba(0,0,0,0.06)'
            }} 
          />

          {/* Additional Center Elements */}
          <Box 
            sx={{ 
              position: 'absolute',
              top: '30%',
              left: '60%',
              width: 14,
              height: 14,
              background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.2) 0%, rgba(244, 114, 182, 0.1) 100%)',
              borderRadius: '3px',
              transform: 'rotate(30deg)',
              border: '1px solid rgba(236, 72, 153, 0.15)'
            }} 
          />

          {/* Edge Accent Geometric Shapes */}
          <Box 
            sx={{ 
              position: 'absolute',
              bottom: '15%',
              right: '15%',
              width: 24,
              height: 24,
              background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.2) 0%, rgba(244, 114, 182, 0.1) 100%)',
              borderRadius: '6px',
              transform: 'rotate(45deg)',
              border: '1px solid rgba(236, 72, 153, 0.2)'
            }} 
          />

          <Box 
            sx={{ 
              position: 'absolute',
              top: '40%',
              left: '8%',
              width: 16,
              height: 16,
              background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.2) 0%, rgba(167, 139, 250, 0.1) 100%)',
              borderRadius: '50%',
              border: '1px solid rgba(124, 58, 237, 0.2)'
            }} 
          />
        </Box>

        {/* Main Content - Horizontal Layout */}
        <Container maxWidth="xl" sx={{ height: 'calc(100vh - 64px)', py: 3, position: 'relative', zIndex: 2 }}>
          <Grid container spacing={4} sx={{ height: '100%' }}>
            
            {/* Left Side - Hero Content */}
            <Grid item xs={12} md={6} sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <Box sx={{ pr: { md: 4 } }}>
                {/* Hero Image Section */}
                <Box 
                  sx={{ 
                    position: 'relative',
                    mb: 3,
                    height: 120,
                    display: 'flex',
                    alignItems: 'center',
                    overflow: 'hidden'
                  }}
                >
                  {/* Background Shapes */}
                  <Box 
                    sx={{ 
                      position: 'absolute',
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #7C3AED 0%, #A78BFA 100%)',
                      opacity: 0.1,
                      left: 0,
                      top: 10
                    }} 
                  />
                  <Box 
                    sx={{ 
                      position: 'absolute',
                      width: 60,
                      height: 60,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #EC4899 0%, #F472B6 100%)',
                      opacity: 0.15,
                      left: 60,
                      top: 30
                    }} 
                  />
                  <Box 
                    sx={{ 
                      position: 'absolute',
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #5B21B6 0%, #7C3AED 100%)',
                      opacity: 0.2,
                      left: 100,
                      top: 5
                    }} 
                  />
                  
                  {/* Central Icon Group */}
                  <Box 
                    sx={{ 
                      position: 'relative',
                      zIndex: 2,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2
                    }}
                  >
                    <Box 
                      sx={{ 
                        width: 48,
                        height: 48,
                        borderRadius: '12px',
                        background: 'linear-gradient(135deg, #5B21B6 0%, #7C3AED 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 8px 32px rgba(91, 33, 182, 0.3)'
                      }}
                    >
                      <AccessibilityIcon sx={{ fontSize: 24, color: '#5B21B6' }} />
                    </Box>

                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #EC4899 0%, #F472B6 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 6px 24px rgba(236, 72, 153, 0.3)'
                      }}
                    >
                      <SparkleIcon sx={{ fontSize: 18, color: '#BE185D' }} />
                    </Box>
                    
                    <Box 
                      sx={{ 
                        width: 32,
                        height: 32,
                        borderRadius: '6px',
                        background: 'linear-gradient(135deg, #7C3AED 0%, #A78BFA 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 4px 16px rgba(124, 58, 237, 0.3)'
                      }}
                    >
                      <Box 
                        sx={{ 
                          width: 12,
                          height: 12,
                          borderRadius: '50%',
                          bgcolor: 'white'
                        }} 
                      />
                    </Box>
                  </Box>
                  
                  {/* Floating Elements */}
                  <Box 
                    sx={{ 
                      position: 'absolute',
                      right: 20,
                      top: 15,
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      bgcolor: 'primary.main',
                      opacity: 0.6,
                      animation: 'float 3s ease-in-out infinite',
                      '@keyframes float': {
                        '0%, 100%': { transform: 'translateY(0px)' },
                        '50%': { transform: 'translateY(-10px)' }
                      }
                    }} 
                  />
                  <Box 
                    sx={{ 
                      position: 'absolute',
                      right: 40,
                      top: 40,
                      width: 4,
                      height: 4,
                      borderRadius: '50%',
                      bgcolor: 'secondary.main',
                      opacity: 0.7,
                      animation: 'float 2s ease-in-out infinite 0.5s',
                      '@keyframes float': {
                        '0%, 100%': { transform: 'translateY(0px)' },
                        '50%': { transform: 'translateY(-8px)' }
                      }
                    }} 
                  />
                </Box>
                
                <Typography 
                  variant="h3" 
                  component="h1" 
                  sx={{ 
                    color: 'primary.main', 
                    mb: 2,
                    fontSize: { xs: '2rem', md: '2.5rem' }
                  }}
                >
                  Inclusive Assistive Technology Ecosystem
                </Typography>
                
                <Typography 
                  variant="h6" 
                  color="text.secondary" 
                  sx={{ 
                    mb: 3,
                    fontWeight: 400,
                    fontSize: '1.1rem'
                  }}
                >
                  Empowering accessibility through innovative technology solutions
                </Typography>
                
                <Typography 
                  variant="body1" 
                  color="text.secondary" 
                  sx={{ 
                    mb: 4,
                    fontSize: '1rem',
                    maxWidth: 480
                  }}
                >
                  A comprehensive platform designed to create, configure, and deliver 
                  assistive technologies for enhanced accessibility and inclusion.
                </Typography>

                {/* Call to Action Buttons */}
                <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
                  {/* <Button 
                    variant="contained" 
                    color="primary"
                    size="large"
                    onClick={handleGetStarted}
                    sx={{ 
                      px: 3,
                      py: 1.5,
                      fontSize: '1rem'
                    }}
                  >
                    Get Started
                  </Button> */}
                  <Button 
                    variant="outlined" 
                    color="primary"
                    size="large"
                    onClick={handleLearnMore}
                    sx={{ 
                      px: 3,
                      py: 1.5,
                      fontSize: '1rem'
                    }}
                  >
                    Learn More
                  </Button>
                </Stack>

                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ 
                    fontStyle: 'italic',
                    opacity: 0.8,
                    fontSize: '0.9rem'
                  }}
                >
                  Developed under NCAHT NISH • Building Tomorrow's Accessible Technology Today
                </Typography>
              </Box>
            </Grid>

            {/* Right Side - Feature Cards */}
            <Grid item xs={12} md={6} sx={{ display: 'flex', alignItems: 'center' }}>
              <Grid container spacing={3}>
                
                {/* Flashcard Platform Card */}
                <Grid item xs={12}>
                  <Card 
                    sx={{ 
                      transition: 'all 0.3s ease',
                      '&:hover': { 
                        transform: 'translateX(8px)',
                        borderColor: 'primary.main'
                      },
                      bgcolor: 'rgba(255, 255, 255, 0.95)',
                      backdropFilter: 'blur(20px)'
                    }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Stack direction="row" spacing={3} alignItems="center">
                        <Box
                          sx={{
                            width: 60,
                            height: 60,
                            borderRadius: '12px',
                            bgcolor: 'rgba(91, 33, 182, 0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <FlashcardIcon sx={{ fontSize: 28, color: '#5B21B6' }} />
                        </Box>
                        
                        <Box sx={{ flex: 1 }}>
                          <Typography 
                            variant="h6" 
                            sx={{ 
                              color: 'primary.main', 
                              mb: 1,
                              fontSize: '1.1rem',
                              fontWeight: 600
                            }}
                          >
                            Flashcard Generation Platform
                          </Typography>
                          <Typography 
                            variant="body2" 
                            color="text.secondary" 
                            sx={{ mb: 2, lineHeight: 1.5 }}
                          >
                            Create adaptive learning materials and educational flashcards 
                            tailored for diverse learning needs.
                          </Typography>
                          <Button 
                            variant="contained" 
                            color="primary"
                            size="small"
                            onClick={handleFlashcardNavigation}
                          >
                            Explore Platform
                          </Button>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Device Configurator Card */}
                <Grid item xs={12}>
                  <Card 
                    sx={{ 
                      transition: 'all 0.3s ease',
                      '&:hover': { 
                        transform: 'translateX(8px)',
                        borderColor: 'secondary.main'
                      },
                      bgcolor: 'rgba(255, 255, 255, 0.95)',
                      backdropFilter: 'blur(20px)'
                    }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Stack direction="row" spacing={3} alignItems="center">
                        <Box
                          sx={{
                            width: 60,
                            height: 60,
                            borderRadius: '12px',
                            bgcolor: 'rgba(190, 24, 93, 0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <ConfigIcon sx={{ fontSize: 28, color: '#BE185D' }} />
                        </Box>
                        
                        <Box sx={{ flex: 1 }}>
                          <Typography 
                            variant="h6" 
                            sx={{ 
                              color: 'secondary.main', 
                              mb: 1,
                              fontSize: '1.1rem',
                              fontWeight: 600
                            }}
                          >
                            Assistive Device Configurator
                          </Typography>
                          <Typography 
                            variant="body2" 
                            color="text.secondary" 
                            sx={{ mb: 2, lineHeight: 1.5 }}
                          >
                            Customize and configure assistive devices to meet individual 
                            accessibility needs with precision.
                          </Typography>
                          <Button 
                            variant="contained" 
                            color="secondary"
                            size="small"
                            onClick={handleConfiguratorNavigation}
                          >
                            Configure Device
                          </Button>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </ThemeProvider>
  );
}