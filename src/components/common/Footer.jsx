// src/components/common/Footer.jsx
import React from 'react';
import { Box, Container, Typography, Link, Stack, IconButton, useTheme } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Icons
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import GitHubIcon from '@mui/icons-material/GitHub';

const Footer = (props) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const currentYear = new Date().getFullYear();
  
  return (
    <Box
      component="footer"
      sx={{
        py: 3,
        px: 2,
        mt: 'auto',
        backgroundColor: theme.palette.mode === 'light' ? 'grey.100' : 'grey.900',
        borderTop: '1px solid',
        borderColor: 'divider',
        ...props.sx
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'center', md: 'flex-start' },
          }}
        >
          {/* Logo and copyright */}
          <Box sx={{ mb: { xs: 2, md: 0 }, textAlign: { xs: 'center', md: 'left' } }}>
            <Typography variant="h6" color="text.primary" gutterBottom>
              IATE
            </Typography>
            <Typography variant="body2" color="text.secondary">
              © {currentYear} {t('footer.copyright')}
            </Typography>
          </Box>
          
          {/* Links */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: { xs: 2, sm: 4 },
              mb: { xs: 2, md: 0 },
              textAlign: { xs: 'center', md: 'left' },
            }}
          >
            <Box>
              <Typography variant="subtitle2" color="text.primary" gutterBottom>
                {t('footer.navigation')}
              </Typography>
              <Link component={RouterLink} to="/" color="inherit" display="block" gutterBottom>
                {t('footer.home')}
              </Link>
              <Link component={RouterLink} to="/explore-solutions" color="inherit" display="block" gutterBottom>
                {t('footer.solutions')}
              </Link>
              <Link component={RouterLink} to="/community-forum" color="inherit" display="block" gutterBottom>
                {t('footer.community')}
              </Link>
              <Link component={RouterLink} to="/cpchair" color="inherit" display="block">
                {t('footer.cpchair')}
              </Link>
            </Box>
            
            <Box>
              <Typography variant="subtitle2" color="text.primary" gutterBottom>
                {t('footer.support')}
              </Typography>
              <Link component={RouterLink} to="/contact" color="inherit" display="block" gutterBottom>
                {t('footer.contact')}
              </Link>
              <Link component={RouterLink} to="/faq" color="inherit" display="block" gutterBottom>
                {t('footer.faq')}
              </Link>
              <Link component={RouterLink} to="/privacy-policy" color="inherit" display="block" gutterBottom>
                {t('footer.privacyPolicy')}
              </Link>
              <Link component={RouterLink} to="/terms-of-service" color="inherit" display="block">
                {t('footer.termsOfService')}
              </Link>
            </Box>
          </Box>
          
          {/* Social media */}
          <Box sx={{ textAlign: { xs: 'center', md: 'right' } }}>
            <Typography variant="subtitle2" color="text.primary" gutterBottom>
              {t('footer.connect')}
            </Typography>
            <Stack direction="row" spacing={1} justifyContent={{ xs: 'center', md: 'flex-end' }}>
              <IconButton aria-label="Facebook" size="small" color="inherit">
                <FacebookIcon fontSize="small" />
              </IconButton>
              <IconButton aria-label="Twitter" size="small" color="inherit">
                <TwitterIcon fontSize="small" />
              </IconButton>
              <IconButton aria-label="LinkedIn" size="small" color="inherit">
                <LinkedInIcon fontSize="small" />
              </IconButton>
              <IconButton aria-label="GitHub" size="small" color="inherit">
                <GitHubIcon fontSize="small" />
              </IconButton>
            </Stack>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;