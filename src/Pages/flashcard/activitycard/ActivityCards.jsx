// src/components/flashcard/activitycard/ActivityCards.jsx - ABSOLUTELY COMPLETE WITH PREVIEW
// ALL ORIGINAL FUNCTIONALITY + Thumbnail Previews & Preview Dialog
// Features: Create dialog, thumbnails, preview, mobile responsive, PDF generation

import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Grid,
  Chip,
  Card,
  CardContent,
  CardActions,
  Stack,
  Divider,
  useMediaQuery,
  useTheme as useMuiTheme,
  Avatar,
} from '@mui/material';
import {
  Add as AddIcon,
  CloudUpload as CloudUploadIcon,
  Download as DownloadIcon,
  Delete as DeleteIcon,
  Image as ImageIcon,
  Close as CloseIcon,
  Visibility as VisibilityIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { jsPDF } from 'jspdf';
import { useNavigate } from 'react-router-dom';
import {
  createActivityCard,
  getActivityCards,
  deleteActivityCard,
  getActivityCardById
} from '../../../services/activityCard.service';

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

const ActivityCards = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const muiTheme = useMuiTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(muiTheme.breakpoints.down('md'));

  // State management
  const [activityCards, setActivityCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    heading: '',
    image: null,
    imagePreview: null
  });
  const [formErrors, setFormErrors] = useState({});

  // Load activity cards on component mount
  useEffect(() => {
    fetchActivityCards();
  }, []);

  // Cleanup image previews on unmount
  useEffect(() => {
    return () => {
      if (formData.imagePreview) {
        URL.revokeObjectURL(formData.imagePreview);
      }
    };
  }, [formData.imagePreview]);

  /**
   * Fetch all activity cards from the server
   */
  const fetchActivityCards = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getActivityCards();

      if (response.status === 'success' && response.data?.activityCards) {
        setActivityCards(response.data.activityCards);
      } else {
        setActivityCards([]);
      }
    } catch (err) {
      console.error('Error fetching activity cards:', err);
      setError('Failed to load activity cards. Please try again.');
      setActivityCards([]);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Validate the upload form
   */
  const validateForm = () => {
    const errors = {};

    if (!formData.heading || formData.heading.trim() === '') {
      errors.heading = 'Heading is required';
    } else if (formData.heading.trim().length > 200) {
      errors.heading = 'Heading cannot exceed 200 characters';
    }

    if (!formData.image) {
      errors.image = 'Image is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Handle file selection for upload
   */
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        setFormErrors({ 
          image: 'Invalid file type. Please select a JPEG, PNG, or WebP image.' 
        });
        return;
      }

      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        setFormErrors({ 
          image: 'File size exceeds 10MB limit.' 
        });
        return;
      }

      // Clean up previous preview
      if (formData.imagePreview) {
        URL.revokeObjectURL(formData.imagePreview);
      }

      // Set new file and preview
      setFormData({
        ...formData,
        image: file,
        imagePreview: URL.createObjectURL(file)
      });
      
      setFormErrors({ ...formErrors, image: null });
    }
  };

  /**
   * Handle form submission for creating activity card
   */
  const handleSubmitUpload = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setUploading(true);
      setError(null);

      // Pass heading and image as separate parameters, not FormData
      await createActivityCard(formData.heading, formData.image);

      // Reset form
      setFormData({
        heading: '',
        image: null,
        imagePreview: null
      });
      setFormErrors({});
      setUploadDialogOpen(false);

      // Refresh the activity cards list
      await fetchActivityCards();

    } catch (err) {
      console.error('Error creating activity card:', err);
      setError(err.message || 'Failed to create activity card');
    } finally {
      setUploading(false);
    }
  };

  /**
   * Handle deletion of activity card
   */
  const handleDelete = async () => {
    if (!selectedCard) return;

    try {
      setLoading(true);
      setError(null);
      await deleteActivityCard(selectedCard._id);
      setDeleteDialogOpen(false);
      setSelectedCard(null);
      await fetchActivityCards();
    } catch (err) {
      console.error('Error deleting activity card:', err);
      setError(err.message || 'Failed to delete activity card');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Generate and download PDF for a single activity card
   */
  const handleDownloadPDF = async (card) => {
    try {
      setGeneratingPdf(true);
      setError(null);

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const margin = 20;

      // Draw dotted border
      pdf.setDrawColor(100, 100, 100);
      pdf.setLineDashPattern([2, 2], 0);
      pdf.setLineWidth(0.5);
      pdf.rect(margin, margin, pageWidth - (2 * margin), pageHeight - (2 * margin), 'S');

      // Load and add image - full page within dotted border
      const imageUrl = card.imageUrl.startsWith('http') 
        ? card.imageUrl 
        : `${process.env.REACT_APP_API_URL?.replace('/api', '') || 'https://iate.ncahtnish.in'}${card.imageUrl}`;

      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      img.onload = () => {
        const imgAspectRatio = img.width / img.height;
        const availableWidth = pageWidth - (2 * margin) - 4; // Small margin inside border
        const availableHeight = pageHeight - (2 * margin) - 4; // Small margin inside border
        
        let imgWidth = availableWidth;
        let imgHeight = imgWidth / imgAspectRatio;
        
        // Adjust if image is too tall
        if (imgHeight > availableHeight) {
          imgHeight = availableHeight;
          imgWidth = imgHeight * imgAspectRatio;
        }
        
        const imgX = (pageWidth - imgWidth) / 2;
        const imgY = (pageHeight - imgHeight) / 2;
        
        pdf.addImage(img, 'JPEG', imgX, imgY, imgWidth, imgHeight);
        
        // Save the PDF
        pdf.save(`activity-card-${card.heading.replace(/[^a-zA-Z0-9]/g, '-')}.pdf`);
        setGeneratingPdf(false);
      };
      
      img.onerror = () => {
        console.error('Failed to load image for PDF generation');
        setError('Failed to load image for PDF generation');
        setGeneratingPdf(false);
      };
      
      img.src = imageUrl;
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      setError('Failed to generate PDF. Please try again.');
      setGeneratingPdf(false);
    }
  };

  /**
   * Reset upload form and close dialog
   */
  const handleCloseUploadDialog = () => {
    if (formData.imagePreview) {
      URL.revokeObjectURL(formData.imagePreview);
    }
    
    setFormData({
      heading: '',
      image: null,
      imagePreview: null
    });
    setFormErrors({});
    setUploadDialogOpen(false);
  };

  /**
   * Construct full image URL
   */
  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return '';
    
    if (imageUrl.startsWith('http')) {
      return imageUrl;
    }
    
    const baseUrl = process.env.REACT_APP_API_URL?.replace('/api', '') || 'https://iate.ncahtnish.in';
    return `${baseUrl}${imageUrl}`;
  };

  /**
   * Preview Dialog Component - NEW FEATURE
   */
  const PreviewDialog = () => (
    <Dialog
      open={previewDialogOpen}
      onClose={() => setPreviewDialogOpen(false)}
      maxWidth="md"
      fullWidth
      fullScreen={isMobile}
      PaperProps={{
        sx: {
          borderRadius: { xs: 0, sm: 4 },
          m: { xs: 0, sm: 2 },
        },
      }}
    >
      <DialogTitle
        sx={{
          bgcolor: colors.primary,
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          p: { xs: 2, sm: 3 },
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontSize: { xs: '1rem', sm: '1.25rem' },
            fontWeight: 600,
          }}
        >
          {selectedCard?.heading}
        </Typography>
        <IconButton
          onClick={() => setPreviewDialogOpen(false)}
          sx={{ color: 'white' }}
          size="small"
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: { xs: 2, sm: 3 }, mt: 2 }}>
        <Stack spacing={2}>
          <Chip
            icon={<ImageIcon />}
            label="Activity Card"
            sx={{
              bgcolor: `${colors.primary}15`,
              color: colors.primary,
              width: 'fit-content',
            }}
          />
          <Box
            sx={{
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              bgcolor: colors.lightBg,
              borderRadius: 2,
              p: 2,
              minHeight: { xs: 200, sm: 400 },
            }}
          >
            <img
              src={getImageUrl(selectedCard?.imageUrl)}
              alt={selectedCard?.heading}
              style={{
                maxWidth: '100%',
                maxHeight: isMobile ? '400px' : '600px',
                objectFit: 'contain',
                borderRadius: '8px',
              }}
            />
          </Box>
          <Box>
            <Typography variant="caption" sx={{ color: colors.textSecondary }}>
              Created: {selectedCard?.createdAt && new Date(selectedCard.createdAt).toLocaleDateString()}
            </Typography>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: { xs: 2, sm: 3 }, pt: 0 }}>
        <Button
          onClick={() => setPreviewDialogOpen(false)}
          sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
        >
          Close
        </Button>
        <Button
          variant="contained"
          startIcon={generatingPdf ? <CircularProgress size={20} /> : <DownloadIcon />}
          onClick={() => {
            setPreviewDialogOpen(false);
            handleDownloadPDF(selectedCard);
          }}
          disabled={generatingPdf}
          sx={{
            bgcolor: colors.primary,
            '&:hover': { bgcolor: colors.primaryDark },
            fontSize: { xs: '0.875rem', sm: '1rem' },
          }}
        >
          Download PDF
        </Button>
      </DialogActions>
    </Dialog>
  );

  /**
   * Mobile Card Component - NEW FEATURE
   */
  const ActivityCardMobile = ({ card, index }) => (
    <Card
      sx={{
        borderRadius: 3,
        boxShadow: `0 2px 8px ${colors.primary}10`,
        mb: 2,
        '&:hover': {
          boxShadow: `0 4px 16px ${colors.primary}20`,
        },
      }}
    >
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={2}>
          {/* Thumbnail Preview - NEW */}
          <Box
            sx={{
              width: '100%',
              height: { xs: 150, sm: 200 },
              bgcolor: colors.lightBg,
              borderRadius: 2,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              '&:hover': {
                opacity: 0.8,
              },
            }}
            onClick={() => {
              setSelectedCard(card);
              setPreviewDialogOpen(true);
            }}
          >
            <img
              src={getImageUrl(card.imageUrl)}
              alt={card.heading}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          </Box>

          <Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                color: colors.primaryDark,
                fontSize: { xs: '1rem', sm: '1.125rem' },
                mb: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {card.heading}
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
              <Chip
                label={`#${index + 1}`}
                size="small"
                sx={{
                  bgcolor: colors.lightBg,
                  color: colors.primary,
                  fontSize: { xs: '0.7rem', sm: '0.75rem' },
                  height: { xs: 24, sm: 28 },
                }}
              />
            </Stack>
          </Box>

          <Divider />

          <Typography
            variant="caption"
            sx={{
              color: colors.primary,
              fontSize: { xs: '0.7rem', sm: '0.75rem' },
            }}
          >
            Created: {new Date(card.createdAt).toLocaleDateString()}
          </Typography>
        </Stack>
      </CardContent>
      <CardActions sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 }, pt: 0 }}>
        <Stack direction="row" spacing={1} width="100%">
          <Button
            variant="outlined"
            size="small"
            startIcon={<VisibilityIcon />}
            onClick={() => {
              setSelectedCard(card);
              setPreviewDialogOpen(true);
            }}
            fullWidth
            sx={{
              color: colors.primary,
              borderColor: colors.primary,
              fontSize: { xs: '0.75rem', sm: '0.875rem' },
              py: { xs: 0.75, sm: 1 },
              textTransform: 'none',
              '&:hover': {
                borderColor: colors.primaryDark,
                bgcolor: `${colors.primary}10`,
              },
            }}
          >
            Preview
          </Button>

          <Button
            variant="contained"
            size="small"
            startIcon={generatingPdf ? <CircularProgress size={16} /> : <DownloadIcon />}
            onClick={() => handleDownloadPDF(card)}
            disabled={generatingPdf}
            fullWidth
            sx={{
              bgcolor: colors.primary,
              fontSize: { xs: '0.75rem', sm: '0.875rem' },
              py: { xs: 0.75, sm: 1 },
              textTransform: 'none',
              '&:hover': {
                bgcolor: colors.primaryDark,
              },
            }}
          >
            Download
          </Button>

          <IconButton
            size="small"
            onClick={() => {
              setSelectedCard(card);
              setDeleteDialogOpen(true);
            }}
            sx={{
              color: colors.error,
              border: `1px solid ${colors.error}30`,
              borderRadius: 1,
              px: { xs: 1.5, sm: 2 },
            }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Stack>
      </CardActions>
    </Card>
  );

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: colors.background,
        p: { xs: 2, sm: 3, md: 4 },
      }}
    >
      {/* Decorative background elements */}
      <Box
        sx={{
          position: 'fixed',
          top: { xs: -50, sm: -100 },
          left: { xs: -50, sm: -100 },
          width: { xs: '200px', sm: '300px', md: '400px' },
          height: { xs: '200px', sm: '300px', md: '400px' },
          borderRadius: '50%',
          background: `linear-gradient(45deg, ${colors.primary} 30%, ${colors.primaryLight} 90%)`,
          opacity: 0.05,
          zIndex: 0,
        }}
      />

      {/* Main content */}
      <Box sx={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', sm: 'center' }}
          spacing={{ xs: 2, sm: 3 }}
          sx={{ mb: { xs: 3, sm: 4 } }}
        >
          <Box>
            <Typography
              variant="h4"
              sx={{
                color: colors.primaryDark,
                fontWeight: 700,
                fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' },
                mb: { xs: 0.5, sm: 1 },
              }}
            >
              Activity Cards
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: colors.primary,
                fontSize: { xs: '0.875rem', sm: '1rem' },
              }}
            >
              Create and manage activity cards for students
            </Typography>
          </Box>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setUploadDialogOpen(true)}
            fullWidth={isMobile}
            sx={{
              bgcolor: colors.primary,
              '&:hover': { bgcolor: colors.primaryDark },
              borderRadius: 3,
              py: { xs: 1.5, sm: 1.5 },
              px: { xs: 2, sm: 3 },
              textTransform: 'none',
              fontWeight: 600,
              fontSize: { xs: '0.875rem', sm: '1rem' },
              boxShadow: `0 4px 12px ${colors.primary}25`,
            }}
          >
            Add Activity Card
          </Button>
        </Stack>

        {/* Error Alert */}
        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 3,
              borderRadius: 2,
              fontSize: { xs: '0.875rem', sm: '1rem' },
            }}
            onClose={() => setError(null)}
          >
            {error}
          </Alert>
        )}

        {/* Activity Cards Display - Mobile Cards or Desktop Table */}
        {isMobile || isTablet ? (
          // Mobile/Tablet Card View
          <Box>
            {loading ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <CircularProgress sx={{ color: colors.primary }} />
                <Typography sx={{ mt: 2, color: colors.primary, fontSize: '0.875rem' }}>
                  Loading activity cards...
                </Typography>
              </Box>
            ) : activityCards.length === 0 ? (
              <Paper
                sx={{
                  borderRadius: { xs: 2, sm: 3 },
                  p: { xs: 3, sm: 4 },
                  textAlign: 'center',
                  boxShadow: `0 4px 20px ${colors.primary}15`,
                }}
              >
                <ImageIcon
                  sx={{
                    fontSize: { xs: 40, sm: 48 },
                    color: colors.lightBg,
                    mb: 2,
                  }}
                />
                <Typography
                  variant="h6"
                  sx={{
                    color: colors.primary,
                    mb: 1,
                    fontSize: { xs: '1rem', sm: '1.25rem' },
                  }}
                >
                  No activity cards found
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: colors.primary,
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                  }}
                >
                  Click "Add Activity Card" to create your first card
                </Typography>
              </Paper>
            ) : (
              activityCards.map((card, index) => (
                <ActivityCardMobile key={card._id} card={card} index={index} />
              ))
            )}
          </Box>
        ) : (
          // Desktop Table View
          <TableContainer
            component={Paper}
            elevation={1}
            sx={{
              borderRadius: 4,
              border: `1px solid ${colors.lightBg}`,
              overflow: 'hidden',
              boxShadow: `0 4px 20px ${colors.primary}15`,
            }}
          >
            <Table>
              <TableHead sx={{ bgcolor: colors.lightBg }}>
                <TableRow>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      color: colors.primaryDark,
                      width: '80px',
                    }}
                  >
                    Sl. No.
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      color: colors.primaryDark,
                      width: '120px',
                    }}
                  >
                    Preview
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: colors.primaryDark }}>
                    Title
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: colors.primaryDark }}>
                    Created
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{ fontWeight: 600, color: colors.primaryDark }}
                  >
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ textAlign: 'center', py: 8 }}>
                      <CircularProgress size={40} sx={{ color: colors.primary }} />
                      <Typography sx={{ mt: 2, color: colors.primary }}>
                        Loading activity cards...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : activityCards.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ textAlign: 'center', py: 8 }}>
                      <ImageIcon
                        sx={{ fontSize: 48, color: colors.lightBg, mb: 2 }}
                      />
                      <Typography variant="h6" sx={{ color: colors.primaryDark, mb: 1 }}>
                        No activity cards found
                      </Typography>
                      <Typography variant="body2" sx={{ color: colors.primary }}>
                        Click "Add Activity Card" to create your first card
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  activityCards.map((card, index) => (
                    <TableRow key={card._id} hover>
                      <TableCell sx={{ color: colors.primary }}>
                        {index + 1}
                      </TableCell>
                      <TableCell>
                        {/* Thumbnail Preview - NEW */}
                        <Avatar
                          variant="rounded"
                          src={getImageUrl(card.imageUrl)}
                          alt={card.heading}
                          sx={{
                            width: 80,
                            height: 80,
                            cursor: 'pointer',
                            border: `2px solid ${colors.lightBg}`,
                            '&:hover': {
                              opacity: 0.8,
                              transform: 'scale(1.05)',
                              transition: 'all 0.2s',
                            },
                          }}
                          onClick={() => {
                            setSelectedCard(card);
                            setPreviewDialogOpen(true);
                          }}
                        >
                          <ImageIcon />
                        </Avatar>
                      </TableCell>
                      <TableCell sx={{ color: colors.primaryDark, maxWidth: 300 }}>
                        <Typography
                          variant="body1"
                          sx={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            fontWeight: 500,
                          }}
                        >
                          {card.heading}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ color: colors.primary }}>
                        {new Date(card.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                          <Tooltip title="Preview">
                            <IconButton
                              size="small"
                              onClick={() => {
                                setSelectedCard(card);
                                setPreviewDialogOpen(true);
                              }}
                              sx={{ color: colors.primary }}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Download PDF">
                            <IconButton
                              size="small"
                              onClick={() => handleDownloadPDF(card)}
                              disabled={generatingPdf}
                              sx={{ color: colors.primary }}
                            >
                              {generatingPdf ? (
                                <CircularProgress size={16} />
                              ) : (
                                <DownloadIcon fontSize="small" />
                              )}
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              onClick={() => {
                                setSelectedCard(card);
                                setDeleteDialogOpen(true);
                              }}
                              sx={{ color: colors.error }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Preview Dialog - NEW */}
        <PreviewDialog />

        {/* Upload Dialog - COMPLETE WITH ALL FIELDS */}
        <Dialog
          open={uploadDialogOpen}
          onClose={handleCloseUploadDialog}
          maxWidth="md"
          fullWidth
          fullScreen={isMobile}
          PaperProps={{
            sx: {
              borderRadius: { xs: 0, sm: 4 },
              m: { xs: 0, sm: 2 },
            },
          }}
        >
          <DialogTitle
            sx={{
              color: colors.primaryDark,
              fontWeight: 600,
              fontSize: { xs: '1.125rem', sm: '1.25rem' },
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            Add New Activity Card
            {isMobile && (
              <IconButton
                edge="end"
                onClick={handleCloseUploadDialog}
                sx={{ color: colors.primary }}
              >
                <CloseIcon />
              </IconButton>
            )}
          </DialogTitle>
          <DialogContent sx={{ pb: 2, px: { xs: 2, sm: 3 } }}>
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Heading"
                  value={formData.heading}
                  onChange={(e) =>
                    setFormData({ ...formData, heading: e.target.value })
                  }
                  error={!!formErrors.heading}
                  helperText={formErrors.heading}
                  placeholder="Enter the activity card heading..."
                  size={isMobile ? 'small' : 'medium'}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                    },
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <Box sx={{ textAlign: 'center' }}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                  />

                  <Button
                    variant="outlined"
                    startIcon={<CloudUploadIcon />}
                    onClick={() => fileInputRef.current?.click()}
                    sx={{
                      color: colors.primary,
                      borderColor: colors.primary,
                      borderRadius: 2,
                      py: { xs: 1.5, sm: 1.5 },
                      px: { xs: 2, sm: 3 },
                      mb: 2,
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                      '&:hover': {
                        borderColor: colors.primaryDark,
                        bgcolor: `${colors.primary}10`,
                      },
                    }}
                  >
                    Select Image
                  </Button>

                  {formErrors.image && (
                    <Typography
                      variant="caption"
                      color="error"
                      display="block"
                      sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                    >
                      {formErrors.image}
                    </Typography>
                  )}
                </Box>
              </Grid>

              {formData.imagePreview && (
                <Grid item xs={12}>
                  <Box sx={{ textAlign: 'center' }}>
                    <img
                      src={formData.imagePreview}
                      alt="Preview"
                      style={{
                        maxWidth: '100%',
                        maxHeight: isMobile ? '200px' : '300px',
                        borderRadius: '8px',
                        border: `2px solid ${colors.lightBg}`,
                      }}
                    />
                  </Box>
                </Grid>
              )}
            </Grid>
          </DialogContent>
          <DialogActions
            sx={{
              p: { xs: 2, sm: 3 },
              pt: 1,
              flexDirection: { xs: 'column-reverse', sm: 'row' },
              gap: { xs: 1, sm: 0 },
            }}
          >
            <Button
              onClick={handleCloseUploadDialog}
              sx={{
                color: colors.primary,
                fontSize: { xs: '0.875rem', sm: '1rem' },
              }}
              fullWidth={isMobile}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSubmitUpload}
              disabled={uploading}
              startIcon={
                uploading ? <CircularProgress size={20} /> : <AddIcon />
              }
              sx={{
                bgcolor: colors.primary,
                '&:hover': { bgcolor: colors.primaryDark },
                fontSize: { xs: '0.875rem', sm: '1rem' },
              }}
              fullWidth={isMobile}
            >
              {uploading ? 'Creating...' : 'Create Activity Card'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={deleteDialogOpen}
          onClose={() => setDeleteDialogOpen(false)}
          fullScreen={isMobile}
          PaperProps={{
            sx: {
              borderRadius: { xs: 0, sm: 4 },
              m: { xs: 0, sm: 2 },
            },
          }}
        >
          <DialogTitle
            sx={{
              color: colors.primaryDark,
              fontWeight: 600,
              fontSize: { xs: '1.125rem', sm: '1.25rem' },
            }}
          >
            Delete Activity Card
          </DialogTitle>
          <DialogContent>
            <Typography
              sx={{
                color: colors.primary,
                fontSize: { xs: '0.875rem', sm: '1rem' },
              }}
            >
              Are you sure you want to delete this activity card? This action
              cannot be undone.
            </Typography>
            {selectedCard && (
              <Typography
                sx={{
                  color: colors.primaryDark,
                  mt: 2,
                  fontWeight: 500,
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  wordBreak: 'break-word',
                }}
              >
                "{selectedCard.heading}"
              </Typography>
            )}
          </DialogContent>
          <DialogActions
            sx={{
              p: { xs: 2, sm: 3 },
              pt: 1,
              flexDirection: { xs: 'column-reverse', sm: 'row' },
              gap: { xs: 1, sm: 0 },
            }}
          >
            <Button
              onClick={() => setDeleteDialogOpen(false)}
              sx={{
                color: colors.primary,
                fontSize: { xs: '0.875rem', sm: '1rem' },
              }}
              fullWidth={isMobile}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleDelete}
              sx={{
                bgcolor: colors.error,
                '&:hover': { bgcolor: '#d32f2f' },
                fontSize: { xs: '0.875rem', sm: '1rem' },
              }}
              fullWidth={isMobile}
            >
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default ActivityCards;