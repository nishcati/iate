import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  IconButton,
  CircularProgress,
  Alert,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  InputAdornment,
  Chip,
  Menu,
  MenuItem,
  Tooltip,
  Fade,
  Stack,
  useMediaQuery,
  useTheme as useMuiTheme,
  Collapse,
} from '@mui/material';
import { 
  Add as AddIcon, 
  EditOutlined as EditIcon, 
  DeleteOutlineOutlined as DeleteIcon,
  Collections as CollectionsIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  Sort as SortIcon,
  FilterList as FilterIcon,
  ViewModule as ViewModuleIcon,
  ViewList as ViewListIcon,
  Close as CloseIcon,
  ExpandMore as ExpandMoreIcon,
} from '@mui/icons-material';
import { getAllCollections, getCollectionPhotos, deleteCollection } from '../../../services/collection.service';
import { useFlashcardAuth } from '../../../contexts/FlashcardAuthContext';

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

const Collections = () => {

  const navigate = useNavigate();
  const { user } = useFlashcardAuth();
  const muiTheme = useMuiTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(muiTheme.breakpoints.down('md'));

  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [collectionToDelete, setCollectionToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Enhanced features state
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [sortOrder, setSortOrder] = useState('desc');
  const [viewMode, setViewMode] = useState('grid');
  const [sortMenuAnchor, setSortMenuAnchor] = useState(null);
  const [selectedCollection, setSelectedCollection] = useState(null);
  const [filterExpanded, setFilterExpanded] = useState(false);

  useEffect(() => {
    fetchCollections();
  }, []);

  // Enhanced permission checking functions
  const hasPermission = (permission) => {
    if (!user || !user.permissions) return false;
    return user.permissions[permission] === true;
  };

  const canCreateCollections = () => {
    return hasPermission('canUpload') || user?.role === 'admin' || user?.role === 'teacher';
  };

  const canEditCollections = () => {
    return hasPermission('canEdit') || user?.role === 'admin' || user?.role === 'teacher';
  };

  const canDeleteCollections = () => {
    return hasPermission('canDelete') || user?.role === 'admin' || user?.role === 'teacher';
  };

  const canViewCollections = () => {
    return hasPermission('canView') || hasPermission('canDownload') || user?.role === 'admin' || user?.role === 'teacher' || user?.role === 'student';
  };

  // Enhanced search and filter logic
  const filteredAndSortedCollections = useMemo(() => {
    let filtered = collections;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = collections.filter(collection => 
        collection.title.toLowerCase().includes(query) ||
        collection.description.toLowerCase().includes(query)
      );
    }

    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'cardCount':
          comparison = (a.cardCount || 0) - (b.cardCount || 0);
          break;
        case 'recent':
          comparison = new Date(a.updatedAt || a.createdAt) - new Date(b.updatedAt || b.createdAt);
          break;
        default:
          comparison = a.title.localeCompare(b.title);
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [collections, searchQuery, sortBy, sortOrder]);

  const handleDeleteClick = (collection) => {
    setCollectionToDelete(collection);
    setDeleteDialogOpen(true);
  };

  const handleEditClick = (collection) => {
    navigate(`/flashcard/collections/${collection._id}/edit`, { 
      state: { collection } 
    });
  };

  const handleDeleteConfirm = async () => {
    if (!collectionToDelete) return;

    try {
      setIsDeleting(true);
      await deleteCollection(collectionToDelete._id);
      setCollections(collections.filter(c => c._id !== collectionToDelete._id));
      setError(null);
    } catch (err) {
      setError('Failed to delete collection');
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
      setCollectionToDelete(null);
    }
  };

  const fetchCollections = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllCollections();
      
      if (response && response.status === 'success' && response.data && Array.isArray(response.data.collections)) {
        const collections = response.data.collections;
        
        const collectionsWithPhotoCount = await Promise.all(
          collections.map(async (collection) => {
            try {
              const collectionData = await getCollectionPhotos(collection._id);
              return { 
                ...collection, 
                cardCount: collectionData.photos ? collectionData.photos.length : collection.cardCount || 0,
                updatedAt: collection.updatedAt || collection.createdAt
              };
            } catch (err) {
              console.warn(`Failed to fetch photos for collection ${collection._id}:`, err);
              return { 
                ...collection, 
                cardCount: collection.cardCount || 0 
              };
            }
          })
        );
        
        setCollections(collectionsWithPhotoCount);
      } else {
        if (Array.isArray(response)) {
          const collectionsWithPhotoCount = await Promise.all(
            response.map(async (collection) => {
              try {
                const collectionData = await getCollectionPhotos(collection._id);
                return { 
                  ...collection, 
                  cardCount: collectionData.photos ? collectionData.photos.length : collection.cardCount || 0,
                  updatedAt: collection.updatedAt || collection.createdAt
                };
              } catch (err) {
                console.warn(`Failed to fetch photos for collection ${collection._id}:`, err);
                return { 
                  ...collection, 
                  cardCount: collection.cardCount || 0 
                };
              }
            })
          );
          setCollections(collectionsWithPhotoCount);
        } else {
          setError('Invalid data format received from server');
        }
      }
    } catch (err) {
      console.error('Error fetching collections:', err);
      setError('Failed to load collections');
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  const handleSortMenuOpen = (event) => {
    setSortMenuAnchor(event.currentTarget);
  };

  const handleSortMenuClose = () => {
    setSortMenuAnchor(null);
  };

  const handleSortChange = (newSortBy) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('asc');
    }
    handleSortMenuClose();
  };

  // Show access denied if user can't view collections
  if (!canViewCollections()) {
    return (
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Alert severity="warning" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
          You don't have permission to view collections. Please contact your administrator.
        </Alert>
      </Box>
    );
  }

  if (loading) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight={{ xs: '200px', sm: '300px' }}
        sx={{ color: colors.primary }}
      >
        <CircularProgress color="inherit" size={isMobile ? 40 : 50} />
      </Box>
    );
  }

  const renderCollectionCard = (collection) => (
    <Grid 
      item 
      xs={12} 
      sm={viewMode === 'grid' ? 6 : 12} 
      md={viewMode === 'grid' ? 4 : 12} 
      key={collection._id}
    >
      <Fade in={true} timeout={300}>
        <Card
          elevation={0}
          sx={{
            borderRadius: { xs: 2, sm: 3 },
            backgroundColor: colors.background,
            border: `1px solid ${colors.lightBg}`,
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            position: 'relative',
            overflow: 'hidden',
            '&:hover': {
              transform: isMobile ? 'none' : 'translateY(-2px)',
              boxShadow: `0 8px 25px rgba(107, 70, 193, 0.15)`,
              borderColor: colors.primaryLight,
            },
            ...(viewMode === 'list' && !isMobile && {
              display: 'flex',
              flexDirection: 'row',
            })
          }}
        >
          {/* Gradient accent */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: { xs: '3px', sm: '4px' },
              background: `linear-gradient(90deg, ${colors.primary} 0%, ${colors.primaryLight} 100%)`,
            }}
          />
          
          <CardContent sx={{ 
            pb: 1,
            p: { xs: 2, sm: 3 },
            ...(viewMode === 'list' && !isMobile && { 
              flex: 1, 
              display: 'flex', 
              alignItems: 'center', 
              gap: 2 
            })
          }}>
            {viewMode === 'list' && !isMobile ? (
              // List view layout (desktop only)
              <>
                <Box sx={{ flex: 1 }}>
                  <Typography 
                    sx={{ 
                      fontSize: { xs: '1rem', sm: '1.1rem' },
                      fontWeight: 600,
                      color: colors.primaryDark,
                      mb: 0.5,
                    }}
                  >
                    {collection.title}
                  </Typography>
                  <Typography 
                    sx={{ 
                      color: colors.text,
                      fontSize: { xs: '0.85rem', sm: '0.9rem' },
                      opacity: 0.8,
                    }}
                    noWrap
                  >
                    {collection.description}
                  </Typography>
                </Box>
                <Chip
                  label={`${collection.cardCount} cards`}
                  size="small"
                  sx={{
                    bgcolor: colors.lightBg,
                    color: colors.primary,
                    fontWeight: 600,
                    fontSize: { xs: '0.7rem', sm: '0.75rem' },
                  }}
                />
              </>
            ) : (
              // Grid view layout (all devices)
              <>
                <Typography 
                  sx={{ 
                    fontSize: { xs: '1rem', sm: '1.1rem' },
                    fontWeight: 600,
                    mb: { xs: 1.5, sm: 2 },
                    color: colors.primaryDark,
                    lineHeight: 1.3,
                  }}
                >
                  {collection.title}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Chip
                    label={`${collection.cardCount} cards`}
                    size="small"
                    sx={{
                      bgcolor: colors.lightBg,
                      color: colors.primary,
                      fontWeight: 600,
                      fontSize: { xs: '0.7rem', sm: '0.75rem' },
                      height: { xs: 22, sm: 24 },
                    }}
                  />
                </Box>
                <Typography 
                  sx={{ 
                    color: colors.text,
                    fontSize: { xs: '0.85rem', sm: '0.9rem' },
                    opacity: 0.8,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {collection.description}
                </Typography>
              </>
            )}
          </CardContent>
          
          <CardActions sx={{ 
            px: { xs: 2, sm: 2 },
            pb: { xs: 2, sm: 2 },
            pt: 0,
            justifyContent: 'space-between',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: { xs: 1, sm: 0 },
            alignItems: { xs: 'stretch', sm: 'center' },
            ...(viewMode === 'list' && !isMobile && { 
              flexDirection: 'column', 
              gap: 1 
            })
          }}>
            <Button
              size="small"
              fullWidth={isMobile}
              onClick={() => navigate(`/flashcard/collections/${collection._id}/cards`)}
              sx={{
                color: colors.background,
                fontWeight: 600,
                bgcolor: colors.primary,
                '&:hover': {
                  bgcolor: colors.primaryDark,
                  transform: isMobile ? 'none' : 'translateY(-1px)',
                },
                borderRadius: 2,
                px: { xs: 2, sm: 2.5 },
                py: { xs: 0.75, sm: 0.5 },
                boxShadow: 'none',
                textTransform: 'none',
                fontSize: { xs: '0.875rem', sm: '1rem' },
              }}
            >
              View Cards
            </Button>
            
            {/* Show edit/delete buttons only if user has proper permissions */}
            {(canEditCollections() || canDeleteCollections()) && (
              <Box sx={{ 
                display: 'flex', 
                gap: 0.5,
                justifyContent: { xs: 'center', sm: 'flex-start' },
                width: { xs: '100%', sm: 'auto' },
              }}>
               
                {canDeleteCollections() && (
                  <Tooltip title="Delete Collection" placement="top">
                    <IconButton 
                      size="small"
                      onClick={() => handleDeleteClick(collection)}
                      sx={{
                        color: colors.error,
                        flex: isMobile ? 1 : 'none',
                        border: isMobile ? `1px solid #FFF5F5` : 'none',
                        '&:hover': {
                          color: colors.error,
                          bgcolor: '#FFF5F5',
                          transform: isMobile ? 'none' : 'scale(1.1)',
                        },
                        transition: 'all 0.2s',
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            )}
          </CardActions>
        </Card>
      </Fade>
    </Grid>
  );

  const renderCollections = () => {
    if (!Array.isArray(collections)) {
      return (
        <Grid item xs={12}>
          <Alert 
            severity="error"
            sx={{
              borderRadius: 2,
              fontSize: { xs: '0.875rem', sm: '1rem' },
              '& .MuiAlert-icon': {
                color: colors.primary
              }
            }}
          >
            Error loading collections. Please try again.
          </Alert>
        </Grid>
      );
    }

    if (filteredAndSortedCollections.length === 0) {
      return (
        <Grid item xs={12}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 3 },
              textAlign: 'center',
              borderRadius: { xs: 3, sm: 4 },
              backgroundColor: colors.background,
              border: `1px solid ${colors.lightBg}`,
            }}
          >
            <CollectionsIcon 
              sx={{ 
                fontSize: { xs: 48, sm: 64 }, 
                mb: 2, 
                color: colors.primary, 
                opacity: 0.6 
              }} 
            />
            <Typography 
              variant="h6" 
              gutterBottom 
              sx={{ 
                color: colors.primaryDark,
                fontSize: { xs: '1.125rem', sm: '1.25rem' }
              }}
            >
              {searchQuery ? 'No collections found' : 'No collections yet'}
            </Typography>
            <Typography 
              sx={{ 
                color: colors.text, 
                opacity: 0.7, 
                mb: 3,
                fontSize: { xs: '0.875rem', sm: '1rem' },
                px: { xs: 1, sm: 0 }
              }}
            >
              {searchQuery ? 
                `No collections match "${searchQuery}". Try a different search term.` :
                'Start building your flashcard collections to organize your learning materials.'
              }
            </Typography>
            {!searchQuery && canCreateCollections() && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                fullWidth={isMobile}
                onClick={() => navigate('/flashcard/collections/create')}
                sx={{
                  bgcolor: colors.primary,
                  '&:hover': {
                    bgcolor: colors.primaryDark,
                    transform: isMobile ? 'none' : 'translateY(-1px)',
                  },
                  borderRadius: 2,
                  py: { xs: 1.25, sm: 1.5 },
                  px: { xs: 2, sm: 3 },
                  boxShadow: 'none',
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                }}
              >
                Create your first collection
              </Button>
            )}
            {searchQuery && (
              <Button
                onClick={handleClearSearch}
                fullWidth={isMobile}
                sx={{
                  color: colors.primary,
                  textTransform: 'none',
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                }}
              >
                Clear search
              </Button>
            )}
          </Paper>
        </Grid>
      );
    }

    return filteredAndSortedCollections.map(renderCollectionCard);
  };

  return (
    <>
      <Box
        sx={{
          minHeight: '100vh',
          bgcolor: colors.lightBg,
          position: 'relative',
          p: { xs: 2, sm: 3, md: 4 },
        }}
      >
        {/* Decorative background elements - Hidden on mobile */}
        {!isMobile && (
          <>
            <Box
              sx={{
                position: 'fixed',
                top: { sm: -150, md: -200 },
                left: { sm: -150, md: -200 },
                width: { sm: '450px', md: '600px' },
                height: { sm: '450px', md: '600px' },
                borderRadius: '50%',
                background: `linear-gradient(45deg, ${colors.primary}15, ${colors.primaryLight}10)`,
                zIndex: 0,
                display: { xs: 'none', sm: 'block' },
              }}
            />
            <Box
              sx={{
                position: 'fixed',
                bottom: { sm: -150, md: -200 },
                right: { sm: -150, md: -200 },
                width: { sm: '500px', md: '700px' },
                height: { sm: '500px', md: '700px' },
                borderRadius: '50%',
                background: `linear-gradient(45deg, ${colors.primaryLight}10, ${colors.primary}15)`,
                zIndex: 0,
                display: { xs: 'none', sm: 'block' },
              }}
            />
          </>
        )}

        {/* Main content */}
        <Box sx={{ position: 'relative', zIndex: 1, maxWidth: '1400px', mx: 'auto' }}>
          {/* Header Section - Responsive */}
          <Box sx={{ mb: { xs: 3, sm: 4 } }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'stretch', sm: 'flex-start' }}
              spacing={{ xs: 2, sm: 0 }}
              sx={{ mb: { xs: 2, sm: 3 } }}
            >
              <Box sx={{ flex: 1 }}>
                <Typography 
                  variant="h4" 
                  sx={{ 
                    color: colors.primaryDark,
                    fontWeight: 700,
                    mb: { xs: 0.5, sm: 1 },
                    fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' },
                  }}
                >
                  Collections
                </Typography>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    color: colors.text,
                    opacity: 0.8,
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    display: { xs: 'none', sm: 'block' },
                  }}
                >
                  Manage your flashcard collections and organize your study materials
                </Typography>
              </Box>
              
              {/* Show Create Collection button only if user can create */}
              {canCreateCollections() && (
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  fullWidth={isMobile}
                  onClick={() => navigate('/flashcard/collections/create')}
                  sx={{
                    bgcolor: colors.primary,
                    '&:hover': {
                      bgcolor: colors.primaryDark,
                      transform: isMobile ? 'none' : 'translateY(-1px)',
                    },
                    borderRadius: 2,
                    py: { xs: 1.25, sm: 1.5 },
                    px: { xs: 2, sm: 3 },
                    boxShadow: `0 4px 14px ${colors.primary}30`,
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                  }}
                >
                  Create Collection
                </Button>
              )}
            </Stack>

            {/* Search and Filter Bar - Mobile Optimized */}
            <Paper
              elevation={0}
              sx={{
                p: { xs: 1, sm: 1 },
                borderRadius: { xs: 2, sm: 3 },
                border: `1px solid ${colors.lightBg}`,
                bgcolor: colors.background,
              }}
            >
              {/* Search Bar */}
              <TextField
                placeholder="Search collections..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                size="small"
                fullWidth
                sx={{
                  mb: isMobile ? 1 : 0,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    '&:hover fieldset': {
                      borderColor: colors.primary,
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: colors.primary,
                    },
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: colors.primary, fontSize: { xs: 20, sm: 24 } }} />
                    </InputAdornment>
                  ),
                  endAdornment: searchQuery && (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={handleClearSearch}>
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              
              {/* Filter Controls */}
              <Stack 
                direction="row" 
                spacing={1}
                justifyContent="space-between"
                alignItems="center"
              >
                <Button
                  variant="outlined"
                  startIcon={<SortIcon />}
                  onClick={handleSortMenuOpen}
                  size="small"
                  sx={{
                    borderColor: colors.lightBg,
                    color: colors.text,
                    flex: isMobile ? 1 : 'none',
                    '&:hover': {
                      borderColor: colors.primary,
                      bgcolor: colors.lightBg,
                    },
                    borderRadius: 2,
                    textTransform: 'none',
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    py: { xs: 0.75, sm: 1 },
                  }}
                >
                  Sort
                </Button>
                
                {!isMobile && (
                  <Tooltip title={`Switch to ${viewMode === 'grid' ? 'list' : 'grid'} view`}>
                    <IconButton
                      onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                      size="small"
                      sx={{
                        color: colors.primary,
                        border: `1px solid ${colors.lightBg}`,
                        '&:hover': {
                          bgcolor: colors.lightBg,
                        },
                      }}
                    >
                      {viewMode === 'grid' ? <ViewListIcon /> : <ViewModuleIcon />}
                    </IconButton>
                  </Tooltip>
                )}
              </Stack>
            </Paper>

            {/* Results summary - Responsive */}
            <Box sx={{ 
              mt: { xs: 1.5, sm: 1 }, 
              display: 'flex', 
              alignItems: 'center', 
              gap: { xs: 1, sm: 2 },
              flexWrap: 'wrap',
            }}>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: colors.text, 
                  opacity: 0.7,
                  fontSize: { xs: '0.8rem', sm: '0.875rem' }
                }}
              >
                {filteredAndSortedCollections.length} collection{filteredAndSortedCollections.length !== 1 ? 's' : ''} found
              </Typography>
              {searchQuery && (
                <Chip
                  label={`Searching: ${searchQuery}`}
                  onDelete={handleClearSearch}
                  size="small"
                  sx={{
                    bgcolor: colors.lightBg,
                    color: colors.primary,
                    fontSize: { xs: '0.7rem', sm: '0.75rem' },
                    height: { xs: 22, sm: 24 },
                  }}
                />
              )}
            </Box>
          </Box>

          {/* Error Alert - Responsive */}
          {error && (
            <Alert 
              severity="error" 
              sx={{ 
                mb: { xs: 2, sm: 1 },
                borderRadius: 2,
                fontSize: { xs: '0.875rem', sm: '1rem' },
              }}
              action={
                <Button 
                  color="inherit" 
                  size="small" 
                  onClick={fetchCollections}
                  sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                >
                  Retry
                </Button>
              }
            >
              {error}
            </Alert>
          )}

          {/* Collections Grid - Responsive */}
          <Grid container spacing={{ xs: 2, sm: 1 }}>
            {renderCollections()}
          </Grid>
        </Box>
      </Box>
      
      {/* Sort Menu - Mobile Optimized */}
      <Menu
        anchorEl={sortMenuAnchor}
        open={Boolean(sortMenuAnchor)}
        onClose={handleSortMenuClose}
        PaperProps={{
          sx: {
            borderRadius: 2,
            mt: 1,
            minWidth: { xs: 200, sm: 180 },
          },
        }}
      >
        <MenuItem 
          onClick={() => handleSortChange('title')}
          sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            Title (A-Z)
            {sortBy === 'title' && sortOrder === 'asc' && <span>✓</span>}
          </Box>
        </MenuItem>
        <MenuItem 
          onClick={() => handleSortChange('title')}
          sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            Title (Z-A)
            {sortBy === 'title' && sortOrder === 'desc' && <span>✓</span>}
          </Box>
        </MenuItem>
        <MenuItem 
          onClick={() => handleSortChange('cardCount')}
          sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            Card Count (Low-High)
            {sortBy === 'cardCount' && sortOrder === 'asc' && <span>✓</span>}
          </Box>
        </MenuItem>
        <MenuItem 
          onClick={() => handleSortChange('cardCount')}
          sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            Card Count (High-Low)
            {sortBy === 'cardCount' && sortOrder === 'desc' && <span>✓</span>}
          </Box>
        </MenuItem>
        <MenuItem 
          onClick={() => handleSortChange('recent')}
          sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            Recently Updated
            {sortBy === 'recent' && sortOrder === 'desc' && <span>✓</span>}
          </Box>
        </MenuItem>
      </Menu>
      
      {/* Delete Confirmation Dialog - Mobile Optimized */}
      {canDeleteCollections() && (
        <Dialog
          open={deleteDialogOpen}
          onClose={() => !isDeleting && setDeleteDialogOpen(false)}
          fullScreen={isMobile}
          PaperProps={{
            sx: {
              borderRadius: { xs: 0, sm: 3 },
              maxWidth: { sm: '450px' },
              m: { xs: 0, sm: 2 },
            },
          }}
        >
          <DialogTitle 
            sx={{ 
              color: colors.primaryDark, 
              pb: 1, 
              fontWeight: 600,
              fontSize: { xs: '1.125rem', sm: '1.25rem' },
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            Delete Collection
            {isMobile && (
              <IconButton
                edge="end"
                onClick={() => setDeleteDialogOpen(false)}
                disabled={isDeleting}
                sx={{ color: colors.text }}
              >
                <CloseIcon />
              </IconButton>
            )}
          </DialogTitle>
          <DialogContent>
            <Typography 
              sx={{ 
                color: colors.text, 
                mb: 2,
                fontSize: { xs: '0.875rem', sm: '1rem' }
              }}
            >
              Are you sure you want to delete <strong>"{collectionToDelete?.title}"</strong>? 
            </Typography>
            <Typography 
              sx={{ 
                color: colors.text, 
                fontSize: { xs: '0.8rem', sm: '0.9rem' }, 
                opacity: 0.8 
              }}
            >
              This action cannot be undone and will permanently remove all associated flashcards.
            </Typography>
          </DialogContent>
          <DialogActions 
            sx={{ 
              p: { xs: 2, sm: 3 }, 
              pt: { xs: 1, sm: 1 },
              flexDirection: { xs: 'column-reverse', sm: 'row' },
              gap: { xs: 1, sm: 0 },
            }}
          >
            <Button
              onClick={() => setDeleteDialogOpen(false)}
              disabled={isDeleting}
              fullWidth={isMobile}
              sx={{
                color: colors.text,
                '&:hover': {
                  bgcolor: colors.lightBg,
                },
                borderRadius: 2,
                textTransform: 'none',
                fontSize: { xs: '0.875rem', sm: '1rem' },
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              variant="contained"
              fullWidth={isMobile}
              sx={{
                bgcolor: colors.error,
                color: 'white',
                '&:hover': {
                  bgcolor: colors.error,
                  opacity: 0.9,
                },
                '&:disabled': {
                  bgcolor: `${colors.error}40`,
                },
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: { xs: '0.875rem', sm: '1rem' },
              }}
            >
              {isDeleting ? 'Deleting...' : 'Delete Collection'}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  );
};

export default Collections;