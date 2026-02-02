// src/components/flashcard/worksheets/CreateWorksheet.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  IconButton,
  Alert,
  CircularProgress,
  FormControlLabel,
  Radio,
  RadioGroup,
  Chip,
  Divider,
  Paper,
  Snackbar,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  TextFields as TextFieldsIcon,
  Image as ImageIcon,
  CloudUpload as CloudUploadIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { createOddOneOut } from '../../../services/oddOneOut.service';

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

const CreateWorksheet = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    header: '',
    category: 'word', // Only 'word' or 'images'
    textItems: [
      { id: 1, value: '', required: true },
      { id: 2, value: '', required: true },
      { id: 3, value: '', required: true },
      { id: 4, value: '', required: false },
      { id: 5, value: '', required: false }
    ],
    imageItems: [
      { id: 1, file: null, preview: null, required: true },
      { id: 2, file: null, preview: null, required: true },
      { id: 3, file: null, preview: null, required: true },
      { id: 4, file: null, preview: null, required: false },
      { id: 5, file: null, preview: null, required: false }
    ]
  });

  const [formErrors, setFormErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Cleanup image previews on unmount
  useEffect(() => {
    return () => {
      formData.imageItems.forEach(item => {
        if (item.preview) URL.revokeObjectURL(item.preview);
      });
    };
  }, []);

  const categoryOptions = [
    {
      value: 'word',
      title: 'Text Only',
      description: 'Create worksheets with words, phrases, or sentences',
      icon: <TextFieldsIcon sx={{ fontSize: 32, color: colors.primary }} />
    },
    {
      value: 'images',
      title: 'Images Only',
      description: 'Create worksheets with pictures and visual content',
      icon: <ImageIcon sx={{ fontSize: 32, color: colors.primary }} />
    }
    // Removed mixed category - not supported by backend yet
  ];

  const validateForm = () => {
    const errors = {};

    if (!formData.header || formData.header.trim() === '') {
      errors.header = 'Header is required';
    } else if (formData.header.trim().length > 150) {
      errors.header = 'Header cannot exceed 150 characters';
    }

    if (formData.category === 'word') {
      const completedItems = formData.textItems.filter(item => item.value.trim() !== '');
      if (completedItems.length < 3) {
        errors.textItems = 'At least 3 text items are required';
      }
    } else if (formData.category === 'images') {
      const completedItems = formData.imageItems.filter(item => item.file !== null);
      if (completedItems.length < 3) {
        errors.imageFiles = 'At least 3 images are required';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleImageSelect = (itemId, event) => {
    const file = event.target.files[0];
    if (!file) return;
  
    console.log(`🖼️ Selecting image for item ${itemId}:`, {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type
    });
  
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    
    if (!allowedTypes.includes(file.type)) {
      setFormErrors({ 
        [`image_${itemId}`]: 'Invalid file type. Please select JPEG, PNG, or WebP images.' 
      });
      event.target.value = ''; // Clear the input
      return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
      setFormErrors({ 
        [`image_${itemId}`]: 'File size exceeds 10MB limit.' 
      });
      event.target.value = ''; // Clear the input
      return;
    }
  
    // Clean up existing preview URL to prevent memory leaks
    const currentItem = formData.imageItems.find(item => item.id === itemId);
    if (currentItem?.preview) {
      URL.revokeObjectURL(currentItem.preview);
      console.log(` Cleaned up old preview for item ${itemId}`);
    }
  
    // Create new preview URL
    const preview = URL.createObjectURL(file);
    console.log(` Created preview for item ${itemId}:`, preview);
    
    // Update state
    setFormData(prev => ({
      ...prev,
      imageItems: prev.imageItems.map(item => 
        item.id === itemId 
          ? { ...item, file, preview }
          : item
      )
    }));
    
    // Clear any existing errors for this item
    setFormErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[`image_${itemId}`];
      delete newErrors.imageFiles;
      return newErrors;
    });
  
    // Clear the input value to allow selecting the same file again if needed
    event.target.value = '';
  };
  const handleRemoveImage = (itemId) => {
    const item = formData.imageItems.find(item => item.id === itemId);
    
    console.log(` Removing image for item ${itemId}`);
    
    // Clean up preview URL
    if (item?.preview) {
      URL.revokeObjectURL(item.preview);
      console.log(` Cleaned up preview URL for item ${itemId}`);
    }
  
    // Update state
    setFormData(prev => ({
      ...prev,
      imageItems: prev.imageItems.map(item => 
        item.id === itemId 
          ? { ...item, file: null, preview: null }
          : item
      )
    }));
  
    // Clear any errors for this item
    setFormErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[`image_${itemId}`];
      return newErrors;
    });
  };

  const handleTextItemChange = (itemId, value) => {
    setFormData(prev => ({
      ...prev,
      textItems: prev.textItems.map(item => 
        item.id === itemId 
          ? { ...item, value }
          : item
      )
    }));

    setFormErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[`text_${itemId}`];
      delete newErrors.textItems;
      return newErrors;
    });
  };

  const getCompletedCount = () => {
    if (formData.category === 'word') {
      return formData.textItems.filter(item => item.value.trim() !== '').length;
    } else if (formData.category === 'images') {
      return formData.imageItems.filter(item => item.file !== null).length;
    }
    return 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setUploading(true);

      // Prepare data for API
      const header = formData.header.trim();
      const category = formData.category;
      let textItems = [];
      let imageFiles = [];

      if (category === 'word') {
        // Extract non-empty text items
        textItems = formData.textItems
          .map(item => item.value.trim())
          .filter(value => value !== '');
      } else if (category === 'images') {
        // Extract valid File objects
        imageFiles = formData.imageItems
          .map(item => item.file)
          .filter(file => file !== null);
      }

      console.log('Submitting to API:', { header, category, textItems, imageFiles });

      // Call the API
      const response = await createOddOneOut(header, category, textItems, imageFiles);

      // Show success message
      setSuccessMessage('Worksheet created successfully!');
      
      // Navigate back after a short delay to show success message
      setTimeout(() => {
        navigate('/flashcard-worksheets/odd-one-out');
      }, 1500);

    } catch (err) {
      console.error('Error creating worksheet:', err);
      // Map specific API errors to user-friendly messages
      let errorMessage = 'Failed to create worksheet';
      if (err.message.includes('Authentication failed')) {
        errorMessage = 'Your session has expired. Please log in again.';
      } else if (err.message.includes('Invalid request data') || err.message.includes('Header is required') || 
                 err.message.includes('Category must be') || err.message.includes('text items') || 
                 err.message.includes('image files') || err.message.includes('Invalid file type') || 
                 err.message.includes('too large')) {
        errorMessage = err.message;
      } else if (err.message.includes('permission')) {
        errorMessage = 'You do not have permission to create worksheets.';
      }
      setFormErrors({ submit: errorMessage });
    } finally {
      setUploading(false);
    }
  };

  const isFormValid = () => {
    return formData.header && getCompletedCount() >= 3;
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      bgcolor: colors.background,
      pb: 4
    }}>
      {/* Success Snackbar */}
            <Snackbar
        open={!!successMessage}
        autoHideDuration={1500}
        onClose={() => setSuccessMessage('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="success" sx={{ width: '100%' }}>
          {successMessage}
        </Alert>
      </Snackbar>
      {/* Header */}
      <Box sx={{
        bgcolor: 'white',
        borderBottom: `1px solid ${colors.lightBg}`,
        px: 4,
        py: 3,
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          maxWidth: 1200,
          mx: 'auto'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton
              onClick={() => navigate('/flashcard-worksheets/odd-one-out')}
              sx={{ mr: 2, color: colors.primary }}
            >
              <ArrowBackIcon />
            </IconButton>
            <Box>
              <Typography
                variant="h5"
                sx={{
                  color: colors.primaryDark,
                  fontWeight: 700,
                  mb: 0.5
                }}
              >
                Create New Worksheet
              </Typography>
              <Typography variant="body2" sx={{ color: colors.primary }}>
                Add content to create an engaging odd one out worksheet
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {getCompletedCount() >= 3 && (
              <Chip 
                icon={<CheckCircleIcon />}
                label="Ready to create" 
                color="success" 
                variant="outlined" 
              />
            )}
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={uploading || !isFormValid()}
              startIcon={uploading ? <CircularProgress size={20} /> : <AddIcon />}
              sx={{
                bgcolor: colors.primary,
                px: 3,
                py: 1,
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { bgcolor: colors.primaryDark }
              }}
            >
              {uploading ? 'Creating...' : 'Create Worksheet'}
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Main Content */}
      <Box sx={{ maxWidth: 1200, mx: 'auto', px: 4, py: 4 }}>
        <Grid container spacing={4}>
          {/* Left Column - Basic Info */}
          <Grid item xs={12} lg={4}>
            <Paper sx={{ p: 3, borderRadius: 3, height: 'fit-content', position: 'sticky', top: 120 }}>
              <Typography variant="h6" sx={{ color: colors.primaryDark, mb: 3, fontWeight: 600 }}>
                Worksheet Details
              </Typography>

              <TextField
                fullWidth
                label="Worksheet Title"
                value={formData.header}
                onChange={(e) => setFormData({ ...formData, header: e.target.value })}
                error={!!formErrors.header}
                helperText={formErrors.header || `${formData.header.length}/150 characters`}
                variant="outlined"
                placeholder="Enter a descriptive title"
                sx={{ mb: 3 }}
              />

              <Typography variant="subtitle1" sx={{ color: colors.primaryDark, mb: 2, fontWeight: 600 }}>
                Content Type
              </Typography>

              <RadioGroup
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                sx={{ gap: 1 }}
              >
                {categoryOptions.map((option) => (
                  <Card
                    key={option.value}
                    variant="outlined"
                    sx={{
                      cursor: 'pointer',
                      border: formData.category === option.value 
                        ? `2px solid ${colors.primary}` 
                        : `1px solid ${colors.lightBg}`,
                      transition: 'all 0.2s',
                      '&:hover': {
                        borderColor: colors.primary,
                        boxShadow: `0 2px 8px ${colors.primary}20`
                      }
                    }}
                    onClick={() => setFormData({ ...formData, category: option.value })}
                  >
                    <CardContent sx={{ py: 2 }}>
                      <FormControlLabel
                        value={option.value}
                        control={<Radio sx={{ color: colors.primary }} />}
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                            {option.icon}
                            <Box sx={{ flex: 1 }}>
                              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                {option.title}
                              </Typography>
                              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
                                {option.description}
                              </Typography>
                            </Box>
                          </Box>
                        }
                        sx={{ m: 0, width: '100%' }}
                      />
                    </CardContent>
                  </Card>
                ))}
              </RadioGroup>

              <Divider sx={{ my: 3 }} />

              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: colors.primary, fontWeight: 700 }}>
                  {getCompletedCount()}/5
                </Typography>
                <Typography variant="body2" sx={{ color: colors.primary }}>
                  Items completed
                </Typography>
                <Typography variant="caption" sx={{ color: colors.primary, mt: 1, display: 'block' }}>
                  Minimum 3 items required
                </Typography>
              </Box>
            </Paper>
          </Grid>

          {/* Right Column - Content */}
          <Grid item xs={12} lg={8}>
            <Paper sx={{ p: 1, borderRadius: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="h6" sx={{ color: colors.primaryDark, fontWeight: 600 }}>
                  {formData.category === 'word' && 'Text Items'}
                  {formData.category === 'images' && 'Image Items'}
                </Typography>
                <Chip 
                  label={`${getCompletedCount()}/5 items`}
                  color={getCompletedCount() >= 3 ? 'success' : 'warning'}
                  size="small"
                />
              </Box>

              {/* Error Messages */}
              {(formErrors.textItems || formErrors.imageFiles || formErrors.submit) && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {formErrors.textItems || formErrors.imageFiles || formErrors.submit}
                  {formErrors.submit && (
                    <Box sx={{ mt: 1, fontSize: '0.875rem', opacity: 0.8 }}>
                      If this problem persists, please check your internet connection or try logging out and back in.
                    </Box>
                  )}
                </Alert>
              )}

              {/* Text Only Items */}
              {formData.category === 'word' && (
                <Grid container spacing={2}>
                  {formData.textItems.map((item) => (
                    <Grid item xs={12} sm={6} key={item.id}>
                      <Card 
                        variant="outlined" 
                        sx={{ 
                          border: item.required ? `2px solid ${colors.primary}20` : `1px solid ${colors.lightBg}`,
                          bgcolor: item.value.trim() ? `${colors.primary}05` : 'transparent'
                        }}
                      >
                        <CardContent>
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                              Item {item.id}
                              {item.required && <span style={{ color: colors.error }}> *</span>}
                            </Typography>
                            {item.value.trim() && (
                              <CheckCircleIcon sx={{ color: 'green', fontSize: 20 }} />
                            )}
                          </Box>
                          
                          <TextField
                            fullWidth
                            multiline
                            rows={3}
                            placeholder={`Enter text for item ${item.id}`}
                            value={item.value}
                            onChange={(e) => handleTextItemChange(item.id, e.target.value)}
                            variant="outlined"
                          />
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}

              {/* Image Only Items */}
              {formData.category === 'images' && (
                <Grid container spacing={2}>
                  {formData.imageItems.map((item) => (
                    <Grid item xs={12} sm={6} md={4} key={item.id}>
                      <Card 
                        variant="outlined" 
                        sx={{ 
                          height: '220px',
                          border: item.required ? `2px solid ${colors.primary}20` : `1px solid ${colors.lightBg}`,
                          bgcolor: item.file ? `${colors.primary}05` : 'transparent',
                          position: 'relative'
                        }}
                      >
                        <CardContent sx={{ 
                          height: '100%', 
                          display: 'flex', 
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <Box sx={{ 
                            position: 'absolute',
                            top: 12,
                            left: 12,
                            right: 12,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                              Item {item.id}
                              {item.required && <span style={{ color: colors.error }}> *</span>}
                            </Typography>
                            {item.file && (
                              <Box sx={{ display: 'flex', gap: 1 }}>
                                <CheckCircleIcon sx={{ color: 'green', fontSize: 20 }} />
                                <IconButton
                                  size="small"
                                  onClick={() => handleRemoveImage(item.id)}
                                  sx={{ color: colors.error, bgcolor: 'white', p: 0.5 }}
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Box>
                            )}
                          </Box>
                          
                          {item.preview ? (
                            <Box sx={{ 
                              width: '100%', 
                              height: '120px', 
                              backgroundImage: `url(${item.preview})`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                              borderRadius: 1,
                              mt: 1,
                              mb: 1
                            }} />
                          ) : (
                            <CloudUploadIcon 
                              sx={{ 
                                fontSize: 48, 
                                color: colors.lightBg, 
                                mb: 2,
                                mt: 3
                              }} 
                            />
                          )}
                          
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageSelect(item.id, e)}
                            style={{ display: 'none' }}
                            id={`image-input-${item.id}`}
                          />
                          <label htmlFor={`image-input-${item.id}`} style={{ width: '100%' }}>
                            <Button
                              component="span"
                              variant="outlined"
                              fullWidth
                              sx={{
                                color: colors.primary,
                                borderColor: colors.primary,
                                textTransform: 'none',
                              }}
                            >
                              {item.file ? 'Change Image' : 'Select Image'}
                            </Button>
                          </label>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}

              <Box sx={{ mt: 3, p: 3, bgcolor: `${colors.primary}08`, borderRadius: 2 }}>
                <Typography variant="body2" sx={{ color: colors.primary, textAlign: 'center' }}>
                  <strong>Instructions:</strong> Add at least 3 items to create your worksheet. 
                  The first 3 items are required, and you can add up to 5 items total.
                </Typography>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default CreateWorksheet;