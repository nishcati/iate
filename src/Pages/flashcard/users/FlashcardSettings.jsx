import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Alert,
  CircularProgress,
  Avatar,
  Stack
} from '@mui/material';
import { Person, Email, Badge, School, AdminPanelSettings, Schedule } from '@mui/icons-material';

const FlashcardSettings = () => {
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Function to decode JWT token (client-side only, no verification)
  const decodeJWT = (token) => {
    try {
      // JWT has 3 parts separated by dots
      const parts = token.split('.');
      if (parts.length !== 3) {
        throw new Error('Invalid JWT format');
      }

      // Decode the payload (second part)
      const payload = parts[1];
      // Add padding if needed for base64 decoding
      const paddedPayload = payload + '='.repeat((4 - payload.length % 4) % 4);
      const decodedPayload = JSON.parse(atob(paddedPayload.replace(/-/g, '+').replace(/_/g, '/')));
      
      return decodedPayload;
    } catch (error) {
      console.error('Error decoding JWT:', error);
      throw new Error('Failed to decode JWT token');
    }
  };

  // Get user initials for avatar
  const getUserInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');
  };

  // Get role color matching layout theme
  const getRoleColor = (role) => {
    switch (role?.toLowerCase()) {
      case 'admin':
        return '#FF6B6B'; // Red from layout
      case 'teacher':
        return '#4ECDC4'; // Teal from layout
      case 'student':
        return '#96CEB4'; // Green from layout
      case 'parent':
        return '#FECA57'; // Yellow from layout
      default:
        return '#A55EEA'; // Purple from layout
    }
  };

  // Get role icon
  const getRoleIcon = (role) => {
    switch (role?.toLowerCase()) {
      case 'admin':
        return <AdminPanelSettings />;
      case 'teacher':
        return <School />;
      case 'student':
        return <Person />;
      case 'parent':
        return <Person />;
      default:
        return <Badge />;
    }
  };

  // Format date for "User since"
  const formatUserSince = (timestamp) => {
    if (!timestamp) return 'N/A';
    
    // Handle both seconds and milliseconds timestamps
    const date = new Date(timestamp * (timestamp.toString().length === 10 ? 1000 : 1));
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  useEffect(() => {
    try {
      // Get token from sessionStorage (more secure)
      const token = sessionStorage.getItem('flashcard_auth_token') || localStorage.getItem('flashcard_auth_token');
      
      if (!token) {
        setError('No authentication token found');
        setLoading(false);
        return;
      }

      if (token === 'null' || token === 'undefined' || token.trim() === '') {
        setError('Invalid authentication token');
        setLoading(false);
        return;
      }

      // Decode the token
      const decodedToken = decodeJWT(token);
      setUserInfo(decodedToken);
      
    } catch (error) {
      console.error('Error processing token:', error);
      setError(error.message || 'Failed to process authentication token');
    } finally {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight={{ xs: '200px', sm: '300px', md: '400px' }}
      >
        <CircularProgress sx={{ color: '#4ECDC4' }} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Typography variant="body1" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
          Please try logging in again to refresh your authentication token.
        </Typography>
      </Box>
    );
  }

  if (!userInfo) {
    return (
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Alert severity="warning">
          No user information available
        </Alert>
      </Box>
    );
  }

  const roleColor = getRoleColor(userInfo.role);

  return (
    <Box sx={{ 
      p: { xs: 2, sm: 3 }, 
      maxWidth: 1200, 
      margin: '0 auto',
      width: '100%'
    }}>
      {/* Page Title */}
      <Typography 
        variant="h4" 
        gutterBottom 
        sx={{ 
          mb: { xs: 2, sm: 3, md: 4 },
          fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' },
          fontWeight: 'bold',
          background: 'linear-gradient(135deg, #FF6B6B 0%, #4ECDC4 100%)',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}
      >
        Account Settings
      </Typography>

      <Stack spacing={{ xs: 2, sm: 3, md: 4 }} direction={{ xs: 'column', md: 'row' }}>
        {/* User Profile Card */}
        <Box sx={{ flex: { md: '1 1 66%' }, width: '100%' }}>
          <Card 
            elevation={3} 
            sx={{ 
              borderRadius: { xs: 2, sm: 3 }, 
              border: `2px solid ${roleColor}15`,
              height: '100%'
            }}
          >
            <CardContent sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
              {/* Header with Avatar - Stack on mobile */}
              <Stack 
                direction={{ xs: 'column', sm: 'row' }} 
                spacing={{ xs: 2, sm: 3 }}
                alignItems={{ xs: 'center', sm: 'flex-start' }}
                mb={{ xs: 2, sm: 3 }}
              >
                <Avatar
                  sx={{ 
                    width: { xs: 60, sm: 70, md: 80 }, 
                    height: { xs: 60, sm: 70, md: 80 }, 
                    bgcolor: roleColor,
                    fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2rem' },
                    fontWeight: 'bold',
                    border: `3px solid ${roleColor}30`
                  }}
                >
                  {getUserInitials(userInfo.name)}
                </Avatar>
                
                <Box sx={{ 
                  textAlign: { xs: 'center', sm: 'left' },
                  width: { xs: '100%', sm: 'auto' }
                }}>
                  <Typography 
                    variant="h5" 
                    fontWeight="bold" 
                    gutterBottom
                    sx={{ 
                      fontSize: { xs: '1.25rem', sm: '1.5rem' },
                      wordBreak: 'break-word'
                    }}
                  >
                    {userInfo.name || 'User Profile'}
                  </Typography>
                  
                  <Chip 
                    label={userInfo.role || 'User'} 
                    icon={getRoleIcon(userInfo.role)}
                    size={window.innerWidth < 600 ? 'small' : 'medium'}
                    sx={{ 
                      fontWeight: 'medium',
                      fontSize: { xs: '0.75rem', sm: '0.8125rem' },
                      bgcolor: `${roleColor}15`,
                      color: roleColor,
                      border: `1px solid ${roleColor}30`,
                      mb: { xs: 1, sm: 0 },
                      '& .MuiChip-icon': {
                        color: roleColor
                      }
                    }}
                  />
                  
                  {(userInfo.created_at || userInfo.createdAt || userInfo.iat) && (
                    <Stack 
                      direction="row" 
                      alignItems="center" 
                      spacing={0.5}
                      mt={1}
                      justifyContent={{ xs: 'center', sm: 'flex-start' }}
                    >
                      <Schedule sx={{ fontSize: { xs: 14, sm: 16 }, color: '#666' }} />
                      <Typography 
                        variant="caption" 
                        color="text.secondary"
                        sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                      >
                        User since {formatUserSince(userInfo.created_at || userInfo.createdAt || userInfo.iat)}
                      </Typography>
                    </Stack>
                  )}
                </Box>
              </Stack>
              
              {/* User Details - Responsive Grid */}
              <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }}>
                {userInfo.id && (
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ 
                      p: { xs: 1.5, sm: 2 }, 
                      bgcolor: `${roleColor}08`, 
                      borderRadius: { xs: 1.5, sm: 2 },
                      border: `1px solid ${roleColor}20`
                    }}>
                      <Typography 
                        variant="subtitle2" 
                        color="text.secondary" 
                        gutterBottom
                        sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                      >
                        User ID
                      </Typography>
                      <Typography 
                        variant="body1" 
                        fontWeight="medium"
                        sx={{ 
                          fontSize: { xs: '0.875rem', sm: '1rem' },
                          wordBreak: 'break-all'
                        }}
                      >
                        {userInfo.id}
                      </Typography>
                    </Box>
                  </Grid>
                )}
                
                {userInfo.email && (
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ 
                      p: { xs: 1.5, sm: 2 }, 
                      bgcolor: `${roleColor}08`, 
                      borderRadius: { xs: 1.5, sm: 2 },
                      border: `1px solid ${roleColor}20`
                    }}>
                      <Typography 
                        variant="subtitle2" 
                        color="text.secondary" 
                        gutterBottom
                        sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                      >
                        Email Address
                      </Typography>
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Email sx={{ 
                          fontSize: { xs: 16, sm: 18 }, 
                          color: roleColor,
                          flexShrink: 0
                        }} />
                        <Typography 
                          variant="body1" 
                          fontWeight="medium"
                          sx={{ 
                            fontSize: { xs: '0.875rem', sm: '1rem' },
                            wordBreak: 'break-word',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                        >
                          {userInfo.email}
                        </Typography>
                      </Stack>
                    </Box>
                  </Grid>
                )}

                {userInfo.username && (
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ 
                      p: { xs: 1.5, sm: 2 }, 
                      bgcolor: `${roleColor}08`, 
                      borderRadius: { xs: 1.5, sm: 2 },
                      border: `1px solid ${roleColor}20`
                    }}>
                      <Typography 
                        variant="subtitle2" 
                        color="text.secondary" 
                        gutterBottom
                        sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                      >
                        Username
                      </Typography>
                      <Typography 
                        variant="body1" 
                        fontWeight="medium"
                        sx={{ 
                          fontSize: { xs: '0.875rem', sm: '1rem' },
                          wordBreak: 'break-word'
                        }}
                      >
                        {userInfo.username}
                      </Typography>
                    </Box>
                  </Grid>
                )}

                {userInfo.permissions && (
                  <Grid item xs={12}>
                    <Box sx={{ 
                      p: { xs: 1.5, sm: 2 }, 
                      bgcolor: `${roleColor}08`, 
                      borderRadius: { xs: 1.5, sm: 2 },
                      border: `1px solid ${roleColor}20`
                    }}>
                      <Typography 
                        variant="subtitle2" 
                        color="text.secondary" 
                        gutterBottom
                        sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                      >
                        Permissions
                      </Typography>
                      <Box display="flex" flexWrap="wrap" gap={{ xs: 0.5, sm: 1 }}>
                        {Object.entries(userInfo.permissions).map(([key, value]) => 
                          value && (
                            <Chip
                              key={key}
                              label={key.replace(/([A-Z])/g, ' $1').toLowerCase()}
                              size="small"
                              variant="outlined"
                              sx={{
                                fontSize: { xs: '0.7rem', sm: '0.75rem' },
                                height: { xs: 24, sm: 28 },
                                borderColor: roleColor,
                                color: roleColor,
                                '&:hover': {
                                  bgcolor: `${roleColor}15`
                                }
                              }}
                            />
                          )
                        )}
                      </Box>
                    </Box>
                  </Grid>
                )}
              </Grid>
            </CardContent>
          </Card>
        </Box>

        {/* Profile Illustration Card */}
        <Box sx={{ flex: { md: '1 1 34%' }, width: '100%' }}>
          <Card 
            elevation={3} 
            sx={{ 
              borderRadius: { xs: 2, sm: 3 }, 
              background: 'linear-gradient(135deg, #FF6B6B 0%, #4ECDC4 100%)',
              height: '100%',
              minHeight: { xs: 'auto', md: '100%' }
            }}
          >
            <CardContent sx={{ 
              p: { xs: 2, sm: 3, md: 4 }, 
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Box sx={{ 
                mb: { xs: 1.5, sm: 2 },
                width: '100%',
                maxWidth: { xs: '180px', sm: '220px', md: '240px' },
                height: 'auto'
              }}>
                <svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 240 240"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  preserveAspectRatio="xMidYMid meet"
                >
                  {/* Background Circle */}
                  <circle cx="120" cy="120" r="120" fill="#f8f9fa" />
                  
                  {/* Person Body */}
                  <ellipse cx="120" cy="180" rx="45" ry="25" fill="#e9ecef" />
                  
                  {/* Person Head */}
                  <circle cx="120" cy="100" r="35" fill="#FECA57" />
                  
                  {/* Hair */}
                  <path d="M85 85 C85 65, 105 55, 120 55 C135 55, 155 65, 155 85 C155 75, 145 70, 135 72 C125 65, 115 65, 105 72 C95 70, 85 75, 85 85 Z" fill="#6c757d" />
                  
                  {/* Eyes */}
                  <circle cx="110" cy="95" r="3" fill="#495057" />
                  <circle cx="130" cy="95" r="3" fill="#495057" />
                  
                  {/* Nose */}
                  <ellipse cx="120" cy="105" rx="2" ry="3" fill="#FECA57" stroke="#f8f9fa" strokeWidth="1" />
                  
                  {/* Mouth */}
                  <path d="M115 115 Q120 120 125 115" stroke="#495057" strokeWidth="2" fill="none" strokeLinecap="round" />
                  
                  {/* Shirt */}
                  <path d="M75 155 L85 145 C95 140, 105 140, 120 140 C135 140, 145 140, 155 145 L165 155 L165 200 L75 200 Z" fill="#4ECDC4" />
                  
                  {/* Collar */}
                  <path d="M105 140 L115 150 L120 145 L125 150 L135 140" fill="#FF6B6B" />
                  
                  {/* Arms */}
                  <ellipse cx="80" cy="160" rx="12" ry="30" fill="#FECA57" />
                  <ellipse cx="160" cy="160" rx="12" ry="30" fill="#FECA57" />
                  
                  {/* Hands */}
                  <circle cx="80" cy="185" r="8" fill="#FECA57" />
                  <circle cx="160" cy="185" r="8" fill="#FECA57" />
                  
                  {/* Decorative Elements using layout colors */}
                  <circle cx="200" cy="40" r="8" fill="#96CEB4" opacity="0.7" />
                  <circle cx="210" cy="60" r="6" fill="#FF6B6B" opacity="0.7" />
                  <circle cx="40" cy="50" r="10" fill="#FECA57" opacity="0.7" />
                  <circle cx="30" cy="80" r="7" fill="#45B7D1" opacity="0.7" />
                  
                  {/* Books/Cards floating */}
                  <rect x="180" y="100" width="20" height="15" rx="2" fill="#A55EEA" opacity="0.8" />
                  <rect x="185" y="95" width="20" height="15" rx="2" fill="#FF6B6B" opacity="0.8" />
                  <rect x="40" y="120" width="18" height="13" rx="2" fill="#96CEB4" opacity="0.8" />
                  <rect x="45" y="115" width="18" height="13" rx="2" fill="#4ECDC4" opacity="0.8" />
                </svg>
              </Box>
              
              <Typography 
                variant="h6" 
                sx={{ 
                  color: 'white', 
                  fontWeight: 'bold', 
                  mb: { xs: 0.5, sm: 1 },
                  fontSize: { xs: '1rem', sm: '1.125rem', md: '1.25rem' }
                }}
              >
                Welcome Back!
              </Typography>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: 'rgba(255,255,255,0.8)',
                  fontSize: { xs: '0.8rem', sm: '0.875rem' },
                  lineHeight: 1.5
                }}
              >
                Manage your flashcard learning experience and account preferences.
              </Typography>
            </CardContent>
          </Card>
        </Box>
      </Stack>
    </Box>
  );
};

export default FlashcardSettings;