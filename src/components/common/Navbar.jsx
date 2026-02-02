// src/components/common/Navbar.jsx
import React, { useContext, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Box,
  Toolbar,
  IconButton,
  Typography,
  Menu,
  MenuItem,
  Button,
  Avatar,
  Divider,
  ListItemIcon,
  useTheme,
  useMediaQuery,
  Tooltip,
  Container
} from '@mui/material';
import { useTranslation } from 'react-i18next';

// Icons
import MenuIcon from '@mui/icons-material/Menu';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import BusinessIcon from '@mui/icons-material/Business';
import TranslateIcon from '@mui/icons-material/Translate';
import DashboardIcon from '@mui/icons-material/Dashboard';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';

// Context
import { AuthContext } from '../../contexts/AuthContext';
import { useThemeSafe } from '../../contexts/ThemeContext';

const Navbar = ({ onDrawerToggle, showSidebarToggle }) => {
  const { t } = useTranslation();
  const { isAuthenticated, currentUser, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Get custom theme context (can be null if not in ThemeProvider)
  const customTheme = useThemeSafe();

  // Determine which theme system to use
  const darkMode = customTheme?.darkMode || false;

  const toggleDarkMode = () => {
    if (customTheme && customTheme.toggleDarkMode) {
      customTheme.toggleDarkMode();
    }
  };
  
  // State for user menu
  const [anchorElUser, setAnchorElUser] = useState(null);
  // State for language menu
  const [anchorElLang, setAnchorElLang] = useState(null);
  // State for public nav menu on mobile
  const [anchorElNav, setAnchorElNav] = useState(null);
  
  // Navigation items for public site
  const navItems = [
    { title: t('nav.exploreSolutions'), path: '/explore-solutions' },
    { title: t('nav.community'), path: '/community-forum' },
    { title: t('nav.resources'), path: '/digital-resources' },
    { title: t('nav.innovation'), path: '/innovation-lab' },
    { title: t('nav.cpchair'), path: '/cpchair/learnmore' },
  ];
  
  // Languages for language picker
  const languages = [
    { code: 'en', label: 'English' },
    { code: 'fr', label: 'Français' },
    { code: 'es', label: 'Español' },
    { code: 'de', label: 'Deutsch' },
    { code: 'zh', label: '中文' },
    { code: 'ja', label: '日本語' },
    { code: 'pt', label: 'Português' },
    { code: 'it', label: 'Italiano' },
  ];
  
  // Handle opening the user menu
  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };
  
  // Handle closing the user menu
  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };
  
  // Handle opening the language menu
  const handleOpenLangMenu = (event) => {
    setAnchorElLang(event.currentTarget);
  };
  
  // Handle closing the language menu
  const handleCloseLangMenu = () => {
    setAnchorElLang(null);
  };
  
  // Handle opening the nav menu (mobile)
  const handleOpenNavMenu = (event) => {
    setAnchorElNav(event.currentTarget);
  };
  
  // Handle closing the nav menu (mobile)
  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };
  
  // Handle language change
  const handleLanguageChange = (langCode) => {
    // Call i18n to change language
    // i18n.changeLanguage(langCode);
    handleCloseLangMenu();
  };
  
  // Handle logout
  const handleLogout = () => {
    logout();
    navigate('/cp/login');
    handleCloseUserMenu();
  };
  
  return (
    <AppBar
      position="fixed"
      color="default"
      elevation={0}
      sx={{
        backgroundColor: customTheme ? customTheme.colors.background : 'background.paper',
        borderBottom: '1px solid',
        borderColor: customTheme ? (customTheme.darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)') : 'divider',
        zIndex: (theme) => theme.zIndex.drawer + 1,
        width: '100%',
      }}
    >
      <Container maxWidth={false}>
        <Toolbar disableGutters>
          {/* Sidebar toggle button - only shown for authenticated users in assistive routes */}
          {showSidebarToggle && (
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={onDrawerToggle}
              sx={{ mr: 2, display: { md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
          )}
          
          {/* Logo */}
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <BusinessIcon sx={{ display: 'flex', mr: 1, color: 'primary.main' }} />
            <Typography
              variant="h6"
              noWrap
              component={RouterLink}
              to={isAuthenticated ? "/dashboard" : "/home"}
              sx={{
                mr: 2,
                fontWeight: 700,
                color: customTheme ? customTheme.colors.text : 'text.primary',
                textDecoration: 'none',
                display: 'flex',
              }}
            >
              IATE - Assistive Device Configurator
            </Typography>
          </Box>
          
          {/* Public navigation - desktop view */}
          {!isAuthenticated && !isMobile && (
            <Box sx={{ flexGrow: 1, display: 'flex', ml: 4 }}>
              {navItems.map((item) => (
                <Button
                  key={item.title}
                  component={RouterLink}
                  to={item.path}
                  sx={{ 
                    my: 2, 
                    color: 'text.primary',
                    display: 'block',
                    mx: 1,
                    '&:hover': {
                      color: 'primary.main',
                    }
                  }}
                >
                  {item.title}
                </Button>
              ))}
            </Box>
          )}
          
          {/* Public navigation - mobile view */}
          {!isAuthenticated && isMobile && (
            <>
              <IconButton
                size="large"
                aria-label="menu"
                aria-controls="menu-appbar"
                aria-haspopup="true"
                onClick={handleOpenNavMenu}
                color="inherit"
                sx={{ ml: 1, color: customTheme ? customTheme.colors.text : 'inherit' }}
              >
                <MenuIcon />
              </IconButton>
              <Menu
                id="menu-appbar"
                anchorEl={anchorElNav}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'left',
                }}
                keepMounted
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'left',
                }}
                open={Boolean(anchorElNav)}
                onClose={handleCloseNavMenu}
                sx={{
                  display: { xs: 'block', md: 'none' },
                }}
              >
                {navItems.map((item) => (
                  <MenuItem 
                    key={item.title} 
                    onClick={handleCloseNavMenu}
                    component={RouterLink}
                    to={item.path}
                  >
                    <Typography textAlign="center">{item.title}</Typography>
                  </MenuItem>
                ))}
              </Menu>
            </>
          )}
          
          {/* Dashboard link - for authenticated users */}
          {/* {isAuthenticated && (
            <Button
              component={RouterLink}
              to="/dashboard"
              startIcon={<DashboardIcon />}
              sx={{ 
                mr: 2,
                display: { xs: 'none', md: 'flex' } 
              }}
            >
              {t('nav.dashboard')}
            </Button>
          )} */}
          
          <Box sx={{ flexGrow: 1 }} />

          {/* Theme Toggle Button */}
          <Tooltip title={darkMode ? t('nav.lightMode', 'Light Mode') : t('nav.darkMode', 'Dark Mode')}>
            <IconButton
              onClick={toggleDarkMode}
              color="inherit"
              sx={{ ml: 1 }}
            >
              {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
            </IconButton>
          </Tooltip>

          {/* Language selector */}
          {/* <Tooltip title={t('nav.changeLanguage')}>
            <Button 
              onClick={handleOpenLangMenu}
              color="inherit"
              startIcon={<TranslateIcon />}
              endIcon={<KeyboardArrowDownIcon />}
              sx={{ ml: 1 }}
            >
              {!isMobile && t('nav.language')}
            </Button>
          </Tooltip>
          <Menu
            id="menu-language"
            anchorEl={anchorElLang}
            open={Boolean(anchorElLang)}
            onClose={handleCloseLangMenu}
            MenuListProps={{
              'aria-labelledby': 'language-button',
            }}
          >
            {languages.map((lang) => (
              <MenuItem 
                key={lang.code} 
                onClick={() => handleLanguageChange(lang.code)}
              >
                {lang.label}
              </MenuItem>
            ))}
          </Menu> */}
          
          {/* Auth links or User menu */}
          {isAuthenticated ? (
            <>
              <Tooltip title={t('nav.userMenu')}>
                <IconButton onClick={handleOpenUserMenu} sx={{ p: 0, ml: 2 }}>
                  <Avatar 
                    alt={currentUser?.name || 'User'} 
                    src={currentUser?.photo || ''}
                    sx={{ bgcolor: 'primary.main' }}
                  >
                    {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : <AccountCircleIcon />}
                  </Avatar>
                </IconButton>
              </Tooltip>
              <Menu
                id="menu-user"
                anchorEl={anchorElUser}
                open={Boolean(anchorElUser)}
                onClose={handleCloseUserMenu}
                MenuListProps={{
                  'aria-labelledby': 'user-button',
                }}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              >
                <MenuItem 
                  onClick={handleCloseUserMenu}
                  component={RouterLink}
                  to="/cp/dashboard"
                >
                  <ListItemIcon>
                    <DashboardIcon fontSize="small" />
                  </ListItemIcon>
                  {t('nav.dashboard')}
                </MenuItem>
                
              
                
                <MenuItem 
                  onClick={handleCloseUserMenu}
                  component={RouterLink}
                  to="/cp/settings"
                >
                  <ListItemIcon>
                    <SettingsIcon fontSize="small" />
                  </ListItemIcon>
                  {t('nav.settings')}
                </MenuItem>
                
                <Divider />
                
                <MenuItem onClick={handleLogout}>
                  <ListItemIcon>
                    <LogoutIcon fontSize="small" />
                  </ListItemIcon>
                  {t('nav.logout')}
                </MenuItem>
              </Menu>
            </>
          ) : (
            <Button
              component={RouterLink}
              to="/cp/login"
              variant="contained"
              color="primary"
              sx={{ ml: 2 }}
            >
              {t('nav.login')}
            </Button>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;