import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Button,
  Avatar,
  IconButton,
  Chip,
  CircularProgress,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  useTheme,
  alpha,
  Stack
} from '@mui/material';
import {
  Devices as DevicesIcon,
  People as PeopleIcon,
  Business as BusinessIcon,
  Add as AddIcon,
  ChevronRight as ChevronRightIcon,
  Group as UsersIcon,
  TrendingUp as TrendingUpIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  Analytics as AnalyticsIcon,
  LocationOn as LocationIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

// Import theme context
import { useTheme as useCustomTheme } from '../../contexts/ThemeContext';

// Import the services
import DeviceService from '../../services/device.service';
import PatientService from '../../services/patient.service';
import InstitutionService from '../../services/institution.service';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const customTheme = useCustomTheme();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  
  const [adminStats, setAdminStats] = useState({
    institutions: { total: 0, active: 0 },
    devices: { total: 0, active: 0, pending: 0 },
    patients: { total: 0, active: 0 },
    users: { total: 0, active: 0 }
  });
  
  const [recentInstitutions, setRecentInstitutions] = useState([]);
  const [recentDevices, setRecentDevices] = useState([]);
  const [allInstitutions, setAllInstitutions] = useState([]); // New state for institutions list
  const [systemInsights, setSystemInsights] = useState({
    institutionGrowth: 0,
    deviceUtilization: 0,
    userActivity: 0
  });

  useEffect(() => {
    fetchAdminDashboardData();
  }, []);

  const fetchAdminDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const results = await Promise.allSettled([
        InstitutionService.getAllInstitutions({ limit: 100 }),
        InstitutionService.getInstitutionsSummary(),
        DeviceService.getDevices({ limit: 5, sort: '-createdAt' }),
        PatientService.getPatients({ limit: 20, sort: '-createdAt' })
      ]);

      const [institutionsResult, summaryResult, devicesResult, patientsResult] = results;

      let institutions = [];
      let summary = null;
      let devices = [];
      let patients = [];

      if (institutionsResult.status === 'fulfilled') {
        institutions = institutionsResult.value.data || [];
      }

      if (summaryResult.status === 'fulfilled') {
        summary = summaryResult.value.data;
      }

      if (devicesResult.status === 'fulfilled') {
        devices = devicesResult.value.data || [];
      }

      if (patientsResult.status === 'fulfilled') {
        patients = patientsResult.value.data || [];
      }

      const activeInstitutions = institutions.filter(i => i.status === 'active').length;
      const activeDevices = devices.filter(d => d.status === 'active').length;
      const pendingDevices = devices.filter(d => d.status === 'pending').length;
      const activePatients = patients.filter(p => p.status === 'active').length;

      const newStats = {
        institutions: {
          total: summary?.totalInstitutions || institutions.length,
          active: activeInstitutions
        },
        devices: {
          total: summary?.totalDevices || devices.length,
          active: activeDevices,
          pending: pendingDevices
        },
        patients: {
          total: summary?.totalUsers || patients.length,
          active: activePatients
        },
        users: {
          total: summary?.totalUsers || 0,
          active: summary?.totalUsers || 0
        }
      };

      setAdminStats(newStats);
      setRecentInstitutions(institutions.slice(0, 4));
      setRecentDevices(devices.slice(0, 4));
      setAllInstitutions(institutions); // Store all institutions for the institutions card

      const insights = {
        institutionGrowth: institutions.filter(i => {
          const created = new Date(i.createdAt);
          const now = new Date();
          return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
        }).length,
        deviceUtilization: newStats.devices.total > 0 
          ? Math.round((newStats.devices.active / newStats.devices.total) * 100) 
          : 0,
        userActivity: Math.round(Math.random() * 15 + 85)
      };
      
      setSystemInsights(insights);

    } catch (err) {
      console.error('Error fetching admin dashboard data:', err);
      setError(err.message || 'Failed to fetch dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchAdminDashboardData(true);
  };

  const handleInstitutionClick = (institutionId) => {
    navigate(`/cp/institution/${institutionId}`);
  };

  const getInstitutionStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        flexDirection: 'column',
        gap: 2,
        bgcolor: 'var(--bg-secondary)'
      }}>
        <CircularProgress size={32} sx={{ color: 'var(--primary-color)' }} />
        <Typography variant="body2" sx={{ color: 'var(--text-primary)', fontSize: '0.875rem' }}>
          Loading dashboard...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, bgcolor: 'var(--bg-secondary)', minHeight: '90vh' }}>
      <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '2rem' }}>
              Welcome, Admin 👋
            </Typography>
            <IconButton
              onClick={handleRefresh}
              disabled={refreshing}
              sx={{
                bgcolor: 'var(--bg-primary)',
                border: '1px solid',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)',
                '&:hover': { bgcolor: 'var(--hover-bg)' }
              }}
            >
              <RefreshIcon
                sx={{
                  fontSize: 18,
                  color: 'var(--text-primary)',
                  animation: refreshing ? 'spin 1s linear infinite' : 'none',
                  '@keyframes spin': {
                    '0%': { transform: 'rotate(0deg)' },
                    '100%': { transform: 'rotate(360deg)' }
                  }
                }}
              />
            </IconButton>
          </Box>
          <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.5 }}>
            Monitor your system health and manage all institutions from this central dashboard.
          </Typography>
        </Box>

        {error && (
          <Paper sx={{ p: 2, mb: 3, bgcolor: 'var(--card-bg)', border: '1px solid', borderColor: 'var(--border-color)' }}>
            <Typography sx={{ color: customTheme.colors.error, fontSize: '0.875rem' }}>{error}</Typography>
          </Paper>
        )}

        {/* Stats Overview */}
        <Grid container spacing={1} sx={{ mb: 1 }}>
          <Grid item xs={6} md={3}>
            <Card elevation={0} sx={{ bgcolor: 'var(--card-bg)', border: '1px solid', borderColor: 'var(--border-color)', cursor: 'pointer', '&:hover': { boxShadow: 'var(--shadow-md)' } }} onClick={() => navigate('/cp/institution')}>
              <CardContent sx={{ p: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: alpha('#9c27b0', 0.2), width: 48, height: 48 }}>
                    <BusinessIcon sx={{ color: '#9c27b0', fontSize: 24 }} />
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: 'var(--text-primary)', mb: 0.5 }}>
                      {adminStats.institutions.total}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                      Total Institutions
                    </Typography>

                  </Box>
                  <ChevronRightIcon sx={{ color: 'var(--text-secondary)' }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={6} md={3}>
            <Card elevation={0} sx={{ bgcolor: customTheme.colors.background, border: '1px solid', borderColor: customTheme.darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)', cursor: 'pointer', '&:hover': { boxShadow: customTheme.darkMode ? '0 4px 6px rgba(0,0,0,0.3)' : '0 4px 6px rgba(0,0,0,0.1)' } }} onClick={() => navigate('/cp/devices')}>
              <CardContent sx={{ p: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: alpha('#2196f3', customTheme.darkMode ? 0.2 : 0.1), width: 48, height: 48 }}>
                    <DevicesIcon sx={{ color: '#2196f3', fontSize: 24 }} />
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: customTheme.colors.text, mb: 0.5 }}>
                      {adminStats.devices.total}
                    </Typography>
                    <Typography variant="body2" sx={{ color: customTheme.colors.textSecondary, fontSize: '0.875rem' }}>
                      System Devices
                    </Typography>
                  </Box>
                  <ChevronRightIcon sx={{ color: customTheme.colors.textSecondary }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={6} md={3}>
            <Card elevation={0} sx={{ bgcolor: customTheme.colors.background, border: '1px solid', borderColor: customTheme.darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)', cursor: 'pointer', '&:hover': { boxShadow: customTheme.darkMode ? '0 4px 6px rgba(0,0,0,0.3)' : '0 4px 6px rgba(0,0,0,0.1)' } }} onClick={() => navigate('/cp/patients')}>
              <CardContent sx={{ p: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: alpha('#4caf50', customTheme.darkMode ? 0.2 : 0.1), width: 48, height: 48 }}>
                    <PeopleIcon sx={{ color: '#4caf50', fontSize: 24 }} />
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: customTheme.colors.text, mb: 0.5 }}>
                      {adminStats.patients.total}
                    </Typography>
                    <Typography variant="body2" sx={{ color: customTheme.colors.textSecondary, fontSize: '0.875rem' }}>
                      Total Patients
                    </Typography>
                  </Box>
                  <ChevronRightIcon sx={{ color: customTheme.colors.textSecondary }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={6} md={3}>
            <Card elevation={0} sx={{ bgcolor: customTheme.colors.background, border: '1px solid', borderColor: customTheme.darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)', cursor: 'pointer', '&:hover': { boxShadow: customTheme.darkMode ? '0 4px 6px rgba(0,0,0,0.3)' : '0 4px 6px rgba(0,0,0,0.1)' } }} onClick={() => navigate('/cp/users')}>
              <CardContent sx={{ p: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: alpha('#ff9800', customTheme.darkMode ? 0.2 : 0.1), width: 48, height: 48 }}>
                    <UsersIcon sx={{ color: '#ff9800', fontSize: 24 }} />
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: customTheme.colors.text, mb: 0.5 }}>
                      {adminStats.users.total}
                    </Typography>
                    <Typography variant="body2" sx={{ color: customTheme.colors.textSecondary, fontSize: '0.875rem' }}>
                      System Users
                    </Typography>
                  </Box>
                  <ChevronRightIcon sx={{ color: customTheme.colors.textSecondary }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Grid container spacing={1}>
          {/* Recent Activity */}
          <Grid item xs={12} lg={6}>
            <Card elevation={0} sx={{ bgcolor: customTheme.colors.background, border: '1px solid', borderColor: customTheme.darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)', height: '100%' }}>
              <CardContent sx={{ p: 2, pb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.125rem', color: customTheme.colors.text }}>
                    Recent Activity
                  </Typography>
                  <Button
                    size="small"
                    endIcon={<ChevronRightIcon sx={{ fontSize: 14 }} />}
                    sx={{ fontSize: '0.75rem' }}
                    onClick={() => navigate('/cp/devices')}
                    variant='contained'
                  >
                    View All
                  </Button>
                </Box>
                
                <List dense sx={{ py: 0 }}>
                  {recentDevices.slice(0, 5).map((device, index) => (
                    <ListItem key={device._id} sx={{ px: 0, py: 1 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ width: 52, height: 52, bgcolor: alpha('#2196f3', customTheme.darkMode ? 0.3 : 0.2) }}>
                          <DevicesIcon sx={{ fontSize: 22, color: '#2196f3' }} />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 800, color: customTheme.colors.text }}>
                            {device.name}
                          </Typography>
                        }
                        secondary={
                          <Typography variant="caption" sx={{ fontSize: '0.75rem', color: customTheme.colors.textSecondary }}>
                            Created • {new Date(device.createdAt).toLocaleDateString()}
                          </Typography>
                        }
                      />
                      <Chip
                        label={device.status}
                        size="small"
                        color={device.status === 'active' ? 'success' : 'warning'}
                        sx={{ fontSize: '0.7rem', height: 20, fontWeight: 800, ml: 1 }}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Institutions List */}
          <Grid item xs={12} lg={6}>
            <Card elevation={0} sx={{ bgcolor: customTheme.colors.background, border: '1px solid', borderColor: customTheme.darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)', height: '100%' }}>
              <CardContent sx={{ p: 2, pb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.125rem', color: customTheme.colors.text }}>
                    Institutions
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button 
                      size="small" 
                      startIcon={<AddIcon sx={{ fontSize: 14 }} />}
                      variant="contained"
                      sx={{ 
                        fontSize: '0.75rem', 
                        bgcolor: '#9c27b0',
                        '&:hover': { bgcolor: '#7b1fa2' }
                      }}
                      onClick={() => navigate('/cp/institutions/create')}
                    >
                      Add New
                    </Button>
                    <Button 
                      size="small" 
                      endIcon={<ChevronRightIcon sx={{ fontSize: 14 }} />}
                      sx={{ fontSize: '0.75rem' }}
                      onClick={() => navigate('/cp/institution')}
                      variant='contained'
                    >
                      View All
                    </Button>
                  </Box>
                </Box>
                
                <List dense sx={{ py: 0 }}>
                  {allInstitutions.slice(0, 5).map((institution, index) => (
                    <ListItem
                      key={institution._id}
                      sx={{
                        px: 0,
                        py: 1,
                        cursor: 'pointer',
                        borderRadius: 1,
                        '&:hover': { bgcolor: customTheme.darkMode ? 'rgba(156, 39, 176, 0.15)' : 'rgba(156, 39, 176, 0.04)' }
                      }}
                      onClick={() => handleInstitutionClick(institution._id)}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ width: 52, height: 52, bgcolor: alpha('#9c27b0', customTheme.darkMode ? 0.3 : 0.1) }}>
                          <BusinessIcon sx={{ fontSize: 22, color: '#9c27b0' }} />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 800, color: customTheme.colors.text }}>
                            {institution.name}
                          </Typography>
                        }
                        secondary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                            <Typography variant="caption" sx={{ fontSize: '0.75rem', color: customTheme.colors.textSecondary }}>
                              {institution.type}
                            </Typography>
                            {institution.address && (
                              <>
                                <Typography variant="caption" sx={{ color: customTheme.colors.textSecondary }}>•</Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  <LocationIcon sx={{ fontSize: 10, color: customTheme.colors.textSecondary, fontWeight: 800 }} />
                                  <Typography variant="caption" sx={{ fontSize: '0.75rem', color: customTheme.colors.textSecondary, fontWeight: 800 }}>
                                    {institution.address.split(',')[0]}
                                  </Typography>
                                </Box>
                              </>
                            )}
                          </Box>
                        }
                      />
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5 }}>
                        <Chip
                          label={institution.status || 'active'}
                          size="small"
                          color={getInstitutionStatusColor(institution.status)}
                          sx={{ fontSize: '0.7rem', height: 20, fontWeight: 800, textTransform: 'capitalize' }}
                        />
                        {(institution.usersCount || institution.devicesCount) && (
                          <Typography variant="caption" sx={{ fontSize: '0.7rem', color: customTheme.darkMode ? '#86efac' : '#16a34a', fontWeight: 800, textTransform: 'capitalize' }}>
                            {institution.usersCount || 0} users • {institution.devicesCount || 0} devices
                          </Typography>
                        )}
                      </Box>
                    </ListItem>
                  ))}
                  
                  {allInstitutions.length === 0 && (
                    <ListItem sx={{ px: 0, py: 2, textAlign: 'center', flexDirection: 'column' }}>
                      <Typography variant="body2" sx={{ color: customTheme.colors.textSecondary, fontSize: '0.875rem', mb: 1 }}>
                        No institutions found
                      </Typography>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<AddIcon sx={{ fontSize: 14 }} />}
                        onClick={() => navigate('/cp/institutions/create')}
                        sx={{ fontSize: '0.75rem' }}
                      >
                        Create First Institution
                      </Button>
                    </ListItem>
                  )}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Bottom Action Cards */}
        <Grid container spacing={1} sx={{ mt: 1 }}>
          <Grid item xs={12} md={4}>
            <Card elevation={0} sx={{ bgcolor: customTheme.colors.background, border: '1px solid', borderColor: customTheme.darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)', textAlign: 'center', p: 1 }}>
              <Avatar sx={{ bgcolor: alpha('#2196f3', customTheme.darkMode ? 0.3 : 0.1), width: 48, height: 48, mx: 'auto', mb: 2 }}>
                <UsersIcon sx={{ color: '#2196f3', fontSize: 24 }} />
              </Avatar>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, fontSize: '1rem', color: customTheme.colors.text }}>
                Manage Team Members
              </Typography>
              <Typography variant="body2" sx={{ color: customTheme.colors.textSecondary, mb: 2, fontSize: '0.875rem' }}>
                Invite users and manage permissions across institutions.
              </Typography>
              <Button
                variant="contained"
                size="small"
                onClick={() => navigate('/cp/users')}
                sx={{ bgcolor: '#2196f3', fontSize: '0.875rem' }}
              >
                Manage Users
              </Button>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card elevation={0} sx={{ bgcolor: customTheme.colors.background, border: '1px solid', borderColor: customTheme.darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)', textAlign: 'center', p: 1 }}>
              <Avatar sx={{ bgcolor: alpha('#ff9800', customTheme.darkMode ? 0.3 : 0.1), width: 48, height: 48, mx: 'auto', mb: 2 }}>
                <AnalyticsIcon sx={{ color: '#ff9800', fontSize: 24 }} />
              </Avatar>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, fontSize: '1rem', color: customTheme.colors.text }}>
                System Analytics
              </Typography>
              <Typography variant="body2" sx={{ color: customTheme.colors.textSecondary, mb: 2, fontSize: '0.875rem' }}>
                In-depth analytics and reports for system performance.
              </Typography>
              <Button
                variant="outlined"
                size="small"
                onClick={() => navigate('/cp/analytics')}
                sx={{ borderColor: '#ff9800', color: '#ff9800', fontSize: '0.875rem' }}
              >
                View Analytics
              </Button>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card elevation={0} sx={{ bgcolor: customTheme.colors.background, border: '1px solid', borderColor: customTheme.darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)', textAlign: 'center', p: 1 }}>
              <Avatar sx={{ bgcolor: alpha('#9c27b0', customTheme.darkMode ? 0.3 : 0.1), width: 48, height: 48, mx: 'auto', mb: 2 }}>
                <SettingsIcon sx={{ color: '#9c27b0', fontSize: 24 }} />
              </Avatar>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, fontSize: '1rem', color: customTheme.colors.text }}>
                System Configuration
              </Typography>
              <Typography variant="body2" sx={{ color: customTheme.colors.textSecondary, mb: 2, fontSize: '0.875rem' }}>
                Configure system settings, security & integrations.
              </Typography>
              <Button
                variant="outlined"
                size="small"
                onClick={() => navigate('/cp/settings')}
                sx={{ borderColor: '#9c27b0', color: '#9c27b0', fontSize: '0.875rem' }}
              >
                Settings
              </Button>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default AdminDashboard;