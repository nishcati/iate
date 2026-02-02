// src/Pages/flashcard/therapy/CreateTherapy.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  TextField,
  Alert,
  CircularProgress,
  Paper,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  Checkbox,
  Card,
  CardContent,
  Chip,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useFlashcardAuth } from '../../../contexts/FlashcardAuthContext';
import { createTherapy, getTherapyById, updateTherapy } from '../../../services/therapy.service';
import { getCollections } from '../../../services/collection.service';
import { getActivityCards } from '../../../services/activityCard.service';
import { getStoryBooks } from '../../../services/storyBook.service';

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

const CreateTherapy = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useFlashcardAuth();

  const [formData, setFormData] = useState({
    therapistName: '',
    startingDate: new Date().toISOString().split('T')[0],
    departmentName: '',
    description: '',
    resources: []
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [resourceDialogOpen, setResourceDialogOpen] = useState(false);
  const [resourceTab, setResourceTab] = useState(0);

  // Available resources
  const [collections, setCollections] = useState([]);
  const [activityCards, setActivityCards] = useState([]);
  const [storybooks, setStorybooks] = useState([]);
  const [loadingResources, setLoadingResources] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/flashcard/login');
      return;
    }

    if (id) {
      loadTherapy();
    }
  }, [user, id, navigate]);

  const loadTherapy = async () => {
    try {
      setLoading(true);
      const response = await getTherapyById(id);
      const therapy = response.data;

      setFormData({
        therapistName: therapy.therapistName,
        startingDate: new Date(therapy.startingDate).toISOString().split('T')[0],
        departmentName: therapy.departmentName,
        description: therapy.description || '',
        resources: therapy.resources || []
      });
    } catch (error) {
      console.error('Error loading therapy:', error);
      setErrors({ submit: 'Failed to load therapy' });
    } finally {
      setLoading(false);
    }
  };

  const loadResources = async () => {
    try {
      setLoadingResources(true);
      const [collectionsRes, activityCardsRes, storybooksRes] = await Promise.all([
        getCollections({ limit: 100 }),
        getActivityCards({ limit: 100 }),
        getStoryBooks({ limit: 100 })
      ]);

      setCollections(collectionsRes.data.collections || []);
      setActivityCards(activityCardsRes.data.activityCards || []);
      setStorybooks(storybooksRes.data.storyBooks || []);
    } catch (error) {
      console.error('Error loading resources:', error);
    } finally {
      setLoadingResources(false);
    }
  };

  const handleFieldChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleOpenResourceDialog = () => {
    loadResources();
    setResourceDialogOpen(true);
  };

  const handleAddResource = (resourceType, resource) => {
    const resourceData = {
      resourceType,
      resourceId: resource._id,
      resourceModel: getModelName(resourceType),
      title: resource.title || resource.name || resource.heading
    };

    // Check if already added
    const exists = formData.resources.some(
      r => r.resourceId === resourceData.resourceId && r.resourceType === resourceData.resourceType
    );

    if (!exists) {
      setFormData(prev => ({
        ...prev,
        resources: [...prev.resources, resourceData]
      }));
    }
  };

  const handleRemoveResource = (index) => {
    setFormData(prev => ({
      ...prev,
      resources: prev.resources.filter((_, i) => i !== index)
    }));
  };

  const getModelName = (resourceType) => {
    const modelMap = {
      'worksheet': 'Worksheet',
      'collection': 'Collection',
      'activityCard': 'ActivityCard',
      'storybook': 'StoryBook'
    };
    return modelMap[resourceType] || 'Worksheet';
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.therapistName.trim()) {
      newErrors.therapistName = 'Therapist name is required';
    }

    if (!formData.startingDate) {
      newErrors.startingDate = 'Starting date is required';
    }

    if (!formData.departmentName.trim()) {
      newErrors.departmentName = 'Department name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      setLoading(true);
      setErrors({});

      if (id) {
        await updateTherapy(id, formData);
      } else {
        await createTherapy(formData);
      }

      navigate('/flashcard/therapies');
    } catch (error) {
      console.error('Error saving therapy:', error);
      setErrors({
        submit: error.message || 'Failed to save therapy'
      });
    } finally {
      setLoading(false);
    }
  };

  const renderResourceTab = (resourceType, resourceList, resourceLabel) => {
    return (
      <Box sx={{ p: 2 }}>
        {loadingResources ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CircularProgress size={40} />
          </Box>
        ) : resourceList.length === 0 ? (
          <Typography sx={{ textAlign: 'center', py: 4, color: colors.text }}>
            No {resourceLabel} available
          </Typography>
        ) : (
          <List>
            {resourceList.map((resource) => {
              const isAdded = formData.resources.some(
                r => r.resourceId === resource._id && r.resourceType === resourceType
              );

              return (
                <ListItem
                  key={resource._id}
                  button
                  onClick={() => handleAddResource(resourceType, resource)}
                  sx={{
                    borderRadius: 2,
                    mb: 1,
                    border: `1px solid ${colors.lightBg}`,
                    '&:hover': {
                      bgcolor: `${colors.primary}10`,
                      borderColor: colors.primary,
                    },
                  }}
                >
                  <Checkbox
                    checked={isAdded}
                    sx={{ color: colors.primary }}
                  />
                  <ListItemText
                    primary={resource.title || resource.name || resource.heading}
                    secondary={resource.category || resource.description}
                  />
                </ListItem>
              );
            })}
          </List>
        )}
      </Box>
    );
  };

  if (loading && id) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: colors.lightBg, p: 4 }}>
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <CircularProgress sx={{ color: colors.primary }} size={60} />
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: colors.lightBg, p: 4 }}>
      <Box sx={{ maxWidth: '1000px', mx: 'auto' }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
          <IconButton
            onClick={() => navigate('/flashcard/therapies')}
            sx={{ mr: 2, color: colors.primary }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Box>
            <Typography variant="h4" sx={{ color: colors.primaryDark, fontWeight: 700 }}>
              {id ? 'Edit Therapy' : 'Create Therapy'}
            </Typography>
            <Typography variant="body1" sx={{ color: colors.text, opacity: 0.8 }}>
              {id ? 'Update therapy details' : 'Set up a new therapy program'}
            </Typography>
          </Box>
        </Box>

        {errors.submit && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {errors.submit}
          </Alert>
        )}

        {/* Form */}
        <Paper sx={{ p: 4, borderRadius: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Therapist Name"
                value={formData.therapistName}
                onChange={(e) => handleFieldChange('therapistName', e.target.value)}
                error={!!errors.therapistName}
                helperText={errors.therapistName}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Starting Date"
                type="date"
                value={formData.startingDate}
                onChange={(e) => handleFieldChange('startingDate', e.target.value)}
                error={!!errors.startingDate}
                helperText={errors.startingDate}
                InputLabelProps={{ shrink: true }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Department Name"
                value={formData.departmentName}
                onChange={(e) => handleFieldChange('departmentName', e.target.value)}
                error={!!errors.departmentName}
                helperText={errors.departmentName}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description (Optional)"
                value={formData.description}
                onChange={(e) => handleFieldChange('description', e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
            </Grid>

            {/* Resources Section */}
            <Grid item xs={12}>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" sx={{ color: colors.primaryDark }}>
                    Assigned Resources ({formData.resources.length})
                  </Typography>
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={handleOpenResourceDialog}
                    sx={{
                      color: colors.primary,
                      borderColor: colors.primary,
                      borderRadius: 2,
                    }}
                  >
                    Add Resources
                  </Button>
                </Box>

                {formData.resources.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 4, border: `2px dashed ${colors.lightBg}`, borderRadius: 2 }}>
                    <Typography sx={{ color: colors.text, opacity: 0.6 }}>
                      No resources added yet
                    </Typography>
                  </Box>
                ) : (
                  <Grid container spacing={2}>
                    {formData.resources.map((resource, index) => (
                      <Grid item xs={12} sm={6} key={index}>
                        <Card sx={{ border: `1px solid ${colors.lightBg}`, borderRadius: 2 }}>
                          <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                              <Box sx={{ flex: 1 }}>
                                <Chip
                                  label={resource.resourceType}
                                  size="small"
                                  sx={{
                                    bgcolor: `${colors.secondary}15`,
                                    color: colors.secondary,
                                    mb: 1,
                                  }}
                                />
                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                  {resource.title || 'Untitled'}
                                </Typography>
                              </Box>
                              <IconButton
                                size="small"
                                onClick={() => handleRemoveResource(index)}
                                sx={{ color: colors.error }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Box>
            </Grid>
          </Grid>

          {/* Submit Button */}
          <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button
              onClick={() => navigate('/flashcard/therapies')}
              disabled={loading}
              sx={{ borderRadius: 2 }}
            >
              Cancel
            </Button>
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
              {loading ? 'Saving...' : id ? 'Update' : 'Create'}
            </Button>
          </Box>
        </Paper>

        {/* Resource Selection Dialog */}
        <Dialog
          open={resourceDialogOpen}
          onClose={() => setResourceDialogOpen(false)}
          maxWidth="md"
          fullWidth
          PaperProps={{ sx: { borderRadius: 3 } }}
        >
          <DialogTitle sx={{ color: colors.primaryDark }}>
            Add Resources
          </DialogTitle>
          <DialogContent>
            <Tabs
              value={resourceTab}
              onChange={(e, newValue) => setResourceTab(newValue)}
              sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}
            >
              <Tab label="Collections" />
              <Tab label="Activity Cards" />
              <Tab label="Storybooks" />
            </Tabs>

            {resourceTab === 0 && renderResourceTab('collection', collections, 'collections')}
            {resourceTab === 1 && renderResourceTab('activityCard', activityCards, 'activity cards')}
            {resourceTab === 2 && renderResourceTab('storybook', storybooks, 'storybooks')}
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button
              onClick={() => setResourceDialogOpen(false)}
              variant="contained"
              sx={{
                bgcolor: colors.primary,
                '&:hover': { bgcolor: colors.primaryDark },
                borderRadius: 2,
              }}
            >
              Done
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default CreateTherapy;
