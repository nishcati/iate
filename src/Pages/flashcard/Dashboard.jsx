import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Button,
  Avatar,
  IconButton,
  Chip,
  CircularProgress,
  Stack,
  useMediaQuery,
  useTheme as useMuiTheme,
  Card,
  CardContent,
  Divider,
} from '@mui/material';
import {
  Collections as CollectionsIcon,
  PictureAsPdf as PdfIcon,
  Add as AddIcon,
  ChildCare as ChildCareIcon,
  ChevronRight as ChevronRightIcon,
  Category as CategoryIcon,
  Image as ImageIcon,
  School as SchoolIcon,
  Psychology as PsychologyIcon,
  Timer as TimerIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { getCollections, getCollectionPhotos } from '../../services/collection.service';

// Fixed colors for flashcard section (no dark mode)
const colors = {
  primary: '#6B46C1',
  primaryDark: '#553C9A',
  primaryLight: '#8B5CF6',
  background: '#FFFFFF',
  lightBg: '#F7FAFC',
  text: '#2D3748',
  textSecondary: '#718096',
  error: '#E53E3E',
  success: '#38A169',
  warning: '#D69E2E',
};

const Dashboard = () => {

  const navigate = useNavigate();
  const muiTheme = useMuiTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(muiTheme.breakpoints.down('md'));

  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const popularCategories = [
    { name: 'Birds', count: 5 },
    { name: 'Animals', count: 4 },
    { name: 'Edibles', count: 3 },
  ];
  
  const ageGroups = [
    { range: '3-4 years', color: `${colors.error}40` },
    { range: '4-5 years', color: `${colors.primary}40` },
    { range: '5-6 years', color: `${colors.success}40` },
  ];
  
  const [stats, setStats] = useState({
    totalCollections: 0,
    totalFlashcards: 0,
    totalDownloads: 0
  });

  useEffect(() => {
    fetchCollections();
  }, []);

  const fetchCollections = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching collections...');
      const response = await getCollections();
      console.log('Collections response received:', response);
      
      if (!response) {
        console.warn('No response received from getCollections');
        setStats(prev => ({ ...prev, totalCollections: 0 }));
        setCollections([]);
        return;
      }

      // Extract data from response
      let data;
      if (Array.isArray(response)) {
        data = response;
      } else if (response.data && response.data.collections && Array.isArray(response.data.collections)) {
        data = response.data.collections;
      } else if (response.data && Array.isArray(response.data)) {
        data = response.data;
      } else {
        console.warn('Invalid response structure:', typeof response, response);
        setStats(prev => ({ ...prev, totalCollections: 0 }));
        setCollections([]);
        return;
      }

      console.log(`Found ${data.length} collections`);
      
      // Process first 3 collections for display
      const collectionsToProcess = data.slice(0, 3);
      const collectionsWithPhotos = await Promise.all(
        collectionsToProcess.map(async (collection) => {
          try {
            console.log(`Fetching photos for collection: ${collection._id}`);
            const collectionData = await getCollectionPhotos(collection._id);
            const imageCount = collectionData?.photos?.length || 0;
            console.log(`Collection ${collection._id} has ${imageCount} images`);
            
            return {
              ...collection,
              imageCount,
            };
          } catch (error) {
            console.error(`Error fetching photos for collection ${collection._id}:`, error);
            return {
              ...collection,
              imageCount: 0,
            };
          }
        })
      );
      
      setCollections(collectionsWithPhotos);
      
      const totalFlashcards = collectionsWithPhotos.reduce((acc, curr) => acc + curr.imageCount, 0);
      
      const updatedStats = {
        totalCollections: data.length,
        totalFlashcards,
        totalDownloads: Math.floor(Math.random() * 100)
      };
      
      console.log('Updated stats:', updatedStats);
      setStats(updatedStats);
      
    } catch (err) {
      console.error('Error fetching collections:', err);
      setError(err.message || 'Failed to fetch collections');
      
      setStats({
        totalCollections: 0,
        totalFlashcards: 0,
        totalDownloads: 0
      });
      setCollections([]);
    } finally {
      setLoading(false);
    }
  };

  const learningInsights = [
    {
      icon: PsychologyIcon,
      title: 'Visual Learning',
      stat: '90%',
      description: 'of information transmitted to the brain is visual',
      color: colors.error
    },
    {
      icon: TimerIcon,
      title: 'Quick Recognition',
      stat: '0.25s',
      description: 'time for the brain to process a familiar image',
      color: colors.primary
    },
    {
      icon: SchoolIcon,
      title: 'Memory Retention',
      stat: '55%',
      description: 'higher recall with visual flashcards vs text',
      color: colors.success
    }
  ];

  const navigateToCollection = (collectionId) => {
    navigate(`/flashcard/collections/${collectionId}/cards`);
  };

  const navigateToCreateCollection = () => {
    navigate('/flashcard/collections/create');
  };

  const handleGeneratePDF = (collectionId) => {
    navigate(`/flashcard/collections/${collectionId}/pdf`);
  };

  // Show loading state
  if (loading) {
    return (
      <Box sx={{ 
        p: { xs: 2, sm: 3, md: 4 },
        minHeight: '100vh', 
        bgcolor: colors.lightBg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <Stack alignItems="center" spacing={2}>
          <CircularProgress sx={{ color: colors.primary }} size={isMobile ? 40 : 50} />
          <Typography sx={{ color: colors.text, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
            Loading dashboard...
          </Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box sx={{
      p: { xs: 1.5, sm: 2, md: 2.5 },
      minHeight: '100vh',
      bgcolor: colors.lightBg,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Decorative background elements - Hidden on mobile */}
      {!isMobile && (
        <>
          <Box
            sx={{
              position: 'fixed',
              top: { sm: -150, md: -200 },
              right: { sm: -150, md: -200 },
              width: { sm: '450px', md: '600px' },
              height: { sm: '450px', md: '600px' },
              borderRadius: '50%',
              background: `linear-gradient(45deg, ${colors.primary}15, ${colors.primaryLight}10)`,
              zIndex: 0,
              display: { xs: 'none', sm: 'block' },
            }}
          />
        </>
      )}

      <Box sx={{ maxWidth: 'xl', mx: 'auto', position: 'relative', zIndex: 1, overflow: 'auto', height: '100%' }}>
        {/* Header - Responsive */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={{ xs: 1.5, sm: 0 }}
          sx={{ mb: { xs: 2, sm: 2.5 } }}
        >
          <Box>
            <Typography 
              variant="h4" 
              sx={{ 
                color: colors.primaryDark,
                fontWeight: 700,
                fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' },
                mb: { xs: 0.5, sm: 0 },
              }}
            >
              Dashboard
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: colors.text,
                opacity: 0.7,
                fontSize: { xs: '0.8rem', sm: '0.875rem' },
                display: { xs: 'none', sm: 'block' },
              }}
            >
              Overview of your flashcard collections and learning insights
            </Typography>
          </Box>

          {!isMobile && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={navigateToCreateCollection}
              sx={{
                bgcolor: colors.primary,
                color: 'white',
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
                px: 3,
                py: 1.5,
                boxShadow: `0 4px 14px ${colors.primary}30`,
                '&:hover': {
                  bgcolor: colors.primaryDark,
                  transform: 'translateY(-1px)',
                },
              }}
            >
              New Collection
            </Button>
          )}
        </Stack>
        
        {/* Error message - Responsive */}
        {error && (
          <Paper 
            sx={{ 
              p: { xs: 2, sm: 2.5 },
              mb: { xs: 2, sm: 3 },
              bgcolor: `${colors.error}15`,
              border: `1px solid ${colors.error}30`,
              borderRadius: 2,
            }}
          >
            <Typography 
              sx={{ 
                color: colors.error,
                fontSize: { xs: '0.875rem', sm: '1rem' },
                mb: 1,
              }}
            >
              Error: {error}
            </Typography>
            <Button 
              onClick={fetchCollections}
              variant="outlined"
              size="small"
              startIcon={<RefreshIcon />}
              sx={{
                color: colors.error,
                borderColor: colors.error,
                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                '&:hover': {
                  borderColor: colors.error,
                  bgcolor: `${colors.error}10`,
                },
              }}
            >
              Retry
            </Button>
          </Paper>
        )}
        
        <Grid container spacing={{ xs: 1.5, sm: 1.5, md: 2.5 }}>
          {/* Total Collections */}
          <Grid item xs={12} sm={6} md={4}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.5 },
                borderRadius: { xs: 2, sm: 2.5 },
                border: `1px solid ${colors.lightBg}`,
                background: colors.background,
                height: '100%',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: isMobile ? 'none' : 'translateY(-2px)',
                  boxShadow: `0 8px 25px ${colors.primary}15`,
                }
              }}
            >
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Avatar
                      sx={{
                        bgcolor: colors.error,
                        width: { xs: 48, sm: 56 },
                        height: { xs: 48, sm: 56 },
                      }}
                    >
                      <CollectionsIcon sx={{ fontSize: { xs: 24, sm: 28 }, color: 'white' }} />
                    </Avatar>
                    <Box flex={1}>
                      <Typography
                        sx={{
                          color: colors.text,
                          fontSize: { xs: '0.875rem', sm: '1rem' },
                          mb: 0.5,
                        }}
                      >
                        Total Collections
                      </Typography>
                      <Typography
                        variant="h5"
                        sx={{
                          color: colors.primaryDark,
                          fontWeight: 700,
                          fontSize: { xs: '1.5rem', sm: '1.75rem' },
                        }}
                      >
                        {stats.totalCollections}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          color: colors.text,
                          opacity: 0.6,
                          fontSize: { xs: '0.7rem', sm: '0.75rem' },
                        }}
                      >
                        {stats.totalCollections === 0 ? 'No collections found' : 'collections available'}
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
          </Grid>

          {/* Popular Categories */}
          <Grid item xs={12} sm={6} md={4}>
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 2, sm: 2.5 },
                    borderRadius: { xs: 2, sm: 2.5 },
                    border: `1px solid ${colors.lightBg}`,
                    background: colors.background,
                    height: '100%',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: isMobile ? 'none' : 'translateY(-2px)',
                      boxShadow: `0 8px 25px ${colors.primary}15`,
                    }
                  }}
                >
                  <Stack spacing={1.5}>
                    <Stack direction="row" alignItems="center" spacing={2}>
                      <Avatar
                        sx={{
                          bgcolor: colors.primary,
                          width: { xs: 48, sm: 56 },
                          height: { xs: 48, sm: 56 },
                        }}
                      >
                        <CategoryIcon sx={{ fontSize: { xs: 24, sm: 28 }, color: 'white' }} />
                      </Avatar>
                      <Typography
                        sx={{
                          color: colors.text,
                          fontSize: { xs: '0.875rem', sm: '1rem' },
                          fontWeight: 600,
                        }}
                      >
                        Popular Categories
                      </Typography>
                    </Stack>
                    <Stack direction="row" flexWrap="wrap" gap={1}>
                      {popularCategories.map((category, index) => (
                        <Chip
                          key={index}
                          label={`${category.name} (${category.count})`}
                          sx={{
                            bgcolor: `${colors.primary}20`,
                            color: colors.primary,
                            fontWeight: 600,
                            fontSize: { xs: '0.7rem', sm: '0.75rem' },
                            height: { xs: 24, sm: 26 },
                            '&:hover': {
                              bgcolor: `${colors.primary}30`,
                            }
                          }}
                          size="small"
                        />
                      ))}
                    </Stack>
                  </Stack>
                </Paper>
          </Grid>

          {/* Age Groups */}
          <Grid item xs={12} sm={6} md={4}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.5 },
                borderRadius: { xs: 2, sm: 2.5 },
                border: `1px solid ${colors.lightBg}`,
                background: colors.background,
                height: '100%',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: isMobile ? 'none' : 'translateY(-2px)',
                  boxShadow: `0 8px 25px ${colors.primary}15`,
                }
              }}
            >
              <Stack spacing={1.5}>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Avatar
                    sx={{
                      bgcolor: colors.success,
                      width: { xs: 48, sm: 56 },
                      height: { xs: 48, sm: 56 },
                    }}
                  >
                    <ChildCareIcon sx={{ fontSize: { xs: 24, sm: 28 }, color: 'white' }} />
                  </Avatar>
                  <Typography
                    sx={{
                      color: colors.text,
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                      fontWeight: 600,
                    }}
                  >
                    Age Groups
                  </Typography>
                </Stack>
                <Stack direction="row" flexWrap="wrap" gap={1}>
                  {ageGroups.map((age, index) => (
                    <Chip
                      key={index}
                      label={age.range}
                      sx={{
                        bgcolor: age.color,
                        color: colors.text,
                        fontWeight: 600,
                        fontSize: { xs: '0.7rem', sm: '0.75rem' },
                        height: { xs: 24, sm: 26 },
                        '&:hover': { opacity: 0.8 }
                      }}
                      size="small"
                    />
                  ))}
                </Stack>
              </Stack>
            </Paper>
          </Grid>

          {/* Benefits of Visual Learning - Responsive */}
          <Grid item xs={12}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.5 },
                borderRadius: { xs: 2, sm: 2.5 },
                border: `1px solid ${colors.lightBg}`,
                background: colors.background,
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  color: colors.primaryDark,
                  fontWeight: 600,
                  mb: { xs: 1.5, sm: 2 },
                  fontSize: { xs: '1rem', sm: '1.125rem', md: '1.25rem' },
                }}
              >
                Benefits of Visual Learning
              </Typography>

              <Grid container spacing={{ xs: 1.5, sm: 2 }}>
                {learningInsights.map((insight, index) => (
                  <Grid item xs={12} sm={6} md={4} key={index}>
                    <Box sx={{ 
                      display: 'flex', 
                      gap: { xs: 1.5, sm: 2 },
                      p: { xs: 2, sm: 2.5 },
                      bgcolor: colors.lightBg,
                      borderRadius: 2,
                      height: '100%',
                      border: `1px solid ${colors.lightBg}`,
                      transition: 'transform 0.2s',
                      '&:hover': {
                        transform: isMobile ? 'none' : 'translateY(-2px)',
                        bgcolor: colors.background,
                        boxShadow: `0 4px 12px ${insight.color}20`,
                      }
                    }}>
                      <Avatar
                        sx={{
                          bgcolor: insight.color,
                          width: { xs: 44, sm: 48 },
                          height: { xs: 44, sm: 48 },
                        }}
                      >
                        <insight.icon sx={{ fontSize: { xs: 22, sm: 24 }, color: 'white' }} />
                      </Avatar>
                      <Box flex={1}>
                        <Typography 
                          sx={{ 
                            color: colors.text,
                            fontWeight: 600,
                            fontSize: { xs: '0.875rem', sm: '1rem' },
                            mb: 0.5,
                          }}
                        >
                          {insight.title}
                        </Typography>
                        <Typography 
                          variant="h6" 
                          sx={{ 
                            color: insight.color,
                            fontWeight: 700,
                            fontSize: { xs: '1.25rem', sm: '1.5rem' },
                            my: { xs: 0.5, sm: 1 },
                          }}
                        >
                          {insight.stat}
                        </Typography>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            color: colors.text,
                            opacity: 0.7,
                            fontSize: { xs: '0.75rem', sm: '0.875rem' },
                          }}
                        >
                          {insight.description}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>

          {/* Recent Collections - Responsive */}
          <Grid item xs={12} sm={8} md={8}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.5 },
                borderRadius: { xs: 2, sm: 2.5 },
                border: `1px solid ${colors.lightBg}`,
                background: colors.background,
              }}
            >
              <Stack 
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                spacing={{ xs: 2, sm: 0 }}
                sx={{ mb: { xs: 2, sm: 3 } }}
              >
                <Typography 
                  variant="h6" 
                  sx={{ 
                    color: colors.primaryDark,
                    fontWeight: 600,
                    fontSize: { xs: '1rem', sm: '1.125rem', md: '1.25rem' },
                  }}
                >
                  Recent Collections
                </Typography>
                <Button
                  startIcon={<AddIcon />}
                  onClick={navigateToCreateCollection}
                  fullWidth={isMobile}
                  sx={{
                    color: colors.primary,
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    fontWeight: 600,
                    textTransform: 'none',
                    '&:hover': {
                      bgcolor: `${colors.primary}10`,
                    }
                  }}
                >
                  New Collection
                </Button>
              </Stack>

              {collections.length === 0 ? (
                <Box sx={{ 
                  textAlign: 'center', 
                  py: { xs: 3, sm: 4 },
                  bgcolor: colors.lightBg,
                  borderRadius: 2,
                }}>
                  <CollectionsIcon 
                    sx={{ 
                      fontSize: { xs: 48, sm: 64 },
                      color: colors.primary,
                      opacity: 0.4,
                      mb: 2,
                    }} 
                  />
                  <Typography 
                    sx={{ 
                      color: colors.text,
                      mb: 2,
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                    }}
                  >
                    No collections found. Create your first collection to get started!
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={navigateToCreateCollection}
                    fullWidth={isMobile}
                    sx={{
                      bgcolor: colors.primary,
                      color: 'white',
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                      '&:hover': {
                        bgcolor: colors.primaryDark,
                      }
                    }}
                  >
                    Create Collection
                  </Button>
                </Box>
              ) : (
                <Stack spacing={{ xs: 1.5, sm: 2 }}>
                  {collections.map((collection) => (
                    <Box
                      key={collection._id}
                      onClick={() => navigateToCollection(collection._id)}
                      sx={{
                        p: { xs: 2, sm: 2.5 },
                        bgcolor: colors.lightBg,
                        borderRadius: 2,
                        display: 'flex',
                        alignItems: 'center',
                        gap: { xs: 1.5, sm: 2 },
                        border: `1px solid ${colors.lightBg}`,
                        transition: 'all 0.2s',
                        cursor: 'pointer',
                        '&:hover': {
                          transform: isMobile ? 'none' : 'translateY(-2px)',
                          bgcolor: colors.background,
                          boxShadow: `0 4px 12px ${colors.primary}15`,
                        }
                      }}
                    >
                      <Avatar
                        sx={{
                          bgcolor: colors.primary,
                          width: { xs: 44, sm: 48 },
                          height: { xs: 44, sm: 48 },
                        }}
                      >
                        <CollectionsIcon sx={{ fontSize: { xs: 22, sm: 24 }, color: 'white' }} />
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography 
                          sx={{ 
                            color: colors.primaryDark,
                            fontWeight: 600,
                            fontSize: { xs: '0.875rem', sm: '1rem' },
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {collection.title}
                        </Typography>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            color: colors.text,
                            opacity: 0.6,
                            fontSize: { xs: '0.75rem', sm: '0.875rem' },
                          }}
                        >
                          {collection.imageCount} images
                        </Typography>
                      </Box>
                      <IconButton 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleGeneratePDF(collection._id);
                        }}
                        size="small"
                        sx={{ 
                          color: colors.success,
                          '&:hover': {
                            bgcolor: `${colors.success}15`,
                          }
                        }}
                      >
                        <PdfIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
                      </IconButton>
                      <ChevronRightIcon 
                        sx={{ 
                          color: colors.text,
                          opacity: 0.4,
                          fontSize: { xs: 20, sm: 24 },
                        }} 
                      />
                    </Box>
                  ))}
                </Stack>
              )}
            </Paper>
          </Grid>

          {/* Quick Actions - Right Side */}
          <Grid item xs={12} sm={4} md={4}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.5 },
                borderRadius: { xs: 2, sm: 2.5 },
                border: `1px solid ${colors.lightBg}`,
                background: colors.background,
                height: '100%',
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  color: colors.primaryDark,
                  fontWeight: 600,
                  mb: { xs: 1.5, sm: 2 },
                  fontSize: { xs: '1rem', sm: '1.125rem', md: '1.25rem' },
                }}
              >
                Quick Actions
              </Typography>

              <Stack spacing={{ xs: 1.5, sm: 2 }}>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={navigateToCreateCollection}
                  fullWidth
                  sx={{
                    bgcolor: colors.primary,
                    color: 'white',
                    borderRadius: 2,
                    py: { xs: 1.25, sm: 1.5 },
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    fontWeight: 600,
                    textTransform: 'none',
                    boxShadow: 'none',
                    '&:hover': {
                      bgcolor: colors.primaryDark,
                      boxShadow: `0 4px 12px ${colors.primary}30`,
                    }
                  }}
                >
                  Create New Collection
                </Button>

                <Button
                  variant="outlined"
                  startIcon={<CollectionsIcon />}
                  onClick={() => navigate('/flashcard/collections')}
                  fullWidth
                  sx={{
                    color: colors.primary,
                    borderColor: colors.primary,
                    borderRadius: 2,
                    py: { xs: 1.25, sm: 1.5 },
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    fontWeight: 600,
                    textTransform: 'none',
                    '&:hover': {
                      borderColor: colors.primaryDark,
                      bgcolor: `${colors.primary}10`,
                    }
                  }}
                >
                  View All Collections
                </Button>

                {stats.totalCollections === 0 && (
                  <Button
                    variant="text"
                    startIcon={<RefreshIcon />}
                    onClick={fetchCollections}
                    fullWidth
                    sx={{
                      color: colors.text,
                      fontSize: { xs: '0.8rem', sm: '0.875rem' },
                      textTransform: 'none',
                      py: 1,
                      '&:hover': {
                        bgcolor: colors.lightBg,
                      }
                    }}
                  >
                    Refresh Data
                  </Button>
                )}
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default Dashboard;