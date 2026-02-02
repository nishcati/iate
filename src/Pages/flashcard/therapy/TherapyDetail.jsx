// src/Pages/flashcard/therapy/TherapyDetail.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  CircularProgress,
  Alert,
  Chip,
  IconButton,
  Paper,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  CalendarToday as CalendarIcon,
  Business as DepartmentIcon,
  Person as PersonIcon,
  LibraryBooks as LibraryIcon,
} from '@mui/icons-material';
import { useFlashcardAuth } from '../../../contexts/FlashcardAuthContext';
import { getTherapyById } from '../../../services/therapy.service';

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

const TherapyDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useFlashcardAuth();

  const [therapy, setTherapy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/flashcard/login');
      return;
    }
    loadTherapy();
  }, [user, id, navigate]);

  const loadTherapy = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getTherapyById(id);
      setTherapy(response.data);
    } catch (error) {
      console.error('Error loading therapy:', error);
      setError(error.message || 'Failed to load therapy');
    } finally {
      setLoading(false);
    }
  };

  const canEditTherapy = () => {
    if (!therapy) return false;
    return user?.role === 'admin' || user?.role === 'teacher' ||
           therapy.userId?._id === user?.id ||
           user?.permissions?.canEdit === true;
  };

  const handleResourceClick = (resource) => {
    // Get the resource ID - handle both cases where resourceId might be string or object
    const resourceId = typeof resource.resourceId === 'string'
      ? resource.resourceId
      : resource.resourceId?._id;

    if (!resourceId) {
      console.error('No resource ID found');
      return;
    }

    // Handle activity cards - download image directly
    if (resource.resourceType === 'activityCard') {
      const imageUrl = resource.resourceId?.imageUrl;
      if (imageUrl) {
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = `activity-card-${resource.resourceId?.heading || resourceId}.jpg`;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      return;
    }

    // Handle other resource types
    const routeMap = {
      'collection': `/flashcard/collections/${resourceId}/cards`,
      'storybook': `/flashcard/storybooks/${resourceId}/read`,
      'worksheet': `/flashcard/worksheets/${resourceId}`
    };

    const route = routeMap[resource.resourceType];
    if (route) {
      navigate(route);
    }
  };

  const getResourceIcon = (resourceType) => {
    return <LibraryIcon />;
  };

  const getResourceColor = (resourceType) => {
    const colorMap = {
      'collection': colors.primary,
      'activityCard': colors.secondary,
      'storybook': '#9C27B0',
      'worksheet': '#FF9800'
    };
    return colorMap[resourceType] || colors.primary;
  };

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: colors.lightBg, p: 4 }}>
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <CircularProgress sx={{ color: colors.primary }} size={60} />
          <Typography variant="body1" sx={{ mt: 2, color: colors.text }}>
            Loading therapy details...
          </Typography>
        </Box>
      </Box>
    );
  }

  if (error || !therapy) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: colors.lightBg, p: 4 }}>
        <Box sx={{ maxWidth: '1000px', mx: 'auto' }}>
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error || 'Therapy not found'}
          </Alert>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/flashcard/therapies')}
            sx={{ color: colors.primary }}
          >
            Back to Therapies
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: colors.lightBg, p: 4 }}>
      <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton
              onClick={() => navigate('/flashcard/therapies')}
              sx={{ mr: 2, color: colors.primary }}
            >
              <ArrowBackIcon />
            </IconButton>
            <Box>
              <Typography variant="h4" sx={{ color: colors.primaryDark, fontWeight: 700 }}>
                Therapy Details
              </Typography>
              <Typography variant="body1" sx={{ color: colors.text, opacity: 0.8 }}>
                View assigned resources and therapy information
              </Typography>
            </Box>
          </Box>
          {canEditTherapy() && (
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/flashcard/therapies/${id}/edit`)}
              sx={{
                color: colors.primary,
                borderColor: colors.primary,
                borderRadius: 2,
              }}
            >
              Edit
            </Button>
          )}
        </Box>

        {/* Therapy Information */}
        <Paper sx={{ p: 4, borderRadius: 3, mb: 4 }}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <PersonIcon sx={{ color: colors.primary, fontSize: '2rem', mr: 2 }} />
                <Box>
                  <Typography variant="caption" sx={{ color: colors.text, opacity: 0.6 }}>
                    Therapist Name
                  </Typography>
                  <Typography variant="h5" sx={{ color: colors.primaryDark, fontWeight: 600 }}>
                    {therapy.therapistName}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <DepartmentIcon sx={{ color: colors.secondary, mr: 1.5 }} />
                <Box>
                  <Typography variant="caption" sx={{ color: colors.text, opacity: 0.6 }}>
                    Department
                  </Typography>
                  <Typography variant="body1" sx={{ color: colors.primaryDark, fontWeight: 500 }}>
                    {therapy.departmentName}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <CalendarIcon sx={{ color: colors.secondary, mr: 1.5 }} />
                <Box>
                  <Typography variant="caption" sx={{ color: colors.text, opacity: 0.6 }}>
                    Starting Date
                  </Typography>
                  <Typography variant="body1" sx={{ color: colors.primaryDark, fontWeight: 500 }}>
                    {new Date(therapy.startingDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            {therapy.description && (
              <Grid item xs={12}>
                <Box sx={{ pt: 2, borderTop: `1px solid ${colors.lightBg}` }}>
                  <Typography variant="caption" sx={{ color: colors.text, opacity: 0.6 }}>
                    Description
                  </Typography>
                  <Typography variant="body1" sx={{ color: colors.text, mt: 1 }}>
                    {therapy.description}
                  </Typography>
                </Box>
              </Grid>
            )}
          </Grid>
        </Paper>

        {/* Assigned Resources */}
        <Box>
          <Typography variant="h5" sx={{ color: colors.primaryDark, fontWeight: 600, mb: 3 }}>
            Assigned Resources ({therapy.resources?.length || 0})
          </Typography>

          {!therapy.resources || therapy.resources.length === 0 ? (
            <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
              <Typography sx={{ color: colors.text, opacity: 0.6 }}>
                No resources assigned to this therapy yet
              </Typography>
            </Paper>
          ) : (
            <Grid container spacing={3}>
              {therapy.resources.map((resource, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Card
                    sx={{
                      border: `1px solid ${colors.lightBg}`,
                      borderRadius: 3,
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                        borderColor: getResourceColor(resource.resourceType),
                      },
                    }}
                    onClick={() => handleResourceClick(resource)}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'start', mb: 2 }}>
                        <Box
                          sx={{
                            bgcolor: `${getResourceColor(resource.resourceType)}15`,
                            borderRadius: 2,
                            p: 1,
                            mr: 2,
                          }}
                        >
                          {getResourceIcon(resource.resourceType)}
                        </Box>
                        <Box sx={{ flex: 1 }}>
                          <Chip
                            label={resource.resourceType}
                            size="small"
                            sx={{
                              bgcolor: `${getResourceColor(resource.resourceType)}20`,
                              color: getResourceColor(resource.resourceType),
                              fontWeight: 500,
                              mb: 1,
                            }}
                          />
                          <Typography
                            variant="h6"
                            sx={{
                              color: colors.primaryDark,
                              fontWeight: 600,
                              fontSize: '1rem',
                              lineHeight: 1.3,
                            }}
                          >
                            {resource.resourceId?.title || resource.resourceId?.name || resource.resourceId?.heading || 'Untitled'}
                          </Typography>
                        </Box>
                      </Box>

                      {resource.resourceId?.description && (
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
                          {resource.resourceId.description}
                        </Typography>
                      )}

                      {resource.resourceId?.category && (
                        <Chip
                          label={resource.resourceId.category}
                          size="small"
                          sx={{
                            mt: 2,
                            bgcolor: `${colors.text}10`,
                            color: colors.text,
                          }}
                        />
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default TherapyDetail;
