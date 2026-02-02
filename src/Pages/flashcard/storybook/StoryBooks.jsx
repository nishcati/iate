// src/Pages/flashcard/storybooks/StoryBooks.jsx - WITH LARGER EMPTY STATE
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Tooltip,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  InputAdornment,
  Avatar,
  Fade,
  Stack,
  useMediaQuery,
  useTheme as useMuiTheme,
} from '@mui/material';
import {
  Add as AddIcon,
  MenuBook as BookIcon,
  Download as DownloadIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  FilterList as FilterListIcon,
  ArrowBack as ArrowBackIcon,
  AccessTime as TimeIcon,
  People as PeopleIcon,
  Category as CategoryIcon,
  School as SchoolIcon,
  Language as LanguageIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { jsPDF } from 'jspdf';
import { useFlashcardAuth } from '../../../contexts/FlashcardAuthContext';
import {
  getStoryBooks,
  deleteStoryBook,
  searchStoryBooks,
  getStoryBookCategories,
  getAgeGroups,
  getDifficultyLevels,
  getLanguages,
} from '../../../services/storyBook.service';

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
  secondary: '#4299E1',
};

const StoryBooks = () => {
  const navigate = useNavigate();
  const { user } = useFlashcardAuth();
  const muiTheme = useMuiTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(muiTheme.breakpoints.down('md'));

  // State management
  const [storyBooks, setStoryBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedStoryBook, setSelectedStoryBook] = useState(null);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  // Filter and search state
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [ageGroupFilter, setAgeGroupFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 12
  });

  // Get category/filter options
  const categories = getStoryBookCategories();
  const ageGroups = getAgeGroups();
  const difficultyLevels = getDifficultyLevels();
  const languages = getLanguages();

  // Permission checking functions
  const hasPermission = (permission) => {
    if (!user || !user.permissions) return false;
    return user.permissions[permission] === true;
  };

  const canViewStoryBooks = () => {
    return hasPermission('canView') || hasPermission('canDownload') || 
           user?.role === 'admin' || user?.role === 'teacher' || user?.role === 'student';
  };

  const canCreateStoryBooks = () => {
    return hasPermission('canUpload') || user?.role === 'admin' || user?.role === 'teacher';
  };

  const canEditStoryBook = (storyBook) => {
    return user?.role === 'admin' || user?.role === 'teacher' || 
           (storyBook?.userId && storyBook.userId === user?.id) ||
           hasPermission('canEdit');
  };

  const canDeleteStoryBook = (storyBook) => {
    return user?.role === 'admin' || user?.role === 'teacher' || 
           (storyBook?.userId && storyBook.userId === user?.id) ||
           hasPermission('canDelete');
  };

  const canDownloadStoryBooks = () => {
    return hasPermission('canView') || hasPermission('canDownload') || 
           user?.role === 'admin' || user?.role === 'teacher' || user?.role === 'student';
  };

  // Load story books on component mount and when filters change
  useEffect(() => {
    if (!canViewStoryBooks()) return;
    fetchStoryBooks();
  }, [categoryFilter, ageGroupFilter, difficultyFilter, languageFilter, pagination.currentPage, user]);

  // Search with debounce
  useEffect(() => {
    if (!canViewStoryBooks()) return;
    
    const timeoutId = setTimeout(() => {
      if (searchQuery.trim()) {
        handleSearch();
      } else {
        fetchStoryBooks();
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  // Access control check
  if (!user) {
    return (
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Alert severity="info">
          Please log in to access story books.
        </Alert>
      </Box>
    );
  }

  if (!canViewStoryBooks()) {
    return (
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Alert severity="warning" sx={{ borderRadius: 2 }}>
          <Typography variant="h6" sx={{ mb: 1, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            Access Restricted
          </Typography>
          <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
            You don't have permission to view story books. Please contact your administrator to request access.
          </Typography>
        </Alert>
        
        <Box sx={{ mt: { xs: 2, sm: 3 } }}>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/flashcard/dashboard')}
            fullWidth={isMobile}
            sx={{
              color: colors.primary,
              borderColor: colors.primary,
              fontSize: { xs: '0.875rem', sm: '1rem' },
              '&:hover': {
                borderColor: colors.primaryDark,
                bgcolor: colors.lightBg,
              },
            }}
          >
            Back to Dashboard
          </Button>
        </Box>
      </Box>
    );
  }

  /**
   * Fetch all story books from the server
   */
  const fetchStoryBooks = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = { 
        page: pagination.currentPage,
        limit: pagination.itemsPerPage
      };
      
      if (categoryFilter !== 'all') params.category = categoryFilter;
      if (ageGroupFilter !== 'all') params.ageGroup = ageGroupFilter;
      if (difficultyFilter !== 'all') params.difficulty = difficultyFilter;
      if (languageFilter !== 'all') params.language = languageFilter;

      const response = await getStoryBooks(params);
      
      if (response.status === 'success' && response.data?.storyBooks) {
        setStoryBooks(response.data.storyBooks);
        setPagination(response.data.pagination);
      } else {
        setStoryBooks([]);
      }
    } catch (err) {
      console.error('Error fetching story books:', err);
      setError('Failed to load story books. Please try again.');
      setStoryBooks([]);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle search functionality
   */
  const handleSearch = async () => {
    try {
      setLoading(true);
      setError(null);

      const searchParams = {
        q: searchQuery,
        page: 1,
        limit: pagination.itemsPerPage
      };

      if (categoryFilter !== 'all') searchParams.category = categoryFilter;
      if (ageGroupFilter !== 'all') searchParams.ageGroup = ageGroupFilter;
      if (difficultyFilter !== 'all') searchParams.difficulty = difficultyFilter;
      if (languageFilter !== 'all') searchParams.language = languageFilter;

      const response = await searchStoryBooks(searchParams);
      
      if (response.status === 'success' && response.data?.storyBooks) {
        setStoryBooks(response.data.storyBooks);
        setPagination(response.data.pagination);
      } else {
        setStoryBooks([]);
      }
    } catch (err) {
      console.error('Error searching story books:', err);
      setError('Failed to search story books. Please try again.');
      setStoryBooks([]);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle deletion of story book
   */
  const handleDelete = async () => {
    if (!selectedStoryBook) return;

    try {
      setLoading(true);
      await deleteStoryBook(selectedStoryBook._id);
      
      setDeleteDialogOpen(false);
      setSelectedStoryBook(null);
      await fetchStoryBooks();
      
    } catch (err) {
      console.error('Error deleting story book:', err);
      setError('Failed to delete story book. Please try again.');
    } finally {
      setLoading(false);
    }
  };

/**
 * Generate and download PDF with images and text layout matching story reader
 * This function should replace the existing handleDownloadPDF in both components
 */
const handleDownloadPDF = async (storyBook) => {
  if (!canDownloadStoryBooks()) {
    setError('You do not have permission to download PDFs.');
    return;
  }

  try {
    setGeneratingPdf(true);
    setError(null);

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 15;
    const contentWidth = pageWidth - (2 * margin);
    const imageWidth = (contentWidth * 0.45); // 45% for image
    const textWidth = (contentWidth * 0.5); // 50% for text
    const gapWidth = contentWidth * 0.05; // 5% gap

    /**
     * Helper function to load image as base64 with better error handling
     */
    const loadImageAsBase64 = (imageUrl) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        
        const timeout = setTimeout(() => {
          console.warn('Image loading timeout:', imageUrl);
          resolve(null);
        }, 8000); // Reduced timeout
        
        img.onload = () => {
          clearTimeout(timeout);
          try {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            canvas.width = img.width;
            canvas.height = img.height;
            
            ctx.drawImage(img, 0, 0);
            
            const dataURL = canvas.toDataURL('image/jpeg', 0.7);
            resolve(dataURL);
          } catch (error) {
            console.warn('Failed to convert image to base64:', error);
            resolve(null);
          }
        };
        
        img.onerror = () => {
          clearTimeout(timeout);
          console.warn('Failed to load image:', imageUrl);
          resolve(null);
        };
        
        img.src = imageUrl;
      });
    };

    // Cover page
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(24);
    pdf.setTextColor(0, 0, 0);
    
    let titleY = margin + 40; // Initialize titleY
    
    // Cover image if available
    if (storyBook.coverImage || (storyBook.pages && storyBook.pages[0]?.imageUrl)) {
      const coverImageUrl = storyBook.coverImage || storyBook.pages[0].imageUrl;
      const coverImageBase64 = await loadImageAsBase64(coverImageUrl);
      
      if (coverImageBase64) {
        const coverImageHeight = 80;
        const coverImageWidth = 60;
        const imageX = (pageWidth - coverImageWidth) / 2;
        const imageY = margin + 20;
        
        pdf.addImage(
          coverImageBase64,
          'JPEG',
          imageX,
          imageY,
          coverImageWidth,
          coverImageHeight
        );
        
        // Adjust title position after image
        titleY = imageY + coverImageHeight + 20;
      }
    }
    
    // Title
    const titleLines = pdf.splitTextToSize(storyBook.title, contentWidth);
    titleLines.forEach((line, index) => {
      pdf.text(line, pageWidth / 2, titleY + (index * 12), { align: 'center' });
    });
    
    titleY += (titleLines.length * 12) + 15;

    // Author
    if (storyBook.userId?.name) {
      pdf.setFontSize(14);
      pdf.setTextColor(60, 60, 60);
      pdf.text(`by ${storyBook.userId.name}`, pageWidth / 2, titleY, { align: 'center' });
      titleY += 20;
    }

    // Description
    if (storyBook.description) {
      pdf.setFontSize(11);
      pdf.setTextColor(80, 80, 80);
      const descLines = pdf.splitTextToSize(storyBook.description, contentWidth - 20);
      descLines.forEach((line, index) => {
        if (titleY + (index * 6) > pageHeight - margin - 30) return; // Avoid overflow
        pdf.text(line, pageWidth / 2, titleY + (index * 6), { align: 'center' });
      });
      titleY += Math.min(descLines.length * 6, 40) + 15; // Limit description space
    }

    // Metadata
    pdf.setFontSize(9);
    pdf.setTextColor(120, 120, 120);
    const metadata = [
      `Category: ${storyBook.category || 'Unknown'}`,
      `Age Group: ${storyBook.ageGroup || 'Unknown'}`,
      `Difficulty: ${storyBook.difficulty || 'Unknown'}`,
      `Pages: ${storyBook.pageCount || storyBook.pages?.length || 0}`,
      `Reading Time: ${storyBook.formattedReadingTime || `${storyBook.readingTime || 5}min`}`
    ];
    
    metadata.forEach((meta, index) => {
      if (titleY + (index * 5) < pageHeight - margin - 10) {
        pdf.text(meta, pageWidth / 2, titleY + (index * 5), { align: 'center' });
      }
    });

    // Story pages with images and text
    if (storyBook.pages && storyBook.pages.length > 0) {
      console.log('Processing', storyBook.pages.length, 'story pages for PDF...');
      
      // Process pages sequentially to handle async operations properly
      for (let pageIndex = 0; pageIndex < storyBook.pages.length; pageIndex++) {
        const page = storyBook.pages[pageIndex];
        console.log(`Processing page ${pageIndex + 1}:`, page.text?.substring(0, 50) + '...');
        
        pdf.addPage();
        
        // Page number
        pdf.setFontSize(9);
        pdf.setTextColor(150, 150, 150);
        pdf.text(`${pageIndex + 1}`, pageWidth - margin, margin + 10, { align: 'right' });
        
        let currentY = margin + 25;
        
        // Handle page image if available
        if (page.imageUrl) {
          console.log(`Loading image for page ${pageIndex + 1}:`, page.imageUrl);
          
          try {
            const imageBase64 = await loadImageAsBase64(page.imageUrl);
            
            if (imageBase64) {
              console.log(`Successfully loaded image for page ${pageIndex + 1}`);
              
              // Calculate image dimensions maintaining aspect ratio
              const maxImageHeight = 100;
              const maxImageWidth = imageWidth;
              
              // Add image to left side
              const imageX = margin;
              const imageY = currentY;
              
              pdf.addImage(
                imageBase64,
                'JPEG',
                imageX,
                imageY,
                maxImageWidth,
                maxImageHeight
              );
              
              // Text positioning alongside image
              const textX = margin + imageWidth + gapWidth;
              let textY = currentY + 5;
              
              // Add page text
              if (page.text) {
                pdf.setFontSize(10);
                pdf.setTextColor(0, 0, 0);
                pdf.setFont('helvetica', 'normal');
                
                const textLines = pdf.splitTextToSize(page.text, textWidth);
                
                textLines.forEach((line) => {
                  if (textY > pageHeight - margin - 10) {
                    // If text overflows, continue on next page
                    pdf.addPage();
                    textY = margin + 25;
                    
                    // Add page number for new page
                    pdf.setFontSize(9);
                    pdf.setTextColor(150, 150, 150);
                    pdf.text(`${pageIndex + 1} (continued)`, pageWidth - margin, margin + 10, { align: 'right' });
                    
                    pdf.setFontSize(10);
                    pdf.setTextColor(0, 0, 0);
                  }
                  
                  pdf.text(line, textX, textY);
                  textY += 5;
                });
              }
              
            } else {
              console.log(`Failed to load image for page ${pageIndex + 1}, using placeholder`);
              
              // Image failed to load, show placeholder and continue with text
              pdf.setFontSize(8);
              pdf.setTextColor(150, 150, 150);
              pdf.rect(margin, currentY, imageWidth, 30, 'S');
              pdf.text('Image not available', margin + imageWidth/2, currentY + 20, { align: 'center' });
              
              // Add text next to placeholder
              if (page.text) {
                pdf.setFontSize(10);
                pdf.setTextColor(0, 0, 0);
                pdf.setFont('helvetica', 'normal');
                
                const textLines = pdf.splitTextToSize(page.text, textWidth);
                let textY = currentY + 5;
                
                textLines.forEach((line) => {
                  if (textY < pageHeight - margin - 10) {
                    pdf.text(line, margin + imageWidth + gapWidth, textY);
                    textY += 5;
                  }
                });
              }
            }
          } catch (imageError) {
            console.warn('Error processing image for PDF:', imageError);
            
            // Fall back to text-only layout for this page
            if (page.text) {
              pdf.setFontSize(10);
              pdf.setTextColor(0, 0, 0);
              pdf.setFont('helvetica', 'normal');
              
              const textLines = pdf.splitTextToSize(page.text, contentWidth);
              
              textLines.forEach((line) => {
                if (currentY > pageHeight - margin - 20) {
                  pdf.addPage();
                  currentY = margin + 25;
                  
                  // Add page number for new page
                  pdf.setFontSize(9);
                  pdf.setTextColor(150, 150, 150);
                  pdf.text(`${pageIndex + 1} (continued)`, pageWidth - margin, margin + 10, { align: 'right' });
                  
                  pdf.setFontSize(10);
                  pdf.setTextColor(0, 0, 0);
                }
                
                pdf.text(line, margin, currentY);
                currentY += 6;
              });
            }
          }
        } else {
          console.log(`No image for page ${pageIndex + 1}, using full width for text`);
          
          // No image - use full width for text
          if (page.text) {
            pdf.setFontSize(10);
            pdf.setTextColor(0, 0, 0);
            pdf.setFont('helvetica', 'normal');
            
            const textLines = pdf.splitTextToSize(page.text, contentWidth);
            
            textLines.forEach((line) => {
              if (currentY > pageHeight - margin - 20) {
                pdf.addPage();
                currentY = margin + 25;
                
                // Add page number for new page
                pdf.setFontSize(9);
                pdf.setTextColor(150, 150, 150);
                pdf.text(`${pageIndex + 1} (continued)`, pageWidth - margin, margin + 10, { align: 'right' });
                
                pdf.setFontSize(10);
                pdf.setTextColor(0, 0, 0);
              }
              
              pdf.text(line, margin, currentY);
              currentY += 6;
            });
          }
        }
        
        console.log(`Completed processing page ${pageIndex + 1}`);
      }
      
      console.log('Finished processing all pages');
    }

    // Generate filename and save
    const fileName = `storybook-${(storyBook.title || 'story').replace(/[^a-zA-Z0-9]/g, '-')}.pdf`;
    pdf.save(fileName);
    
  } catch (error) {
    console.error('Error generating PDF:', error);
    setError('Failed to generate PDF. Please try again.');
  } finally {
    setGeneratingPdf(false);
  }
};

  /**
   * Clear search query
   */
  const handleClearSearch = () => {
    setSearchQuery('');
  };

  /**
   * Get category info for display
   */
  const getCategoryInfo = (categoryValue) => {
    return categories.find(cat => cat.value === categoryValue) || { label: categoryValue, color: colors.primary };
  };

  /**
   * Get age group info for display
   */
  const getAgeGroupInfo = (ageGroupValue) => {
    return ageGroups.find(age => age.value === ageGroupValue) || { label: ageGroupValue, color: colors.primary };
  };

  /**
   * Render story book card
   */
  const renderStoryBookCard = (storyBook) => (
    <Grid item xs={12} sm={6} md={4} lg={3} key={storyBook._id}>
      <Fade in={true} timeout={300}>
        <Card
          elevation={0}
          sx={{
            borderRadius: { xs: 2, sm: 3 },
            backgroundColor: colors.background,
            border: `1px solid ${colors.lightBg}`,
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            overflow: 'hidden',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: `0 12px 30px rgba(107, 70, 193, 0.15)`,
              borderColor: colors.primaryLight,
            },
          }}
        >
          {/* Category stripe */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: `linear-gradient(90deg, ${getCategoryInfo(storyBook.category).color} 0%, ${colors.primaryLight} 100%)`,
            }}
          />
          
          <CardContent sx={{ flex: 1, pt: { xs: 2, sm: 3 }, px: { xs: 2, sm: 2.5 }, pb: { xs: 1, sm: 2 } }}>
            {/* Title */}
            <Typography 
              variant="h6"
              sx={{ 
                fontSize: { xs: '0.95rem', sm: '1rem', md: '1.1rem' },
                fontWeight: 600,
                color: colors.primaryDark,
                mb: { xs: 0.5, sm: 1 },
                lineHeight: 1.3,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {storyBook.title}
            </Typography>

            {/* Description */}
            <Typography 
              variant="body2"
              sx={{ 
                color: colors.text,
                opacity: 0.8,
                mb: { xs: 1.5, sm: 2 },
                fontSize: { xs: '0.8rem', sm: '0.875rem' },
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {storyBook.description}
            </Typography>

            {/* Metadata chips */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 0.5, sm: 0.5 }, mb: { xs: 1.5, sm: 2 } }}>
              <Chip
                size="small"
                label={getCategoryInfo(storyBook.category).label}
                sx={{
                  bgcolor: `${getCategoryInfo(storyBook.category).color}15`,
                  color: getCategoryInfo(storyBook.category).color,
                  fontWeight: 500,
                  fontSize: { xs: '0.65rem', sm: '0.7rem' },
                  height: { xs: 22, sm: 24 },
                }}
              />
              <Chip
                size="small"
                label={getAgeGroupInfo(storyBook.ageGroup).label}
                sx={{
                  bgcolor: `${colors.secondary}15`,
                  color: colors.secondary,
                  fontWeight: 500,
                  fontSize: { xs: '0.65rem', sm: '0.7rem' },
                  height: { xs: 22, sm: 24 },
                }}
              />
            </Box>

            {/* Stats */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2 }, mb: { xs: 1, sm: 1 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <BookIcon sx={{ fontSize: { xs: 14, sm: 16 }, color: colors.primary }} />
                <Typography variant="caption" sx={{ color: colors.primary, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                  {storyBook.pageCount} pages
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <TimeIcon sx={{ fontSize: { xs: 14, sm: 16 }, color: colors.primary }} />
                <Typography variant="caption" sx={{ color: colors.primary, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                  {storyBook.formattedReadingTime || `${storyBook.readingTime}min`}
                </Typography>
              </Box>
            </Box>

            {/* Author info */}
            {storyBook.userId && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 'auto' }}>
                <Avatar sx={{ width: { xs: 18, sm: 20 }, height: { xs: 18, sm: 20 }, fontSize: { xs: '0.65rem', sm: '0.7rem' }, bgcolor: colors.primary }}>
                  {storyBook.userId.name ? storyBook.userId.name.charAt(0) : 'U'}
                </Avatar>
                <Typography variant="caption" sx={{ color: colors.text, opacity: 0.6, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                  by {storyBook.userId.name || 'Unknown'}
                </Typography>
              </Box>
            )}
          </CardContent>
          
          <CardActions sx={{ px: { xs: 2, sm: 2.5 }, pb: { xs: 2, sm: 2 }, pt: 0 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 1, sm: 0 } }}>
              <Button
                size="small"
                onClick={() => navigate(`/flashcard/storybooks/${storyBook._id}/read`)}
                fullWidth={isMobile}
                sx={{
                  color: colors.background,
                  fontWeight: 600,
                  bgcolor: colors.primary,
                  fontSize: { xs: '0.8rem', sm: '0.875rem' },
                  '&:hover': {
                    bgcolor: colors.primaryDark,
                    transform: 'translateY(-1px)',
                  },
                  borderRadius: { xs: 1.5, sm: 2 },
                  px: { xs: 2, sm: 2 },
                  py: { xs: 0.75, sm: 0.5 },
                  boxShadow: 'none',
                  textTransform: 'none',
                }}
              >
                Read Story
              </Button>
              
              <Box sx={{ display: 'flex', gap: { xs: 0.5, sm: 0.5 }, width: { xs: '100%', sm: 'auto' }, justifyContent: { xs: 'center', sm: 'flex-start' } }}>
                {canDownloadStoryBooks() && (
                  <Tooltip title="Download PDF">
                    <IconButton 
                      size="small"
                      onClick={() => handleDownloadPDF(storyBook)}
                      disabled={generatingPdf}
                      sx={{
                        color: colors.primary,
                        p: { xs: 0.75, sm: 1 },
                        '&:hover': {
                          color: colors.primaryDark,
                          bgcolor: colors.lightBg,
                          transform: 'scale(1.1)',
                        },
                        transition: 'all 0.2s',
                      }}
                    >
                      {generatingPdf ? <CircularProgress size={16} /> : <DownloadIcon fontSize="small" sx={{ fontSize: { xs: 18, sm: 20 } }} />}
                    </IconButton>
                  </Tooltip>
                )}
                
                {canEditStoryBook(storyBook) && (
                  <Tooltip title="Edit Story">
                    <IconButton 
                      size="small"
                      onClick={() => navigate(`/flashcard/storybooks/${storyBook._id}/edit`)}
                      sx={{
                        color: colors.primary,
                        p: { xs: 0.75, sm: 1 },
                        '&:hover': {
                          color: colors.primaryDark,
                          bgcolor: colors.lightBg,
                          transform: 'scale(1.1)',
                        },
                        transition: 'all 0.2s',
                      }}
                    >
                      <EditIcon fontSize="small" sx={{ fontSize: { xs: 18, sm: 20 } }} />
                    </IconButton>
                  </Tooltip>
                )}
                
                {canDeleteStoryBook(storyBook) && (
                  <Tooltip title="Delete Story">
                    <IconButton 
                      size="small"
                      onClick={() => {
                        setSelectedStoryBook(storyBook);
                        setDeleteDialogOpen(true);
                      }}
                      sx={{
                        color: colors.error,
                        p: { xs: 0.75, sm: 1 },
                        '&:hover': {
                          color: colors.error,
                          bgcolor: '#FFF5F5',
                          transform: 'scale(1.1)',
                        },
                        transition: 'all 0.2s',
                      }}
                    >
                      <DeleteIcon fontSize="small" sx={{ fontSize: { xs: 18, sm: 20 } }} />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            </Box>
          </CardActions>
        </Card>
      </Fade>
    </Grid>
  );

  return (
    <Box sx={{
      minHeight: '100vh',
      bgcolor: colors.lightBg,
      position: 'relative',
      p: { xs: 2, sm: 3, md: 4 },
    }}>
      {/* Decorative background elements */}
      <Box
        sx={{
          position: 'fixed',
          top: { xs: -100, sm: -150, md: -200 },
          left: { xs: -100, sm: -150, md: -200 },
          width: { xs: '300px', sm: '450px', md: '600px' },
          height: { xs: '300px', sm: '450px', md: '600px' },
          borderRadius: '50%',
          background: `linear-gradient(45deg, ${colors.primary}15, ${colors.primaryLight}10)`,
          zIndex: 0,
        }}
      />

      {/* Main content */}
      <Box sx={{ position: 'relative', zIndex: 1, maxWidth: '1400px', mx: 'auto' }}>
        {/* Header Section - Responsive */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', sm: 'flex-start' }}
          spacing={{ xs: 2, sm: 3 }}
          sx={{ mb: { xs: 3, sm: 4 } }}
        >
          <Box sx={{ flex: 1 }}>
            <Stack direction="row" alignItems="center" spacing={{ xs: 1, sm: 2 }} sx={{ mb: { xs: 1, sm: 1.5 } }}>
              <IconButton
                onClick={() => navigate('/flashcard/dashboard')}
                sx={{
                  color: colors.primary,
                  p: { xs: 0.5, sm: 1 },
                  display: { xs: 'flex', sm: 'none' },
                }}
              >
                <ArrowBackIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
              </IconButton>
              <Typography 
                variant="h4" 
                sx={{ 
                  color: colors.primaryDark,
                  fontWeight: 700,
                  fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2.125rem' },
                }}
              >
                Story Books
              </Typography>
            </Stack>
            <Typography 
              variant="body1" 
              sx={{ 
                color: colors.text,
                opacity: 0.8,
                fontSize: { xs: '0.875rem', sm: '1rem' },
                display: { xs: 'none', sm: 'block' },
              }}
            >
              Discover and create engaging stories for interactive learning
            </Typography>
          </Box>
          
          {/* Create Story Book button */}
          {canCreateStoryBooks() && (
            <Button
              variant="contained"
              startIcon={<AddIcon sx={{ fontSize: { xs: 18, sm: 20 } }} />}
              onClick={() => navigate('/flashcard/storybooks/create')}
              fullWidth={isMobile}
              sx={{
                bgcolor: colors.primary,
                fontSize: { xs: '0.875rem', sm: '1rem' },
                '&:hover': {
                  bgcolor: colors.primaryDark,
                  transform: 'translateY(-1px)',
                },
                borderRadius: { xs: 2, sm: 2 },
                py: { xs: 1.25, sm: 1.5 },
                px: { xs: 2, sm: 3 },
                boxShadow: `0 4px 14px ${colors.primary}30`,
                textTransform: 'none',
                fontWeight: 600,
              }}
            >
              Create Story
            </Button>
          )}
        </Stack>

        {/* Search and Filter Bar - Fully Responsive */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 2.5, md: 3 },
            borderRadius: { xs: 2, sm: 3 },
            border: `1px solid ${colors.lightBg}`,
            bgcolor: colors.background,
            mb: { xs: 2, sm: 3 },
          }}
        >
          {/* Search Bar */}
          <Box sx={{ mb: { xs: 2, sm: 2 } }}>
            <TextField
              fullWidth
              placeholder="Search stories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              size={isMobile ? 'small' : 'medium'}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: { xs: 1.5, sm: 2 },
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
                    <SearchIcon sx={{ color: colors.primary, fontSize: { xs: 18, sm: 20 } }} />
                  </InputAdornment>
                ),
                endAdornment: searchQuery && (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={handleClearSearch}>
                      <ClearIcon fontSize="small" sx={{ fontSize: { xs: 18, sm: 20 } }} />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          {/* Filters Row */}
          <Grid container spacing={{ xs: 1, sm: 1.5, md: 2 }}>
            {/* Category Filter */}
            <Grid item xs={6} sm={6} md={3}>
              <FormControl fullWidth size={isMobile ? 'small' : 'medium'}>
                <InputLabel sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' } }}>Category</InputLabel>
                <Select
                  value={categoryFilter}
                  label="Category"
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  sx={{
                    borderRadius: { xs: 1.5, sm: 2 },
                    '& .MuiSelect-select': {
                      fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' },
                      py: { xs: 0.75, sm: 1, md: 1.5 },
                    },
                  }}
                >
                  <MenuItem value="all" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' } }}>All</MenuItem>
                  {categories.map(cat => (
                    <MenuItem key={cat.value} value={cat.value} sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' } }}>
                      {cat.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Age Group Filter */}
            <Grid item xs={6} sm={6} md={3}>
              <FormControl fullWidth size={isMobile ? 'small' : 'medium'}>
                <InputLabel sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' } }}>Age</InputLabel>
                <Select
                  value={ageGroupFilter}
                  label="Age"
                  onChange={(e) => setAgeGroupFilter(e.target.value)}
                  sx={{
                    borderRadius: { xs: 1.5, sm: 2 },
                    '& .MuiSelect-select': {
                      fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' },
                      py: { xs: 0.75, sm: 1, md: 1.5 },
                    },
                  }}
                >
                  <MenuItem value="all" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' } }}>All</MenuItem>
                  {ageGroups.map(age => (
                    <MenuItem key={age.value} value={age.value} sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' } }}>
                      {age.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Difficulty Filter */}
            <Grid item xs={6} sm={6} md={3}>
              <FormControl fullWidth size={isMobile ? 'small' : 'medium'}>
                <InputLabel sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' } }}>Level</InputLabel>
                <Select
                  value={difficultyFilter}
                  label="Level"
                  onChange={(e) => setDifficultyFilter(e.target.value)}
                  sx={{
                    borderRadius: { xs: 1.5, sm: 2 },
                    '& .MuiSelect-select': {
                      fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' },
                      py: { xs: 0.75, sm: 1, md: 1.5 },
                    },
                  }}
                >
                  <MenuItem value="all" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' } }}>All</MenuItem>
                  {difficultyLevels.map(diff => (
                    <MenuItem key={diff.value} value={diff.value} sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' } }}>
                      {diff.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Language Filter */}
            <Grid item xs={6} sm={6} md={3}>
              <FormControl fullWidth size={isMobile ? 'small' : 'medium'}>
                <InputLabel sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' } }}>Language</InputLabel>
                <Select
                  value={languageFilter}
                  label="Language"
                  onChange={(e) => setLanguageFilter(e.target.value)}
                  sx={{
                    borderRadius: { xs: 1.5, sm: 2 },
                    '& .MuiSelect-select': {
                      fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' },
                      py: { xs: 0.75, sm: 1, md: 1.5 },
                    },
                  }}
                >
                  <MenuItem value="all" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' } }}>All</MenuItem>
                  {languages.map(lang => (
                    <MenuItem key={lang.value} value={lang.value} sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' } }}>
                      {lang.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        {/* Results Summary */}
        <Box sx={{ mb: { xs: 2, sm: 3 }, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
          <Typography variant="body2" sx={{ color: colors.text, opacity: 0.7, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
            {pagination.totalItems} story{pagination.totalItems !== 1 ? 's' : ''} found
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
                height: { xs: 24, sm: 28 },
              }}
            />
          )}
        </Box>

        {/* Error Display */}
        {error && (
          <Alert 
            severity="error" 
            sx={{ 
              mb: { xs: 2, sm: 3 },
              borderRadius: { xs: 1.5, sm: 2 },
              fontSize: { xs: '0.875rem', sm: '1rem' },
            }}
            action={
              <Button 
                color="inherit" 
                size="small" 
                onClick={fetchStoryBooks}
                sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
              >
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {/* Loading State */}
        {loading ? (
          <Box 
            display="flex" 
            justifyContent="center" 
            alignItems="center" 
            minHeight={{ xs: '150px', sm: '200px' }}
          >
            <CircularProgress sx={{ color: colors.primary }} size={isMobile ? 40 : 50} />
          </Box>
        ) : (
          /* Story Books Grid */
          <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
            {storyBooks.length === 0 ? (
              <Grid item xs={12}>
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 6, sm: 8, md: 12 },
                    py: { xs: 8, sm: 12, md: 16 },
                    textAlign: 'center',
                    borderRadius: { xs: 3, sm: 4 },
                    backgroundColor: colors.background,
                    border: `1px solid ${colors.lightBg}`,
                    minHeight: { xs: '400px', sm: '500px', md: '600px' },
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <BookIcon sx={{ 
                    fontSize: { xs: 80, sm: 100, md: 120 }, 
                    mb: { xs: 3, sm: 4 }, 
                    color: colors.primary, 
                    opacity: 0.6 
                  }} />
                  <Typography 
                    variant="h4" 
                    gutterBottom 
                    sx={{ 
                      color: colors.primaryDark, 
                      fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
                      fontWeight: 700,
                      mb: { xs: 2, sm: 3 }
                    }}
                  >
                    {searchQuery ? 'No stories found' : 'No story books yet'}
                  </Typography>
                  <Typography 
                    sx={{ 
                      color: colors.text, 
                      opacity: 0.7, 
                      mb: { xs: 4, sm: 5, md: 6 }, 
                      fontSize: { xs: '1rem', sm: '1.125rem', md: '1.25rem' }, 
                      px: { xs: 2, sm: 4, md: 6 },
                      maxWidth: '600px'
                    }}
                  >
                    {searchQuery ? 
                      `No stories match your search for "${searchQuery}". Try different keywords or filters.` :
                      'Start creating engaging story books for interactive learning experiences.'
                    }
                  </Typography>
                  {!searchQuery && canCreateStoryBooks() && (
                    <Button
                      variant="contained"
                      startIcon={<AddIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />}
                      onClick={() => navigate('/flashcard/storybooks/create')}
                      fullWidth={isMobile}
                      sx={{
                        bgcolor: colors.primary,
                        fontSize: { xs: '1rem', sm: '1.125rem', md: '1.25rem' },
                        '&:hover': {
                          bgcolor: colors.primaryDark,
                          transform: 'translateY(-2px)',
                        },
                        borderRadius: { xs: 2, sm: 3 },
                        py: { xs: 1.5, sm: 2, md: 2.5 },
                        px: { xs: 3, sm: 4, md: 5 },
                        boxShadow: `0 8px 24px ${colors.primary}40`,
                        textTransform: 'none',
                        fontWeight: 600,
                        maxWidth: { xs: '100%', sm: '400px' },
                      }}
                    >
                      Create your first story
                    </Button>
                  )}
                  {searchQuery && (
                    <Button
                      onClick={handleClearSearch}
                      sx={{
                        color: colors.primary,
                        textTransform: 'none',
                        fontSize: { xs: '1rem', sm: '1.125rem' },
                        py: { xs: 1, sm: 1.5 },
                        px: { xs: 2, sm: 3 },
                      }}
                    >
                      Clear search
                    </Button>
                  )}
                </Paper>
              </Grid>
            ) : (
              storyBooks.map(renderStoryBookCard)
            )}
          </Grid>
        )}
      </Box>

      {/* Delete Confirmation Dialog - Responsive */}
      {selectedStoryBook && canDeleteStoryBook(selectedStoryBook) && (
        <Dialog
          open={deleteDialogOpen}
          onClose={() => setDeleteDialogOpen(false)}
          fullScreen={isMobile}
          PaperProps={{
            sx: {
              borderRadius: { xs: 0, sm: 3 },
              maxWidth: '450px',
              m: { xs: 0, sm: 2 },
            },
          }}
        >
          <DialogTitle sx={{ 
            color: colors.primaryDark, 
            pb: 1, 
            fontWeight: 600,
            fontSize: { xs: '1.125rem', sm: '1.25rem' },
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            Delete Story Book
            {isMobile && (
              <IconButton
                edge="end"
                onClick={() => setDeleteDialogOpen(false)}
                sx={{ color: colors.text }}
              >
                <CloseIcon />
              </IconButton>
            )}
          </DialogTitle>
          <DialogContent>
            <Typography sx={{ color: colors.text, mb: 2, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Are you sure you want to delete <strong>"{selectedStoryBook?.title}"</strong>? 
            </Typography>
            <Typography sx={{ color: colors.text, fontSize: { xs: '0.8rem', sm: '0.9rem' }, opacity: 0.8 }}>
              This action cannot be undone and will permanently remove the story book and all its content.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ 
            p: { xs: 2, sm: 3 }, 
            pt: { xs: 1, sm: 1 },
            flexDirection: { xs: 'column-reverse', sm: 'row' },
            gap: { xs: 1, sm: 0 },
          }}>
            <Button
              onClick={() => setDeleteDialogOpen(false)}
              fullWidth={isMobile}
              sx={{
                color: colors.text,
                fontSize: { xs: '0.875rem', sm: '1rem' },
                '&:hover': {
                  bgcolor: colors.lightBg,
                },
                borderRadius: { xs: 1.5, sm: 2 },
                textTransform: 'none',
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDelete}
              variant="contained"
              fullWidth={isMobile}
              sx={{
                bgcolor: colors.error,
                color: 'white',
                fontSize: { xs: '0.875rem', sm: '1rem' },
                '&:hover': {
                  bgcolor: colors.error,
                  opacity: 0.9,
                },
                borderRadius: { xs: 1.5, sm: 2 },
                textTransform: 'none',
                fontWeight: 600,
              }}
            >
              Delete Story
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};

export default StoryBooks;