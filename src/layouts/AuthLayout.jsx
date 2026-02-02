// src/layouts/AuthLayout.jsx
import React from 'react';
import { Box } from '@mui/material';

const AuthLayout = ({ children }) => {
  return (
    <Box
      // sx={{
      //   display: 'flex',
      //   minHeight: '100vh',
      //   alignItems: 'center',
      //   justifyContent: 'center',
      //   backgroundColor: 'background.default',
      //   py: 4,
      //   px: 2,
      // }}
    >
      {children}
    </Box>
  );
};

export default AuthLayout;