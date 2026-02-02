import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Chip,
  useTheme as useMuiTheme,
  useMediaQuery,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  Collections as CollectionsIcon,
  Assignment as WorksheetIcon,
  Style as ActivityCardIcon,
  People as UsersIcon,
  Settings as SettingsIcon,
  AccountCircle as AccountIcon,
  Logout as LogoutIcon,
  Notifications as NotificationsIcon,
  Add as AddIcon,
  MenuBook as MenuBookIcon,
  LocalHospital as TherapyIcon
} from '@mui/icons-material';
import { useFlashcardAuth } from '../contexts/FlashcardAuthContext';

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
  secondary: '#4299E1',
  tertiary: '#ED8936',
};

// Mobile-first drawer width configuration
const drawerWidth = {
  xs: '85vw',  // 85% of viewport width on mobile
  sm: 280,      // Fixed 280px on tablet and up
  md: 280,
};

const FlashcardLayout = ({children}) => {

  const navigate = useNavigate();
  const location = useLocation();
  const muiTheme = useMuiTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));
  const isSmallMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));
  const { user, logout, isLoading } = useFlashcardAuth();
  
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    try {
      await logout(() => {
        navigate('/flashcard/login');
      });
    } catch (error) {
      console.error('Logout error:', error);
      navigate('/flashcard/login');
    }
    handleProfileMenuClose();
  };

  // Get user initials for avatar
  const getUserInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');
  };

  // Get role-based avatar color using theme colors
  const getRoleColor = (role) => {
    switch (role?.toLowerCase()) {
      case 'admin':
        return colors.error;
      case 'teacher':
        return colors.primary;
      case 'student':
        return colors.success;
      case 'parent':
        return colors.warning;
      default:
        return colors.primaryLight;
    }
  };

  // Check if user has permission for a specific action
  const hasPermission = (permission) => {
    if (!user || !user.permissions) return false;
    return user.permissions[permission] === true;
  };

  // Define menu items with permission checks - using theme colors
  const getAllMenuItems = () => [
    {
      text: 'Dashboard',
      icon: <DashboardIcon />,
      path: '/flashcard/dashboard',
      color: colors.primary,
      show: true
    },
    {
      text: 'Collections',
      icon: <CollectionsIcon />,
      path: '/flashcard/collections',
      color: colors.primaryLight,
      show: hasPermission('canView') || hasPermission('canDownload') || user?.role === 'teacher' || user?.role === 'admin'
    },
    {
      text: 'Worksheet Generator',
      icon: <WorksheetIcon />,
      path: '/flashcard/worksheets',
      color: colors.secondary || colors.primary,
      show: hasPermission('canView') || hasPermission('canUpload') || hasPermission('canEdit') || user?.role === 'teacher' || user?.role === 'admin'
    },
    {
      text: 'Activity Cards',
      icon: <ActivityCardIcon />,
      path: '/flashcard/activity-cards',
      color: colors.success,
      show: hasPermission('canView') || hasPermission('canDownload') || user?.role === 'teacher' || user?.role === 'admin'
    },
        {
      text: 'Story Books',
      icon: <MenuBookIcon />,
      path: '/flashcard/storybooks',
      color: colors.success,
      show: hasPermission('canView') || hasPermission('canDownload') || user?.role === 'teacher' || user?.role === 'admin'
    },
    {
      text: 'Work Plan',
      icon: <TherapyIcon />,
      path: '/flashcard/therapies',
      color: colors.tertiary || '#ED8936',
      show: hasPermission('canView') || hasPermission('canUpload') || user?.role === 'teacher' || user?.role === 'admin'
    },
    {
      text: 'Users',
      icon: <UsersIcon />,
      path: '/flashcard/users',
      color: colors.warning,
      show: hasPermission('canManageUsers') || user?.role === 'admin'
    },
    {
      text: 'Settings',
      icon: <SettingsIcon />,
      path: '/flashcard/settings',
      color: colors.primaryDark,
      show: true
    },
  ];

  const menuItems = getAllMenuItems().filter(item => item.show);

  // Show loading state while user data is being fetched
  if (isLoading) {
    return (
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          px: 2,
        }}
      >
        <CircularProgress sx={{ color: colors.primary }} />
      </Box>
    );
  }

  // Show error if no user data available
  if (!user) {
    return (
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Alert 
          severity="error"
          sx={{
            '& .MuiAlert-message': {
              fontSize: { xs: '0.875rem', sm: '1rem' },
            }
          }}
        >
          Unable to load user information. Please try logging in again.
        </Alert>
      </Box>
    );
  }

  const DrawerContent = () => (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Logo Section - Responsive with Theme Colors */}
      <Box
        sx={{
          p: { xs: 2, sm: 2.5, md: 3 },
          background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryLight} 100%)`,
          color: 'white',
        }}
      >
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            mb: { xs: 0.5, sm: 1 },
            fontSize: { xs: '1.25rem', sm: '1.5rem' },
          }}
        >
          IATE
        </Typography>
        <Typography
          variant="body2"
          sx={{
            opacity: 0.9,
            fontSize: { xs: '0.7rem', sm: '0.75rem' },
            lineHeight: 1.4,
          }}
        >
          Flashcard & Worksheet Platform
        </Typography>
        <Chip
          label={user.role ? `${user.role.charAt(0).toUpperCase()}${user.role.slice(1)}s` : "Users"}
          size="small"
          sx={{
            mt: { xs: 0.75, sm: 1 },
            bgcolor: 'rgba(255, 255, 255, 0.2)',
            color: 'white',
            fontSize: { xs: '0.65rem', sm: '0.7rem' },
            height: { xs: 20, sm: 24 },
          }}
        />
      </Box>

      {/* Navigation Menu - Theme Colors */}
      <Box sx={{ flex: 1, overflow: 'auto', pt: 1 }}>
        <List sx={{ px: { xs: 1.5, sm: 2 } }}>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => {
                    navigate(item.path);
                    if (isMobile) handleDrawerToggle();
                  }}
                  sx={{
                    borderRadius: { xs: 1.5, sm: 2 },
                    minHeight: { xs: 44, sm: 48 },
                    py: { xs: 1, sm: 1.5 },
                    bgcolor: isActive ? `${item.color}15` : 'transparent',
                    '&:hover': {
                      bgcolor: isActive ? `${item.color}20` : `${item.color}08`,
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      color: isActive ? item.color : colors.text,
                      opacity: isActive ? 1 : 0.6,
                      minWidth: { xs: 36, sm: 40 },
                      '& .MuiSvgIcon-root': {
                        fontSize: { xs: '1.25rem', sm: '1.5rem' },
                      }
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                      fontWeight: isActive ? 600 : 500,
                      color: isActive ? item.color : colors.text,
                      noWrap: isSmallMobile,
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* User Info - Theme Colors */}
      <Box sx={{ p: { xs: 1.5, sm: 2 }, borderTop: `1px solid ${colors.lightBg}` }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: { xs: 1.5, sm: 2 },
            p: { xs: 1.5, sm: 2 },
            borderRadius: { xs: 1.5, sm: 2 },
            bgcolor: colors.lightBg,
          }}
        >
          <Avatar
            sx={{
              bgcolor: getRoleColor(user.role),
              width: { xs: 32, sm: 36 },
              height: { xs: 32, sm: 36 },
              fontSize: { xs: '0.875rem', sm: '1rem' },
            }}
          >
            {getUserInitials(user.name)}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                color: colors.primaryDark,
                fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user.name || user.email || 'User'}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: colors.text,
                opacity: 0.6,
                fontSize: { xs: '0.7rem', sm: '0.75rem' },
              }}
            >
              {user.role ? `${user.role.charAt(0).toUpperCase()}${user.role.slice(1)}` : 'Active Session'}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box data-flashcard-section="true" sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* App Bar - Mobile First with Theme */}
      <AppBar
        position="fixed"
        sx={{
          width: { xs: '100%', md: `calc(100% - ${drawerWidth.md}px)` },
          ml: { md: `${drawerWidth.md}px` },
          bgcolor: colors.background,
          color: colors.text,
          boxShadow: { 
            xs: '0 1px 3px rgba(0,0,0,0.08)', 
            sm: '0 1px 3px rgba(0,0,0,0.1)' 
          },
          zIndex: muiTheme.zIndex.drawer + 1,
        }}
      >
        <Toolbar 
          sx={{
            minHeight: { xs: 56, sm: 64 },
            px: { xs: 1.5, sm: 2, md: 3 },
          }}
        >
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ 
              mr: { xs: 1, sm: 2 }, 
              display: { md: 'none' },
              p: { xs: 1, sm: 1.5 },
              color: colors.primary,
            }}
          >
            <MenuIcon sx={{ fontSize: { xs: '1.5rem', sm: '1.75rem' } }} />
          </IconButton>

          <Typography 
            variant="h6" 
            noWrap 
            component="div" 
            sx={{ 
              flexGrow: 1,
              fontSize: { xs: '1rem', sm: '1.125rem', md: '1.25rem' },
              fontWeight: { xs: 500, sm: 600 },
              color: colors.primaryDark,
            }}
          >
            {menuItems.find(item => item.path === location.pathname)?.text || 'IATE Platform'}
          </Typography>

          <IconButton
            size="large"
            aria-label="show notifications"
            color="inherit"
            sx={{ 
              mr: { xs: 0.5, sm: 1 },
              p: { xs: 1, sm: 1.25 },
              color: colors.text,
              '&:hover': {
                bgcolor: colors.lightBg,
              }
            }}
          >
            <NotificationsIcon sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }} />
          </IconButton>

          <IconButton
            size="large"
            edge="end"
            aria-label="account of current user"
            aria-controls="primary-search-account-menu"
            aria-haspopup="true"
            onClick={handleProfileMenuOpen}
            color="inherit"
            sx={{
              p: { xs: 0.5, sm: 1 },
            }}
          >
            <Avatar
              sx={{
                bgcolor: getRoleColor(user.role),
                width: { xs: 28, sm: 32 },
                height: { xs: 28, sm: 32 },
                fontSize: { xs: '0.75rem', sm: '0.875rem' }
              }}
            >
              {getUserInitials(user.name)}
            </Avatar>
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Profile Menu - Theme Colors */}
      <Menu
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        keepMounted
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        open={Boolean(anchorEl)}
        onClose={handleProfileMenuClose}
        sx={{
          '& .MuiPaper-root': {
            minWidth: { xs: 140, sm: 160 },
            mt: 1,
            borderRadius: 2,
            boxShadow: `0 4px 20px ${colors.primary}15`,
          },
          '& .MuiMenuItem-root': {
            fontSize: { xs: '0.875rem', sm: '1rem' },
            py: { xs: 1, sm: 1.25 },
            px: { xs: 1.5, sm: 2 },
            color: colors.text,
            '&:hover': {
              bgcolor: colors.lightBg,
            }
          },
          '& .MuiSvgIcon-root': {
            fontSize: { xs: '1.25rem', sm: '1.5rem' },
            color: colors.primary,
          }
        }}
      >
        <MenuItem 
          onClick={() => { 
            navigate('/flashcard/settings'); 
            handleProfileMenuClose(); 
          }}
        >
          <SettingsIcon sx={{ mr: { xs: 1.5, sm: 2 } }} />
          Settings
        </MenuItem>
        <Divider sx={{ borderColor: colors.lightBg }} />
        <MenuItem onClick={handleLogout}>
          <LogoutIcon sx={{ mr: { xs: 1.5, sm: 2 }, color: colors.error }} />
          <Typography sx={{ color: colors.error }}>Logout</Typography>
        </MenuItem>
      </Menu>

      {/* Drawer - Mobile First with Theme */}
      <Box
        component="nav"
        sx={{ 
          width: { 
            xs: 0, 
            md: drawerWidth.md 
          }, 
          flexShrink: { md: 0 } 
        }}
      >
        {/* Mobile drawer - Temporary */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth.xs,
              maxWidth: drawerWidth.sm,
            },
          }}
        >
          <DrawerContent />
        </Drawer>

        {/* Desktop drawer - Permanent */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth.md,
              borderRight: `1px solid ${colors.lightBg}`,
            },
          }}
          open
        >
          <DrawerContent />
        </Drawer>
      </Box>

      {/* Main Content - Mobile First with Theme */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { 
            xs: '100%', 
            md: `calc(100% - ${drawerWidth.md}px)` 
          },
          minHeight: '100vh',
          bgcolor: colors.lightBg,
        }}
      >
        {/* Toolbar spacer with responsive height */}
        <Toolbar sx={{ minHeight: { xs: 56, sm: 64 } }} />
        
        {/* Children content area */}
        <Box
          sx={{
            p: { xs: 2, sm: 3, md: 3 },
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default FlashcardLayout;