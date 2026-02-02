import React from 'react';
import { Outlet } from 'react-router-dom';
import { Box, Container, Typography, Button } from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const FlashcardAuthLayout = ({children}) => {
  const navigate = useNavigate();

  return (
    <Box
      data-flashcard-section="true"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#f8f9fa',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background Pattern */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `
            radial-gradient(circle at 25% 25%, rgba(255, 107, 107, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 75% 75%, rgba(78, 205, 196, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 50% 50%, rgba(69, 183, 209, 0.05) 0%, transparent 50%)
          `,
          zIndex: 0,
        }}
      />
      
      {/* Header */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          py: 2,
          px: 3,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          bgcolor: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            cursor: 'pointer',
            '&:hover': {
              opacity: 0.8
            }
          }}
          onClick={() => navigate('/home')}
        >
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            IATE
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: '#666',
              fontWeight: 500,
            }}
          >
            Inclusive Assistive Technology Ecosystem
          </Typography>
        </Box>
        
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/home')}
          sx={{
            color: '#666',
            '&:hover': {
              bgcolor: 'rgba(0, 0, 0, 0.05)',
            },
          }}
        >
          Back to Home
        </Button>
      </Box>

      {/* Main Content */}
      <Box
        // sx={{
        //   flex: 1,
        //   display: 'flex',
        //   alignItems: 'center',
        //   justifyContent: 'center',
        //   position: 'relative',
        //   zIndex: 1,
        //   py: 4,
        // }}
      >
        {/* <Container maxWidth="md"> */}
          {children}
        {/* </Container> */}
      </Box>

      {/* Footer */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          py: 3,
          px: 3,
          bgcolor: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
          borderTop: '1px solid rgba(0, 0, 0, 0.05)',
          textAlign: 'center',
        }}
      >
        <Typography
          variant="body2"
          sx={{
            color: '#666',
            mb: 1,
          }}
        >
          © 2024 IATE - Inclusive Assistive Technology Ecosystem
        </Typography>
        <Typography
          variant="caption"
          sx={{
            color: '#999',
          }}
        >
          Empowering Education Through Technology
        </Typography>
      </Box>
    </Box>
  );
};

export default FlashcardAuthLayout;