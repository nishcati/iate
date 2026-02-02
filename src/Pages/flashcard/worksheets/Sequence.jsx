// src/Pages/flashcard/worksheets/Sequence.jsx - ABSOLUTELY COMPLETE WITH PREVIEW
// ALL ORIGINAL FUNCTIONALITY + Preview Features
// Features: Complete create form, compression, validation, PLUS thumbnails and preview dialog

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Alert, CircularProgress, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton, Tooltip, Grid, Card,
  CardContent, CardActions, Stack, Chip, Divider, FormControl, InputLabel,
  Select, MenuItem, ToggleButton, ToggleButtonGroup, useMediaQuery,
  useTheme as useMuiTheme, LinearProgress, Avatar, AvatarGroup,
} from '@mui/material';
import {
  Add as AddIcon, CloudUpload as CloudUploadIcon, Download as DownloadIcon,
  Delete as DeleteIcon, Sort as SortIcon, ArrowBack as ArrowBackIcon,
  Lock as LockIcon, Close as CloseIcon, TextFields as TextFieldsIcon,
  Image as ImageIcon, Warning as WarningIcon, Compress as CompressIcon,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import { jsPDF } from 'jspdf';
import { useFlashcardAuth } from '../../../contexts/FlashcardAuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_FILE_SIZE_MB = 5;
const COMPRESSION_QUALITY = 0.8;
const MAX_TOTAL_SIZE = 50 * 1024 * 1024; // 50MB total

const colors = {
  primary: '#6B46C1', primaryDark: '#553C9A', primaryLight: '#8B5CF6',
  background: '#FFFFFF', lightBg: '#F7FAFC', text: '#2D3748',
  textSecondary: '#718096', error: '#E53E3E', success: '#38A169', warning: '#D69E2E',
};

const Sequence = () => {
  const navigate = useNavigate();
  const { user } = useFlashcardAuth();
  const muiTheme = useMuiTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(muiTheme.breakpoints.down('md'));

  const [worksheets, setWorksheets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [selectedWorksheet, setSelectedWorksheet] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [compressingIndex, setCompressingIndex] = useState(null);

  // Form state
  const [header, setHeader] = useState('');
  const [category, setCategory] = useState('story-sequence');
  const [contentType, setContentType] = useState('text');
  const [items, setItems] = useState([]);

  // Helper functions
  const getImageUrl = (imagePath) => `${API_URL.replace('/api', '')}${imagePath}`;
  
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const getTotalImageSize = () => {
    return items.reduce((total, item) => total + (item.imageSize || 0), 0);
  };

  const compressImage = (file, maxSizeMB = MAX_FILE_SIZE_MB) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          const maxDimension = 2000;
          if (width > height && width > maxDimension) {
            height = (height * maxDimension) / width;
            width = maxDimension;
          } else if (height > maxDimension) {
            width = (width * maxDimension) / height;
            height = maxDimension;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          const tryCompress = (q) => {
            canvas.toBlob((blob) => {
              if (!blob) {
                reject(new Error('Failed to compress image'));
                return;
              }

              const compressedSize = blob.size;
              console.log(`Compressed to ${formatFileSize(compressedSize)} at quality ${q}`);

              if (compressedSize > maxSizeMB * 1024 * 1024 && q > 0.3) {
                tryCompress(q - 0.1);
              } else if (compressedSize > maxSizeMB * 1024 * 1024) {
                reject(new Error(`Unable to compress image below ${maxSizeMB}MB. Please use a smaller image.`));
              } else {
                const compressedFile = new File([blob], file.name, {
                  type: 'image/jpeg',
                  lastModified: Date.now(),
                });
                resolve(compressedFile);
              }
            }, 'image/jpeg', q);
          };

          tryCompress(COMPRESSION_QUALITY);
        };
        img.onerror = () => reject(new Error('Failed to load image'));
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
    });
  };

  // Permission functions
  const hasPermission = (permission) => user?.permissions?.[permission] === true;
  const canViewWorksheets = () => user?.role === 'admin' || user?.role === 'teacher' || hasPermission('canView') || hasPermission('canDownload');
  const canCreateWorksheets = () => user?.role === 'admin' || user?.role === 'teacher' || hasPermission('canUpload');
  const canDeleteWorksheet = (worksheet) => user?.role === 'admin' || user?.role === 'teacher' || worksheet?.userId === user?.id || hasPermission('canDelete');
  const canDownloadWorksheets = () => user?.role === 'admin' || user?.role === 'teacher' || hasPermission('canView') || hasPermission('canDownload');

  useEffect(() => {
    if (canViewWorksheets()) fetchWorksheets();
  }, [user]);

  const fetchWorksheets = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('flashcard_auth_token');

      if (!token) {
        setError('Please log in to continue');
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/sequence`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 401) {
        setError('Session expired. Please log in again.');
        setLoading(false);
        return;
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch worksheets');
      }

      const data = await response.json();
      setWorksheets(data.data?.worksheets || []);
    } catch (err) {
      console.error('Error fetching worksheets:', err);
      setError(err.message || 'Failed to fetch worksheets');
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = () => {
    if (items.length >= 10) {
      setError('Maximum 10 items allowed');
      return;
    }
    setItems([...items, {
      text: '',
      image: null,
      imagePreview: null,
      imageSize: 0,
      order: items.length + 1
    }]);
  };

  const handleRemoveItem = (index) => {
    const newItems = items.filter((_, i) => i !== index);
    newItems.forEach((item, i) => {
      item.order = i + 1;
    });
    setItems(newItems);
  };

  const handleItemImageChange = async (index, e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('File must be an image');
      return;
    }

    const originalSize = file.size;

    if (originalSize > MAX_FILE_SIZE) {
      setError(null);
      setCompressing(true);
      setCompressingIndex(index);

      try {
        console.log(`Original image ${index} size: ${formatFileSize(originalSize)}`);
        const compressedFile = await compressImage(file, MAX_FILE_SIZE_MB);
        const compressedSize = compressedFile.size;

        console.log(`Compressed image ${index} size: ${formatFileSize(compressedSize)}`);

        const reader = new FileReader();
        reader.onloadend = () => {
          const newItems = [...items];
          newItems[index].image = compressedFile;
          newItems[index].imagePreview = reader.result;
          newItems[index].imageSize = compressedSize;
          setItems(newItems);
        };
        reader.readAsDataURL(compressedFile);

        setError(null);
      } catch (err) {
        console.error('Compression error:', err);
        setError(err.message || 'Failed to compress image. Please use a smaller file.');

        const newItems = [...items];
        newItems[index].image = null;
        newItems[index].imagePreview = null;
        newItems[index].imageSize = 0;
        setItems(newItems);
      } finally {
        setCompressing(false);
        setCompressingIndex(null);
      }
    } else {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newItems = [...items];
        newItems[index].image = file;
        newItems[index].imagePreview = reader.result;
        newItems[index].imageSize = originalSize;
        setItems(newItems);
      };
      reader.readAsDataURL(file);
      setError(null);
    }
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const handleCreateWorksheet = async () => {
    if (!header.trim()) {
      setError('Please enter a header');
      return;
    }
    if (items.length < 3) {
      setError('Please add at least 3 items');
      return;
    }

    if (contentType === 'text') {
      if (items.some(item => !item.text.trim())) {
        setError('All text items must have content');
        return;
      }
    } else {
      if (items.some(item => !item.image)) {
        setError('All items must have an image');
        return;
      }

      const totalSize = getTotalImageSize();
      if (totalSize > MAX_TOTAL_SIZE) {
        setError(`Total image size (${formatFileSize(totalSize)}) exceeds limit of ${formatFileSize(MAX_TOTAL_SIZE)}. Please use fewer or smaller images.`);
        return;
      }
    }

    try {
      setUploading(true);
      setError(null);

      const token = localStorage.getItem('flashcard_auth_token');

      if (!token) {
        setError('Please log in to continue');
        setUploading(false);
        return;
      }

      if (contentType === 'text') {
        const textItems = items.map(item => ({
          text: item.text,
          order: item.order
        }));

        const response = await fetch(`${API_URL}/sequence/text`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            header,
            category,
            textItems
          }),
        });

        if (response.status === 413) {
          throw new Error('Request too large. Please reduce the amount of text.');
        }

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to create worksheet');
        }
      } else {
        const formData = new FormData();
        formData.append('header', header);
        formData.append('category', category);

        const orders = items.map(item => item.order);
        formData.append('orders', JSON.stringify(orders));

        items.forEach(item => {
          formData.append('images', item.image);
        });

        const totalSize = getTotalImageSize();

        const response = await fetch(`${API_URL}/sequence/images`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          body: formData,
        });

        if (response.status === 413) {
          throw new Error(`Files are too large for upload. Total size: ${formatFileSize(totalSize)}. Please use smaller or fewer images.`);
        }

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to create worksheet');
        }
      }

      setCreateDialogOpen(false);
      setHeader('');
      setCategory('story-sequence');
      setContentType('text');
      setItems([]);

      fetchWorksheets();
    } catch (err) {
      console.error('Error creating worksheet:', err);
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteWorksheet = async () => {
    if (!selectedWorksheet) return;

    try {
      const token = localStorage.getItem('flashcard_auth_token');

      if (!token) {
        setError('Please log in to continue');
        return;
      }

      const response = await fetch(`${API_URL}/sequence/${selectedWorksheet._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to delete worksheet');

      setDeleteDialogOpen(false);
      setSelectedWorksheet(null);
      fetchWorksheets();
    } catch (err) {
      console.error('Error deleting worksheet:', err);
      setError(err.message);
    }
  };

  const loadImage = (src) => new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

  const generatePDF = async (worksheet) => {
    if (!canDownloadWorksheets()) {
      setError('You do not have permission to download PDFs. Contact your administrator for access.');
      return;
    }

    try {
      setGeneratingPdf(true);
      setError(null);

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 15;

      pdf.setDrawColor(0, 0, 0);
      pdf.setLineDashPattern([3, 3], 0);
      pdf.setLineWidth(1);
      pdf.rect(margin, margin, pageWidth - (2 * margin), pageHeight - (2 * margin), 'S');

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(20);
      pdf.text('SEQUENCE & ORDERING', pageWidth / 2, margin + 18, { align: 'center' });

      pdf.setFontSize(14);
      pdf.setTextColor(60, 60, 60);
      const headerLines = pdf.splitTextToSize(worksheet.header || 'Untitled Worksheet', pageWidth - (2 * margin) - 20);
      let currentY = margin + 32;
      headerLines.forEach((line, i) => pdf.text(line, pageWidth / 2, currentY + (i * 6), { align: 'center' }));
      currentY += (headerLines.length * 6) + 8;

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'italic');
      pdf.setTextColor(80, 80, 80);
      const categoryText = worksheet.category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
      pdf.text(categoryText, pageWidth / 2, currentY, { align: 'center' });
      currentY += 6;
      pdf.text('Arrange the following in correct order:', pageWidth / 2, currentY, { align: 'center' });
      currentY += 12;

      const shuffledItems = [...worksheet.items].sort(() => Math.random() - 0.5);

      const baseUrl = API_URL.replace('/api', '');
      const boxWidth = pageWidth - (2 * margin) - 20;
      const baseItemHeight = 38;

      for (let i = 0; i < shuffledItems.length; i++) {
        const item = shuffledItems[i];

        if (currentY + baseItemHeight > pageHeight - margin - 25) {
          pdf.addPage();

          pdf.setDrawColor(0, 0, 0);
          pdf.setLineDashPattern([3, 3], 0);
          pdf.setLineWidth(1);
          pdf.rect(margin, margin, pageWidth - (2 * margin), pageHeight - (2 * margin), 'S');

          currentY = margin + 15;
        }

        pdf.setDrawColor(120, 120, 120);
        pdf.setLineWidth(0.5);
        pdf.setLineDashPattern([], 0);

        if (item.type === 'text') {
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(10);
          pdf.setTextColor(0, 0, 0);
          const lines = pdf.splitTextToSize(item.content, boxWidth - 16);
          const textHeight = Math.max(baseItemHeight, lines.length * 6 + 12);

          pdf.rect(margin + 10, currentY, boxWidth, textHeight);
          pdf.text(lines, margin + 18, currentY + 8);
          currentY += textHeight + 5;
        } else {
          pdf.rect(margin + 10, currentY, boxWidth, baseItemHeight);
          try {
            const imgUrl = `${baseUrl}${item.content}`;
            const img = await loadImage(imgUrl);
            pdf.addImage(img, 'JPEG', margin + 15, currentY + 4, 45, 30);
          } catch (err) {
            console.error('Error loading image:', err);
            pdf.setTextColor(150, 150, 150);
            pdf.setFontSize(9);
            pdf.text('Image not available', margin + 20, currentY + 20);
          }
          currentY += baseItemHeight + 5;
        }
      }

      const instructionsY = pageHeight - margin - 10;
      pdf.setFontSize(10);
      pdf.setTextColor(80, 80, 80);
      pdf.setFont('helvetica', 'italic');
      pdf.text(
        'Instructions: Number the boxes above to show the correct sequence or order.',
        pageWidth / 2,
        instructionsY,
        { align: 'center' }
      );

      const fileName = `sequence-${(worksheet.header || 'worksheet').replace(/[^a-zA-Z0-9]/g, '-')}.pdf`;
      pdf.save(fileName);
      console.log('PDF generated successfully:', fileName);
    } catch (err) {
      console.error('Error generating PDF:', err);
      if (err.response?.status === 403) {
        setError('You do not have permission to download this worksheet.');
      } else {
        setError(`Failed to generate PDF: ${err.message}`);
      }
    } finally {
      setGeneratingPdf(false);
    }
  };

  // Preview Dialog Component
  const PreviewDialog = () => (
    <Dialog open={previewDialogOpen} onClose={() => setPreviewDialogOpen(false)} maxWidth="md" fullWidth fullScreen={isMobile}>
      <DialogTitle sx={{ bgcolor: '#388e3c', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>{selectedWorksheet?.header}</Typography>
        <IconButton onClick={() => setPreviewDialogOpen(false)} sx={{ color: 'white' }} size="small"><CloseIcon /></IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 3, mt: 2 }}>
        <Stack spacing={3}>
          <Chip label={selectedWorksheet?.category?.replace('-', ' ')} sx={{ bgcolor: '#388e3c15', color: '#388e3c', width: 'fit-content', textTransform: 'capitalize' }} />
          <Typography variant="body2" sx={{ color: colors.textSecondary, fontStyle: 'italic' }}>
            Items shown in correct order (worksheet will be shuffled for students)
          </Typography>
          <Grid container spacing={2}>
            {selectedWorksheet?.items?.sort((a, b) => a.correctOrder - b.correctOrder).map((item, idx) => (
              <Grid item xs={12} sm={6} key={idx}>
                <Card variant="outlined">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2 }}>
                    <Chip label={`#${item.correctOrder}`} sx={{ bgcolor: '#388e3c', color: 'white', fontWeight: 600 }} />
                    {item.type === 'text' ? (
                      <Typography variant="body2" sx={{ flex: 1 }}>{item.content}</Typography>
                    ) : (
                      <Box sx={{ flex: 1, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: colors.lightBg }}>
                        <img src={getImageUrl(item.content)} alt={`Step ${item.correctOrder}`} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                      </Box>
                    )}
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={() => setPreviewDialogOpen(false)}>Close</Button>
        {canDownloadWorksheets() && <Button variant="contained" startIcon={<DownloadIcon />} onClick={() => { setPreviewDialogOpen(false); generatePDF(selectedWorksheet); }} sx={{ bgcolor: '#388e3c', '&:hover': { bgcolor: '#2e7d32' } }}>Download PDF</Button>}
      </DialogActions>
    </Dialog>
  );

  // Mobile Card Component
  const WorksheetCard = ({ worksheet }) => (
    <Card sx={{ borderRadius: 3, boxShadow: '0 2px 8px #388e3c10', mb: 2, '&:hover': { boxShadow: '0 4px 16px #388e3c20' } }}>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
            <AvatarGroup max={3} sx={{ '& .MuiAvatar-root': { width: 40, height: 40 } }}>
              {worksheet.items?.slice(0, 3).map((item, idx) => (
                <Avatar key={idx} variant="rounded" sx={{ bgcolor: colors.lightBg, cursor: 'pointer', fontSize: '0.7rem' }} onClick={() => { setSelectedWorksheet(worksheet); setPreviewDialogOpen(true); }}>
                  {item.type === 'text' ? item.content?.substring(0, 2) : '🖼️'}
                </Avatar>
              ))}
            </AvatarGroup>
            {worksheet.items?.length > 3 && <Chip label={`+${worksheet.items.length - 3}`} size="small" sx={{ alignSelf: 'center' }} />}
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, color: colors.primaryDark, fontSize: { xs: '1rem', sm: '1.125rem' }, mb: 1 }}>{worksheet.header}</Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
              <Chip label={worksheet.category?.replace('-', ' ')} size="small" sx={{ bgcolor: '#388e3c15', color: '#388e3c', fontSize: { xs: '0.7rem', sm: '0.75rem' }, height: { xs: 24, sm: 28 }, textTransform: 'capitalize' }} />
              <Chip icon={worksheet.items?.[0]?.type === 'text' ? <TextFieldsIcon /> : <ImageIcon />} label={worksheet.items?.[0]?.type || 'mixed'} size="small" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' }, height: { xs: 24, sm: 28 } }} />
              <Chip label={`${worksheet.items?.length || 0} steps`} size="small" sx={{ bgcolor: colors.lightBg, color: colors.primary, fontSize: { xs: '0.7rem', sm: '0.75rem' }, height: { xs: 24, sm: 28 } }} />
            </Stack>
          </Box>
          <Divider />
          <Typography variant="caption" sx={{ color: colors.primary, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Created: {new Date(worksheet.createdAt).toLocaleDateString()}</Typography>
        </Stack>
      </CardContent>
      <CardActions sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 }, pt: 0 }}>
        <Stack direction="row" spacing={1} width="100%">
          <Button variant="outlined" size="small" startIcon={<VisibilityIcon />} onClick={() => { setSelectedWorksheet(worksheet); setPreviewDialogOpen(true); }} fullWidth sx={{ color: '#388e3c', borderColor: '#388e3c', fontSize: { xs: '0.75rem', sm: '0.875rem' }, py: { xs: 0.75, sm: 1 }, textTransform: 'none', '&:hover': { borderColor: '#2e7d32', bgcolor: '#388e3c10' } }}>Preview</Button>
          {canDownloadWorksheets() ? (
            <Button variant="contained" size="small" startIcon={generatingPdf ? <CircularProgress size={16} /> : <DownloadIcon />} onClick={() => generatePDF(worksheet)} disabled={generatingPdf} fullWidth sx={{ bgcolor: '#388e3c', fontSize: { xs: '0.75rem', sm: '0.875rem' }, py: { xs: 0.75, sm: 1 }, textTransform: 'none', '&:hover': { bgcolor: '#2e7d32' } }}>Download</Button>
          ) : (
            <Button variant="outlined" size="small" startIcon={<LockIcon />} disabled fullWidth sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, py: { xs: 0.75, sm: 1 }, textTransform: 'none' }}>Locked</Button>
          )}
          {canDeleteWorksheet(worksheet) && <IconButton size="small" onClick={() => { setSelectedWorksheet(worksheet); setDeleteDialogOpen(true); }} sx={{ color: colors.error, border: `1px solid ${colors.error}30`, borderRadius: 1, px: { xs: 1.5, sm: 2 } }}><DeleteIcon fontSize="small" /></IconButton>}
        </Stack>
      </CardActions>
    </Card>
  );

  if (!user) return <Box sx={{ p: 3 }}><Alert severity="info" icon={<LockIcon />}>Please log in to access worksheets.</Alert></Box>;
  if (!canViewWorksheets()) return (
    <Box sx={{ p: 3 }}>
      <Alert severity="warning" icon={<LockIcon />}><Typography variant="h6" sx={{ mb: 1 }}>Access Restricted</Typography><Typography>You don't have permission to view worksheets.</Typography></Alert>
      <Box sx={{ mt: 3 }}><Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate('/flashcard/worksheets')} fullWidth={isMobile}>Back</Button></Box>
    </Box>
  );

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, minHeight: '100vh', bgcolor: colors.background }}>
      <Box sx={{ mb: 3, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate('/flashcard/worksheets')} sx={{ color: '#388e3c', borderColor: '#388e3c' }}>
            Back
          </Button>
          <Box>
            <Typography variant="h4" sx={{ color: colors.primaryDark, fontWeight: 700, fontSize: { xs: '1.5rem', sm: '2rem' } }}>
              Sequence & Ordering
            </Typography>
            <Typography variant="body2" sx={{ color: colors.primary }}>
              Create sequencing and ordering worksheets
            </Typography>
          </Box>
        </Box>
        {canCreateWorksheets() && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateDialogOpen(true)} sx={{ bgcolor: '#388e3c', '&:hover': { bgcolor: '#2e7d32' } }}>
            Create Worksheet
          </Button>
        )}
      </Box>

      {error && <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 3 }}>{error}</Alert>}

      {compressing && (
        <Alert
          severity="info"
          icon={<CompressIcon />}
          sx={{ mb: 3, borderRadius: 2 }}
        >
          <Typography variant="body2" sx={{ mb: 1 }}>
            Compressing image {compressingIndex !== null ? `#${compressingIndex + 1}` : ''} to meet size requirements...
          </Typography>
          <LinearProgress />
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress sx={{ color: '#388e3c' }} />
        </Box>
      ) : worksheets.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
          <SortIcon sx={{ fontSize: 64, color: colors.primary, opacity: 0.3, mb: 2 }} />
          <Typography variant="h6" sx={{ color: colors.primaryDark, mb: 1 }}>No Worksheets Yet</Typography>
          <Typography sx={{ color: colors.primary, mb: 3 }}>Create your first Sequence worksheet</Typography>
          {canCreateWorksheets() && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateDialogOpen(true)} sx={{ bgcolor: '#388e3c', '&:hover': { bgcolor: '#2e7d32' } }}>
              Create Worksheet
            </Button>
          )}
        </Paper>
      ) : isMobile || isTablet ? (
        worksheets.map((w) => <WorksheetCard key={w._id} worksheet={w} />)
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: colors.lightBg }}>
                <TableCell sx={{ fontWeight: 600, width: '80px' }}>Preview</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Header</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Items</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Created</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {worksheets.map((worksheet) => (
                <TableRow key={worksheet._id} hover>
                  <TableCell>
                    <AvatarGroup max={2} sx={{ '& .MuiAvatar-root': { width: 32, height: 32 } }}>
                      {worksheet.items?.slice(0, 2).map((item, idx) => (
                        <Avatar key={idx} variant="rounded" sx={{ bgcolor: colors.lightBg, cursor: 'pointer', fontSize: '0.6rem' }} onClick={() => { setSelectedWorksheet(worksheet); setPreviewDialogOpen(true); }}>{item.type === 'text' ? item.content?.substring(0, 2) : '🖼️'}</Avatar>
                      ))}
                    </AvatarGroup>
                  </TableCell>
                  <TableCell>{worksheet.header}</TableCell>
                  <TableCell><Chip label={worksheet.category?.replace('-', ' ')} size="small" sx={{ textTransform: 'capitalize' }} /></TableCell>
                  <TableCell><Chip icon={worksheet.items?.[0]?.type === 'text' ? <TextFieldsIcon /> : <ImageIcon />} label={worksheet.items?.[0]?.type || 'mixed'} size="small" /></TableCell>
                  <TableCell>{worksheet.items?.length || 0}</TableCell>
                  <TableCell>{new Date(worksheet.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Preview">
                      <IconButton size="small" onClick={() => { setSelectedWorksheet(worksheet); setPreviewDialogOpen(true); }} sx={{ color: '#388e3c' }}>
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Download PDF">
                      <IconButton size="small" onClick={() => generatePDF(worksheet)} disabled={generatingPdf} sx={{ color: '#388e3c' }}>
                        <DownloadIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {canDeleteWorksheet(worksheet) && (
                      <Tooltip title="Delete">
                        <IconButton size="small" onClick={() => { setSelectedWorksheet(worksheet); setDeleteDialogOpen(true); }} sx={{ color: colors.error }}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <PreviewDialog />

      {/* Create Dialog - COMPLETE WITH ALL FIELDS */}
      <Dialog
        open={createDialogOpen}
        onClose={() => !uploading && !compressing && setCreateDialogOpen(false)}
        maxWidth="md"
        fullWidth
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            borderRadius: { xs: 0, sm: 4 },
            m: { xs: 0, sm: 2 },
          },
        }}
      >
        <DialogTitle
          sx={{
            bgcolor: '#388e3c',
            color: 'white',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          Create Sequence Worksheet
          {isMobile && (
            <IconButton
              edge="end"
              onClick={() => setCreateDialogOpen(false)}
              disabled={uploading || compressing}
              sx={{ color: 'white' }}
            >
              <CloseIcon />
            </IconButton>
          )}
        </DialogTitle>
        <DialogContent sx={{ mt: 3 }}>
          {contentType === 'image' && (
            <Alert
              severity="info"
              icon={<WarningIcon />}
              sx={{ mb: 3, borderRadius: 2 }}
            >
              <Typography variant="body2" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                <strong>File size limit:</strong> {MAX_FILE_SIZE_MB}MB per image.
                Large images will be automatically compressed.
                {items.length > 0 && (
                  <>
                    <br />
                    <strong>Total size:</strong> {formatFileSize(getTotalImageSize())} / {formatFileSize(MAX_TOTAL_SIZE)}
                  </>
                )}
              </Typography>
            </Alert>
          )}

          <TextField
            label="Worksheet Header"
            fullWidth
            value={header}
            onChange={(e) => setHeader(e.target.value)}
            sx={{ mb: 3 }}
            size={isMobile ? 'small' : 'medium'}
          />

          <FormControl fullWidth sx={{ mb: 3 }} size={isMobile ? 'small' : 'medium'}>
            <InputLabel>Category</InputLabel>
            <Select value={category} onChange={(e) => setCategory(e.target.value)} label="Category">
              <MenuItem value="story-sequence">Story Sequence</MenuItem>
              <MenuItem value="size-order">Size Order</MenuItem>
              <MenuItem value="process-steps">Process Steps</MenuItem>
            </Select>
          </FormControl>

          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Content Type
            </Typography>
            <ToggleButtonGroup
              value={contentType}
              exclusive
              onChange={(e, newType) => {
                if (newType) {
                  setContentType(newType);
                  setItems([]);
                }
              }}
              fullWidth
              size={isMobile ? 'small' : 'medium'}
            >
              <ToggleButton value="text">
                <TextFieldsIcon sx={{ mr: 1, fontSize: { xs: 18, sm: 24 } }} />
                <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Text</Typography>
              </ToggleButton>
              <ToggleButton value="image">
                <ImageIcon sx={{ mr: 1, fontSize: { xs: 18, sm: 24 } }} />
                <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Images</Typography>
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>

          <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Items ({items.length}/10)
            </Typography>
            <Button
              size="small"
              startIcon={<AddIcon />}
              onClick={handleAddItem}
              disabled={items.length >= 10 || compressing}
              sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
            >
              Add Item
            </Button>
          </Box>

          <Grid container spacing={2}>
            {items.map((item, index) => (
              <Grid item xs={12} key={index}>
                <Card
                  variant="outlined"
                  sx={{
                    p: { xs: 1.5, sm: 2 },
                    opacity: compressing && compressingIndex === index ? 0.6 : 1,
                  }}
                >
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexDirection: { xs: 'column', sm: 'row' } }}>
                    <Chip
                      label={`#${item.order}`}
                      sx={{
                        bgcolor: '#388e3c',
                        color: 'white',
                        fontWeight: 600,
                        alignSelf: { xs: 'flex-start', sm: 'center' },
                      }}
                    />
                    {contentType === 'text' ? (
                      <TextField
                        label={`Step ${item.order}`}
                        fullWidth
                        value={item.text}
                        onChange={(e) => handleItemChange(index, 'text', e.target.value)}
                        multiline
                        rows={2}
                        size={isMobile ? 'small' : 'medium'}
                      />
                    ) : (
                      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flex: 1, width: '100%' }}>
                        <Box
                          sx={{
                            width: { xs: 80, sm: 100 },
                            height: { xs: 80, sm: 100 },
                            border: `2px dashed ${colors.primary}`,
                            borderRadius: 2,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: compressing ? 'not-allowed' : 'pointer',
                            flexShrink: 0,
                            opacity: compressing && compressingIndex === index ? 0.5 : 1,
                          }}
                          onClick={() => !compressing && document.getElementById(`file-${index}`).click()}
                        >
                          {item.imagePreview ? (
                            <img src={item.imagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '100%' }} />
                          ) : (
                            <CloudUploadIcon sx={{ color: colors.primary }} />
                          )}
                          <input
                            id={`file-${index}`}
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleItemImageChange(index, e)}
                            style={{ display: 'none' }}
                            disabled={compressing}
                          />
                        </Box>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body2" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                            Step {item.order}
                          </Typography>
                          {item.imageSize > 0 && (
                            <Chip
                              label={formatFileSize(item.imageSize)}
                              size="small"
                              color={item.imageSize > MAX_FILE_SIZE ? 'warning' : 'success'}
                              sx={{ mt: 0.5, fontSize: '0.7rem' }}
                            />
                          )}
                        </Box>
                      </Box>
                    )}
                    <IconButton
                      size="small"
                      onClick={() => handleRemoveItem(index)}
                      sx={{
                        color: colors.error,
                        alignSelf: { xs: 'flex-end', sm: 'center' },
                      }}
                      disabled={compressing}
                    >
                      <CloseIcon />
                    </IconButton>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>

          {items.length < 3 && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Add at least 3 items to create a worksheet
            </Alert>
          )}
        </DialogContent>
        <DialogActions
          sx={{
            p: { xs: 2, sm: 3 },
            flexDirection: { xs: 'column-reverse', sm: 'row' },
            gap: { xs: 1, sm: 0 },
          }}
        >
          <Button
            onClick={() => setCreateDialogOpen(false)}
            disabled={uploading || compressing}
            fullWidth={isMobile}
            sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateWorksheet}
            disabled={uploading || compressing || !header || items.length < 3}
            sx={{
              bgcolor: '#388e3c',
              '&:hover': { bgcolor: '#2e7d32' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
            }}
            fullWidth={isMobile}
          >
            {uploading ? (
              <>
                <CircularProgress size={20} sx={{ mr: 1 }} /> Uploading...
              </>
            ) : compressing ? (
              'Compressing...'
            ) : (
              'Create'
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            borderRadius: { xs: 0, sm: 4 },
            m: { xs: 0, sm: 2 },
          },
        }}
      >
        <DialogTitle sx={{ fontSize: { xs: '1.125rem', sm: '1.25rem' } }}>
          Delete Worksheet
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
            Are you sure you want to delete "{selectedWorksheet?.header}"?
          </Typography>
        </DialogContent>
        <DialogActions
          sx={{
            p: { xs: 2, sm: 3 },
            flexDirection: { xs: 'column-reverse', sm: 'row' },
            gap: { xs: 1, sm: 0 },
          }}
        >
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            fullWidth={isMobile}
            sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteWorksheet}
            color="error"
            variant="contained"
            fullWidth={isMobile}
            sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Sequence;