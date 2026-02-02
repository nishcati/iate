// src/layouts/MainLayout.jsx
import React, { useState } from 'react';
import { Box, CssBaseline, Toolbar } from '@mui/material';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import { useTheme } from '../contexts/ThemeContext';

const MainLayout = ({ children }) => {
  const customTheme = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', width: '100%' }} key={`theme-${customTheme.darkMode}`}>
      <CssBaseline />

      {/* AppBar */}
      <Navbar onDrawerToggle={handleDrawerToggle} showSidebarToggle={true} />

      {/* Sidebar */}
      <Sidebar mobileOpen={mobileOpen} handleDrawerToggle={handleDrawerToggle} />

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { xs: '100%', md: `calc(100% - 240px)` },
          overflow: 'auto',
          backgroundColor: 'var(--bg-secondary)',
          color: 'var(--text-primary)',
        }}
      >
        <Toolbar /> {/* This is to offset the fixed AppBar */}
        {children}
      </Box>
    </Box>
  );
};

export default MainLayout;