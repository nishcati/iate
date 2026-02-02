// src/pages/CreateCollection.jsx - MOBILE-FIRST RESPONSIVE WITH THEME
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Snackbar,
  Alert,
  CircularProgress,
  Stack,
  useMediaQuery,
  useTheme as useMuiTheme,
  IconButton,
  Divider,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { createCollection } from '../../../services/collection.service';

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

const validationSchema = yup.object({
  title: yup
    .string()
    .required('Title is required')
    .min(3, 'Title should be at least 3 characters')
    .max(100, 'Title should not exceed 100 characters'),
  description: yup
    .string()
    .max(500, 'Description should not exceed 500 characters'),
  category: yup
    .string()
    .required('Category is required'),
});

const CreateCollection = () => {

  const navigate = useNavigate();
  const muiTheme = useMuiTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(muiTheme.breakpoints.down('md'));

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const formik = useFormik({
    initialValues: {
      title: '',
      description: '',
      category: '',
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        setError(null);
        await createCollection(values);
        setSuccess(true);
        setTimeout(() => {
          navigate('/flashcard/collections');
        }, 1500);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to create collection';
        setError(errorMessage);
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: colors.lightBg,
        position: 'relative',
        p: { xs: 2, sm: 3, md: 4 },
      }}
    >
      {/* Decorative background elements - Hidden on mobile for performance */}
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
          <Box
            sx={{
              position: 'fixed',
              bottom: { sm: -150, md: -200 },
              left: { sm: -150, md: -200 },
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
      <Box sx={{ position: 'relative', zIndex: 1, maxWidth: '800px', mx: 'auto' }}>
        {/* Header - Responsive */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={{ xs: 2, sm: 0 }}
          sx={{ mb: { xs: 3, sm: 4 } }}
        >
          <Stack direction="row" alignItems="center" spacing={{ xs: 1, sm: 2 }}>
            <IconButton
              onClick={() => navigate('/flashcard/collections')}
              disabled={formik.isSubmitting}
              sx={{
                color: colors.primary,
                p: { xs: 0.5, sm: 1 },
                '&:hover': {
                  bgcolor: colors.lightBg,
                },
              }}
            >
              <ArrowBackIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
            </IconButton>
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
                Create Collection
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
                Add a new flashcard collection to organize your study materials
              </Typography>
            </Box>
          </Stack>

          {!isMobile && (
            <Button
              variant="outlined"
              onClick={() => navigate('/flashcard/collections')}
              disabled={formik.isSubmitting}
              sx={{
                color: colors.primary,
                borderColor: colors.primary,
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
                px: 3,
                py: 1,
                '&:hover': {
                  borderColor: colors.primaryDark,
                  bgcolor: colors.lightBg,
                },
                '&:disabled': {
                  borderColor: colors.lightBg,
                  color: colors.text,
                  opacity: 0.5,
                },
              }}
            >
              Cancel
            </Button>
          )}
        </Stack>

        {/* Form Card */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 3, md: 4 },
            borderRadius: { xs: 3, sm: 4 },
            backgroundColor: colors.background,
            border: `1px solid ${colors.lightBg}`,
            boxShadow: `0 4px 20px ${colors.primary}08`,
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
              borderTopLeftRadius: { xs: 12, sm: 16 },
              borderTopRightRadius: { xs: 12, sm: 16 },
            }}
          />

          <form onSubmit={formik.handleSubmit}>
            <Stack spacing={{ xs: 2.5, sm: 3 }}>
              {/* Title Field */}
              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{
                    color: colors.primaryDark,
                    fontWeight: 600,
                    mb: 1,
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                  }}
                >
                  Collection Title *
                </Typography>
                <TextField
                  fullWidth
                  id="title"
                  name="title"
                  placeholder="e.g., Advanced Calculus Formulas"
                  value={formik.values.title}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.title && Boolean(formik.errors.title)}
                  helperText={formik.touched.title && formik.errors.title}
                  disabled={formik.isSubmitting}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                      '&:hover fieldset': {
                        borderColor: colors.primary,
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: colors.primary,
                        borderWidth: '2px',
                      },
                      '&.Mui-disabled': {
                        bgcolor: colors.lightBg,
                      },
                    },
                    '& .MuiFormHelperText-root': {
                      fontSize: { xs: '0.75rem', sm: '0.8125rem' },
                    },
                  }}
                />
              </Box>

              {/* Description Field */}
              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{
                    color: colors.primaryDark,
                    fontWeight: 600,
                    mb: 1,
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                  }}
                >
                  Description (optional)
                </Typography>
                <TextField
                  fullWidth
                  id="description"
                  name="description"
                  placeholder="Describe what this collection contains and its purpose..."
                  multiline
                  rows={isMobile ? 3 : 4}
                  value={formik.values.description}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.description && Boolean(formik.errors.description)}
                  helperText={formik.touched.description && formik.errors.description}
                  disabled={formik.isSubmitting}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                      '&:hover fieldset': {
                        borderColor: colors.primary,
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: colors.primary,
                        borderWidth: '2px',
                      },
                      '&.Mui-disabled': {
                        bgcolor: colors.lightBg,
                      },
                    },
                    '& .MuiFormHelperText-root': {
                      fontSize: { xs: '0.75rem', sm: '0.8125rem' },
                    },
                  }}
                />
              </Box>

              {/* Category Field */}
              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{
                    color: colors.primaryDark,
                    fontWeight: 600,
                    mb: 1,
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                  }}
                >
                  Category *
                </Typography>
                <FormControl
                  fullWidth
                  error={formik.touched.category && Boolean(formik.errors.category)}
                  disabled={formik.isSubmitting}
                >
                  <Select
                    id="category"
                    name="category"
                    value={formik.values.category}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    displayEmpty
                    sx={{
                      borderRadius: 2,
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: colors.primary,
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: colors.primary,
                        borderWidth: '2px',
                      },
                      '&.Mui-disabled': {
                        bgcolor: colors.lightBg,
                      },
                    }}
                  >
                    <MenuItem value="" disabled sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      <em>Select a category</em>
                    </MenuItem>
                    {/* Animals & Nature */}
                    <MenuItem value="animals" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🐾 Animals
                    </MenuItem>
                    <MenuItem value="birds" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🦅 Birds
                    </MenuItem>
                    <MenuItem value="insects" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🐛 Insects
                    </MenuItem>
                    <MenuItem value="sea-life" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🐠 Sea Life
                    </MenuItem>
                    <MenuItem value="plants" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🌱 Plants & Trees
                    </MenuItem>
                    <MenuItem value="nature" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🌳 Nature & Environment
                    </MenuItem>

                    {/* Food & Nutrition */}
                    <MenuItem value="fruits" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🍎 Fruits
                    </MenuItem>
                    <MenuItem value="vegetables" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🥕 Vegetables
                    </MenuItem>
                    <MenuItem value="food" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🍕 Food & Meals
                    </MenuItem>

                    {/* Colors, Shapes & Numbers */}
                    <MenuItem value="colors" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🎨 Colors
                    </MenuItem>
                    <MenuItem value="shapes" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      ⭐ Shapes
                    </MenuItem>
                    <MenuItem value="numbers" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🔢 Numbers
                    </MenuItem>
                    <MenuItem value="alphabet" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🔤 Alphabet & Letters
                    </MenuItem>

                    {/* Transportation */}
                    <MenuItem value="vehicles" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🚗 Vehicles
                    </MenuItem>
                    <MenuItem value="transportation" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🚂 Transportation
                    </MenuItem>

                    {/* People & Family */}
                    <MenuItem value="family" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      👨‍👩‍👧 Family & Relations
                    </MenuItem>
                    <MenuItem value="body-parts" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      👋 Body Parts
                    </MenuItem>
                    <MenuItem value="emotions" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      😊 Emotions & Feelings
                    </MenuItem>
                    <MenuItem value="professions" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      👨‍⚕️ Professions & Jobs
                    </MenuItem>

                    {/* Places & Objects */}
                    <MenuItem value="home" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🏠 Home & Household
                    </MenuItem>
                    <MenuItem value="school" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🏫 School & Classroom
                    </MenuItem>
                    <MenuItem value="toys" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🧸 Toys & Games
                    </MenuItem>
                    <MenuItem value="clothes" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      👕 Clothes & Accessories
                    </MenuItem>

                    {/* Activities & Skills */}
                    <MenuItem value="sports" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      ⚽ Sports & Activities
                    </MenuItem>
                    <MenuItem value="music" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🎵 Music & Instruments
                    </MenuItem>
                    <MenuItem value="arts-crafts" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🎨 Arts & Crafts
                    </MenuItem>

                    {/* Weather & Seasons */}
                    <MenuItem value="weather" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      ☀️ Weather
                    </MenuItem>
                    <MenuItem value="seasons" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      🍂 Seasons
                    </MenuItem>

                    {/* Other */}
                    <MenuItem value="other" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      📚 Other
                    </MenuItem>
                  </Select>
                  {formik.touched.category && formik.errors.category && (
                    <FormHelperText sx={{ fontSize: { xs: '0.75rem', sm: '0.8125rem' } }}>
                      {formik.errors.category}
                    </FormHelperText>
                  )}
                </FormControl>
              </Box>

              {/* Character counts - Helpful for mobile users */}
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={{ xs: 1, sm: 2 }}
                sx={{
                  pt: 1,
                  display: formik.values.title || formik.values.description ? 'flex' : 'none',
                }}
              >
                {formik.values.title && (
                  <Typography
                    variant="caption"
                    sx={{
                      color: colors.text,
                      opacity: 0.6,
                      fontSize: { xs: '0.7rem', sm: '0.75rem' },
                    }}
                  >
                    Title: {formik.values.title.length}/100 characters
                  </Typography>
                )}
                {formik.values.description && (
                  <Typography
                    variant="caption"
                    sx={{
                      color: colors.text,
                      opacity: 0.6,
                      fontSize: { xs: '0.7rem', sm: '0.75rem' },
                    }}
                  >
                    Description: {formik.values.description.length}/500 characters
                  </Typography>
                )}
              </Stack>

              <Divider sx={{ my: { xs: 1, sm: 2 }, opacity: 0.5 }} />

              {/* Action Buttons - Responsive */}
              <Stack
                direction={{ xs: 'column-reverse', sm: 'row' }}
                spacing={{ xs: 1.5, sm: 2 }}
                sx={{ pt: { xs: 1, sm: 2 } }}
              >
                {isMobile && (
                  <Button
                    variant="outlined"
                    onClick={() => navigate('/flashcard/collections')}
                    disabled={formik.isSubmitting}
                    fullWidth
                    sx={{
                      color: colors.text,
                      borderColor: colors.lightBg,
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600,
                      py: 1.25,
                      fontSize: '0.875rem',
                      '&:hover': {
                        borderColor: colors.primary,
                        bgcolor: colors.lightBg,
                      },
                      '&:disabled': {
                        borderColor: colors.lightBg,
                        color: colors.text,
                        opacity: 0.5,
                      },
                    }}
                  >
                    Cancel
                  </Button>
                )}

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth={isMobile}
                  disabled={formik.isSubmitting}
                  startIcon={
                    formik.isSubmitting ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : (
                      <SaveIcon />
                    )
                  }
                  sx={{
                    bgcolor: colors.primary,
                    color: 'white',
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 600,
                    py: { xs: 1.25, sm: 1.5 },
                    px: { xs: 2, sm: 4 },
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    boxShadow: `0 4px 14px ${colors.primary}30`,
                    '&:hover': {
                      bgcolor: colors.primaryDark,
                      transform: isMobile ? 'none' : 'translateY(-1px)',
                      boxShadow: `0 6px 20px ${colors.primary}40`,
                    },
                    '&:disabled': {
                      bgcolor: colors.primary,
                      opacity: 0.6,
                      color: 'white',
                    },
                    transition: 'all 0.2s',
                  }}
                >
                  {formik.isSubmitting ? 'Creating Collection...' : 'Create Collection'}
                </Button>
              </Stack>
            </Stack>
          </form>
        </Paper>

        {/* Tips Section - Optional, hidden on mobile for simplicity */}
        {!isMobile && (
          <Paper
            elevation={0}
            sx={{
              mt: 3,
              p: 2.5,
              borderRadius: 3,
              backgroundColor: `${colors.primary}08`,
              border: `1px solid ${colors.primary}20`,
            }}
          >
            <Typography
              variant="subtitle2"
              sx={{
                color: colors.primaryDark,
                fontWeight: 600,
                mb: 1.5,
                fontSize: '0.9rem',
              }}
            >
              💡 Tips for creating a great collection
            </Typography>
            <Stack spacing={1}>
              <Typography
                variant="body2"
                sx={{
                  color: colors.text,
                  fontSize: '0.85rem',
                  opacity: 0.8,
                }}
              >
                • Choose a clear, descriptive title that reflects the content
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: colors.text,
                  fontSize: '0.85rem',
                  opacity: 0.8,
                }}
              >
                • Write a detailed description to help you remember the purpose later
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: colors.text,
                  fontSize: '0.85rem',
                  opacity: 0.8,
                }}
              >
                • Select the most appropriate category for easier organization
              </Typography>
            </Stack>
          </Paper>
        )}
      </Box>

      {/* Error Snackbar - Mobile Optimized */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
        anchorOrigin={{
          vertical: isMobile ? 'top' : 'bottom',
          horizontal: 'center',
        }}
        sx={{ mt: isMobile ? 2 : 0 }}
      >
        <Alert
          severity="error"
          onClose={() => setError(null)}
          sx={{
            width: '100%',
            borderRadius: 2,
            fontSize: { xs: '0.875rem', sm: '1rem' },
            alignItems: 'center',
            '& .MuiAlert-icon': {
              fontSize: { xs: 20, sm: 22 },
            },
          }}
        >
          {error}
        </Alert>
      </Snackbar>

      {/* Success Snackbar - Mobile Optimized */}
      <Snackbar
        open={success}
        autoHideDuration={6000}
        onClose={() => setSuccess(false)}
        anchorOrigin={{
          vertical: isMobile ? 'top' : 'bottom',
          horizontal: 'center',
        }}
        sx={{ mt: isMobile ? 2 : 0 }}
      >
        <Alert
          severity="success"
          sx={{
            width: '100%',
            borderRadius: 2,
            fontSize: { xs: '0.875rem', sm: '1rem' },
            fontWeight: 600,
            alignItems: 'center',
            bgcolor: '#38A169',
            color: '#FFFFFF',
            boxShadow: '0 4px 12px rgba(56, 161, 105, 0.3)',
            '& .MuiAlert-icon': {
              color: '#FFFFFF',
              fontSize: { xs: 20, sm: 22 },
            },
            '& .MuiAlert-message': {
              color: '#FFFFFF',
              fontWeight: 600,
            },
          }}
        >
          Collection created successfully! Redirecting...
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default CreateCollection;