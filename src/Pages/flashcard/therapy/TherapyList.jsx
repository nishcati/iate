// src/Pages/flashcard/therapy/TherapyList.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Add as AddIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CalendarToday as CalendarIcon,
  Business as DepartmentIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { useFlashcardAuth } from '../../../contexts/FlashcardAuthContext';
import { getTherapies, deleteTherapy } from '../../../services/therapy.service';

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

const TherapyList = () => {
  const navigate = useNavigate();
  const { user } = useFlashcardAuth();

  const [therapies, setTherapies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedTherapy, setSelectedTherapy] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/flashcard/login');
      return;
    }
    loadTherapies();
  }, [user, navigate]);

  const loadTherapies = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getTherapies();
      setTherapies(response.data.therapies || []);
    } catch (error) {
      console.error('Error loading therapies:', error);
      setError(error.message || 'Failed to load therapies');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (therapy) => {
    setSelectedTherapy(therapy);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedTherapy) return;

    try {
      setDeleting(true);
      await deleteTherapy(selectedTherapy._id);
      setDeleteDialogOpen(false);
      setSelectedTherapy(null);
      loadTherapies();
    } catch (error) {
      console.error('Error deleting therapy:', error);
      setError(error.message || 'Failed to delete therapy');
    } finally {
      setDeleting(false);
    }
  };

  const canCreateTherapy = () => {
    return user?.role === 'admin' || user?.role === 'teacher' ||
           user?.permissions?.canUpload === true;
  };

  const canEditTherapy = (therapy) => {
    return user?.role === 'admin' || user?.role === 'teacher' ||
           therapy.userId === user?.id ||
           user?.permissions?.canEdit === true;
  };

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: colors.lightBg, p: 4 }}>
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <CircularProgress sx={{ color: colors.primary }} size={60} />
          <Typography variant="body1" sx={{ mt: 2, color: colors.text }}>
            Loading therapies...
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: colors.lightBg, p: 4 }}>
      <Box sx={{ maxWidth: '1400px', mx: 'auto' }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box>
            <Typography variant="h4" sx={{ color: colors.primaryDark, fontWeight: 700 }}>
              Work Plan
            </Typography>
            <Typography variant="body1" sx={{ color: colors.text, opacity: 0.8, mt: 1 }}>
              Manage therapy sessions and assigned resources
            </Typography>
          </Box>
          {canCreateTherapy() && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/flashcard/therapies/create')}
              sx={{
                bgcolor: colors.primary,
                '&:hover': { bgcolor: colors.primaryDark },
                borderRadius: 2,
                px: 3,
              }}
            >
              Create Therapy
            </Button>
          )}
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* Therapies Grid */}
        {therapies.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" sx={{ color: colors.text, mb: 2 }}>
              No therapy programs found
            </Typography>
            {canCreateTherapy() && (
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => navigate('/flashcard/therapies/create')}
                sx={{
                  color: colors.primary,
                  borderColor: colors.primary,
                  borderRadius: 2,
                }}
              >
                Create Your First Therapy
              </Button>
            )}
          </Box>
        ) : (
          <Grid container spacing={3}>
            {therapies.map((therapy) => (
              <Grid item xs={12} md={6} lg={4} key={therapy._id}>
                <Card
                  sx={{
                    border: `1px solid ${colors.lightBg}`,
                    borderRadius: 3,
                    transition: 'all 0.3s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                      borderColor: colors.primary,
                    },
                  }}
                >
                  <CardContent>
                    {/* Therapist Name */}
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <PersonIcon sx={{ color: colors.primary, mr: 1 }} />
                      <Typography variant="h6" sx={{ color: colors.primaryDark, fontWeight: 600 }}>
                        {therapy.therapistName}
                      </Typography>
                    </Box>

                    {/* Department */}
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <DepartmentIcon sx={{ color: colors.text, opacity: 0.6, mr: 1, fontSize: '1.2rem' }} />
                      <Typography variant="body2" sx={{ color: colors.text }}>
                        {therapy.departmentName}
                      </Typography>
                    </Box>

                    {/* Starting Date */}
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <CalendarIcon sx={{ color: colors.text, opacity: 0.6, mr: 1, fontSize: '1.2rem' }} />
                      <Typography variant="body2" sx={{ color: colors.text }}>
                        {new Date(therapy.startingDate).toLocaleDateString()}
                      </Typography>
                    </Box>

                    {/* Description */}
                    {therapy.description && (
                      <Typography
                        variant="body2"
                        sx={{
                          color: colors.text,
                          opacity: 0.8,
                          mb: 2,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {therapy.description}
                      </Typography>
                    )}

                    {/* Resource Count */}
                    <Box sx={{ mb: 2 }}>
                      <Chip
                        label={`${therapy.resourceCount || 0} Resources`}
                        size="small"
                        sx={{
                          bgcolor: `${colors.secondary}15`,
                          color: colors.secondary,
                          fontWeight: 500,
                        }}
                      />
                    </Box>

                    {/* Actions */}
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/flashcard/therapies/${therapy._id}`)}
                        sx={{
                          color: colors.primary,
                          '&:hover': { bgcolor: `${colors.primary}15` },
                        }}
                      >
                        <ViewIcon />
                      </IconButton>
                      {canEditTherapy(therapy) && (
                        <>
                          <IconButton
                            size="small"
                            onClick={() => navigate(`/flashcard/therapies/${therapy._id}/edit`)}
                            sx={{
                              color: colors.secondary,
                              '&:hover': { bgcolor: `${colors.secondary}15` },
                            }}
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteClick(therapy)}
                            sx={{
                              color: colors.error,
                              '&:hover': { bgcolor: `${colors.error}15` },
                            }}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={deleteDialogOpen}
          onClose={() => !deleting && setDeleteDialogOpen(false)}
          PaperProps={{ sx: { borderRadius: 3 } }}
        >
          <DialogTitle sx={{ color: colors.primaryDark }}>
            Delete Therapy?
          </DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete "{selectedTherapy?.therapistName}"? This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleting}
              sx={{ color: colors.text }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteConfirm}
              disabled={deleting}
              variant="contained"
              sx={{
                bgcolor: colors.error,
                '&:hover': { bgcolor: colors.errorDark },
              }}
            >
              {deleting ? <CircularProgress size={20} /> : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default TherapyList;
