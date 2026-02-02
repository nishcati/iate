import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
  Chip,
  Avatar,
  Dialog,
  DialogContent,
  Skeleton,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  NavigateNext as NextIcon,
  NavigateBefore as PrevIcon,
  Close as CloseIcon,
  AccessTime as TimeIcon,
  Category as CategoryIcon,
  School as SchoolIcon,
  Language as LanguageIcon,
  People as PeopleIcon,
  Download as DownloadIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import { jsPDF } from 'jspdf';
import { useFlashcardAuth } from '../../../contexts/FlashcardAuthContext';
import {
  getStoryBookById,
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
  error: '#E53E3E',
  success: '#38A169',
  warning: '#D69E2E',
};

const ReadStoryBook = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useFlashcardAuth();

  // State management
  const [storyBook, setStoryBook] = useState(null);
  const [currentPage, setCurrentPage] = useState(0); // 0 = cover, 1 = first story page, etc.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bookOpen, setBookOpen] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipDirection, setFlipDirection] = useState('forward'); // 'forward' or 'backward'
  const [revealedRight, setRevealedRight] = useState(null);
  const [isBookOpened, setIsBookOpened] = useState(false);

  const rightWrapperRef = useRef(null);

  // Get options for display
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

  const canEditStoryBook = (storyBook) => {
    return user?.role === 'admin' || user?.role === 'teacher' || 
           (storyBook?.userId && storyBook.userId === user?.id) ||
           hasPermission('canEdit');
  };

  const canDownloadStoryBooks = () => {
    return hasPermission('canView') || hasPermission('canDownload') || 
           user?.role === 'admin' || user?.role === 'teacher' || user?.role === 'student';
  };

  // Load story on component mount
  useEffect(() => {
    if (!user) {
      navigate('/flashcard/login');
      return;
    }
    
    if (!canViewStoryBooks()) {
      navigate('/flashcard/storybooks');
      return;
    }

    if (!id) {
      navigate('/flashcard/storybooks');
      return;
    }

    loadStoryBook();
  }, [user, id, navigate]);

  // Open book after story loads
  useEffect(() => {
    if (storyBook && !loading && !error) {
      setTimeout(() => setBookOpen(true), 300);
    }
  }, [storyBook, loading, error]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!bookOpen || isFlipping) return;
      
      if (event.key === 'ArrowLeft') {
        handlePrevPage();
      } else if (event.key === 'ArrowRight') {
        handleNextPage();
      } else if (event.key === 'Escape') {
        handleCloseBook();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [bookOpen, currentPage, storyBook, isFlipping]);

  /**
   * Load story book data
   */
  const loadStoryBook = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getStoryBookById(id);
      
      if (response.status === 'success' && response.data) {
        setStoryBook(response.data);
      } else {
        setError('Story book not found');
      }
    } catch (error) {
      console.error('Error loading story book:', error);
      setError(error.message || 'Failed to load story book');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle next page with proper animation
   */
  const handleNextPage = () => {
    if (!storyBook || isFlipping) return;
    const maxPages = Math.ceil(storyBook.pages.length / 2) + 1; // +1 for cover
    if (currentPage < maxPages - 1) {
      if (currentPage === 0) {
        setIsBookOpened(true);
      }
      const newCurrent = currentPage + 1;
      const newRightIndex = (newCurrent - 1) * 2 + 1;
      const newRightPage = storyBook.pages[newRightIndex];
      const newRightNumber = newRightIndex + 1;

      // Only set revealedRight if the page exists
      if (newRightPage) {
        setRevealedRight({
          page: newRightPage,
          number: newRightNumber,
          isBack: false,
        });
      }

      setIsFlipping(true);
      setFlipDirection('forward');
      
      setTimeout(() => {
        setCurrentPage(newCurrent);
        setRevealedRight(null);
        if (rightWrapperRef.current) {
          rightWrapperRef.current.style.transition = 'none';
          rightWrapperRef.current.style.transform = 'rotateY(0deg)';
          setTimeout(() => {
            if (rightWrapperRef.current) {
              rightWrapperRef.current.style.transition = 'transform 0.9s cubic-bezier(0.25, 0.46, 0.45, 0.94), left 0.9s ease, right 0.9s ease';
              rightWrapperRef.current.style.transform = '';
            }
          }, 10);
        }
        setIsFlipping(false);
      }, 900); // Full animation time
    }
  };

  /**
   * Handle previous page with proper animation
   */
  const handlePrevPage = () => {
    if (currentPage > 0 && !isFlipping) {
      setIsFlipping(true);
      setFlipDirection('backward');
      
      setTimeout(() => {
        setCurrentPage(prev => prev - 1);
        setIsFlipping(false);
      }, 450); // Half the animation time
    }
  };

  /**
   * Close book and navigate back
   */
  const handleCloseBook = () => {
    setBookOpen(false);
    setTimeout(() => navigate('/flashcard/storybooks'), 300);
  };

/**
 * Generate and download PDF with images and text layout matching story reader
 * This function should replace the existing handleDownloadPDF in both components
 */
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
   * Get category info for display
   */
  const getCategoryInfo = (categoryValue) => {
    return categories.find(cat => cat.value === categoryValue) || { label: categoryValue, color: colors.primary };
  };

  const getAgeGroupInfo = (ageGroupValue) => {
    return ageGroups.find(age => age.value === ageGroupValue) || { label: ageGroupValue, color: colors.primary };
  };

  const getDifficultyInfo = (difficultyValue) => {
    return difficultyLevels.find(diff => diff.value === difficultyValue) || { label: difficultyValue, color: colors.primary };
  };

  const getLanguageInfo = (languageValue) => {
    return languages.find(lang => lang.value === languageValue) || { label: languageValue };
  };

  /**
   * Get the correct left page content based on current page
   */
  const getLeftPageContent = () => {
    if (currentPage === 0) {
      // Cover page - left side is back cover or blank
      return (
        <Box sx={{ 
          width: '100%', 
          height: '100%', 
          bgcolor: '#fafafa',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <Typography sx={{ color: colors.text, opacity: 0.3, fontStyle: 'italic' }}>
            Back Cover
          </Typography>
        </Box>
      );
    } else {
      // Calculate the left page index
      // Page 1: left side should show page 0 (index 0 - page 1)
      // Page 2: left side should show page 1 (index 1 - page 2) 
      // Page 3: left side should show page 2 (index 2 - page 3)
      const leftPageIndex = (currentPage - 1) * 2;
      const leftPage = storyBook.pages[leftPageIndex];
      const leftPageNumber = leftPageIndex + 1;
      
      if (leftPage) {
        return renderPageContent(leftPage, leftPageNumber, true);
      } else {
        return (
          <Box sx={{ 
            width: '100%', 
            height: '100%', 
            bgcolor: '#fafafa',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: 2,
          }}>
            <Typography sx={{ 
              color: colors.primaryDark, 
              fontSize: '2rem',
              fontWeight: 600,
              textAlign: 'center',
            }}>
              The End
            </Typography>
            <Typography sx={{ 
              color: colors.text, 
              opacity: 0.6, 
              fontStyle: 'italic',
              textAlign: 'center',
            }}>
              Thank you for reading!
            </Typography>
          </Box>
        );
      }
    }
  };

  /**
   * Get the correct right page content based on current page
   */
  const getRightPageContent = () => {
    if (currentPage === 0) {
      // Cover page content
      return (
        <div className="cover-content">
          {/* Cover Image - Centered and prominent */}
          <Box sx={{ 
            flex: 1, 
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            mb: 3,
            maxHeight: '60%',
          }}>
            {storyBook.coverImage || storyBook.pages[0]?.imageUrl ? (
              <Box
                component="img"
                src={storyBook.coverImage || storyBook.pages[0]?.imageUrl}
                alt={`${storyBook.title} cover`}
                sx={{
                  maxWidth: '90%',
                  maxHeight: '100%',
                  objectFit: 'contain',
                  borderRadius: 3,
                  boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
                }}
              />
            ) : (
              <Box sx={{
                width: '80%',
                height: '300px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: '#f8f9fa',
                border: `2px dashed ${colors.lightBg}`,
                borderRadius: 3,
              }}>
                <Typography sx={{ color: colors.text, opacity: 0.4, fontStyle: 'italic' }}>
                  Cover Image
                </Typography>
              </Box>
            )}
          </Box>

          {/* Title and Metadata */}
          <Box sx={{ textAlign: 'center' }}>
            <Typography 
              variant="h3" 
              sx={{ 
                color: colors.primaryDark,
                fontWeight: 700,
                mb: 2,
                lineHeight: 1.2,
                fontSize: { xs: '1.8rem', sm: '2.2rem', md: '2.5rem' },
              }}
            >
              {storyBook.title}
            </Typography>

            {storyBook.userId && (
              <Typography 
                variant="h6" 
                sx={{ 
                  color: colors.text,
                  opacity: 0.8,
                  mb: 3,
                  fontStyle: 'italic',
                  fontSize: '1.1rem',
                }}
              >
                by {storyBook.userId.name || 'Unknown Author'}
              </Typography>
            )}

            {/* Compact metadata chips */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
              <Chip
                label={getCategoryInfo(storyBook.category).label}
                size="small"
                sx={{
                  bgcolor: `${getCategoryInfo(storyBook.category).color}15`,
                  color: getCategoryInfo(storyBook.category).color,
                  fontWeight: 500,
                  fontSize: '0.7rem',
                }}
              />
              <Chip
                label={getAgeGroupInfo(storyBook.ageGroup).label}
                size="small"
                sx={{
                  bgcolor: `${colors.secondary}15`,
                  color: colors.secondary,
                  fontWeight: 500,
                  fontSize: '0.7rem',
                }}
              />
              <Chip
                label={storyBook.formattedReadingTime || `${storyBook.readingTime || 5}min read`}
                size="small"
                sx={{
                  bgcolor: `${colors.text}10`,
                  color: colors.text,
                  fontWeight: 500,
                  fontSize: '0.7rem',
                }}
              />
            </Box>
          </Box>
        </div>
      );
    } else {
      // Calculate the right page index
      const rightPageIndex = (currentPage - 1) * 2 + 1;
      const rightPage = storyBook.pages[rightPageIndex];
      const rightPageNumber = rightPageIndex + 1;
      
      if (rightPage) {
        return renderPageContent(rightPage, rightPageNumber, false);
      } else {
        return (
          <Box sx={{ 
            width: '100%', 
            height: '100%', 
            bgcolor: '#fafafa',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 4,
          }}>
            <Typography sx={{ 
              color: colors.primaryDark, 
              fontSize: '1.2rem',
              textAlign: 'center',
              fontStyle: 'italic',
              opacity: 0.7,
            }}>
              {currentPage === 1 ? 'Turn the page to begin the adventure...' : 'End of Story'}
            </Typography>
          </Box>
        );
      }
    }
  };

  /**
   * Render story page content with image left, text right
   */
  const renderPageContent = (page, pageNumber, isBackSide = false) => {
    // Guard against undefined page
    if (!page) {
      return (
        <Box sx={{
          width: '100%',
          height: '100%',
          bgcolor: '#fafafa',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <Typography sx={{
            color: colors.text,
            opacity: 0.3,
            fontStyle: 'italic',
            textAlign: 'center',
          }}>
            Page not available
          </Typography>
        </Box>
      );
    }

    return (
      <Box
        sx={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'row',
          p: 3,
          gap: 3,
          position: 'relative',
        }}
      >
        {/* Page number */}
        <Typography
          sx={{
            position: 'absolute',
            bottom: 16,
            [isBackSide ? 'left' : 'right']: 16,
            color: colors.text,
            opacity: 0.5,
            fontSize: '0.75rem',
            fontWeight: 500,
          }}
        >
          {pageNumber}
        </Typography>

        {/* Left side - Image */}
        {page.imageUrl ? (
          <Box sx={{ 
            flex: 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: 2,
            overflow: 'hidden',
            bgcolor: '#f5f5f5',
            minHeight: '200px',
          }}>
            <Box
              component="img"
              src={page.imageUrl}
              alt={`Page ${pageNumber} illustration`}
              sx={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'cover',
                borderRadius: 1,
              }}
            />
          </Box>
        ) : (
          <Box sx={{ 
            flex: 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: 2,
            bgcolor: '#f8f9fa',
            border: `2px dashed ${colors.lightBg}`,
          }}>
            <Typography sx={{ color: colors.text, opacity: 0.4, fontStyle: 'italic' }}>
              No Image
            </Typography>
          </Box>
        )}

        {/* Right side - Text */}
        <Box sx={{ 
          flex: 1.2, 
          display: 'flex', 
          flexDirection: 'column',
          justifyContent: 'center',
          pl: 2,
        }}>
          <Typography 
            sx={{
              color: colors.primaryDark,
              lineHeight: 1.8,
              fontSize: '1.1rem',
              whiteSpace: 'pre-wrap',
              textAlign: 'justify',
            }}
          >
            {page.text}
          </Typography>
        </Box>
      </Box>
    );
  };

  // Access control checks
  if (!user) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="info">
          Please log in to read story books.
        </Alert>
      </Box>
    );
  }

  if (!canViewStoryBooks()) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning" sx={{ borderRadius: 2 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Access Restricted
          </Typography>
          <Typography>
            You don't have permission to read story books. Please contact your administrator to request access.
          </Typography>
        </Alert>
        
        <Box sx={{ mt: 3 }}>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/flashcard/storybooks')}
            sx={{
              color: colors.primary,
              borderColor: colors.primary,
              '&:hover': {
                borderColor: colors.primaryDark,
                bgcolor: colors.lightBg,
              },
            }}
          >
            Back to Story Books
          </Button>
        </Box>
      </Box>
    );
  }

  // Loading state
  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: colors.lightBg, p: 4 }}>
        <Box sx={{ maxWidth: '400px', mx: 'auto', textAlign: 'center' }}>
          <Skeleton variant="text" width="60%" height={40} sx={{ mb: 2, mx: 'auto' }} />
          <Skeleton variant="text" width="80%" height={20} sx={{ mb: 4, mx: 'auto' }} />
          <Skeleton variant="rectangular" width="100%" height={300} sx={{ borderRadius: 3 }} />
          <Box sx={{ mt: 3 }}>
            <CircularProgress sx={{ color: colors.primary }} />
            <Typography variant="body2" sx={{ color: colors.text, mt: 2 }}>
              Loading story book...
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert 
          severity="error" 
          sx={{ borderRadius: 2, mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={loadStoryBook}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
        
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/flashcard/storybooks')}
          sx={{
            color: colors.primary,
            borderColor: colors.primary,
          }}
        >
          Back to Story Books
        </Button>
      </Box>
    );
  }

  if (!storyBook) {
    return null;
  }

  const totalPages = storyBook.pages.length;
  const maxPageIndex = Math.ceil(storyBook.pages.length / 2);

  return (
    <>
      {/* Enhanced CSS Styles for Realistic Flipbook Effect */}
      <style>{`
        .flipbook-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100vh;
          position: relative;
        }

        .book {
          width: 90%;
          height: 80%;
          max-width: 1000px;
          max-height: 700px;
          position: relative;
          perspective: 1500px;
          display: flex;
          justify-content: center;
          align-items: center;
          transition: transform 0.9s ease;
        }

        .book.closed {
          transform: translateX(25%);
        }

        .book-spine {
          position: absolute;
          width: 6px;
          height: 100%;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          background: linear-gradient(to right, #d1d5db, #9ca3af, #d1d5db);
          z-index: 1;
          border-radius: 2px;
          box-shadow: 0 0 8px rgba(0,0,0,0.3);
          transition: width 0.9s ease;
        }

        .book.closed .book-spine {
          width: 0;
        }

        .left-page-static {
          position: absolute;
          top: 0;
          left: 0;
          height: 100%;
          background-color: #ffffff;
          border-radius: 8px 0 0 8px;
          border: 2px solid #e2e8f0;
          border-right: none;
          box-shadow: 0 4px 15px rgba(0,0,0,0.3);
          z-index: 500;
          transition: width 0.9s ease;
          overflow: hidden;
          box-sizing: border-box;
        }

        .book.closed .left-page-static {
          width: 0;
        }

        .left-page-static {
          width: 50%;
        }

        .right-page-wrapper {
          position: absolute;
          top: 0;
          left: 50%;
          right: 0;
          height: 100%;
          transform-style: preserve-3d;
          transition: transform 0.9s cubic-bezier(0.25, 0.46, 0.45, 0.94), left 0.9s ease, right 0.9s ease;
          z-index: 1000;
          box-shadow: 0 4px 15px rgba(0,0,0,0.3);
          box-sizing: border-box;
        }

        .book.closed .right-page-wrapper {
          left: 25%;
          right: 25%;
        }

        .right-page-wrapper.flip-forward {
          transform-origin: left center;
          transform: rotateY(-180deg);
        }

        .right-page-wrapper.flip-backward {
          transform-origin: right center;
          transform: rotateY(180deg);
        }

        .right-page-wrapper.flipping {
          transition-duration: 0.9s;
        }

        .page {
          position: absolute;
          width: 100%;
          height: 100%;
          backface-visibility: hidden;
          background-color: #ffffff;
          border: 2px solid #e2e8f0;
          overflow: hidden;
          box-sizing: border-box;
        }

        .page-front {
          border-radius: 0 8px 8px 0;
          border-left: none;
        }

        .book.closed .page-front {
          border-radius: 8px;
          border-left: 2px solid #e2e8f0;
        }

        .page-back {
          transform: rotateY(180deg);
          border-radius: 8px 0 0 8px;
          border-right: none;
        }

        .cover-content {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          padding: 2rem;
          height: 100%;
          width: 100%;
        }

        /* Enhanced hover and flip effects */
        .right-page-wrapper:hover {
          box-shadow: 0 8px 25px rgba(0,0,0,0.4);
        }

        /* Flip shadow effects */
        .right-page-wrapper::before {
          content: '';
          position: absolute;
          top: 0;
          left: -5px;
          width: 10px;
          height: 100%;
          background: linear-gradient(to right, transparent, rgba(0,0,0,0.1));
          z-index: -1;
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .right-page-wrapper.flip-forward::before {
          opacity: 1;
          left: -10px;
          background: linear-gradient(to right, transparent, rgba(0,0,0,0.3));
        }

        .right-page-wrapper.flip-backward::after {
          content: '';
          position: absolute;
          top: 0;
          right: -10px;
          width: 10px;
          height: 100%;
          background: linear-gradient(to left, transparent, rgba(0,0,0,0.3));
          z-index: -1;
          opacity: 1;
        }

        /* Page curl effect on hover */
        .right-page-wrapper:not(.flip-forward):not(.flip-backward):hover .page-front::after {
          content: '';
          position: absolute;
          bottom: 0;
          right: 0;
          width: 40px;
          height: 40px;
          background: linear-gradient(-45deg, transparent 50%, rgba(0,0,0,0.1) 50%);
          pointer-events: none;
          transition: all 0.3s ease;
        }

        /* Smooth page transitions */
        .book * {
          will-change: transform;
        }

        /* Disable pointer events during flip */
        .book.flipping {
          pointer-events: none;
        }

        .book.flipping * {
          pointer-events: none;
        }
      `}</style>

      {/* Book Reading Dialog */}
      <Dialog
        open={bookOpen}
        onClose={handleCloseBook}
        maxWidth={false}
        fullWidth
        PaperProps={{
          sx: {
            width: '95vw',
            height: '90vh',
            maxWidth: '1400px',
            maxHeight: '900px',
            bgcolor: 'transparent',
            boxShadow: 'none',
            overflow: 'visible',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }
        }}
        sx={{
          '& .MuiBackdrop-root': {
            bgcolor: 'rgba(0, 0, 0, 0.9)',
          }
        }}
      >
        <DialogContent sx={{ p: 0, position: 'relative', height: '100%', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className={`flipbook-container ${isFlipping ? 'flipping' : ''}`}>
            <div className={`book ${isFlipping ? 'flipping' : ''} ${!isBookOpened ? 'closed' : ''}`}>
              {/* Book Spine */}
              <div className="book-spine"></div>

              {/* Left Side Static Content */}
              <div className="left-page-static">
                {getLeftPageContent()}
              </div>

              {/* Revealed Right (underlay during flip) */}
              {revealedRight && (
                <div
                  style={{
                    position: 'absolute',
                    left: '50%',
                    right: 0,
                    top: 0,
                    height: '100%',
                    zIndex: 999,
                    backgroundColor: '#ffffff',
                    border: '2px solid #e2e8f0',
                    borderLeftWidth: 0,
                    borderRadius: '0 8px 8px 0',
                    overflow: 'hidden',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
                    boxSizing: 'border-box',
                  }}
                >
                  {renderPageContent(revealedRight.page, revealedRight.number, revealedRight.isBack)}
                </div>
              )}

              {/* Right Page (Flippable) */}
              <div 
                ref={rightWrapperRef}
                className={`right-page-wrapper ${isFlipping ? 'flipping' : ''} ${
                  isFlipping ? 
                    (flipDirection === 'forward' ? 'flip-forward' : 'flip-backward') : 
                    ''
                }`}
              >
                {/* Front of Right Page */}
                <div className="page page-front">
                  {getRightPageContent()}
                </div>

                {/* Back of Right Page (Next page preview) */}
                <div className="page page-back">
                  {(() => {
                    const nextLeftIndex = currentPage * 2;
                    const nextLeftPage = storyBook.pages[nextLeftIndex];
                    const nextLeftNumber = nextLeftIndex + 1;
                    if (nextLeftPage) {
                      return renderPageContent(nextLeftPage, nextLeftNumber, true);
                    } else {
                      return (
                        <Box sx={{ 
                          width: '100%', 
                          height: '100%', 
                          bgcolor: '#fafafa',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexDirection: 'column',
                          gap: 2,
                        }}>
                          <Typography sx={{ 
                            color: colors.primaryDark, 
                            fontSize: '1.5rem',
                            textAlign: 'center',
                            fontWeight: 600,
                          }}>
                            The End
                          </Typography>
                          <Typography sx={{ 
                            color: colors.text, 
                            opacity: 0.6, 
                            fontStyle: 'italic',
                            textAlign: 'center',
                          }}>
                            Thank you for reading!
                          </Typography>
                        </Box>
                      );
                    }
                  })()}
                </div>
              </div>
            </div>

            {/* Navigation Controls */}
            <IconButton
              onClick={handlePrevPage}
              disabled={currentPage === 0 || isFlipping}
              sx={{
                position: 'absolute',
                left: '5%',
                top: '50%',
                transform: 'translateY(-50%)',
                bgcolor: 'rgba(255,255,255,0.9)',
                color: colors.primary,
                width: 60,
                height: 60,
                '&:hover': { 
                  bgcolor: 'rgba(255,255,255,1)',
                  transform: 'translateY(-50%) scale(1.1)',
                },
                '&.Mui-disabled': { 
                  color: 'rgba(0,0,0,0.3)',
                  bgcolor: 'rgba(255,255,255,0.5)',
                },
                transition: 'all 0.3s ease',
                boxShadow: '0 6px 20px rgba(0,0,0,0.25)',
                zIndex: 1000,
              }}
            >
              <PrevIcon sx={{ fontSize: 36 }} />
            </IconButton>

            <IconButton
              onClick={handleNextPage}
              disabled={currentPage >= maxPageIndex || isFlipping}
              sx={{
                position: 'absolute',
                right: '5%',
                top: '50%',
                transform: 'translateY(-50%)',
                bgcolor: 'rgba(255,255,255,0.9)',
                color: colors.primary,
                width: 60,
                height: 60,
                '&:hover': { 
                  bgcolor: 'rgba(255,255,255,1)',
                  transform: 'translateY(-50%) scale(1.1)',
                },
                '&.Mui-disabled': { 
                  color: 'rgba(0,0,0,0.3)',
                  bgcolor: 'rgba(255,255,255,0.5)',
                },
                transition: 'all 0.3s ease',
                boxShadow: '0 6px 20px rgba(0,0,0,0.25)',
                zIndex: 1000,
              }}
            >
              <NextIcon sx={{ fontSize: 36 }} />
            </IconButton>

            {/* Page Progress Indicator */}
            <Box sx={{ 
              position: 'absolute', 
              bottom: '5%', 
              left: '50%', 
              transform: 'translateX(-50%)',
              bgcolor: 'rgba(255,255,255,0.95)',
              borderRadius: 3,
              p: 2,
              boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
            }}>
              <Typography variant="body2" sx={{ color: colors.primaryDark, fontWeight: 500, textAlign: 'center' }}>
                {currentPage === 0 ? 'Cover' : 
                 (() => {
                   const leftPageNum = (currentPage - 1) * 2 + 1;
                   const rightPageNum = (currentPage - 1) * 2 + 2;
                   const rightPageExists = storyBook.pages[(currentPage - 1) * 2 + 1];
                   return rightPageExists ? 
                     `Pages ${leftPageNum}-${rightPageNum}` : 
                     `Page ${leftPageNum}`;
                 })()}
              </Typography>
              
              {/* Progress dots */}
              <Box sx={{ display: 'flex', gap: 0.5, mt: 1, justifyContent: 'center' }}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    bgcolor: currentPage === 0 ? colors.primary : 'rgba(0,0,0,0.2)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    '&:hover': {
                      transform: 'scale(1.2)',
                      bgcolor: colors.primary,
                    },
                  }}
                  onClick={() => !isFlipping && setCurrentPage(0)}
                />
                {Array.from({ length: maxPageIndex }, (_, index) => (
                  <Box
                    key={index}
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: currentPage === index + 1 ? colors.primary : 'rgba(0,0,0,0.2)',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        transform: 'scale(1.2)',
                        bgcolor: colors.primary,
                      },
                    }}
                    onClick={() => !isFlipping && setCurrentPage(index + 1)}
                  />
                ))}
              </Box>
            </Box>

            {/* Top Action Bar */}
            <Box sx={{ 
              position: 'absolute', 
              top: '5%', 
              right: '5%',
              display: 'flex',
              gap: 2,
            }}>
              {/* {canDownloadStoryBooks() && (
                <Tooltip title="Download PDF">
                  <IconButton
                    onClick={handleDownloadPDF}
                    disabled={generatingPdf}
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.95)',
                      color: colors.primary,
                      '&:hover': { bgcolor: 'rgba(255,255,255,1)', transform: 'scale(1.1)' },
                      boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                      width: 48,
                      height: 48,
                    }}
                  >
                    {generatingPdf ? <CircularProgress size={20} color="inherit" /> : <DownloadIcon />}
                  </IconButton>
                </Tooltip>
              )}
               */}
              {canEditStoryBook(storyBook) && (
                <Tooltip title="Edit Story">
                  <IconButton
                    onClick={() => {
                      setBookOpen(false);
                      setTimeout(() => navigate(`/flashcard/storybooks/${id}/edit`), 300);
                    }}
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.95)',
                      color: colors.primary,
                      '&:hover': { bgcolor: 'rgba(255,255,255,1)', transform: 'scale(1.1)' },
                      boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                      width: 48,
                      height: 48,
                    }}
                  >
                    <EditIcon />
                  </IconButton>
                </Tooltip>
              )}

              <Tooltip title="Close Book">
                <IconButton
                  onClick={handleCloseBook}
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.95)',
                    color: colors.error,
                    '&:hover': { bgcolor: 'rgba(255,255,255,1)', transform: 'scale(1.1)' },
                    boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                    width: 48,
                    height: 48,
                  }}
                >
                  <CloseIcon />
                </IconButton>
              </Tooltip>
            </Box>

            {/* Reading Instructions */}
            {currentPage === 0 && (
              <Box sx={{ 
                position: 'absolute', 
                bottom: '2%', 
                left: '50%', 
                transform: 'translateX(-50%)',
              }}>
                <Typography variant="caption" sx={{ 
                  color: 'rgba(255,255,255,0.8)', 
                  textAlign: 'center', 
                  display: 'block',
                  bgcolor: 'rgba(0,0,0,0.6)',
                  px: 2,
                  py: 1,
                  borderRadius: 2,
                }}>
                  Use arrow keys or side arrows to turn pages • Press Escape to close
                </Typography>
              </Box>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Loading backdrop when book is opening */}
      {!bookOpen && storyBook && !loading && (
        <Box sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          bgcolor: colors.lightBg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
        }}>
          <Box sx={{ textAlign: 'center' }}>
            <CircularProgress sx={{ color: colors.primary, mb: 2 }} size={60} />
            <Typography variant="h6" sx={{ color: colors.primaryDark, mb: 1 }}>
              Opening {storyBook.title}
            </Typography>
            <Typography variant="body2" sx={{ color: colors.text, opacity: 0.7 }}>
              Preparing your reading experience...
            </Typography>
          </Box>
        </Box>
      )}
    </>
  );
};

export default ReadStoryBook;