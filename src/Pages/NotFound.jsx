// src/pages/NotFound.jsx
import React from 'react';
import { Box, Button, Typography, Container } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

const NotFound = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '80vh',
          textAlign: 'center'
        }}
      >
        <ErrorOutlineIcon sx={{ fontSize: 100, color: 'text.secondary', mb: 2 }} />
        
        <Typography variant="h3" gutterBottom>
          404
        </Typography>
        
        <Typography variant="h5" color="textSecondary" paragraph>
          {t('error.pageNotFound', 'Page Not Found')}
        </Typography>
        
        <Typography variant="body1" color="textSecondary" paragraph>
          {t('error.pageNotFoundDesc', 'The page you are looking for doesn\'t exist or has been moved.')}
        </Typography>
        
        <Box sx={{ mt: 3 }}>
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate('/')}
            sx={{ mr: 2 }}
          >
            {t('common.goHome', 'Go Home')}
          </Button>
          
          <Button
            variant="outlined"
            color="primary"
            onClick={() => navigate(-1)}
          >
            {t('common.goBack', 'Go Back')}
          </Button>
        </Box>
      </Box>
    </Container>
  );
};

export default NotFound;