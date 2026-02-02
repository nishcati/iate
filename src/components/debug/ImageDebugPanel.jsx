// src/components/debug/ImageDebugPanel.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  Chip,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import { checkUploadsHealth, getImageUrl, testImageUrl } from '../../services/collection.service';

const ImageDebugPanel = ({ photos = [], collectionId }) => {
  const [debugInfo, setDebugInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [urlTests, setUrlTests] = useState({});

  const runDiagnostics = async () => {
    setLoading(true);
    try {
      // 1. Check server uploads health
      const serverHealth = await checkUploadsHealth();
      
      // 2. Test environment variables
      const envInfo = {
        REACT_APP_API_URL: process.env.REACT_APP_API_URL,
        NODE_ENV: process.env.NODE_ENV,
        currentDomain: window.location.origin
      };

      // 3. Test a few photo URLs
      const urlTestResults = {};
      for (let i = 0; i < Math.min(photos.length, 3); i++) {
        const photo = photos[i];
        const url = getImageUrl(photo.url);
        try {
          const isAccessible = await testImageUrl(url);
          urlTestResults[photo._id] = {
            url,
            accessible: isAccessible,
            originalUrl: photo.url,
            title: photo.title
          };
        } catch (error) {
          urlTestResults[photo._id] = {
            url,
            accessible: false,
            error: error.message,
            originalUrl: photo.url,
            title: photo.title
          };
        }
      }

      setDebugInfo({
        serverHealth,
        envInfo,
        urlTestResults,
        timestamp: new Date().toISOString()
      });
      setUrlTests(urlTestResults);
    } catch (error) {
      console.error('Debug diagnostics failed:', error);
      setDebugInfo({
        error: error.message,
        timestamp: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (photos.length > 0) {
      runDiagnostics();
    }
  }, [photos.length]);

  const getStatusIcon = (status) => {
    if (status === true) return <CheckCircleIcon sx={{ color: 'green' }} />;
    if (status === false) return <ErrorIcon sx={{ color: 'red' }} />;
    return <WarningIcon sx={{ color: 'orange' }} />;
  };

  if (!debugInfo && !loading) {
    return (
      <Paper sx={{ p: 2, mb: 2, bgcolor: '#f5f5f5' }}>
        <Typography variant="h6" gutterBottom>
          Image Debug Panel
        </Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={runDiagnostics}
          disabled={photos.length === 0}
        >
          Run Diagnostics
        </Button>
        {photos.length === 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            No photos to diagnose
          </Typography>
        )}
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 2, mb: 2, bgcolor: '#f5f5f5' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h6">
          Image Debug Panel
        </Typography>
        <Button
          variant="outlined"
          size="small"
          startIcon={loading ? <CircularProgress size={16} /> : <RefreshIcon />}
          onClick={runDiagnostics}
          disabled={loading}
        >
          {loading ? 'Running...' : 'Refresh'}
        </Button>
      </Box>

      {debugInfo && (
        <>
          {/* Server Health */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {getStatusIcon(debugInfo.serverHealth?.status === 'success')}
                <Typography variant="subtitle1">
                  Server Uploads Health
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              {debugInfo.serverHealth ? (
                <List dense>
                  <ListItem>
                    <ListItemText
                      primary="Status"
                      secondary={
                        <Chip 
                          label={debugInfo.serverHealth.status} 
                          color={debugInfo.serverHealth.status === 'success' ? 'success' : 'error'}
                          size="small"
                        />
                      }
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Uploads Directory"
                      secondary={debugInfo.serverHealth.uploadsPath}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="File Count"
                      secondary={debugInfo.serverHealth.fileCount || 0}
                    />
                  </ListItem>
                  {debugInfo.serverHealth.files && (
                    <ListItem>
                      <ListItemText
                        primary="Sample Files"
                        secondary={debugInfo.serverHealth.files.join(', ') || 'None'}
                      />
                    </ListItem>
                  )}
                </List>
              ) : (
                <Alert severity="error">
                  Unable to check server health. The uploads health endpoint may not be configured.
                </Alert>
              )}
            </AccordionDetails>
          </Accordion>

          {/* Environment Info */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {getStatusIcon(!!debugInfo.envInfo.REACT_APP_API_URL)}
                <Typography variant="subtitle1">
                  Environment Configuration
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <List dense>
                <ListItem>
                  <ListItemText
                    primary="API URL"
                    secondary={debugInfo.envInfo.REACT_APP_API_URL || 'Not set'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Environment"
                    secondary={debugInfo.envInfo.NODE_ENV}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Current Domain"
                    secondary={debugInfo.envInfo.currentDomain}
                  />
                </ListItem>
              </List>
            </AccordionDetails>
          </Accordion>

          {/* URL Tests */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {getStatusIcon(Object.values(urlTests).some(test => test.accessible))}
                <Typography variant="subtitle1">
                  Image URL Tests ({Object.keys(urlTests).length} tested)
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              {Object.entries(urlTests).map(([photoId, test]) => (
                <Paper key={photoId} sx={{ p: 2, mb: 2, bgcolor: 'white' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    {getStatusIcon(test.accessible)}
                    <Typography variant="subtitle2">
                      {test.title}
                    </Typography>
                  </Box>
                  <List dense>
                    <ListItem>
                      <ListItemText
                        primary="Original URL"
                        secondary={test.originalUrl}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText
                        primary="Processed URL"
                        secondary={
                          <Box>
                            <Typography variant="body2" component="div">
                              {test.url}
                            </Typography>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => window.open(test.url, '_blank')}
                              sx={{ mt: 1 }}
                            >
                              Test in Browser
                            </Button>
                          </Box>
                        }
                      />
                    </ListItem>
                    {test.error && (
                      <ListItem>
                        <ListItemText
                          primary="Error"
                          secondary={
                            <Alert severity="error" size="small">
                              {test.error}
                            </Alert>
                          }
                        />
                      </ListItem>
                    )}
                  </List>
                </Paper>
              ))}
            </AccordionDetails>
          </Accordion>

          {/* Photo Analysis */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="subtitle1">
                Photo Data Analysis ({photos.length} photos)
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <List dense>
                {photos.slice(0, 5).map((photo, index) => (
                  <ListItem key={photo._id}>
                    <ListItemText
                      primary={`Photo ${index + 1}: ${photo.title}`}
                      secondary={
                        <Box>
                          <Typography variant="caption" display="block">
                            URL: {photo.url}
                          </Typography>
                          <Typography variant="caption" display="block">
                            Filename: {photo.filename || 'Not set'}
                          </Typography>
                          <Typography variant="caption" display="block">
                            File Size: {photo.fileSize ? `${(photo.fileSize / 1024).toFixed(1)} KB` : 'Unknown'}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItem>
                ))}
                {photos.length > 5 && (
                  <ListItem>
                    <ListItemText
                      secondary={`... and ${photos.length - 5} more photos`}
                    />
                  </ListItem>
                )}
              </List>
            </AccordionDetails>
          </Accordion>

          {/* Quick Fixes */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="subtitle1">
                Potential Solutions
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Common Issues & Solutions:
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemText
                      primary="1. Server not serving static files"
                      secondary="Check if your Express server has static file middleware configured for /uploads"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="2. CORS issues"
                      secondary="Ensure your server allows CORS for image requests"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="3. Wrong file paths"
                      secondary="Verify that uploaded files exist in the uploads directory"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="4. Environment variables"
                      secondary="Check that REACT_APP_API_URL is correctly set"
                    />
                  </ListItem>
                </List>
              </Alert>
            </AccordionDetails>
          </Accordion>

          <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
            Last updated: {new Date(debugInfo.timestamp).toLocaleString()}
          </Typography>
        </>
      )}
    </Paper>
  );
};

export default ImageDebugPanel;