// src/Pages/assistive/Users/UserProfile.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  CircularProgress,
  Chip,
  Card,
  CardContent,
  Divider,
  Avatar
} from '@mui/material';
import {
  KeyboardReturn as BackIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Work as WorkIcon,
  Business as BusinessIcon,
  CalendarToday as CalendarIcon
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import UserService from '../../../services/user.service';
import { IconButton } from '@mui/material';

const UserProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch user data
  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const response = await UserService.getUserById(id);
        // Handle nested data structure: response.data.data or response.data
        const userData = response.data.data || response.data;
        console.log('Fetched user data:', userData);
        setUser(userData);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching user:', err);
        setError(err.message || 'Failed to fetch user profile');
        setLoading(false);
      }
    };

    fetchUser();
  }, [id]);

  // Get role color
  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return 'error';
      case 'institution':
        return 'info';
      case 'staff':
        return 'success';
      case 'user':
        return 'warning';
      default:
        return 'default';
    }
  };

  // Get initials for avatar
  const getInitials = (user) => {
    if (!user || !user.name) return 'U';
    const nameParts = user.name.split(' ');
    if (nameParts.length >= 2) {
      return `${nameParts[0].charAt(0)}${nameParts[1].charAt(0)}`.toUpperCase();
    }
    return user.name.charAt(0).toUpperCase();
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error || !user) {
    return (
      <Box py={3}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" color="error">
            {error || 'User not found'}
          </Typography>
        </Paper>
      </Box>
    );
  }

  return (
    <Box py={3}>
      {/* Header */}
      <Box display="flex" alignItems="center" mb={3}>
        <IconButton onClick={() => navigate(-1)} size="small" sx={{ mr: 1 }} title="Go back">
          <BackIcon />
        </IconButton>
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          User Profile
        </Typography>
      </Box>

      {/* Profile Card */}
      <Card elevation={2} sx={{ mb: 3 }}>
        <CardContent sx={{ p: 4 }}>
          {/* User Header with Avatar */}
          <Box display="flex" alignItems="center" mb={4}>
            <Avatar
              sx={{
                width: 80,
                height: 80,
                bgcolor: 'primary.main',
                fontSize: '2rem',
                mr: 3
              }}
            >
              {getInitials(user)}
            </Avatar>
            <Box flex={1}>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                {user.name || 'N/A'}
              </Typography>
              <Box display="flex" alignItems="center" gap={2}>
                <Chip
                  label={user.role || 'User'}
                  size="small"
                  color={getRoleColor(user.role)}
                  sx={{
                    textTransform: 'capitalize',
                    fontWeight: 600,
                    color: 'white'
                  }}
                />
              </Box>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* User Details Grid */}
          <Grid container spacing={3}>
            {/* Email */}
            <Grid item xs={12} md={6}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <EmailIcon color="action" fontSize="small" />
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Email Address
                </Typography>
              </Box>
              <Typography variant="body1" sx={{ fontWeight: 500, pl: 3.5 }}>
                {user.email || 'N/A'}
              </Typography>
            </Grid>

            {/* Role */}
            <Grid item xs={12} md={6}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <WorkIcon color="action" fontSize="small" />
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Role
                </Typography>
              </Box>
              <Typography variant="body1" sx={{ fontWeight: 500, pl: 3.5, textTransform: 'capitalize' }}>
                {user.role || 'N/A'}
              </Typography>
            </Grid>

            {/* Institution */}
            {user.institution && (
              <Grid item xs={12} md={6}>
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <BusinessIcon color="action" fontSize="small" />
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Institution
                  </Typography>
                </Box>
                <Typography variant="body1" sx={{ fontWeight: 500, pl: 3.5 }}>
                  {typeof user.institution === 'object' ? user.institution.name : user.institution}
                </Typography>
              </Grid>
            )}

            {/* Created Date */}
            {user.createdAt && (
              <Grid item xs={12} md={6}>
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <CalendarIcon color="action" fontSize="small" />
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Member Since
                  </Typography>
                </Box>
                <Typography variant="body1" sx={{ fontWeight: 500, pl: 3.5 }}>
                  {new Date(user.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </Typography>
              </Grid>
            )}

            {/* Name */}
            {user.name && (
              <Grid item xs={12} md={6}>
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <PersonIcon color="action" fontSize="small" />
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Full Name
                  </Typography>
                </Box>
                <Typography variant="body1" sx={{ fontWeight: 500, pl: 3.5 }}>
                  {user.name}
                </Typography>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default UserProfile;
