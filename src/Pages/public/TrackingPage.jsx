// src/Pages/public/TrackingPage.jsx
import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Container,
  Alert,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardContent,
  Grid,
  Chip,
  Divider
} from '@mui/material';
import {
  Search as SearchIcon,
  LocalShipping as ShippingIcon,
  CheckCircle as CheckCircleIcon,
  HourglassEmpty as PendingIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import TrackingService from '../../services/tracking.service';

const TrackingPage = () => {
  const [trackingId, setTrackingId] = useState('');
  const [dob, setDob] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [trackingData, setTrackingData] = useState(null);

  const theme = createTheme({
    palette: {
      primary: { main: '#3a86ff' },
      secondary: { main: '#ff006e' },
      success: { main: '#06d6a0' },
      warning: { main: '#ffd60a' },
      error: { main: '#ef476f' }
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setTrackingData(null);

    if (!trackingId.trim() || !dob) {
      setError('Please enter both tracking ID and date of birth');
      return;
    }

    setLoading(true);

    try {
      const response = await TrackingService.trackOrder(trackingId.trim(), dob);

      if (response && response.data) {
        setTrackingData(response.data.data || response.data);
      }
    } catch (err) {
      console.error('Error tracking order:', err);
      setError(
        err.response?.data?.message ||
        err.message ||
        'Failed to track order. Please check your tracking ID and date of birth.'
      );
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase();
    if (statusLower === 'completed' || statusLower === 'delivered') return 'success';
    if (statusLower === 'approved' || statusLower === 'in_progress') return 'primary';
    if (statusLower === 'pending') return 'warning';
    if (statusLower === 'cancelled' || statusLower === 'rejected') return 'error';
    return 'default';
  };

  const getStatusIcon = (status) => {
    const statusLower = status?.toLowerCase();
    if (statusLower === 'completed' || statusLower === 'delivered') return <CheckCircleIcon />;
    if (statusLower === 'approved' || statusLower === 'in_progress') return <ShippingIcon />;
    if (statusLower === 'pending') return <PendingIcon />;
    if (statusLower === 'cancelled' || statusLower === 'rejected') return <CancelIcon />;
    return <PendingIcon />;
  };

  const orderStatuses = ['Pending', 'Approved', 'In Progress', 'Completed'];

  const getActiveStep = (currentStatus) => {
    const statusLower = currentStatus?.toLowerCase();
    if (statusLower === 'completed' || statusLower === 'delivered') return 3;
    if (statusLower === 'in_progress') return 2;
    if (statusLower === 'approved') return 1;
    return 0;
  };

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{
        minHeight: '100vh',
        bgcolor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        py: 8
      }}>
        <Container maxWidth="md">
          {/* Header */}
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography
              variant="h3"
              sx={{
                fontWeight: 700,
                color: 'white',
                mb: 2,
                textShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
            >
              Track Your Order
            </Typography>
            <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.9)' }}>
              Enter your tracking ID and date of birth to view your order status
            </Typography>
          </Box>

          {/* Search Form */}
          <Paper elevation={3} sx={{ p: 4, borderRadius: 3, mb: 4 }}>
            <Box component="form" onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Tracking ID"
                    placeholder="TRK-20241127-XXXXX"
                    value={trackingId}
                    onChange={(e) => setTrackingId(e.target.value)}
                    variant="outlined"
                    required
                    InputLabelProps={{ shrink: true }}
                    helperText="Enter the tracking ID from your email"
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Date of Birth"
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    variant="outlined"
                    required
                    InputLabelProps={{ shrink: true }}
                    helperText="Patient's date of birth (for verification)"
                  />
                </Grid>

                <Grid item xs={12}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    size="large"
                    fullWidth
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={20} /> : <SearchIcon />}
                    sx={{
                      py: 1.5,
                      fontWeight: 600,
                      fontSize: '1.1rem',
                      borderRadius: 2
                    }}
                  >
                    {loading ? 'Tracking...' : 'Track Order'}
                  </Button>
                </Grid>
              </Grid>
            </Box>
          </Paper>

          {/* Error Message */}
          {error && (
            <Alert severity="error" sx={{ mb: 4, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          {/* Tracking Results */}
          {trackingData && (
            <Paper elevation={3} sx={{ p: 4, borderRadius: 3 }}>
              {/* Order Header */}
              <Box sx={{ mb: 4, textAlign: 'center' }}>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
                  Order Details
                </Typography>
                <Chip
                  icon={getStatusIcon(trackingData.status)}
                  label={trackingData.status}
                  color={getStatusColor(trackingData.status)}
                  sx={{
                    fontSize: '1rem',
                    px: 2,
                    py: 3,
                    fontWeight: 600
                  }}
                />
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Progress Stepper */}
              <Box sx={{ mb: 4 }}>
                <Stepper activeStep={getActiveStep(trackingData.status)} alternativeLabel>
                  {orderStatuses.map((label) => (
                    <Step key={label}>
                      <StepLabel>{label}</StepLabel>
                    </Step>
                  ))}
                </Stepper>
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Order Information */}
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Tracking ID
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {trackingData.trackingId}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Order Date
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {new Date(trackingData.createdAt).toLocaleDateString()}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                {trackingData.device && (
                  <Grid item xs={12}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          Device
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                          {trackingData.device.name || 'N/A'}
                        </Typography>
                        {trackingData.device.description && (
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            {trackingData.device.description}
                          </Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                )}

                {trackingData.patient && (
                  <Grid item xs={12}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          Patient Name
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                          {trackingData.patient.firstName} {trackingData.patient.lastName}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                )}

                {trackingData.updatedAt && (
                  <Grid item xs={12}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          Last Updated
                        </Typography>
                        <Typography variant="body1">
                          {new Date(trackingData.updatedAt).toLocaleString()}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                )}
              </Grid>

              {/* Additional Information */}
              {trackingData.notes && (
                <Box sx={{ mt: 3 }}>
                  <Alert severity="info" sx={{ borderRadius: 2 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                      Additional Notes:
                    </Typography>
                    <Typography variant="body2">
                      {trackingData.notes}
                    </Typography>
                  </Alert>
                </Box>
              )}
            </Paper>
          )}

          {/* Footer */}
          <Box sx={{ textAlign: 'center', mt: 4 }}>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
              Need help? Contact us at support@example.com
            </Typography>
          </Box>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default TrackingPage;
