// src/Pages/flashcard/storybooks/CreateStoryBook.jsx - FIXED IMAGE UPLOAD
// Improvements: Better error handling, file validation, debugging logs

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  TextField,
  Alert,
  CircularProgress,
  Paper,
  Grid,
  Card,
  CardContent,
  IconButton,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Stepper,
  Step,
  StepLabel,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  CloudUpload as CloudUploadIcon,
  Save as SaveIcon,
  Preview as PreviewIcon,
  NavigateNext as NextIcon,
  NavigateBefore as PrevIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { useFlashcardAuth } from '../../../contexts/FlashcardAuthContext';
import {
  createStoryBook,
  uploadStoryImage,
  getStoryBookCategories,
  getAgeGroups,
  getDifficultyLevels,
  getLanguages,
  validateStoryBookData,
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

// File validation constants
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const CreateStoryBook = () => {
  const navigate = useNavigate();
  const { user } = useFlashcardAuth();

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    ageGroup: '',
    difficulty: '',
    language: 'english',
    tags: [],
    pages: [
      { pageNumber: 1, text: '', imageUrl: null, imageFile: null, imagePreview: null }
    ],
    isPublished: true
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingPageIndex, setUploadingPageIndex] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [currentPreviewPage, setCurrentPreviewPage] = useState(0);
  const [tagInput, setTagInput] = useState('');

  // Get options
  const categories = getStoryBookCategories();
  const ageGroups = getAgeGroups();
  const difficultyLevels = getDifficultyLevels();
  const languages = getLanguages();

  const steps = ['Story Details', 'Create Pages', 'Review & Publish'];

  // Permission check
  const canCreateStoryBooks = () => {
    return user?.role === 'admin' || user?.role === 'teacher' || 
           (user?.permissions?.canUpload === true);
  };

  // Access control
  useEffect(() => {
    if (!user) {
      navigate('/flashcard/login');
      return;
    }
    
    if (!canCreateStoryBooks()) {
      navigate('/flashcard/storybooks');
      return;
    }
  }, [user, navigate]);

  // Cleanup image previews on unmount
  useEffect(() => {
    return () => {
      formData.pages.forEach(page => {
        if (page.imagePreview) {
          URL.revokeObjectURL(page.imagePreview);
        }
      });
    };
  }, []);

  if (!user || !canCreateStoryBooks()) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning">
          You don't have permission to create story books.
        </Alert>
      </Box>
    );
  }

  /**
   * Validate file before upload
   */
  const validateFile = (file) => {
    const errors = [];

    // Check file type
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      errors.push(`Invalid file type. Please use: ${ALLOWED_FILE_TYPES.map(t => t.split('/')[1].toUpperCase()).join(', ')}`);
    }

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      const sizeMB = (MAX_FILE_SIZE / (1024 * 1024)).toFixed(0);
      const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
      errors.push(`File size (${fileSizeMB}MB) exceeds ${sizeMB}MB limit`);
    }

    // Check if file exists
    if (!file || file.size === 0) {
      errors.push('Invalid file');
    }

    return errors;
  };

  /**
   * Format file size for display
   */
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  /**
   * Handle form field changes
   */
  const handleFieldChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear errors for this field
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  /**
   * Handle page text changes
   */
  const handlePageTextChange = (pageIndex, text) => {
    setFormData(prev => ({
      ...prev,
      pages: prev.pages.map((page, index) => 
        index === pageIndex ? { ...page, text } : page
      )
    }));

    // Clear page errors
    if (errors[`page_${pageIndex}`]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[`page_${pageIndex}`];
        return newErrors;
      });
    }
  };

  /**
   * Handle page image upload - IMPROVED VERSION
   */
  const handlePageImageUpload = async (pageIndex, file) => {
    if (!file) {
      console.error('No file provided');
      return;
    }

    console.log('📤 Starting upload:', {
      fileName: file.name,
      fileSize: formatFileSize(file.size),
      fileType: file.type,
      pageIndex: pageIndex
    });

    // Validate file before upload
    const validationErrors = validateFile(file);
    if (validationErrors.length > 0) {
      console.error('❌ File validation failed:', validationErrors);
      setErrors(prev => ({
        ...prev,
        [`page_${pageIndex}_image`]: validationErrors.join('. ')
      }));
      return;
    }

    try {
      setUploading(true);
      setUploadingPageIndex(pageIndex);
      
      // Clear previous errors
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[`page_${pageIndex}_image`];
        return newErrors;
      });

      // Create local preview first
      const preview = URL.createObjectURL(file);
      
      // Update UI with preview immediately
      setFormData(prev => ({
        ...prev,
        pages: prev.pages.map((page, index) => 
          index === pageIndex ? { 
            ...page, 
            imagePreview: preview,
            imageFile: file
          } : page
        )
      }));

      console.log('🔄 Uploading to server...');
      
      // Upload to server
      const response = await uploadStoryImage(file);
      
      console.log('✅ Upload response:', response);
      
      if (response.status === 'success' && response.data?.imageUrl) {
        // Update with server URL
        setFormData(prev => ({
          ...prev,
          pages: prev.pages.map((page, index) => 
            index === pageIndex ? { 
              ...page, 
              imageUrl: response.data.imageUrl,
              imageFile: file,
              imagePreview: preview
            } : page
          )
        }));

        console.log('✅ Upload successful:', response.data.imageUrl);
        
      } else {
        throw new Error(response.message || 'Upload failed - invalid response format');
      }
      
    } catch (error) {
      console.error('❌ Upload error:', error);
      
      // Revoke preview URL on error
      const currentPage = formData.pages[pageIndex];
      if (currentPage?.imagePreview) {
        URL.revokeObjectURL(currentPage.imagePreview);
      }
      
      // Clear the failed image
      setFormData(prev => ({
        ...prev,
        pages: prev.pages.map((page, index) => 
          index === pageIndex ? { 
            ...page, 
            imageUrl: null,
            imageFile: null,
            imagePreview: null
          } : page
        )
      }));

      // Extract detailed error message
      let errorMessage = 'Failed to upload image';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }

      // Add status code if available
      if (error.response?.status) {
        errorMessage += ` (Error ${error.response.status})`;
      }

      console.error('📝 Error details:', {
        message: errorMessage,
        status: error.response?.status,
        data: error.response?.data,
        fullError: error
      });
      
      setErrors(prev => ({
        ...prev,
        [`page_${pageIndex}_image`]: errorMessage
      }));
      
    } finally {
      setUploading(false);
      setUploadingPageIndex(null);
    }
  };

  /**
   * Remove page image
   */
  const handleRemovePageImage = (pageIndex) => {
    const page = formData.pages[pageIndex];
    
    // Revoke preview URL
    if (page?.imagePreview) {
      URL.revokeObjectURL(page.imagePreview);
    }

    setFormData(prev => ({
      ...prev,
      pages: prev.pages.map((page, index) => 
        index === pageIndex ? { 
          ...page, 
          imageUrl: null,
          imageFile: null,
          imagePreview: null
        } : page
      )
    }));

    // Clear image errors
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[`page_${pageIndex}_image`];
      return newErrors;
    });
  };

  /**
   * Add new page
   */
  const handleAddPage = () => {
    if (formData.pages.length >= 20) {
      setErrors(prev => ({
        ...prev,
        pages: 'Maximum 20 pages allowed'
      }));
      return;
    }

    setFormData(prev => ({
      ...prev,
      pages: [
        ...prev.pages,
        { 
          pageNumber: prev.pages.length + 1, 
          text: '', 
          imageUrl: null, 
          imageFile: null,
          imagePreview: null
        }
      ]
    }));

    // Clear pages error
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors.pages;
      return newErrors;
    });
  };

  /**
   * Remove page
   */
  const handleRemovePage = (pageIndex) => {
    if (formData.pages.length <= 3) {
      setErrors(prev => ({
        ...prev,
        pages: 'Minimum 3 pages required'
      }));
      return;
    }

    // Revoke preview URL for the page being removed
    const page = formData.pages[pageIndex];
    if (page?.imagePreview) {
      URL.revokeObjectURL(page.imagePreview);
    }

    setFormData(prev => ({
      ...prev,
      pages: prev.pages.filter((_, index) => index !== pageIndex)
        .map((page, index) => ({ ...page, pageNumber: index + 1 }))
    }));
  };

  /**
   * Handle tag operations
   */
  const handleAddTag = () => {
    if (!tagInput.trim()) return;
    
    const newTag = tagInput.trim().toLowerCase();
    if (formData.tags.includes(newTag)) return;

    setFormData(prev => ({
      ...prev,
      tags: [...prev.tags, newTag]
    }));
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  /**
   * Handle tag input key press
   */
  const handleTagKeyPress = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAddTag();
    }
  };

  /**
   * Validate current step
   */
  const validateStep = (step) => {
    const validation = validateStoryBookData(formData);
    
    switch (step) {
      case 0: // Story Details
        const detailsErrors = {};
        if (validation.errors.title) detailsErrors.title = validation.errors.title;
        if (validation.errors.description) detailsErrors.description = validation.errors.description;
        if (validation.errors.category) detailsErrors.category = validation.errors.category;
        if (validation.errors.ageGroup) detailsErrors.ageGroup = validation.errors.ageGroup;
        if (validation.errors.difficulty) detailsErrors.difficulty = validation.errors.difficulty;
        
        setErrors(detailsErrors);
        return Object.keys(detailsErrors).length === 0;
        
      case 1: // Create Pages
        const pageErrors = {};
        if (validation.errors.pages) pageErrors.pages = validation.errors.pages;
        
        // Check individual pages
        formData.pages.forEach((page, index) => {
          if (validation.errors[`page_${index}`]) {
            pageErrors[`page_${index}`] = validation.errors[`page_${index}`];
          }
        });
        
        setErrors(pageErrors);
        return Object.keys(pageErrors).length === 0;
        
      default:
        return validation.isValid;
    }
  };

  /**
   * Handle next step
   */
  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep(prev => prev + 1);
    }
  };

  /**
   * Handle previous step
   */
  const handlePrevious = () => {
    setActiveStep(prev => prev - 1);
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async () => {
    const validation = validateStoryBookData(formData);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    try {
      setLoading(true);
      setErrors({});

      console.log('📚 Creating storybook:', formData);

      await createStoryBook(formData);
      
      console.log('✅ Storybook created successfully');
      navigate('/flashcard/storybooks');
      
    } catch (error) {
      console.error('❌ Error creating story book:', error);
      
      let errorMessage = 'Failed to create story book';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setErrors({
        submit: errorMessage
      });
    } finally {
      setLoading(false);
    }
  };

  /**
   * Render story details step
   */
  const renderStoryDetailsStep = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Story Title"
          value={formData.title}
          onChange={(e) => handleFieldChange('title', e.target.value)}
          error={!!errors.title}
          helperText={errors.title}
          placeholder="Enter an engaging title for your story"
          sx={{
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
        />
      </Grid>

      <Grid item xs={12}>
        <TextField
          fullWidth
          multiline
          rows={3}
          label="Description"
          value={formData.description}
          onChange={(e) => handleFieldChange('description', e.target.value)}
          error={!!errors.description}
          helperText={errors.description}
          placeholder="Write a brief description of your story"
          sx={{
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
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <FormControl fullWidth error={!!errors.category}>
          <InputLabel>Category</InputLabel>
          <Select
            value={formData.category}
            label="Category"
            onChange={(e) => handleFieldChange('category', e.target.value)}
            sx={{ borderRadius: 2 }}
          >
            {categories.map(cat => (
              <MenuItem key={cat.value} value={cat.value}>
                {cat.label}
              </MenuItem>
            ))}
          </Select>
          {errors.category && (
            <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
              {errors.category}
            </Typography>
          )}
        </FormControl>
      </Grid>

      <Grid item xs={12} sm={6}>
        <FormControl fullWidth error={!!errors.ageGroup}>
          <InputLabel>Age Group</InputLabel>
          <Select
            value={formData.ageGroup}
            label="Age Group"
            onChange={(e) => handleFieldChange('ageGroup', e.target.value)}
            sx={{ borderRadius: 2 }}
          >
            {ageGroups.map(age => (
              <MenuItem key={age.value} value={age.value}>
                {age.label}
              </MenuItem>
            ))}
          </Select>
          {errors.ageGroup && (
            <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
              {errors.ageGroup}
            </Typography>
          )}
        </FormControl>
      </Grid>

      <Grid item xs={12} sm={6}>
        <FormControl fullWidth error={!!errors.difficulty}>
          <InputLabel>Difficulty Level</InputLabel>
          <Select
            value={formData.difficulty}
            label="Difficulty Level"
            onChange={(e) => handleFieldChange('difficulty', e.target.value)}
            sx={{ borderRadius: 2 }}
          >
            {difficultyLevels.map(diff => (
              <MenuItem key={diff.value} value={diff.value}>
                {diff.label}
              </MenuItem>
            ))}
          </Select>
          {errors.difficulty && (
            <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
              {errors.difficulty}
            </Typography>
          )}
        </FormControl>
      </Grid>

      <Grid item xs={12} sm={6}>
        <FormControl fullWidth>
          <InputLabel>Language</InputLabel>
          <Select
            value={formData.language}
            label="Language"
            onChange={(e) => handleFieldChange('language', e.target.value)}
            sx={{ borderRadius: 2 }}
          >
            {languages.map(lang => (
              <MenuItem key={lang.value} value={lang.value}>
                {lang.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12}>
        <Box>
          <Typography variant="h6" sx={{ mb: 2, color: colors.primaryDark }}>
            Tags (Optional)
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <TextField
              size="small"
              placeholder="Add a tag"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={handleTagKeyPress}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                },
              }}
            />
            <Button
              variant="outlined"
              onClick={handleAddTag}
              disabled={!tagInput.trim()}
              sx={{
                borderRadius: 2,
                color: colors.primary,
                borderColor: colors.primary,
              }}
            >
              Add
            </Button>
          </Box>
          
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {formData.tags.map((tag, index) => (
              <Chip
                key={index}
                label={tag}
                onDelete={() => handleRemoveTag(tag)}
                size="small"
                sx={{
                  bgcolor: `${colors.primary}15`,
                  color: colors.primary,
                }}
              />
            ))}
          </Box>
        </Box>
      </Grid>
    </Grid>
  );

  /**
   * Render create pages step - IMPROVED VERSION
   */
  const renderCreatePagesStep = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" sx={{ color: colors.primaryDark }}>
          Story Pages ({formData.pages.length}/20)
        </Typography>
        <Button
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={handleAddPage}
          disabled={formData.pages.length >= 20}
          sx={{
            color: colors.primary,
            borderColor: colors.primary,
            borderRadius: 2,
          }}
        >
          Add Page
        </Button>
      </Box>

      {/* File Upload Info */}
      <Alert severity="info" icon={<WarningIcon />} sx={{ mb: 3, borderRadius: 2 }}>
        <Typography variant="body2">
          <strong>Image Requirements:</strong> Max {formatFileSize(MAX_FILE_SIZE)}, Formats: JPEG, PNG, WebP
        </Typography>
      </Alert>

      {errors.pages && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errors.pages}
        </Alert>
      )}

      <Grid container spacing={2}>
        {formData.pages.map((page, index) => (
          <Grid item xs={12} md={6} key={index}>
            <Card
              sx={{
                border: `1px solid ${colors.lightBg}`,
                borderRadius: 3,
                '&:hover': {
                  borderColor: colors.primary,
                },
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" sx={{ color: colors.primaryDark }}>
                    Page {index + 1}
                  </Typography>
                  {formData.pages.length > 3 && (
                    <IconButton
                      size="small"
                      onClick={() => handleRemovePage(index)}
                      sx={{ color: colors.error }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  )}
                </Box>

                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  placeholder={`Write the text for page ${index + 1}...`}
                  value={page.text}
                  onChange={(e) => handlePageTextChange(index, e.target.value)}
                  error={!!errors[`page_${index}`]}
                  helperText={errors[`page_${index}`]}
                  sx={{
                    mb: 2,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                />

                {/* Image Upload - IMPROVED */}
                <Box sx={{ border: `1px dashed ${colors.lightBg}`, borderRadius: 2, p: 2, textAlign: 'center' }}>
                  {page.imagePreview || page.imageUrl ? (
                    <Box>
                      <Box
                        component="img"
                        src={page.imagePreview || page.imageUrl}
                        alt={`Page ${index + 1}`}
                        sx={{
                          width: '100%',
                          maxHeight: 150,
                          objectFit: 'cover',
                          borderRadius: 2,
                          mb: 1,
                        }}
                      />
                      {page.imageFile && (
                        <Typography variant="caption" sx={{ color: colors.textSecondary, display: 'block', mb: 1 }}>
                          {page.imageFile.name} ({formatFileSize(page.imageFile.size)})
                        </Typography>
                      )}
                      <Button
                        size="small"
                        onClick={() => handleRemovePageImage(index)}
                        disabled={uploading && uploadingPageIndex === index}
                        sx={{ color: colors.error }}
                      >
                        Remove Image
                      </Button>
                    </Box>
                  ) : (
                    <Box>
                      <CloudUploadIcon sx={{ fontSize: 40, color: colors.primary, mb: 1 }} />
                      <Typography variant="body2" sx={{ color: colors.text, mb: 2 }}>
                        Add an image for this page (optional)
                      </Typography>
                      <input
                        accept="image/*"
                        style={{ display: 'none' }}
                        id={`page-image-${index}`}
                        type="file"
                        disabled={uploading}
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            handlePageImageUpload(index, file);
                          }
                          e.target.value = ''; // Reset input
                        }}
                      />
                      <label htmlFor={`page-image-${index}`}>
                        <Button
                          variant="outlined"
                          component="span"
                          disabled={uploading}
                          sx={{
                            color: colors.primary,
                            borderColor: colors.primary,
                            borderRadius: 2,
                          }}
                        >
                          {uploading && uploadingPageIndex === index ? (
                            <>
                              <CircularProgress size={20} sx={{ mr: 1 }} />
                              Uploading...
                            </>
                          ) : (
                            'Choose Image'
                          )}
                        </Button>
                      </label>
                    </Box>
                  )}
                </Box>

                {errors[`page_${index}_image`] && (
                  <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
                    {errors[`page_${index}_image`]}
                  </Alert>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  /**
   * Render review step
   */
  const renderReviewStep = () => (
    <Box>
      <Paper sx={{ p: 3, borderRadius: 3, border: `1px solid ${colors.lightBg}`, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2, color: colors.primaryDark }}>
          Story Summary
        </Typography>
        
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">Title</Typography>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>{formData.title}</Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">Category</Typography>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              {categories.find(c => c.value === formData.category)?.label}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">Age Group</Typography>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              {ageGroups.find(a => a.value === formData.ageGroup)?.label}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">Difficulty</Typography>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              {difficultyLevels.find(d => d.value === formData.difficulty)?.label}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="body2" color="text.secondary">Description</Typography>
            <Typography variant="body1">{formData.description}</Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="body2" color="text.secondary">Pages</Typography>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              {formData.pages.length} pages ({formData.pages.filter(p => p.imageUrl || p.imagePreview).length} with images)
            </Typography>
          </Grid>
          {formData.tags.length > 0 && (
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Tags</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {formData.tags.map((tag, index) => (
                  <Chip key={index} label={tag} size="small" />
                ))}
              </Box>
            </Grid>
          )}
        </Grid>
      </Paper>

      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <Button
          variant="outlined"
          startIcon={<PreviewIcon />}
          onClick={() => setPreviewOpen(true)}
          sx={{
            color: colors.primary,
            borderColor: colors.primary,
            borderRadius: 2,
          }}
        >
          Preview Story
        </Button>
      </Box>

      {errors.submit && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errors.submit}
        </Alert>
      )}
    </Box>
  );

  return (
    <Box sx={{
      minHeight: '100vh',
      bgcolor: colors.lightBg,
      p: 4,
    }}>
      <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
          <IconButton
            onClick={() => navigate('/flashcard/storybooks')}
            sx={{ mr: 2, color: colors.primary }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Box>
            <Typography variant="h4" sx={{ color: colors.primaryDark, fontWeight: 700 }}>
              Create Story Book
            </Typography>
            <Typography variant="body1" sx={{ color: colors.text, opacity: 0.8 }}>
              Create an engaging story for interactive learning
            </Typography>
          </Box>
        </Box>

        {/* Stepper */}
        <Paper sx={{ p: 3, borderRadius: 3, mb: 4 }}>
          <Stepper activeStep={activeStep} alternativeLabel>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Paper>

        {/* Main Content */}
        <Paper sx={{ p: 4, borderRadius: 3 }}>
          {activeStep === 0 && renderStoryDetailsStep()}
          {activeStep === 1 && renderCreatePagesStep()}
          {activeStep === 2 && renderReviewStep()}

          {/* Navigation Buttons */}
          <Divider sx={{ my: 3 }} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              onClick={handlePrevious}
              disabled={activeStep === 0}
              startIcon={<PrevIcon />}
              sx={{
                color: colors.text,
                '&:hover': { bgcolor: colors.lightBg },
                borderRadius: 2,
              }}
            >
              Previous
            </Button>

            <Box sx={{ display: 'flex', gap: 2 }}>
              {activeStep === steps.length - 1 ? (
                <Button
                  variant="contained"
                  onClick={handleSubmit}
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
                  sx={{
                    bgcolor: colors.primary,
                    '&:hover': { bgcolor: colors.primaryDark },
                    borderRadius: 2,
                    px: 4,
                  }}
                >
                  {loading ? 'Creating...' : 'Create Story'}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                  endIcon={<NextIcon />}
                  sx={{
                    bgcolor: colors.primary,
                    '&:hover': { bgcolor: colors.primaryDark },
                    borderRadius: 2,
                    px: 4,
                  }}
                >
                  Next
                </Button>
              )}
            </Box>
          </Box>
        </Paper>

        {/* Preview Dialog */}
        <Dialog
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: { borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ color: colors.primaryDark }}>
            Story Preview - Page {currentPreviewPage + 1} of {formData.pages.length}
          </DialogTitle>
          <DialogContent>
            {formData.pages[currentPreviewPage] && (
              <Box>
                {(formData.pages[currentPreviewPage].imagePreview || formData.pages[currentPreviewPage].imageUrl) && (
                  <Box
                    component="img"
                    src={formData.pages[currentPreviewPage].imagePreview || formData.pages[currentPreviewPage].imageUrl}
                    alt={`Page ${currentPreviewPage + 1}`}
                    sx={{
                      width: '100%',
                      maxHeight: 300,
                      objectFit: 'cover',
                      borderRadius: 2,
                      mb: 2,
                    }}
                  />
                )}
                <Typography variant="body1" sx={{ lineHeight: 1.8 }}>
                  {formData.pages[currentPreviewPage].text}
                </Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'space-between', p: 3 }}>
            <Button
              onClick={() => setCurrentPreviewPage(Math.max(0, currentPreviewPage - 1))}
              disabled={currentPreviewPage === 0}
              startIcon={<PrevIcon />}
            >
              Previous Page
            </Button>
            <Typography variant="body2" color="text.secondary">
              Page {currentPreviewPage + 1} of {formData.pages.length}
            </Typography>
            <Button
              onClick={() => setCurrentPreviewPage(Math.min(formData.pages.length - 1, currentPreviewPage + 1))}
              disabled={currentPreviewPage === formData.pages.length - 1}
              endIcon={<NextIcon />}
            >
              Next Page
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default CreateStoryBook;