// src/Pages/flashcard/worksheets/OddOneOut.jsx - ABSOLUTELY COMPLETE WITH PREVIEW
// ALL ORIGINAL FUNCTIONALITY + Preview Features
// Features: Complete create dialog, permission system, validation, PLUS thumbnails and preview dialog

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Alert, CircularProgress, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton, Tooltip, Grid, Chip,
  FormControl, InputLabel, Select, MenuItem, Card, CardContent, CardActions,
  Stack, Divider, useMediaQuery, useTheme as useMuiTheme, Avatar, AvatarGroup,
  ToggleButton, ToggleButtonGroup, Radio, RadioGroup, FormControlLabel, FormLabel,
} from '@mui/material';
import {
  Add as AddIcon, CloudUpload as CloudUploadIcon, Download as DownloadIcon,
  Delete as DeleteIcon, QuestionMark as QuestionMarkIcon, ArrowBack as ArrowBackIcon,
  FilterList as FilterListIcon, Image as ImageIcon, TextFields as TextFieldsIcon,
  Lock as LockIcon, Close as CloseIcon, Visibility as VisibilityIcon,
} from '@mui/icons-material';
import { jsPDF } from 'jspdf';
import { useFlashcardAuth } from '../../../contexts/FlashcardAuthContext';
import {
  createOddOneOut, getOddOneOuts, getOddOneOutForPdf, deleteOddOneOut,
} from '../../../services/oddOneOut.service';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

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

const loadImage = (src) => new Promise((resolve, reject) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = src;
});

const OddOneOut = () => {
  const navigate = useNavigate();
  const { user } = useFlashcardAuth();
  const muiTheme = useMuiTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(muiTheme.breakpoints.down('md'));

  // State management
  const [worksheets, setWorksheets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [selectedWorksheet, setSelectedWorksheet] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Form state
  const [formData, setFormData] = useState({
    header: '',
    category: 'word', // 'word' or 'images'
    items: [
      { id: 1, text: '', image: null, imagePreview: null, isOddOneOut: false },
      { id: 2, text: '', image: null, imagePreview: null, isOddOneOut: false },
      { id: 3, text: '', image: null, imagePreview: null, isOddOneOut: false },
      { id: 4, text: '', image: null, imagePreview: null, isOddOneOut: false },
      { id: 5, text: '', image: null, imagePreview: null, isOddOneOut: false },
    ]
  });
  const [formErrors, setFormErrors] = useState({});

  // Helper functions
  const getImageUrl = (imagePath) => `${API_URL.replace('/api', '')}${imagePath}`;

  const hasPermission = (permission) => user?.permissions?.[permission] === true;
  const canViewWorksheets = () => user?.role === 'admin' || user?.role === 'teacher' || hasPermission('canView') || hasPermission('canDownload');
  const canCreateWorksheets = () => user?.role === 'admin' || user?.role === 'teacher' || hasPermission('canUpload');
  const canDeleteWorksheet = (worksheet) => user?.role === 'admin' || user?.role === 'teacher' || worksheet?.userId === user?.id || hasPermission('canDelete');
  const canDownloadWorksheets = () => user?.role === 'admin' || user?.role === 'teacher' || hasPermission('canView') || hasPermission('canDownload');

  useEffect(() => {
    if (canViewWorksheets()) fetchWorksheets();
  }, [categoryFilter, user]);

  // Cleanup image previews on unmount
  useEffect(() => {
    return () => {
      formData.items.forEach(item => {
        if (item.imagePreview) URL.revokeObjectURL(item.imagePreview);
      });
    };
  }, [formData.items]);

  const fetchWorksheets = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = { limit: 100 };
      if (categoryFilter !== 'all') params.category = categoryFilter;
      const response = await getOddOneOuts(params);
      setWorksheets(response.status === 'success' && response.data?.oddOneOuts ? response.data.oddOneOuts : []);
    } catch (err) {
      console.error('Error fetching worksheets:', err);
      setError(err.response?.status === 403 ? 'No permission to view worksheets' : 'Failed to load worksheets');
      setWorksheets([]);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Validate form before submission
   */
  const validateForm = () => {
    const errors = {};

    // Validate header
    if (!formData.header || formData.header.trim() === '') {
      errors.header = 'Header is required';
    } else if (formData.header.trim().length > 150) {
      errors.header = 'Header cannot exceed 150 characters';
    }

    // Validate items based on category
    if (formData.category === 'word') {
      const completedItems = formData.items.filter(item => item.text.trim() !== '');
      if (completedItems.length !== 5) {
        errors.items = 'All 5 text items are required';
      }
    } else {
      const completedItems = formData.items.filter(item => item.image !== null);
      if (completedItems.length !== 5) {
        errors.items = 'All 5 images are required';
      }
    }

    // Validate that one item is marked as odd one out
    const oddOnes = formData.items.filter(item => item.isOddOneOut);
    if (oddOnes.length === 0) {
      errors.oddOneOut = 'Please select which item is the odd one out';
    } else if (oddOnes.length > 1) {
      errors.oddOneOut = 'Only one item can be the odd one out';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Handle text item change
   */
  const handleTextChange = (itemId, value) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.id === itemId ? { ...item, text: value } : item
      )
    }));
    setFormErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors.items;
      return newErrors;
    });
  };

  /**
   * Handle image selection
   */
  const handleImageSelect = (itemId, event) => {
    const file = event.target.files[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      setFormErrors({
        ...formErrors,
        [`image_${itemId}`]: 'Invalid file type. Please select JPEG, PNG, or WebP images.'
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFormErrors({
        ...formErrors,
        [`image_${itemId}`]: 'File size exceeds 10MB limit.'
      });
      return;
    }

    // Revoke old preview URL if exists
    const currentItem = formData.items.find(item => item.id === itemId);
    if (currentItem?.imagePreview) {
      URL.revokeObjectURL(currentItem.imagePreview);
    }

    const preview = URL.createObjectURL(file);

    setFormData(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.id === itemId
          ? { ...item, image: file, imagePreview: preview }
          : item
      )
    }));

    setFormErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[`image_${itemId}`];
      delete newErrors.items;
      return newErrors;
    });

    event.target.value = '';
  };

  /**
   * Handle removing an image
   */
  const handleRemoveImage = (itemId) => {
    const item = formData.items.find(item => item.id === itemId);
    if (item?.imagePreview) {
      URL.revokeObjectURL(item.imagePreview);
    }

    setFormData(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.id === itemId
          ? { ...item, image: null, imagePreview: null }
          : item
      )
    }));
  };

  /**
   * Handle marking item as odd one out
   */
  const handleToggleOddOneOut = (itemId) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map(item => ({
        ...item,
        isOddOneOut: item.id === itemId
      }))
    }));
    setFormErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors.oddOneOut;
      return newErrors;
    });
  };

  /**
   * Handle category change
   */
  const handleCategoryChange = (newCategory) => {
    setFormData(prev => ({ ...prev, category: newCategory }));
    setFormErrors({});
  };

  /**
   * Reset form
   */
  const resetForm = () => {
    formData.items.forEach(item => {
      if (item.imagePreview) URL.revokeObjectURL(item.imagePreview);
    });

    setFormData({
      header: '',
      category: 'word',
      items: [
        { id: 1, text: '', image: null, imagePreview: null, isOddOneOut: false },
        { id: 2, text: '', image: null, imagePreview: null, isOddOneOut: false },
        { id: 3, text: '', image: null, imagePreview: null, isOddOneOut: false },
        { id: 4, text: '', image: null, imagePreview: null, isOddOneOut: false },
        { id: 5, text: '', image: null, imagePreview: null, isOddOneOut: false },
      ]
    });
    setFormErrors({});
  };

  /**
   * Handle form submission
   */
  const handleSubmitCreate = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setUploading(true);
      setError(null);

      if (formData.category === 'word') {
        const textItems = formData.items.map(item => item.text.trim());
        const oddOneOutIndex = formData.items.findIndex(item => item.isOddOneOut);

        await createOddOneOut(
          formData.header.trim(),
          formData.category,
          textItems,
          [],
          oddOneOutIndex
        );
      } else {
        const imageFiles = formData.items.map(item => item.image);
        const oddOneOutIndex = formData.items.findIndex(item => item.isOddOneOut);

        await createOddOneOut(
          formData.header.trim(),
          formData.category,
          [],
          imageFiles,
          oddOneOutIndex
        );
      }

      resetForm();
      setCreateDialogOpen(false);
      await fetchWorksheets();

    } catch (err) {
      console.error('Error creating worksheet:', err);
      setError(err.message || 'Failed to create worksheet');
    } finally {
      setUploading(false);
    }
  };

  /**
   * Handle delete
   */
  const handleDelete = async () => {
    if (!selectedWorksheet || !canDeleteWorksheet(selectedWorksheet)) {
      setError('No permission to delete');
      setDeleteDialogOpen(false);
      return;
    }

    try {
      setLoading(true);
      await deleteOddOneOut(selectedWorksheet._id);
      setDeleteDialogOpen(false);
      setSelectedWorksheet(null);
      fetchWorksheets();
    } catch (err) {
      console.error('Error deleting worksheet:', err);
      setError(err.response?.status === 403 ? 'No permission to delete' : 'Failed to delete');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Generate PDF
   */
  const handleDownloadPDF = async (worksheetFromList) => {
    if (!canDownloadWorksheets()) {
      setError('No permission to download PDFs');
      return;
    }

    try {
      setGeneratingPdf(true);
      setError(null);

      const pdfResp = await getOddOneOutForPdf(worksheetFromList._id);
      const worksheet = pdfResp?.data;

      if (!worksheet) throw new Error('Worksheet not found');

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const [pageWidth, pageHeight, margin] = [210, 297, 15];

      // Border
      pdf.setDrawColor(0, 0, 0);
      pdf.setLineDashPattern([3, 3], 0);
      pdf.setLineWidth(1);
      pdf.rect(margin, margin, pageWidth - 2 * margin, pageHeight - 2 * margin, 'S');

      // Title
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(24);
      pdf.text('ODD ONE OUT', pageWidth / 2, margin + 25, { align: 'center' });

      // Header
      pdf.setFontSize(16);
      pdf.setTextColor(60, 60, 60);
      const headerLines = pdf.splitTextToSize(worksheet.header || 'Untitled', pageWidth - 2 * margin - 20);
      let currentY = margin + 45;
      headerLines.forEach((line, i) => pdf.text(line, pageWidth / 2, currentY + i * 8, { align: 'center' }));
      currentY += headerLines.length * 8 + 25;

      const items = (worksheet.items || []).slice(0, 5);
      const usableWidth = pageWidth - 2 * margin - 20;
      const itemWidth = usableWidth / 3;
      const itemHeight = 60;

      if (worksheet.category === 'images') {
        const loaded = await Promise.all(items.map(async (item, i) => {
          try {
            const img = await loadImage(getImageUrl(item.content));
            return { ok: true, img, index: i };
          } catch (e) {
            return { ok: false, index: i };
          }
        }));

        // Draw images
        loaded.forEach((res) => {
          const i = res.index;
          let x = margin + 10 + (i < 3 ? i * itemWidth : (i - 3) * itemWidth);
          let y = i < 3 ? currentY : currentY + itemHeight + 20;

          pdf.setDrawColor(120, 120, 120);
          pdf.setLineWidth(0.5);
          pdf.setLineDashPattern([], 0);
          pdf.rect(x, y, itemWidth - 5, itemHeight);

          if (res.ok) {
            const aspect = (res.img.width || res.img.naturalWidth) / (res.img.height || res.img.naturalHeight);
            let w = itemWidth - 15;
            let h = w / aspect;
            if (h > itemHeight - 10) {
              h = itemHeight - 10;
              w = h * aspect;
            }
            pdf.addImage(res.img, 'JPEG', x + (itemWidth - 5 - w) / 2, y + (itemHeight - h) / 2, w, h);
          } else {
            pdf.setTextColor(150, 150, 150);
            pdf.setFontSize(10);
            pdf.text('Image not available', x + (itemWidth - 5) / 2, y + itemHeight / 2, { align: 'center' });
          }
        });
      } else {
        // Text items
        items.forEach((item, i) => {
          let x = margin + 10 + (i < 3 ? i * itemWidth : (i - 3) * itemWidth);
          let y = i < 3 ? currentY : currentY + itemHeight + 20;

          pdf.setDrawColor(120, 120, 120);
          pdf.setLineWidth(0.5);
          pdf.setLineDashPattern([], 0);
          pdf.rect(x, y, itemWidth - 5, itemHeight);

          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(11);
          pdf.setTextColor(0, 0, 0);
          const textLines = pdf.splitTextToSize(item.content || '', itemWidth - 15);
          const textStartY = y + (itemHeight / 2) - (textLines.length * 2.5);
          textLines.forEach((line, lineIdx) => {
            pdf.text(line, x + (itemWidth - 5) / 2, textStartY + lineIdx * 5, { align: 'center' });
          });
        });
      }

      // Instructions
      pdf.setFontSize(12);
      pdf.setTextColor(80, 80, 80);
      pdf.setFont('helvetica', 'italic');
      pdf.text('Instructions: Circle or mark the item that does not belong.', pageWidth / 2, pageHeight - margin - 15, { align: 'center' });

      const fileName = `odd-one-out-${(worksheet.header || 'worksheet').replace(/[^a-zA-Z0-9]/g, '-')}.pdf`;
      pdf.save(fileName);

    } catch (err) {
      console.error('Error generating PDF:', err);
      setError(err.response?.status === 403 ? 'No permission to download' : 'Failed to generate PDF');
    } finally {
      setGeneratingPdf(false);
    }
  };

  /**
   * Preview Dialog Component
   */
  const PreviewDialog = () => (
    <Dialog open={previewDialogOpen} onClose={() => setPreviewDialogOpen(false)} maxWidth="md" fullWidth fullScreen={isMobile}>
      <DialogTitle sx={{ bgcolor: colors.primary, color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>{selectedWorksheet?.header}</Typography>
        <IconButton onClick={() => setPreviewDialogOpen(false)} sx={{ color: 'white' }} size="small"><CloseIcon /></IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 3, mt: 2 }}>
        <Stack spacing={3}>
          <Chip
            label={selectedWorksheet?.category === 'word' ? 'Text Items' : 'Image Items'}
            icon={selectedWorksheet?.category === 'word' ? <TextFieldsIcon /> : <ImageIcon />}
            sx={{ bgcolor: `${colors.primary}15`, color: colors.primary, width: 'fit-content' }}
          />
          <Grid container spacing={2}>
            {selectedWorksheet?.items?.slice(0, 5).map((item, idx) => (
              <Grid item xs={6} sm={4} md={2.4} key={idx}>
                <Card variant="outlined" sx={{ height: '100%' }}>
                  <Box sx={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: colors.lightBg, p: 1 }}>
                    {selectedWorksheet.category === 'word' ? (
                      <Typography variant="body2" sx={{ textAlign: 'center', fontWeight: 500 }}>{item.content}</Typography>
                    ) : (
                      <img src={getImageUrl(item.content)} alt={`Item ${idx + 1}`} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                    )}
                  </Box>
                  <Box sx={{ p: 1, textAlign: 'center', bgcolor: item.isOddOneOut ? `${colors.warning}15` : 'transparent' }}>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: item.isOddOneOut ? colors.warning : colors.text }}>
                      {item.isOddOneOut ? '⭐ Odd One' : `Item ${idx + 1}`}
                    </Typography>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={() => setPreviewDialogOpen(false)}>Close</Button>
        {canDownloadWorksheets() && (
          <Button variant="contained" startIcon={<DownloadIcon />} onClick={() => { setPreviewDialogOpen(false); handleDownloadPDF(selectedWorksheet); }} sx={{ bgcolor: colors.primary, '&:hover': { bgcolor: colors.primaryDark } }}>
            Download PDF
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );

  /**
   * Mobile Card Component
   */
  const WorksheetCard = ({ worksheet }) => (
    <Card sx={{ borderRadius: 3, boxShadow: `0 2px 8px ${colors.primary}10`, mb: 2, '&:hover': { boxShadow: `0 4px 16px ${colors.primary}20` } }}>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
            <AvatarGroup max={4} sx={{ '& .MuiAvatar-root': { width: 40, height: 40 } }}>
              {worksheet.items?.slice(0, 4).map((item, idx) => (
                <Avatar key={idx} variant="rounded" sx={{ bgcolor: colors.lightBg, cursor: 'pointer', fontSize: '0.7rem' }} onClick={() => { setSelectedWorksheet(worksheet); setPreviewDialogOpen(true); }}>
                  {worksheet.category === 'word' ? item.content?.substring(0, 2) : '🖼️'}
                </Avatar>
              ))}
            </AvatarGroup>
            {worksheet.items?.length > 4 && <Chip label={`+${worksheet.items.length - 4}`} size="small" sx={{ alignSelf: 'center' }} />}
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, color: colors.primaryDark, fontSize: { xs: '1rem', sm: '1.125rem' }, mb: 1 }}>{worksheet.header}</Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
              <Chip label={worksheet.category === 'word' ? 'Text Items' : 'Image Items'} icon={worksheet.category === 'word' ? <TextFieldsIcon /> : <ImageIcon />} size="small" sx={{ bgcolor: `${colors.primary}15`, color: colors.primary, fontSize: { xs: '0.7rem', sm: '0.75rem' }, height: { xs: 24, sm: 28 } }} />
              <Chip label={`${worksheet.items?.length || 0} items`} size="small" sx={{ bgcolor: colors.lightBg, color: colors.primary, fontSize: { xs: '0.7rem', sm: '0.75rem' }, height: { xs: 24, sm: 28 } }} />
            </Stack>
          </Box>
          <Divider />
          <Typography variant="caption" sx={{ color: colors.primary, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Created: {new Date(worksheet.createdAt).toLocaleDateString()}</Typography>
        </Stack>
      </CardContent>
      <CardActions sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 }, pt: 0 }}>
        <Stack direction="row" spacing={1} width="100%">
          <Button variant="outlined" size="small" startIcon={<VisibilityIcon />} onClick={() => { setSelectedWorksheet(worksheet); setPreviewDialogOpen(true); }} fullWidth sx={{ color: colors.primary, borderColor: colors.primary, fontSize: { xs: '0.75rem', sm: '0.875rem' }, py: { xs: 0.75, sm: 1 }, textTransform: 'none', '&:hover': { borderColor: colors.primaryDark, bgcolor: `${colors.primary}10` } }}>Preview</Button>
          {canDownloadWorksheets() ? (
            <Button variant="contained" size="small" startIcon={generatingPdf ? <CircularProgress size={16} /> : <DownloadIcon />} onClick={() => handleDownloadPDF(worksheet)} disabled={generatingPdf} fullWidth sx={{ bgcolor: colors.primary, fontSize: { xs: '0.75rem', sm: '0.875rem' }, py: { xs: 0.75, sm: 1 }, textTransform: 'none', '&:hover': { bgcolor: colors.primaryDark } }}>Download</Button>
          ) : (
            <Button variant="outlined" size="small" startIcon={<LockIcon />} disabled fullWidth sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, py: { xs: 0.75, sm: 1 }, textTransform: 'none' }}>Locked</Button>
          )}
          {canDeleteWorksheet(worksheet) && <IconButton size="small" onClick={() => { setSelectedWorksheet(worksheet); setDeleteDialogOpen(true); }} sx={{ color: colors.error, border: `1px solid ${colors.error}30`, borderRadius: 1, px: { xs: 1.5, sm: 2 } }}><DeleteIcon fontSize="small" /></IconButton>}
        </Stack>
      </CardActions>
    </Card>
  );

  // Permission checks
  if (!user) return <Box sx={{ p: 3 }}><Alert severity="info" icon={<LockIcon />}>Please log in to access worksheets.</Alert></Box>;
  if (!canViewWorksheets()) return (
    <Box sx={{ p: 3 }}>
      <Alert severity="warning" icon={<LockIcon />}><Typography variant="h6" sx={{ mb: 1 }}>Access Restricted</Typography><Typography>You don't have permission to view worksheets.</Typography></Alert>
      <Box sx={{ mt: 3 }}><Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate('/flashcard/worksheets')} fullWidth={isMobile}>Back</Button></Box>
    </Box>
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: colors.background, p: { xs: 2, sm: 3, md: 4 } }}>
      {/* Decorative background */}
      <Box sx={{ position: 'fixed', top: -100, left: -100, width: 400, height: 400, borderRadius: '50%', background: `linear-gradient(45deg, ${colors.primary} 30%, ${colors.primaryLight} 90%)`, opacity: 0.05, zIndex: 0 }} />

      {/* Main content */}
      <Box sx={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} spacing={3} sx={{ mb: 4 }}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <IconButton onClick={() => navigate('/flashcard/worksheets')} sx={{ color: colors.primary }}><ArrowBackIcon /></IconButton>
            <Box>
              <Typography variant="h4" sx={{ color: colors.primaryDark, fontWeight: 700, fontSize: { xs: '1.25rem', sm: '2.125rem' } }}>Odd One Out Worksheets</Typography>
              <Typography variant="body1" sx={{ color: colors.primary, fontSize: { xs: '0.8rem', sm: '1rem' }, display: { xs: 'none', sm: 'block' } }}>Create engaging worksheets to identify differences</Typography>
            </Box>
          </Stack>
          {canCreateWorksheets() && <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateDialogOpen(true)} fullWidth={isMobile} sx={{ bgcolor: colors.primary, borderRadius: 3, px: 3, py: 1.5, textTransform: 'none', fontWeight: 600, boxShadow: `0 4px 12px ${colors.primary}25`, '&:hover': { bgcolor: colors.primaryDark } }}>Create Worksheet</Button>}
        </Stack>

        {/* Filters */}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }} sx={{ mb: 3 }}>
          <Stack direction="row" spacing={1} alignItems="center" flex={1}>
            <FilterListIcon sx={{ color: colors.primary }} />
            <FormControl size="small" fullWidth={isMobile} sx={{ minWidth: 150 }}>
              <InputLabel>Category</InputLabel>
              <Select value={categoryFilter} label="Category" onChange={(e) => setCategoryFilter(e.target.value)}>
                <MenuItem value="all">All Categories</MenuItem>
                <MenuItem value="word">Text Items</MenuItem>
                <MenuItem value="images">Image Items</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Stack>

        {/* Error Display */}
        {error && <Alert severity={error.includes('permission') ? 'warning' : 'error'} sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError(null)}>{error}</Alert>}

        {/* Worksheets Display */}
        {isMobile || isTablet ? (
          <Box>
            {loading ? (
              <Box sx={{ textAlign: 'center', py: 8 }}><CircularProgress sx={{ color: colors.primary }} /></Box>
            ) : worksheets.length === 0 ? (
              <Paper sx={{ borderRadius: 3, p: 4, textAlign: 'center' }}>
                <QuestionMarkIcon sx={{ fontSize: 48, color: colors.lightBg, mb: 2 }} />
                <Typography variant="h6" sx={{ color: colors.primary, mb: 2 }}>No worksheets found</Typography>
                {canCreateWorksheets() && <Button variant="outlined" startIcon={<AddIcon />} onClick={() => setCreateDialogOpen(true)} fullWidth={isMobile} sx={{ color: colors.primary, borderColor: colors.primary }}>Create Worksheet</Button>}
              </Paper>
            ) : worksheets.map((w) => <WorksheetCard key={w._id} worksheet={w} />)}
          </Box>
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: 4, boxShadow: `0 4px 20px ${colors.primary}15` }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: colors.lightBg }}>
                  <TableCell sx={{ fontWeight: 600, width: '100px' }}>Preview</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Header</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Items</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Created</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} align="center" sx={{ py: 8 }}><CircularProgress sx={{ color: colors.primary }} /></TableCell></TableRow>
                ) : worksheets.length === 0 ? (
                  <TableRow><TableCell colSpan={6} align="center" sx={{ py: 8 }}><QuestionMarkIcon sx={{ fontSize: 48, color: colors.lightBg, mb: 2 }} /><Typography variant="h6" sx={{ color: colors.primary }}>No worksheets found</Typography></TableCell></TableRow>
                ) : worksheets.map((w) => (
                  <TableRow key={w._id} sx={{ '&:hover': { bgcolor: colors.lightBg } }}>
                    <TableCell>
                      <AvatarGroup max={3} sx={{ '& .MuiAvatar-root': { width: 32, height: 32 } }}>
                        {w.items?.slice(0, 3).map((item, idx) => (
                          <Avatar key={idx} variant="rounded" sx={{ bgcolor: colors.lightBg, cursor: 'pointer', fontSize: '0.6rem' }} onClick={() => { setSelectedWorksheet(w); setPreviewDialogOpen(true); }}>{w.category === 'word' ? item.content?.substring(0, 2) : '🖼️'}</Avatar>
                        ))}
                      </AvatarGroup>
                    </TableCell>
                    <TableCell><Typography variant="body2" sx={{ fontWeight: 500 }}>{w.header}</Typography></TableCell>
                    <TableCell><Chip label={w.category === 'word' ? 'Text Items' : 'Image Items'} icon={w.category === 'word' ? <TextFieldsIcon /> : <ImageIcon />} size="small" sx={{ bgcolor: `${colors.primary}15`, color: colors.primary }} /></TableCell>
                    <TableCell>{w.items?.length || 0} items</TableCell>
                    <TableCell>{new Date(w.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                        <Tooltip title="Preview"><IconButton size="small" onClick={() => { setSelectedWorksheet(w); setPreviewDialogOpen(true); }} sx={{ color: colors.primary }}><VisibilityIcon fontSize="small" /></IconButton></Tooltip>
                        {canDownloadWorksheets() && <Tooltip title="Download"><IconButton size="small" onClick={() => handleDownloadPDF(w)} disabled={generatingPdf} sx={{ color: colors.primary }}>{generatingPdf ? <CircularProgress size={16} /> : <DownloadIcon fontSize="small" />}</IconButton></Tooltip>}
                        {canDeleteWorksheet(w) && <Tooltip title="Delete"><IconButton size="small" onClick={() => { setSelectedWorksheet(w); setDeleteDialogOpen(true); }} sx={{ color: colors.error }}><DeleteIcon fontSize="small" /></IconButton></Tooltip>}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Preview Dialog */}
        <PreviewDialog />

        {/* Create Dialog - COMPLETE WITH ALL FIELDS */}
        <Dialog open={createDialogOpen} onClose={() => !uploading && setCreateDialogOpen(false)} maxWidth="md" fullWidth fullScreen={isMobile} PaperProps={{ sx: { borderRadius: { xs: 0, sm: 4 }, m: { xs: 0, sm: 2 } } }}>
          <DialogTitle sx={{ color: colors.primaryDark, fontWeight: 600, pb: 1, fontSize: { xs: '1.125rem', sm: '1.25rem' }, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            Create Odd One Out Worksheet
            {isMobile && <IconButton edge="end" onClick={() => setCreateDialogOpen(false)} disabled={uploading} sx={{ color: colors.primary }}><CloseIcon /></IconButton>}
          </DialogTitle>
          <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
            <Grid container spacing={{ xs: 2, sm: 3 }} sx={{ mt: 0 }}>
              {/* Header */}
              <Grid item xs={12}>
                <TextField fullWidth label="Worksheet Header" value={formData.header} onChange={(e) => setFormData({ ...formData, header: e.target.value })} error={!!formErrors.header} helperText={formErrors.header} variant="outlined" placeholder="Enter a descriptive header" sx={{ '& .MuiOutlinedInput-root': { fontSize: { xs: '0.875rem', sm: '1rem' }, borderRadius: 2 } }} />
              </Grid>

              {/* Category Toggle */}
              <Grid item xs={12}>
                <FormControl component="fieldset">
                  <FormLabel component="legend" sx={{ color: colors.primaryDark, fontWeight: 600, mb: 1, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Category</FormLabel>
                  <ToggleButtonGroup value={formData.category} exclusive onChange={(e, newCat) => newCat && handleCategoryChange(newCat)} fullWidth size={isMobile ? 'small' : 'medium'}>
                    <ToggleButton value="word"><TextFieldsIcon sx={{ mr: 1, fontSize: { xs: 18, sm: 24 } }} /><Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Text Items</Typography></ToggleButton>
                    <ToggleButton value="images"><ImageIcon sx={{ mr: 1, fontSize: { xs: 18, sm: 24 } }} /><Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Images</Typography></ToggleButton>
                  </ToggleButtonGroup>
                </FormControl>
              </Grid>

              {/* Items Section */}
              <Grid item xs={12}><Divider sx={{ my: { xs: 1, sm: 2 } }}><Typography variant="h6" sx={{ color: colors.primaryDark, fontSize: { xs: '1rem', sm: '1.125rem' } }}>5 Items (Select Odd One Out)</Typography></Divider></Grid>

              {/* Items */}
              {formData.items.map((item, idx) => (
                <Grid item xs={12} key={item.id}>
                  <Card variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, bgcolor: item.isOddOneOut ? `${colors.warning}10` : 'transparent', border: item.isOddOneOut ? `2px solid ${colors.warning}` : undefined }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Radio checked={item.isOddOneOut} onChange={() => handleToggleOddOneOut(item.id)} sx={{ color: colors.primary, '&.Mui-checked': { color: colors.warning } }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, minWidth: 60 }}>Item {idx + 1}</Typography>
                      
                      {formData.category === 'word' ? (
                        <TextField fullWidth value={item.text} onChange={(e) => handleTextChange(item.id, e.target.value)} placeholder={`Enter text for item ${idx + 1}`} size="small" sx={{ flex: 1 }} />
                      ) : (
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flex: 1 }}>
                          <Box sx={{ width: { xs: 60, sm: 80 }, height: { xs: 60, sm: 80 }, border: `2px dashed ${colors.primary}`, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, cursor: 'pointer' }} onClick={() => document.getElementById(`file-${item.id}`).click()}>
                            {item.imagePreview ? <img src={item.imagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '100%' }} /> : <CloudUploadIcon sx={{ color: colors.primary }} />}
                            <input id={`file-${item.id}`} type="file" accept="image/*" onChange={(e) => handleImageSelect(item.id, e)} style={{ display: 'none' }} />
                          </Box>
                          {item.image && (
                            <IconButton size="small" onClick={() => handleRemoveImage(item.id)} sx={{ color: colors.error }}><DeleteIcon /></IconButton>
                          )}
                          {formErrors[`image_${item.id}`] && <Typography variant="caption" color="error">{formErrors[`image_${item.id}`]}</Typography>}
                        </Box>
                      )}
                    </Stack>
                  </Card>
                </Grid>
              ))}

              {formErrors.items && <Grid item xs={12}><Alert severity="error">{formErrors.items}</Alert></Grid>}
              {formErrors.oddOneOut && <Grid item xs={12}><Alert severity="warning">{formErrors.oddOneOut}</Alert></Grid>}
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: { xs: 2, sm: 3 }, pt: { xs: 1, sm: 1 }, flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: { xs: 1, sm: 0 } }}>
            <Button onClick={() => setCreateDialogOpen(false)} disabled={uploading} fullWidth={isMobile} sx={{ color: colors.primary, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Cancel</Button>
            <Button variant="contained" onClick={handleSubmitCreate} disabled={uploading} fullWidth={isMobile} startIcon={uploading ? <CircularProgress size={20} /> : <AddIcon />} sx={{ bgcolor: colors.primary, fontSize: { xs: '0.875rem', sm: '1rem' }, '&:hover': { bgcolor: colors.primaryDark } }}>{uploading ? 'Creating...' : 'Create Worksheet'}</Button>
          </DialogActions>
        </Dialog>

        {/* Delete Dialog */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} fullScreen={isMobile}>
          <DialogTitle>Delete Worksheet</DialogTitle>
          <DialogContent><Typography>Delete "{selectedWorksheet?.header}"?</Typography></DialogContent>
          <DialogActions sx={{ flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: { xs: 1, sm: 0 } }}>
            <Button onClick={() => setDeleteDialogOpen(false)} fullWidth={isMobile}>Cancel</Button>
            <Button variant="contained" onClick={handleDelete} disabled={loading} fullWidth={isMobile} sx={{ bgcolor: colors.error, '&:hover': { bgcolor: '#d32f2f' } }}>{loading ? <CircularProgress size={20} /> : 'Delete'}</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default OddOneOut;