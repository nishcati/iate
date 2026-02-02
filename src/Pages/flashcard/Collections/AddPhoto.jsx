import React, { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  IconButton,
  Grid,
  Alert,
  CircularProgress,
  TextField,
  Paper,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  CloudUpload as CloudUploadIcon,
  Delete as DeleteIcon,
  PhotoLibrary as PhotoLibraryIcon,
  Check as CheckIcon,
  Error as ErrorIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { uploadPhotoToCollection } from '../../../services/collection.service';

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
};

const AddPhotoToCollection = () => {
  const { id: collectionId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [errors, setErrors] = useState({});
  const [successCount, setSuccessCount] = useState(0);

  // File validation
  const validateFile = (file) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    // Add 200KB buffer to account for file system overhead and metadata
    const maxSize = (5 * 1024 * 1024) + (200 * 1024); // 5.2MB

    if (!allowedTypes.includes(file.type)) {
      return 'File type not supported. Please use JPEG, PNG, or WebP images.';
    }

    if (file.size > maxSize) {
      return 'File size exceeds 5MB limit.';
    }

    return null;
  };

  // Handle file selection
  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    const newFiles = [];
    const newErrors = {};

    files.forEach((file, index) => {
      const error = validateFile(file);
      if (error) {
        newErrors[`file-${Date.now()}-${index}`] = error;
      } else {
        const fileData = {
          id: `file-${Date.now()}-${index}`,
          file,
          title: file.name.replace(/\.[^/.]+$/, ''), // Remove extension
          description: '',
          preview: URL.createObjectURL(file),
          status: 'pending' // pending, uploading, success, error
        };
        newFiles.push(fileData);
      }
    });

    setSelectedFiles(prev => [...prev, ...newFiles]);
    setErrors(prev => ({ ...prev, ...newErrors }));
    
    // Clear the input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Handle drag and drop
  const handleDrop = (event) => {
    event.preventDefault();
    const files = Array.from(event.dataTransfer.files);
    handleFileSelect({ target: { files } });
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

  // Remove file from selection
  const removeFile = (fileId) => {
    setSelectedFiles(prev => {
      const updated = prev.filter(f => f.id !== fileId);
      // Cleanup preview URL
      const fileToRemove = prev.find(f => f.id === fileId);
      if (fileToRemove?.preview) {
        URL.revokeObjectURL(fileToRemove.preview);
      }
      return updated;
    });
    
    // Remove any errors for this file
    setErrors(prev => {
      const updated = { ...prev };
      delete updated[fileId];
      return updated;
    });
  };

  // Update file metadata
  const updateFileData = (fileId, field, value) => {
    setSelectedFiles(prev =>
      prev.map(file =>
        file.id === fileId ? { ...file, [field]: value } : file
      )
    );
  };

  // Upload single file
  const uploadSingleFile = async (fileData) => {
    try {
      // Update the status
      setSelectedFiles(prev =>
        prev.map(f => f.id === fileData.id ? { ...f, status: 'uploading' } : f)
      );

      setUploadProgress(prev => ({ ...prev, [fileData.id]: 0 }));

      // Call the actual service function
      const response = await uploadPhotoToCollection(
        collectionId, 
        fileData.file,
        fileData.title || fileData.file.name.replace(/\.[^/.]+$/, ''),
        fileData.description || ''
      );

      setSelectedFiles(prev =>
        prev.map(f => f.id === fileData.id ? { ...f, status: 'success' } : f)
      );

      setUploadProgress(prev => ({ ...prev, [fileData.id]: 100 }));
      setSuccessCount(prev => prev + 1);

      return response;
    } catch (error) {
      console.error('Upload error:', error);
      
      setSelectedFiles(prev =>
        prev.map(f => f.id === fileData.id ? { ...f, status: 'error' } : f)
      );

      setErrors(prev => ({
        ...prev,
        [fileData.id]: error.message || 'Failed to upload file'
      }));

      throw error;
    }
  };

  // Upload all selected files
  const handleUploadAll = async () => {
    if (selectedFiles.length === 0) return;

    setUploading(true);
    setSuccessCount(0);
    setErrors({});

    const pendingFiles = selectedFiles.filter(f => f.status === 'pending');

    try {
      // Upload files sequentially to avoid overwhelming the server
      for (const fileData of pendingFiles) {
        await uploadSingleFile(fileData);
        // Small delay between uploads
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // If all uploads successful, navigate back
      if (successCount + (pendingFiles.length) === selectedFiles.length) {
        setTimeout(() => {
          navigate(`/flashcard/collections/${collectionId}/cards`);
        }, 2000);
      }
    } catch (error) {
      console.error('Batch upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  // Clear all files
  const clearAllFiles = () => {
    selectedFiles.forEach(file => {
      if (file.preview) {
        URL.revokeObjectURL(file.preview);
      }
    });
    setSelectedFiles([]);
    setErrors({});
    setUploadProgress({});
    setSuccessCount(0);
  };

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      selectedFiles.forEach(file => {
        if (file.preview) {
          URL.revokeObjectURL(file.preview);
        }
      });
    };
  }, []);

  const renderFileCard = (fileData) => {
    const isUploading = fileData.status === 'uploading';
    const isSuccess = fileData.status === 'success';
    const isError = fileData.status === 'error';
    const progress = uploadProgress[fileData.id] || 0;

    return (
      <Grid item xs={12} sm={6} md={4} key={fileData.id}>
        <Card
          elevation={1}
          sx={{
            height: '100%',
            border: `2px solid ${
              isSuccess ? colors.success : 
              isError ? colors.error : 
              isUploading ? colors.primary : 
              colors.lightBg
            }`,
            borderRadius: 3,
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: !isUploading ? 'translateY(-2px)' : 'none',
              boxShadow: !isUploading ? `0 4px 20px ${colors.primary}25` : 'none',
            },
          }}
        >
          <Box sx={{ position: 'relative' }}>
            <img
              src={fileData.preview}
              alt={fileData.title}
              style={{
                width: '100%',
                height: '200px',
                objectFit: 'cover',
                borderRadius: '12px 12px 0 0',
              }}
            />
            
            {/* Status chips positioned on the left */}
            {(isSuccess || isError) && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 8,
                  left: 8,
                  display: 'flex',
                  gap: 1,
                }}
              >
                {isSuccess && (
                  <Chip
                    icon={<CheckIcon />}
                    label="Uploaded"
                    size="small"
                    sx={{
                      bgcolor: colors.success,
                      color: 'white',
                      '& .MuiChip-icon': { color: 'white' }
                    }}
                  />
                )}
                {isError && (
                  <Chip
                    icon={<ErrorIcon />}
                    label="Failed"
                    size="small"
                    sx={{
                      bgcolor: colors.error,
                      color: 'white',
                      '& .MuiChip-icon': { color: 'white' }
                    }}
                  />
                )}
              </Box>
            )}

            {/* Delete button positioned on the right */}
            {!isSuccess && !isError && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  display: 'flex',
                  gap: 1,
                }}
              >
                <IconButton
                  size="small"
                  onClick={() => removeFile(fileData.id)}
                  disabled={isUploading}
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.9)',
                    '&:hover': {
                      bgcolor: 'rgba(255, 255, 255, 1)',
                    },
                  }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
            )}

            {/* Upload progress */}
            {isUploading && (
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  bgcolor: 'rgba(0, 0, 0, 0.7)',
                  p: 1,
                }}
              >
                <LinearProgress
                  variant="indeterminate"
                  sx={{
                    '& .MuiLinearProgress-bar': {
                      bgcolor: colors.success,
                    },
                  }}
                />
                <Typography
                  variant="caption"
                  sx={{ color: 'white', mt: 0.5, display: 'block' }}
                >
                  Uploading...
                </Typography>
              </Box>
            )}
          </Box>

          <CardContent sx={{ p: 2 }}>
            <TextField
              fullWidth
              label="Title"
              value={fileData.title}
              onChange={(e) => updateFileData(fileData.id, 'title', e.target.value)}
              disabled={isUploading || isSuccess}
              size="small"
              sx={{ mb: 2 }}
            />
            
            <TextField
              fullWidth
              label="Description (optional)"
              value={fileData.description}
              onChange={(e) => updateFileData(fileData.id, 'description', e.target.value)}
              disabled={isUploading || isSuccess}
              multiline
              rows={2}
              size="small"
            />

            {errors[fileData.id] && (
              <Alert severity="error" sx={{ mt: 1, py: 0 }}>
                {errors[fileData.id]}
              </Alert>
            )}
          </CardContent>
        </Card>
      </Grid>
    );
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      bgcolor: colors.background,
      p: 4
    }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
        <IconButton
          onClick={() => navigate(`/flashcard/collections/${collectionId}/cards`)}
          sx={{ mr: 2, color: colors.primary }}
        >
          <ArrowBackIcon />
        </IconButton>
        <Typography
          variant="h4"
          sx={{
            color: colors.primaryDark,
            fontWeight: 600,
          }}
        >
          Add Photos to Collection
        </Typography>
      </Box>

      {/* Upload Area */}
      <Paper
        elevation={1}
        sx={{
          mb: 4,
          border: `2px dashed ${colors.primary}`,
          borderRadius: 4,
          bgcolor: colors.lightBg,
          transition: 'all 0.3s ease',
          '&:hover': {
            borderColor: colors.primaryDark,
            bgcolor: `${colors.primary}05`,
          },
        }}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            p: 6,
            cursor: 'pointer',
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          <CloudUploadIcon sx={{ fontSize: 64, color: colors.primary, mb: 2 }} />
          <Typography variant="h6" sx={{ color: colors.primaryDark, mb: 1 }}>
            Drop images here or click to select
          </Typography>
          <Typography variant="body2" sx={{ color: colors.primary, textAlign: 'center' }}>
            Supports JPEG, PNG, and WebP images up to 5MB each
          </Typography>
          
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
        </Box>
      </Paper>

      {/* Action Buttons */}
      {selectedFiles.length > 0 && (
        <Box sx={{ display: 'flex', gap: 2, mb: 4, justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              startIcon={uploading ? <CircularProgress size={20} /> : <CloudUploadIcon />}
              onClick={handleUploadAll}
              disabled={uploading || selectedFiles.every(f => f.status === 'success')}
              sx={{
                bgcolor: colors.primary,
                '&:hover': { bgcolor: colors.primaryDark },
                borderRadius: 2,
              }}
            >
              {uploading ? 'Uploading...' : `Upload ${selectedFiles.filter(f => f.status === 'pending').length} Photos`}
            </Button>
            
            <Button
              variant="outlined"
              onClick={clearAllFiles}
              disabled={uploading}
              sx={{
                color: colors.primary,
                borderColor: colors.primary,
                '&:hover': {
                  borderColor: colors.primaryDark,
                  bgcolor: colors.lightBg,
                },
              }}
            >
              Clear All
            </Button>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {successCount > 0 && (
              <Chip
                icon={<CheckIcon />}
                label={`${successCount} uploaded`}
                sx={{
                  bgcolor: colors.success,
                  color: 'white',
                  '& .MuiChip-icon': { color: 'white' }
                }}
              />
            )}
            <Typography variant="body2" sx={{ color: colors.primary }}>
              {selectedFiles.length} files selected
            </Typography>
          </Box>
        </Box>
      )}

      {/* Error Messages */}
      {Object.keys(errors).length > 0 && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Some files couldn't be processed. Please check individual file errors below.
        </Alert>
      )}

      {/* Selected Files Grid */}
      {selectedFiles.length > 0 ? (
        <Grid container spacing={3}>
          {selectedFiles.map(renderFileCard)}
        </Grid>
      ) : (
        <Paper
          elevation={1}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '300px',
            borderRadius: 4,
            border: `1px solid ${colors.lightBg}`,
            p: 6,
          }}
        >
          <PhotoLibraryIcon sx={{
            fontSize: 64,
            color: colors.primary,
            mb: 2,
            opacity: 0.8
          }} />
          <Typography variant="h6" sx={{ color: colors.primaryDark, mb: 2 }}>
            No photos selected
          </Typography>
          <Typography variant="body2" sx={{ color: colors.primary, textAlign: 'center' }}>
            Choose images to add to your collection
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default AddPhotoToCollection;