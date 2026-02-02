import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Typography,
  Button,
  Card,
  CardMedia,
  IconButton,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Paper,
  Tooltip,
  TextField,
  InputAdornment,
  Chip,
  Menu,
  MenuItem,
  Breadcrumbs,
  Link,
  Fab,
  Backdrop,
  Modal,
  Zoom,
  Fade,
  Switch,
  FormControlLabel,
  Skeleton,
  Badge,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  PhotoLibrary as PhotoLibraryIcon,
  PictureAsPdf as PdfIcon,
  DragHandle as DragHandleIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  Sort as SortIcon,
  ViewModule as ViewModuleIcon,
  ViewList as ViewListIcon,
  Home as HomeIcon,
  Collections as CollectionsIcon,
  Edit as EditIcon,
  Download as DownloadIcon,
  Reorder as ReorderIcon,
  ZoomIn as ZoomInIcon,
  NavigateBefore,
  NavigateNext,
  Close as CloseIcon,
  Fullscreen as FullscreenIcon,
  Info as InfoIcon,
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
} from '@mui/icons-material';
import {
  DragDropContext,
  Droppable,
  Draggable
} from 'react-beautiful-dnd';
import { getCollectionPhotos, deletePhotoFromCollection, updatePhotoOrder } from '../../../services/collection.service';
import PDFSettingsDialog from './PDFSettingsDialog';
import { useFlashcardAuth } from '../../../contexts/FlashcardAuthContext';

import generateFlashcardsPDF from '../../../utils/pdfGenerator';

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

// Helper function to construct proper image URLs with extensive debugging
const getImageUrl = (url) => {
  if (!url) return '';
  
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  
  const baseUrl = process.env.REACT_APP_API_URL?.replace('/api', '') || 'https://iate.ncahtnish.in';
  
  if (url.startsWith('/uploads/')) {
    return `${baseUrl}${url}`;
  } else if (url.startsWith('uploads/')) {
    return `${baseUrl}/${url}`;
  } else if (url.startsWith('/')) {
    return `${baseUrl}${url}`;
  } else {
    return `${baseUrl}/uploads/${url}`;
  }
};

// Enhanced Photo Card Component
const PhotoCard = ({ photo, index, isReordering, canManagePhotos, colors, onDelete, onView, provided, viewMode, onMoveLeft, onMoveRight, isFirst, isLast, totalPhotos }) => {
  const [imageState, setImageState] = useState('loading');
  const [retryCount, setRetryCount] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const imageUrl = getImageUrl(photo.url);
  
  useEffect(() => {
    setImageState('loading');
    setRetryCount(0);
  }, [photo.url]);

  const handleImageLoad = () => {
    setImageState('success');
  };

  const handleImageError = (e) => {
    if (retryCount < 2) {
      setRetryCount(prev => prev + 1);
      return;
    }
    setImageState('error');
  };

  const handleCardClick = (e) => {
    // Don't trigger view if we're dragging
    if (!isDragging) {
      onView(photo, index);
    }
  };

  const cardContent = (
    <Card
      elevation={0}
      sx={{
        height: viewMode === 'list' ? 120 : 250,
        width: '100%',
        display: 'flex',
        flexDirection: viewMode === 'list' ? 'row' : 'column',
        borderRadius: 3,
        border: `1px solid ${colors.lightBg}`,
        overflow: 'hidden',
        cursor: 'grab',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',

        backgroundColor: colors.background,
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: `0 8px 25px rgba(107, 70, 193, 0.15)`,
          borderColor: colors.primaryLight,
          '& .photo-overlay': {
            opacity: 1,
          },
          '& .photo-actions': {
            opacity: 1,
          },
        },
        '&:active': {
          cursor: 'grabbing',
        },
      }}
      onClick={handleCardClick}
      onMouseDown={() => setIsDragging(false)}
      onMouseMove={() => setIsDragging(true)}
      onMouseUp={() => setTimeout(() => setIsDragging(false), 100)}
    >
      {/* Image container */}
      <Box 
        sx={{ 
          position: 'relative',
          width: viewMode === 'list' ? 120 : '100%',
          height: viewMode === 'list' ? '100%' : 200,
          overflow: 'hidden',
          backgroundColor: '#f5f5f5',
        }}
      >
        {/* Loading skeleton */}
        {imageState === 'loading' && (
          <Skeleton
            variant="rectangular"
            width="100%"
            height="100%"
            animation="wave"
            sx={{ position: 'absolute', top: 0, left: 0 }}
          />
        )}

        {/* Main image */}
        {imageState !== 'error' && (
          <img
            src={imageUrl}
            alt={photo.title}
            crossOrigin="anonymous"
            onLoad={handleImageLoad}
            onError={handleImageError}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              opacity: imageState === 'success' ? 1 : 0,
              transition: 'opacity 0.3s ease-in-out'
            }}
          />
        )}
        
        {/* Error state */}
        {imageState === 'error' && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              backgroundColor: '#f5f5f5',
            }}
          >
            <PhotoLibraryIcon sx={{ fontSize: 32, color: '#ccc', mb: 1 }} />
            <Typography variant="caption" sx={{ color: '#999', textAlign: 'center' }}>
              Image unavailable
            </Typography>
          </Box>
        )}

        {/* Action buttons overlay - Only show if user can manage photos */}
        {canManagePhotos && (
          <Box
            className="photo-actions"
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              display: 'flex',
              gap: 0.5,
              opacity: 0,
              transition: 'opacity 0.2s',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {!isFirst && (
              <Tooltip title={`Move to position ${index} (← ${index + 1})`} arrow>
                <IconButton
                  size="medium"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMoveLeft(index);
                  }}
                  sx={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    color: colors.primary,
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    border: `2px solid ${colors.primaryLight}`,
                    '&:hover': {
                      backgroundColor: colors.primary,
                      color: 'white',
                      transform: 'scale(1.15)',
                      boxShadow: '0 4px 12px rgba(107, 70, 193, 0.3)',
                    },
                    transition: 'all 0.2s ease-in-out',
                  }}
                >
                  <ArrowBackIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            {!isLast && (
              <Tooltip title={`Move to position ${index + 2} (${index + 1} →)`} arrow>
                <IconButton
                  size="medium"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMoveRight(index);
                  }}
                  sx={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    color: colors.primary,
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    border: `2px solid ${colors.primaryLight}`,
                    '&:hover': {
                      backgroundColor: colors.primary,
                      color: 'white',
                      transform: 'scale(1.15)',
                      boxShadow: '0 4px 12px rgba(107, 70, 193, 0.3)',
                    },
                    transition: 'all 0.2s ease-in-out',
                  }}
                >
                  <ArrowForwardIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            <Tooltip title="Delete photo">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(photo._id);
                }}
                sx={{
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  color: colors.error,
                  '&:hover': {
                    backgroundColor: 'white',
                    transform: 'scale(1.1)',
                  },
                }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        )}

        {/* View mode overlay for grid view */}
        {viewMode === 'grid' && (
          <Box
            className="photo-overlay"
            sx={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
              color: 'white',
              p: 1.5,
              opacity: 0,
              transition: 'opacity 0.2s',
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
              {photo.title}
            </Typography>
            {photo.description && (
              <Typography
                variant="caption"
                sx={{
                  opacity: 0.9,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {photo.description}
              </Typography>
            )}
          </Box>
        )}
      </Box>

      {/* Content for list view */}
      {viewMode === 'list' && (
        <Box sx={{ flex: 1, p: 2, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <Typography variant="h6" sx={{ color: colors.primaryDark, fontWeight: 600, mb: 0.5 }}>
            {photo.title}
          </Typography>
          {photo.description && (
            <Typography
              variant="body2"
              sx={{
                color: colors.text,
                opacity: 0.8,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {photo.description}
            </Typography>
          )}
        </Box>
      )}
    </Card>
  );

  // Always apply drag props since component is always within Draggable
  return (
    <Grid
      item
      xs={12}
      sm={viewMode === 'list' ? 12 : 6}
      md={viewMode === 'list' ? 12 : 4}
      ref={provided?.innerRef}
      {...(provided?.draggableProps || {})}
      {...(provided?.dragHandleProps || {})}
    >
      {cardContent}
    </Grid>
  );
};

// Photo Viewer Modal Component
const PhotoViewerModal = ({ open, photos, currentIndex, onClose, onNavigate }) => {
  const currentPhoto = photos[currentIndex];

  const handleKeyPress = (event) => {
    if (event.key === 'ArrowLeft' && currentIndex > 0) {
      onNavigate(currentIndex - 1);
    } else if (event.key === 'ArrowRight' && currentIndex < photos.length - 1) {
      onNavigate(currentIndex + 1);
    } else if (event.key === 'Escape') {
      onClose();
    }
  };

  useEffect(() => {
    if (open) {
      document.addEventListener('keydown', handleKeyPress);
      return () => document.removeEventListener('keydown', handleKeyPress);
    }
  }, [open, currentIndex, photos.length]);

  if (!currentPhoto) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
        sx: { backgroundColor: 'rgba(0, 0, 0, 0.9)' }
      }}
    >
      <Fade in={open}>
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            outline: 'none',
          }}
        >
          {/* Close button */}
          <IconButton
            onClick={onClose}
            sx={{
              position: 'absolute',
              top: 16,
              right: 16,
              color: 'white',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
              },
              zIndex: 2,
            }}
          >
            <CloseIcon />
          </IconButton>

          {/* Navigation buttons */}
          {currentIndex > 0 && (
            <IconButton
              onClick={() => onNavigate(currentIndex - 1)}
              sx={{
                position: 'absolute',
                left: 16,
                color: 'white',
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                '&:hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                },
                zIndex: 2,
              }}
            >
              <NavigateBefore />
            </IconButton>
          )}

          {currentIndex < photos.length - 1 && (
            <IconButton
              onClick={() => onNavigate(currentIndex + 1)}
              sx={{
                position: 'absolute',
                right: 16,
                color: 'white',
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                '&:hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                },
                zIndex: 2,
              }}
            >
              <NavigateNext />
            </IconButton>
          )}

          {/* Main image */}
          <Box
            sx={{
              maxWidth: '100%',
              maxHeight: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img
              src={getImageUrl(currentPhoto.url)}
              alt={currentPhoto.title}
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
                borderRadius: 8,
              }}
            />
          </Box>

          {/* Photo info */}
          <Box
            sx={{
              position: 'absolute',
              bottom: 16,
              left: 16,
              right: 16,
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              color: 'white',
              p: 2,
              borderRadius: 2,
              backdropFilter: 'blur(10px)',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
              {currentPhoto.title}
            </Typography>
            {currentPhoto.description && (
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {currentPhoto.description}
              </Typography>
            )}
            <Typography variant="caption" sx={{ opacity: 0.7, mt: 1, display: 'block' }}>
              {currentIndex + 1} of {photos.length}
            </Typography>
          </Box>
        </Box>
      </Fade>
    </Modal>
  );
};

// Main Component
const CollectionPhotos = () => {
  const { id: collectionId } = useParams();
  const navigate = useNavigate();
  const { user } = useFlashcardAuth();

  // Core state
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [collectionTitle, setCollectionTitle] = useState('');
  const [collectionDescription, setCollectionDescription] = useState('');

  // UI state
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [sortBy, setSortBy] = useState('order'); // 'order' | 'title' | 'date'
  const [sortOrder, setSortOrder] = useState('asc');
  const [isReordering, setIsReordering] = useState(true);

  // Dialog states
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState(null);
  const [pdfSettingsOpen, setPdfSettingsOpen] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  // Photo viewer state
  const [photoViewerOpen, setPhotoViewerOpen] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  // Menu states
  const [sortMenuAnchor, setSortMenuAnchor] = useState(null);

  const [pdfSettings, setPdfSettings] = useState({
    pageSize: 'a4',
    orientation: 'portrait',
    margin: 6,
    displayMode: 'both',
    layoutMode: 'grid',
    gridLayout: '2x2',
    cardSize: null
  });

  // Permission checking functions
  const hasPermission = (permission) => {
    if (!user || !user.permissions) return false;
    return user.permissions[permission] === true;
  };

  const canUploadPhotos = () => {
    return hasPermission('canUpload') || user?.role === 'admin' || user?.role === 'teacher';
  };

  const canEditPhotos = () => {
    return hasPermission('canEdit') || user?.role === 'admin' || user?.role === 'teacher';
  };

  const canDeletePhotos = () => {
    return hasPermission('canDelete') || user?.role === 'admin' || user?.role === 'teacher';
  };

  const canDownloadPhotos = () => {
    return hasPermission('canView') || hasPermission('canDownload') || user?.role === 'admin' || user?.role === 'teacher' || user?.role === 'parent';
  };

  const canViewPhotos = () => {
    return hasPermission('canView') || hasPermission('canDownload') || user?.role === 'admin' || user?.role === 'teacher' || user?.role === 'student' || user?.role === 'parent';
  };

  const canManagePhotos = () => {
    return canEditPhotos() || canDeletePhotos();
  };

  // Filter and sort photos - moved before conditional return
  const filteredAndSortedPhotos = useMemo(() => {
    let filtered = photos;

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = photos.filter(photo => 
        photo.title.toLowerCase().includes(query) ||
        (photo.description && photo.description.toLowerCase().includes(query))
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'date':
          comparison = new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
          break;
        case 'order':
        default:
          comparison = 0; // Keep original order
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [photos, searchQuery, sortBy, sortOrder]);

  useEffect(() => {
    if (collectionId) {
      fetchPhotos();
    }
  }, [collectionId]);

  // Show access denied if user can't view photos
  if (!canViewPhotos()) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning">
          You don't have permission to view this collection. Please contact your administrator.
        </Alert>
      </Box>
    );
  }

  const fetchPhotos = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await getCollectionPhotos(collectionId);

      if (data.collection) {
        setCollectionTitle(data.collection.title || '');
        setCollectionDescription(data.collection.description || '');
      }

      if (data.photos && Array.isArray(data.photos)) {
        setPhotos(data.photos);
      } else {
        setPhotos([]);
      }

    } catch (err) {
      setPhotos([]);
      
      if (err.message.includes('401')) {
        setError('Authentication failed. Please login again.');
      } else if (err.message.includes('403')) {
        setError('Access denied. You do not have permission to view this collection.');
      } else if (err.message.includes('404')) {
        setError('Collection not found.');
      } else {
        setError(`Failed to load photos: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePhoto = async () => {
    if (!photoToDelete) return;
    try {
      await deletePhotoFromCollection(collectionId, photoToDelete);
      setPhotos(photos.filter(photo => photo._id !== photoToDelete));
      setDeleteConfirmOpen(false);
      setPhotoToDelete(null);
    } catch (err) {
      setError('Failed to delete photo');
    }
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const newPhotos = Array.from(photos);
    const [reorderedItem] = newPhotos.splice(result.source.index, 1);
    newPhotos.splice(result.destination.index, 0, reorderedItem);

    setPhotos(newPhotos);

    try {
      await updatePhotoOrder(collectionId, newPhotos.map(photo => photo._id));
    } catch (error) {
      setPhotos(photos);
      setError('Failed to update photo order');
    }
  };

  const handleMoveLeft = async (index) => {
    if (index === 0) return;

    const newPhotos = Array.from(photos);
    const [movedItem] = newPhotos.splice(index, 1);
    newPhotos.splice(index - 1, 0, movedItem);

    setPhotos(newPhotos);

    try {
      await updatePhotoOrder(collectionId, newPhotos.map(photo => photo._id));
    } catch (error) {
      setPhotos(photos);
      setError('Failed to update photo order');
    }
  };

  const handleMoveRight = async (index) => {
    if (index === photos.length - 1) return;

    const newPhotos = Array.from(photos);
    const [movedItem] = newPhotos.splice(index, 1);
    newPhotos.splice(index + 1, 0, movedItem);

    setPhotos(newPhotos);

    try {
      await updatePhotoOrder(collectionId, newPhotos.map(photo => photo._id));
    } catch (error) {
      setPhotos(photos);
      setError('Failed to update photo order');
    }
  };

  const handleDownloadPDF = async () => {
    try {
      setGeneratingPdf(true);
      setError(null);

      const pdf = await generateFlashcardsPDF(
        filteredAndSortedPhotos,
        pdfSettings,
        collectionTitle,
        collectionDescription
      );

      pdf.save(`${collectionTitle || 'flashcards'}-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      setError('Failed to generate PDF. Please try again.');
    } finally {
      setGeneratingPdf(false);
      setPdfSettingsOpen(false);
    }
  };

  const handlePhotoView = (photo, index) => {
    const photoIndex = filteredAndSortedPhotos.findIndex(p => p._id === photo._id);
    setCurrentPhotoIndex(photoIndex);
    setPhotoViewerOpen(true);
  };

  const handleSortMenuOpen = (event) => {
    setSortMenuAnchor(event.currentTarget);
  };

  const handleSortChange = (newSortBy) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('asc');
    }
    setSortMenuAnchor(null);
  };

  // Loading state
  if (loading) {
    return (
      <Box sx={{ p: 4 }}>
        <Skeleton variant="text" width={300} height={60} sx={{ mb: 3 }} />
        <Skeleton variant="rectangular" width="100%" height={200} sx={{ mb: 2, borderRadius: 2 }} />
        <Grid container spacing={3}>
          {[...Array(6)].map((_, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  return (
    <Box sx={{
      minHeight: '100vh',
      bgcolor: colors.lightBg,
      position: 'relative',
    }}>
      {/* Decorative background */}
      <Box
        sx={{
          position: 'fixed',
          top: -200,
          left: -200,
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: `linear-gradient(45deg, ${colors.primary}15, ${colors.primaryLight}10)`,
          zIndex: 0,
        }}
      />

      {/* Main content */}
      <Box sx={{ position: 'relative', zIndex: 1, p: 4, maxWidth: '1400px', mx: 'auto' }}>
        {/* Breadcrumbs */}
        <Breadcrumbs sx={{ mb: 3 }}>
          <Link
            component="button"
            variant="body2"
            onClick={() => navigate('/flashcard/dashboard')}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              color: colors.primary,
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' }
            }}
          >
            <HomeIcon fontSize="small" />
            Home
          </Link>
          <Link
            component="button"
            variant="body2"
            onClick={() => navigate('/flashcard/collections')}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              color: colors.primary,
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' }
            }}
          >
            <CollectionsIcon fontSize="small" />
            Collections
          </Link>
          <Typography variant="body2" sx={{ color: colors.text }}>
            {collectionTitle || 'Photos'}
          </Typography>
        </Breadcrumbs>

        {/* Header Section */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'flex-start',
            mb: 1,
            flexWrap: 'wrap',
            gap: 2,
          }}>
            <Box sx={{ flex: 1, minWidth: '300px' }}>
              <Typography 
                variant="h4" 
                sx={{ 
                  color: colors.primaryDark,
                  fontWeight: 700,
                  mb: 1,
                }}
              >
                {collectionTitle || 'Collection Photos'}
              </Typography>
              {collectionDescription && (
                <Typography 
                  variant="body1" 
                  sx={{ 
                    color: colors.text,
                    opacity: 0.8,
                    mb: 1,
                  }}
                >
                  {collectionDescription}
                </Typography>
              )}
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip
                  label={`${filteredAndSortedPhotos.length} photo${filteredAndSortedPhotos.length !== 1 ? 's' : ''}`}
                  size="small"
                  sx={{
                    bgcolor: colors.lightBg,
                    color: colors.primary,
                    fontWeight: 600,
                  }}
                />
                {searchQuery && (
                  <Chip
                    label={`Filtered: ${searchQuery}`}
                    size="small"
                    onDelete={() => setSearchQuery('')}
                    sx={{
                      bgcolor: colors.primaryLight + '20',
                      color: colors.primary,
                    }}
                  />
                )}
              </Box>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              {/* Show PDF download button only if user has download permission */}
              {photos.length > 0 && canDownloadPhotos() && (
                <Button
                  variant="outlined"
                  startIcon={generatingPdf ? <CircularProgress size={20} /> : <PdfIcon />}
                  onClick={() => setPdfSettingsOpen(true)}
                  disabled={generatingPdf}
                  sx={{
                    color: colors.primary,
                    borderColor: colors.primary,
                    '&:hover': {
                      borderColor: colors.primaryDark,
                      bgcolor: colors.lightBg,
                    },
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 600,
                  }}
                >
                  {generatingPdf ? 'Generating...' : 'Download PDF'}
                </Button>
              )}
              
              {/* Show Add Photos button only if user can upload */}
              {canUploadPhotos() && (
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => navigate(`/flashcard/collections/${collectionId}/photos/add`)}
                  sx={{
                    bgcolor: colors.primary,
                    '&:hover': {
                      bgcolor: colors.primaryDark,
                      transform: 'translateY(-1px)',
                    },
                    borderRadius: 2,
                    boxShadow: `0 4px 14px ${colors.primary}30`,
                    textTransform: 'none',
                    fontWeight: 600,
                  }}
                >
                  Add Photos
                </Button>
              )}
            </Box>
          </Box>

          {/* Search and Controls Bar */}
          <Paper
            elevation={0}
            sx={{
              p: 1,
              borderRadius: 3,
              border: `1px solid ${colors.lightBg}`,
              bgcolor: colors.background,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              flexWrap: 'wrap',
            }}
          >
            <TextField
              placeholder="Search photos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              size="small"
              sx={{
                flex: 1,
                minWidth: '250px',
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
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
                    <SearchIcon sx={{ color: colors.primary }} />
                  </InputAdornment>
                ),
                endAdornment: searchQuery && (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchQuery('')}>
                      <ClearIcon />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              {/* Show reorder toggle only if user can manage photos */}
              {/* {canManagePhotos() && (
                <FormControlLabel
                  control={
                    <Switch
                      checked={isReordering}
                      onChange={(e) => setIsReordering(e.target.checked)}
                      size="small"
                    />
                  }
                  label="Reorder"
                  sx={{
                    color: colors.text,
                    '& .MuiSwitch-switchBase.Mui-checked': {
                      color: colors.primary,
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      backgroundColor: colors.primary,
                    },
                  }}
                />
              )} */}
              
              <Button
                variant="outlined"
                startIcon={<SortIcon />}
                onClick={handleSortMenuOpen}
                size="small"
                sx={{
                  borderColor: colors.lightBg,
                  color: colors.text,
                  '&:hover': {
                    borderColor: colors.primary,
                    bgcolor: colors.lightBg,
                  },
                  textTransform: 'none',
                }}
              >
                Sort
              </Button>
              
              <Tooltip title={`Switch to ${viewMode === 'grid' ? 'list' : 'grid'} view`}>
                <IconButton
                  onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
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
            </Box>
          </Paper>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert 
            severity="error" 
            sx={{ 
              mb: 1,
              borderRadius: 2,
            }}
            action={
              <Button 
                color="inherit" 
                size="small" 
                onClick={fetchPhotos}
              >
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {/* Photos Grid */}
        {filteredAndSortedPhotos.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '400px',
              borderRadius: 4,
              border: `2px dashed ${colors.lightBg}`,
              p: 1,
              textAlign: 'center',
            }}
          >
            <PhotoLibraryIcon sx={{
              fontSize: 80,
              color: colors.primary,
              mb: 2,
              opacity: 0.6
            }} />
            <Typography variant="h5" sx={{ color: colors.primaryDark, mb: 2, fontWeight: 600 }}>
              {searchQuery ? 'No photos found' : 'No photos yet'}
            </Typography>
            <Typography sx={{ color: colors.text, opacity: 0.7, mb: 3, maxWidth: '500px' }}>
              {searchQuery ? 
                `No photos match "${searchQuery}". Try adjusting your search terms.` :
                'This collection is waiting for its first photos. Add some images to get started with your flashcards.'
              }
            </Typography>
            {!searchQuery && canUploadPhotos() && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => navigate(`/flashcard/collections/${collectionId}/photos/add`)}
                sx={{
                  bgcolor: colors.primary,
                  '&:hover': {
                    bgcolor: colors.primaryDark,
                    transform: 'translateY(-1px)',
                  },
                  borderRadius: 2,
                  py: 1.5,
                  px: 3,
                  boxShadow: 'none',
                  textTransform: 'none',
                  fontWeight: 600,
                }}
              >
                Add Your First Photos
              </Button>
            )}
          </Paper>
        ) : (
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="photo-grid">
              {(provided) => (
                <Grid
                  container
                  spacing={3}
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                >
                  {filteredAndSortedPhotos.map((photo, index) => (
                    <Draggable
                      key={photo._id}
                      draggableId={photo._id}
                      index={index}
                      isDragDisabled={false}
                    >
                      {(provided) => (
                        <PhotoCard
                          photo={photo}
                          index={index}
                          isReordering={isReordering}
                          canManagePhotos={canManagePhotos()}
                          colors={colors}
                          onDelete={(photoId) => {
                            setPhotoToDelete(photoId);
                            setDeleteConfirmOpen(true);
                          }}
                          onView={handlePhotoView}
                          provided={provided}
                          viewMode={viewMode}
                          onMoveLeft={handleMoveLeft}
                          onMoveRight={handleMoveRight}
                          isFirst={index === 0}
                          isLast={index === filteredAndSortedPhotos.length - 1}
                          totalPhotos={filteredAndSortedPhotos.length}
                        />
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </Grid>
              )}
            </Droppable>
          </DragDropContext>
        )}
      </Box>

      {/* Floating Action Button for Mobile - Only show if user can upload */}
      {canUploadPhotos() && (
        <Fab
          color="primary"
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            bgcolor: colors.primary,
            '&:hover': {
              bgcolor: colors.primaryDark,
            },
            display: { xs: 'flex', md: 'none' },
          }}
          onClick={() => navigate(`/flashcard/collections/${collectionId}/photos/add`)}
        >
          <AddIcon />
        </Fab>
      )}

      {/* Sort Menu */}
      <Menu
        anchorEl={sortMenuAnchor}
        open={Boolean(sortMenuAnchor)}
        onClose={() => setSortMenuAnchor(null)}
        PaperProps={{
          sx: {
            borderRadius: 2,
            mt: 1,
            minWidth: 180,
          },
        }}
      >
        <MenuItem onClick={() => handleSortChange('order')}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            Original Order
            {sortBy === 'order' && <span>✓</span>}
          </Box>
        </MenuItem>
        <MenuItem onClick={() => handleSortChange('title')}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            Title (A-Z)
            {sortBy === 'title' && sortOrder === 'asc' && <span>✓</span>}
          </Box>
        </MenuItem>
        <MenuItem onClick={() => handleSortChange('title')}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            Title (Z-A)
            {sortBy === 'title' && sortOrder === 'desc' && <span>✓</span>}
          </Box>
        </MenuItem>
        <MenuItem onClick={() => handleSortChange('date')}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            Date Added
            {sortBy === 'date' && <span>✓</span>}
          </Box>
        </MenuItem>
      </Menu>

      {/* Photo Viewer Modal */}
      <PhotoViewerModal
        open={photoViewerOpen}
        photos={filteredAndSortedPhotos}
        currentIndex={currentPhotoIndex}
        onClose={() => setPhotoViewerOpen(false)}
        onNavigate={setCurrentPhotoIndex}
      />

      {/* PDF Settings Dialog - Only show if user can download */}
      {canDownloadPhotos() && (
        <PDFSettingsDialog
          open={pdfSettingsOpen}
          onClose={() => setPdfSettingsOpen(false)}
          settings={pdfSettings}
          onSettingsChange={setPdfSettings}
          onGeneratePDF={handleDownloadPDF}
        />
      )}

      {/* Delete Confirmation Dialog - Only show if user can delete */}
      {canDeletePhotos() && (
        <Dialog
          open={deleteConfirmOpen}
          onClose={() => setDeleteConfirmOpen(false)}
          PaperProps={{
            sx: {
              borderRadius: 3,
              maxWidth: '450px',
            },
          }}
        >
          <DialogTitle sx={{ color: colors.primaryDark, pb: 1, fontWeight: 600 }}>
            Delete Photo
          </DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ color: colors.text, mb: 1 }}>
              Are you sure you want to delete this photo from the collection?
            </DialogContentText>
            <DialogContentText sx={{ color: colors.text, fontSize: '0.9rem', opacity: 0.8 }}>
              This action cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 1 }}>
            <Button
              onClick={() => setDeleteConfirmOpen(false)}
              sx={{
                color: colors.text,
                '&:hover': {
                  bgcolor: colors.lightBg,
                },
                borderRadius: 2,
                textTransform: 'none',
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeletePhoto}
              variant="contained"
              sx={{
                bgcolor: colors.error,
                color: 'white',
                '&:hover': {
                  bgcolor: colors.error,
                  opacity: 0.9,
                },
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
              }}
            >
              Delete Photo
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};

export default CollectionPhotos;