// src/Pages/assistive/Settings.jsx
import React, { useState, useEffect, useContext } from 'react';
import {
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  Divider,
  Grid,
  Avatar,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Alert,
  CircularProgress,
  Container,
  IconButton,
  Fade,
  Grow,
  Zoom,
  Tooltip,
  Chip
} from '@mui/material';
import {
  Person as PersonIcon,
  Business as BusinessIcon,
  Settings as SettingsIcon,
  Save as SaveIcon,
  UploadFile as UploadFileIcon,
  LightMode as LightModeIcon,
  DarkMode as DarkModeIcon,
  Translate as TranslateIcon,
  ArrowForward as ArrowForwardIcon
} from '@mui/icons-material';
import { AuthContext } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import InstitutionService from '../../services/institution.service';

// Helper function for translations
const getTranslation = (key) => {
  const translations = {
    'settings.title': 'Settings',
    'settings.profile': 'Profile',
    'settings.institution': 'Institution',
    'settings.appSettings': 'App Settings',
    'settings.personalInfo': 'Personal Information',
    'settings.changePassword': 'Change Password',
    'settings.currentPassword': 'Current Password',
    'settings.newPassword': 'New Password',
    'settings.confirmPassword': 'Confirm Password',
    'settings.institutionDetails': 'Institution Details',
    'settings.uploadLogo': 'Upload Logo',
    'settings.institutionName': 'Institution Name',
    'settings.address': 'Address',
    'settings.street': 'Street',
    'settings.city': 'City',
    'settings.state': 'State/Province',
    'settings.zipCode': 'Zip/Postal Code',
    'settings.country': 'Country',
    'settings.contactInfo': 'Contact Information',
    'settings.email': 'Email',
    'settings.phone': 'Phone',
    'settings.website': 'Website',
    'settings.appearance': 'Appearance',
    'settings.darkMode': 'Dark Mode',
    'settings.language': 'Language',
    'settings.preferences': 'Preferences',
    'settings.enableNotifications': 'Enable Notifications',
    'settings.autoSaveData': 'Auto-save Data',
    'settings.profileSaved': 'Profile saved successfully',
    'settings.institutionSaved': 'Institution saved successfully',
    'settings.settingsSaved': 'Settings saved successfully',
    'settings.saveFailed': 'Failed to save changes',
    'common.firstName': 'First Name',
    'common.lastName': 'Last Name',
    'common.email': 'Email',
    'common.save': 'Save'
  };
  return translations[key] || key;
};

const Settings = () => {
  // Use our simple translation function
  const t = getTranslation;

  // Get authentication context
  const { currentUser, hasRole } = useContext(AuthContext);

  // Get theme context
  const customTheme = useTheme();
  const { darkMode } = customTheme; // Destructure for easier access

  // Animation state
  const [animateIn, setAnimateIn] = useState(false);


  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Profile state
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Institution state (for admins) - ensure address and contactInfo are always objects
  const [institution, setInstitution] = useState({
    name: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    },
    contactInfo: {
      email: '',
      phone: '',
      website: ''
    },
    logo: null
  });

  // Application settings state
  const [appSettings, setAppSettings] = useState({
    darkMode: customTheme.darkMode,
    language: customTheme.language,
    notifications: true,
    dataAutoSave: true
  });

  // File input ref
  const fileInputRef = React.useRef();

  useEffect(() => {
    // Initialize app settings from custom theme
    setAppSettings(prev => ({
      ...prev,
      darkMode: customTheme.darkMode,
      language: customTheme.language
    }));

    // Initialize profile from current user
    if (currentUser) {
      setProfile(prev => ({
        ...prev,
        firstName: currentUser.firstName || '',
        lastName: currentUser.lastName || '',
        email: currentUser.email || ''
      }));
    }

    // Load institution details for admins
    if (hasRole && hasRole('admin')) {
      loadInstitutionProfile();
    }

    // Trigger animations after component mounts
    setAnimateIn(true);
  }, [currentUser, customTheme.darkMode, customTheme.language, hasRole]);

  const loadInstitutionProfile = async () => {
    try {
      setLoading(true);
      const response = await InstitutionService.getInstitutionProfile();

      if (response && response.data) {
        // Ensure the nested objects exist
        const institutionData = {
          ...response.data,
          address: response.data.address || {
            street: '',
            city: '',
            state: '',
            zipCode: '',
            country: ''
          },
          contactInfo: response.data.contactInfo || {
            email: '',
            phone: '',
            website: ''
          }
        };
        setInstitution(institutionData);
      }
    } catch (err) {
      setError(err.message || 'Failed to load institution profile');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    // Clear messages when switching tabs
    setError(null);
    setSuccess(null);
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleInstitutionChange = (e) => {
    const { name, value } = e.target;

    // Handle nested objects (address, contactInfo)
    if (name.includes('.')) {
      const [parent, child] = name.split('.');

      // Ensure the parent object exists
      setInstitution(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent] || {}),
          [child]: value
        }
      }));
    } else {
      setInstitution(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleAppSettingsChange = (e) => {
    const { name, value, checked } = e.target;
    const newValue = e.target.type === 'checkbox' ? checked : value;

    setAppSettings(prev => ({
      ...prev,
      [name]: newValue
    }));

    // Apply changes immediately for theme and language
    if (name === 'darkMode') {
      customTheme.toggleDarkMode(newValue);
    } else if (name === 'language') {
      customTheme.changeLanguage(value);
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Preview the logo
      const reader = new FileReader();
      reader.onload = () => {
        setInstitution(prev => ({
          ...prev,
          logo: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // TODO: Implement API call to save profile
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      setSuccess(t('settings.profileSaved'));
    } catch (err) {
      setError(err.message || t('settings.saveFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveInstitution = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await InstitutionService.updateInstitutionProfile({
        name: institution.name,
        address: institution.address || {},
        contactInfo: institution.contactInfo || {}
      });

      if (response && response.data) {
        // Ensure the nested objects exist
        const institutionData = {
          ...response.data,
          address: response.data.address || {
            street: '',
            city: '',
            state: '',
            zipCode: '',
            country: ''
          },
          contactInfo: response.data.contactInfo || {
            email: '',
            phone: '',
            website: ''
          }
        };
        setInstitution(institutionData);
      }

      setSuccess(t('settings.institutionSaved'));
    } catch (err) {
      setError(err.message || t('settings.saveFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAppSettings = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // TODO: Implement API call to save app settings if needed
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      setSuccess(t('settings.settingsSaved'));
    } catch (err) {
      setError(err.message || t('settings.saveFailed'));
    } finally {
      setLoading(false);
    }
  };

  const renderProfileTab = () => (
    <Box sx={{ p: 3 }}>
      <Grow in={animateIn} timeout={1000} style={{ transformOrigin: '0 0 0' }}>
        <Box>
          <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
            {t('settings.personalInfo')}
          </Typography>

          <Paper sx={{ p: 3, mb: 4, bgcolor: 'var(--card-bg)', boxShadow: 'var(--shadow-md)' }}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={t('common.firstName')}
                  name="firstName"
                  value={profile.firstName}
                  onChange={handleProfileChange}
                  variant="outlined"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={t('common.lastName')}
                  name="lastName"
                  value={profile.lastName}
                  onChange={handleProfileChange}
                  variant="outlined"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label={t('common.email')}
                  name="email"
                  type="email"
                  value={profile.email}
                  onChange={handleProfileChange}
                  variant="outlined"
                />
              </Grid>
            </Grid>
          </Paper>
        </Box>
      </Grow>

      <Grow in={animateIn} timeout={1200} style={{ transformOrigin: '0 0 0' }}>
        <Box>
          <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
            {t('settings.changePassword')}
          </Typography>

          <Paper sx={{ p: 3, mb: 4, bgcolor: 'var(--card-bg)', boxShadow: 'var(--shadow-md)' }}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label={t('settings.currentPassword')}
                  name="currentPassword"
                  type="password"
                  value={profile.currentPassword}
                  onChange={handleProfileChange}
                  variant="outlined"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={t('settings.newPassword')}
                  name="newPassword"
                  type="password"
                  value={profile.newPassword}
                  onChange={handleProfileChange}
                  variant="outlined"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={t('settings.confirmPassword')}
                  name="confirmPassword"
                  type="password"
                  value={profile.confirmPassword}
                  onChange={handleProfileChange}
                  variant="outlined"
                />
              </Grid>
            </Grid>

            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSaveProfile}
                disabled={loading}
                disableElevation
                sx={{
                  borderRadius: '50px',
                  fontWeight: 600
                }}
              >
                {loading ? <CircularProgress size={24} /> : t('common.save')}
              </Button>
            </Box>
          </Paper>
        </Box>
      </Grow>
    </Box>
  );

  const renderInstitutionTab = () => {
    // Ensure address and contactInfo are objects to prevent null errors
    const address = institution.address || {};
    const contactInfo = institution.contactInfo || {};

    return (
      <Box sx={{ p: 3 }}>
        <Fade in={animateIn} timeout={1000}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Chip color="secondary" label="Admin Access" size="small" sx={{ mr: 2 }} />
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                {t('settings.institutionDetails')}
              </Typography>
            </Box>

            <Paper sx={{ p: 3, mb: 4, bgcolor: 'var(--card-bg)', boxShadow: 'var(--shadow-md)' }}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={4} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <Avatar
                    src={institution.logo}
                    alt={institution.name}
                    sx={{ width: 120, height: 120, mb: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Button
                    variant="outlined"
                    startIcon={<UploadFileIcon />}
                    onClick={() => fileInputRef.current.click()}
                    sx={{ borderRadius: '50px' }}
                  >
                    {t('settings.uploadLogo')}
                  </Button>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    ref={fileInputRef}
                    onChange={handleLogoUpload}
                  />
                </Grid>

                <Grid item xs={12} md={8}>
                  <TextField
                    fullWidth
                    label={t('settings.institutionName')}
                    name="name"
                    value={institution.name || ''}
                    onChange={handleInstitutionChange}
                    margin="normal"
                    variant="outlined"
                  />

                  <Typography variant="subtitle1" sx={{ mt: 3, mb: 1, fontWeight: 600, color: 'primary.main' }}>
                    {t('settings.address')}
                  </Typography>

                  <TextField
                    fullWidth
                    label={t('settings.street')}
                    name="address.street"
                    value={address.street || ''}
                    onChange={handleInstitutionChange}
                    margin="normal"
                    variant="outlined"
                  />

                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label={t('settings.city')}
                        name="address.city"
                        value={address.city || ''}
                        onChange={handleInstitutionChange}
                        margin="normal"
                        variant="outlined"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label={t('settings.state')}
                        name="address.state"
                        value={address.state || ''}
                        onChange={handleInstitutionChange}
                        margin="normal"
                        variant="outlined"
                      />
                    </Grid>
                  </Grid>

                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label={t('settings.zipCode')}
                        name="address.zipCode"
                        value={address.zipCode || ''}
                        onChange={handleInstitutionChange}
                        margin="normal"
                        variant="outlined"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label={t('settings.country')}
                        name="address.country"
                        value={address.country || ''}
                        onChange={handleInstitutionChange}
                        margin="normal"
                        variant="outlined"
                      />
                    </Grid>
                  </Grid>

                  <Typography variant="subtitle1" sx={{ mt: 3, mb: 1, fontWeight: 600, color: 'primary.main' }}>
                    {t('settings.contactInfo')}
                  </Typography>

                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label={t('settings.email')}
                        name="contactInfo.email"
                        type="email"
                        value={contactInfo.email || ''}
                        onChange={handleInstitutionChange}
                        margin="normal"
                        variant="outlined"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label={t('settings.phone')}
                        name="contactInfo.phone"
                        value={contactInfo.phone || ''}
                        onChange={handleInstitutionChange}
                        margin="normal"
                        variant="outlined"
                      />
                    </Grid>
                  </Grid>

                  <TextField
                    fullWidth
                    label={t('settings.website')}
                    name="contactInfo.website"
                    value={contactInfo.website || ''}
                    onChange={handleInstitutionChange}
                    margin="normal"
                    variant="outlined"
                  />
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                      variant="contained"
                      startIcon={<SaveIcon />}
                      onClick={handleSaveInstitution}
                      disabled={loading}
                      disableElevation
                      sx={{
                        borderRadius: '50px',
                        fontWeight: 600
                      }}
                    >
                      {loading ? <CircularProgress size={24} /> : t('common.save')}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          </Box>
        </Fade>
      </Box>
    );
  };

  const renderAppSettingsTab = () => (
    <Box sx={{ p: 3 }}>
      <Zoom in={animateIn} timeout={1200}>
        <Box>
          <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
            {t('settings.appearance')}
          </Typography>

          <Paper sx={{ p: 3, mb: 4, bgcolor: 'var(--card-bg)', boxShadow: 'var(--shadow-md)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <LightModeIcon sx={{ fontSize: 20, color: darkMode ? 'var(--text-disabled)' : '#ffa726', mr: 1 }} />
              <FormControlLabel
                control={
                  <Switch
                    checked={appSettings.darkMode}
                    onChange={handleAppSettingsChange}
                    name="darkMode"
                  />
                }
                label={t('settings.darkMode')}
              />
              <DarkModeIcon sx={{ fontSize: 20, color: darkMode ? '#42a5f5' : 'var(--text-disabled)', ml: 1 }} />
            </Box>

            <FormControl fullWidth variant="outlined" sx={{ mb: 2 }}>
              <InputLabel id="language-select-label">{t('settings.language')}</InputLabel>
              <Select
                labelId="language-select-label"
                value={appSettings.language}
                label={t('settings.language')}
                name="language"
                onChange={handleAppSettingsChange}
                startAdornment={<TranslateIcon sx={{ mr: 1, ml: -0.5 }} />}
              >
                <MenuItem value="en">English</MenuItem>
                <MenuItem value="es">Español</MenuItem>
                <MenuItem value="fr">Français</MenuItem>
                <MenuItem value="de">Deutsch</MenuItem>
                <MenuItem value="it">Italiano</MenuItem>
                <MenuItem value="pt">Português</MenuItem>
                <MenuItem value="ja">日本語</MenuItem>
                <MenuItem value="zh">中文</MenuItem>
              </Select>
            </FormControl>
          </Paper>
        </Box>
      </Zoom>

      <Zoom in={animateIn} timeout={1400}>
        <Box>
          <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
            {t('settings.preferences')}
          </Typography>

          <Paper sx={{ p: 3, mb: 4, bgcolor: 'var(--card-bg)', boxShadow: 'var(--shadow-md)' }}>
            <FormControlLabel
              control={
                <Switch
                  checked={appSettings.notifications}
                  onChange={handleAppSettingsChange}
                  name="notifications"
                  color="primary"
                />
              }
              label={t('settings.enableNotifications')}
              sx={{ mb: 2, display: 'block' }}
            />

            <FormControlLabel
              control={
                <Switch
                  checked={appSettings.dataAutoSave}
                  onChange={handleAppSettingsChange}
                  name="dataAutoSave"
                  color="primary"
                />
              }
              label={t('settings.autoSaveData')}
              sx={{ mb: 2, display: 'block' }}
            />

            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSaveAppSettings}
                disabled={loading}
                disableElevation
                sx={{
                  borderRadius: '50px',
                  fontWeight: 600
                }}
              >
                {loading ? <CircularProgress size={24} /> : t('common.save')}
              </Button>
            </Box>
          </Paper>
        </Box>
      </Zoom>
    </Box>
  );

  return (
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'var(--bg-secondary)' }}>
        <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 }, flexGrow: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
            <Fade in={animateIn} timeout={800}>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  color: 'var(--text-primary)'
                }}
              >
                {t('settings.title')}
              </Typography>
            </Fade>

            <Box sx={{ display: 'flex', alignItems: 'center' }}>
            
            </Box>
          </Box>

          {/* Success or error alerts */}
          {(error || success) && (
            <Fade in={true}>
              <Alert
                severity={error ? "error" : "success"}
                sx={{
                  mb: 3,
                  borderRadius: 2,
                  bgcolor: 'var(--card-bg)',
                  boxShadow: 'var(--shadow-md)'
                }}
                onClose={() => error ? setError(null) : setSuccess(null)}
              >
                {error || success}
              </Alert>
            </Fade>
          )}

          {/* Settings Tabs Container */}
          <Paper
            sx={{
              width: '100%',
              borderRadius: 2,
              overflow: 'hidden',
              bgcolor: 'var(--card-bg)',
              boxShadow: 'var(--shadow-md)'
            }}
          >
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              indicatorColor="primary"
              textColor="primary"
              variant="fullWidth"
              sx={{
                bgcolor: 'var(--bg-tertiary)',
                '& .MuiTab-root': { py: 2 }
              }}
            >
              <Tab
                icon={<PersonIcon />}
                label={t('settings.profile')}
                sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 1 }}
              />

              {hasRole && hasRole('admin') && (
                <Tab
                  icon={<BusinessIcon />}
                  label={t('settings.institution')}
                  sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 1 }}
                />
              )}

              <Tab
                icon={<SettingsIcon />}
                label={t('settings.appSettings')}
                sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 1 }}
              />
            </Tabs>

            <Divider />

            {tabValue === 0 && renderProfileTab()}
            {tabValue === 1 && hasRole && hasRole('admin') && renderInstitutionTab()}
            {tabValue === (hasRole && hasRole('admin') ? 2 : 1) && renderAppSettingsTab()}
          </Paper>
        </Container>

        {/* Minimal Footer */}
        <Box
          component="footer"
          sx={{
            py: 3,
            textAlign: 'center',
            borderTop: '1px solid',
            borderColor: 'var(--border-color)',
            mt: 'auto'
          }}
        >
          <Container maxWidth="lg">
            <Typography variant="body2" color="text.secondary">
              © 2025 IATE. All rights reserved.
            </Typography>
          </Container>
        </Box>
      </Box>
  );
};

export default Settings;