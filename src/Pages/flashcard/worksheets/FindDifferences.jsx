// src/Pages/flashcard/worksheets/FindDifferences.jsx - COMPLETE WITH PREVIEW
// Features: Image thumbnails, preview dialog, dynamic PDF sizing, mobile responsive

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Alert, CircularProgress, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton, Tooltip, Grid, Card,
  CardContent, CardActions, Stack, Chip, Divider, useMediaQuery,
  useTheme as useMuiTheme, LinearProgress, Avatar, AvatarGroup,
} from '@mui/material';
import {
  Add as AddIcon, CloudUpload as CloudUploadIcon, Download as DownloadIcon,
  Delete as DeleteIcon, Search as SearchIcon, ArrowBack as ArrowBackIcon,
  Lock as LockIcon, Image as ImageIcon, Close as CloseIcon,
  Warning as WarningIcon, Compress as CompressIcon, Visibility as VisibilityIcon,
} from '@mui/icons-material';
import { jsPDF } from 'jspdf';
import { useFlashcardAuth } from '../../../contexts/FlashcardAuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILE_SIZE_MB = 5;
const COMPRESSION_QUALITY = 0.8;

const colors = {
  primary: '#6B46C1', primaryDark: '#553C9A', primaryLight: '#8B5CF6',
  background: '#FFFFFF', lightBg: '#F7FAFC', text: '#2D3748',
  textSecondary: '#718096', error: '#E53E3E', success: '#38A169', warning: '#D69E2E',
};

const FindDifferences = () => {
  const navigate = useNavigate();
  const { user } = useFlashcardAuth();
  const fileInput1Ref = useRef(null);
  const fileInput2Ref = useRef(null);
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
  const [header, setHeader] = useState('');
  const [leftImage, setLeftImage] = useState(null);
  const [rightImage, setRightImage] = useState(null);
  const [leftImagePreview, setLeftImagePreview] = useState(null);
  const [rightImagePreview, setRightImagePreview] = useState(null);
  const [numberOfDifferences, setNumberOfDifferences] = useState('');
  const [leftImageSize, setLeftImageSize] = useState(0);
  const [rightImageSize, setRightImageSize] = useState(0);

  const getImageUrl = (imagePath) => `${API_URL.replace('/api', '')}${imagePath}`;
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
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
          let [width, height] = [img.width, img.height];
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
          canvas.getContext('2d').drawImage(img, 0, 0, width, height);
          
          const tryCompress = (q) => {
            canvas.toBlob((blob) => {
              if (!blob) { reject(new Error('Failed to compress')); return; }
              if (blob.size > maxSizeMB * 1024 * 1024 && q > 0.3) {
                tryCompress(q - 0.1);
              } else if (blob.size > maxSizeMB * 1024 * 1024) {
                reject(new Error(`Unable to compress below ${maxSizeMB}MB`));
              } else {
                resolve(new File([blob], file.name, { type: 'image/jpeg', lastModified: Date.now() }));
              }
            }, 'image/jpeg', q);
          };
          tryCompress(COMPRESSION_QUALITY);
        };
      };
    });
  };

  const handleImageSelection = async (file, side) => {
    if (!file) return;
    const [setSizeFunc, setImageFunc, setPreviewFunc] = side === 'left' 
      ? [setLeftImageSize, setLeftImage, setLeftImagePreview]
      : [setRightImageSize, setRightImage, setRightImagePreview];

    if (!file.type.startsWith('image/')) { setError(`${side} file must be an image`); return; }

    const originalSize = file.size;
    setSizeFunc(originalSize);

    if (originalSize > MAX_FILE_SIZE) {
      setError(null);
      setCompressing(true);
      try {
        const compressedFile = await compressImage(file, MAX_FILE_SIZE_MB);
        setSizeFunc(compressedFile.size);
        setImageFunc(compressedFile);
        const reader = new FileReader();
        reader.onloadend = () => setPreviewFunc(reader.result);
        reader.readAsDataURL(compressedFile);
        setError(null);
      } catch (err) {
        setError(err.message || 'Failed to compress image');
        setSizeFunc(0);
        setImageFunc(null);
        setPreviewFunc(null);
      } finally {
        setCompressing(false);
      }
    } else {
      setImageFunc(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewFunc(reader.result);
      reader.readAsDataURL(file);
      setError(null);
    }
  };

  const hasPermission = (permission) => user?.permissions?.[permission] === true;
  const canViewWorksheets = () => user?.role === 'admin' || user?.role === 'teacher' || hasPermission('canView') || hasPermission('canDownload');
  const canCreateWorksheets = () => user?.role === 'admin' || user?.role === 'teacher' || hasPermission('canUpload');
  const canDeleteWorksheet = (worksheet) => user?.role === 'admin' || user?.role === 'teacher' || worksheet?.userId === user?.id || hasPermission('canDelete');
  const canDownloadWorksheets = () => user?.role === 'admin' || user?.role === 'teacher' || hasPermission('canView') || hasPermission('canDownload');

  useEffect(() => { if (canViewWorksheets()) fetchWorksheets(); }, [user]);

  const fetchWorksheets = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('flashcard_auth_token');
      if (!token) { setError('Please log in'); setLoading(false); return; }
      
      const response = await fetch(`${API_URL}/find-differences`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      
      if (response.status === 401) { setError('Session expired'); setLoading(false); return; }
      if (!response.ok) throw new Error('Failed to fetch');
      
      const data = await response.json();
      setWorksheets(data.data?.worksheets || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWorksheet = async () => {
    if (!header.trim()) { setError('Enter a header'); return; }
    if (!leftImage || !rightImage) { setError('Upload both images'); return; }
    const totalSize = leftImageSize + rightImageSize;
    if (totalSize > MAX_FILE_SIZE * 2) { setError(`Combined size too large: ${formatFileSize(totalSize)}`); return; }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('header', header);
      formData.append('images', leftImage);
      formData.append('images', rightImage);
      if (numberOfDifferences) formData.append('numberOfDifferences', numberOfDifferences);

      const token = localStorage.getItem('flashcard_auth_token');
      const response = await fetch(`${API_URL}/find-differences`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });

      if (response.status === 413) throw new Error(`Files too large: ${formatFileSize(totalSize)}`);
      if (response.status === 401) { setError('Session expired'); setUploading(false); return; }
      if (!response.ok) throw new Error('Failed to create');

      setCreateDialogOpen(false);
      setHeader('');
      setLeftImage(null);
      setRightImage(null);
      setLeftImagePreview(null);
      setRightImagePreview(null);
      setNumberOfDifferences('');
      setLeftImageSize(0);
      setRightImageSize(0);
      fetchWorksheets();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteWorksheet = async () => {
    if (!selectedWorksheet) return;
    try {
      const token = localStorage.getItem('flashcard_auth_token');
      const response = await fetch(`${API_URL}/find-differences/${selectedWorksheet._id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error('Failed to delete');
      setDeleteDialogOpen(false);
      setSelectedWorksheet(null);
      fetchWorksheets();
    } catch (err) {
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
    if (!canDownloadWorksheets()) { setError('No download permission'); return; }
    try {
      setGeneratingPdf(true);
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const [pageWidth, pageHeight, margin] = [210, 297, 15];

      pdf.setDrawColor(0, 0, 0);
      pdf.setLineDashPattern([3, 3], 0);
      pdf.setLineWidth(1);
      pdf.rect(margin, margin, pageWidth - 2*margin, pageHeight - 2*margin, 'S');

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(24);
      pdf.text('FIND THE DIFFERENCES', pageWidth/2, margin + 20, { align: 'center' });

      pdf.setFontSize(16);
      pdf.setTextColor(60, 60, 60);
      const headerLines = pdf.splitTextToSize(worksheet.header || 'Untitled', pageWidth - 2*margin - 20);
      let currentY = margin + 35;
      headerLines.forEach((line, i) => pdf.text(line, pageWidth/2, currentY + i*7, { align: 'center' }));
      currentY += headerLines.length * 7 + 10;

      if (worksheet.numberOfDifferences) {
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'italic');
        pdf.setTextColor(80, 80, 80);
        pdf.text(`Can you find ${worksheet.numberOfDifferences} differences?`, pageWidth/2, currentY, { align: 'center' });
        currentY += 15;
      } else {
        currentY += 8;
      }

      const baseUrl = API_URL.replace('/api', '');
      const [leftImg, rightImg] = await Promise.all([
        loadImage(`${baseUrl}${worksheet.leftImage}`),
        loadImage(`${baseUrl}${worksheet.rightImage}`)
      ]);

      const availableWidth = pageWidth - 2*margin - 20;
      const imgX = margin + 10;
      const bottomReservedSpace = 18;
      const availableHeight = pageHeight - currentY - margin - bottomReservedSpace;
      const [labelHeight, spacing, padding] = [6, 10, 6];
      const availableForImages = availableHeight - labelHeight*2 - spacing - padding;
      const maxImgHeight = availableForImages / 2;
      const imgHeight = Math.min(availableWidth * 0.65, maxImgHeight);
      const imgWidth = availableWidth;

      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(0, 0, 0);
      pdf.text('Image A', imgX + imgWidth/2, currentY, { align: 'center' });
      currentY += labelHeight;

      pdf.setDrawColor(120, 120, 120);
      pdf.setLineWidth(0.5);
      pdf.setLineDashPattern([], 0);
      pdf.rect(imgX, currentY, imgWidth, imgHeight);
      pdf.addImage(leftImg, 'JPEG', imgX + 2, currentY + 2, imgWidth - 4, imgHeight - 4);
      currentY += imgHeight + spacing;

      pdf.text('Image B', imgX + imgWidth/2, currentY, { align: 'center' });
      currentY += labelHeight;
      pdf.rect(imgX, currentY, imgWidth, imgHeight);
      pdf.addImage(rightImg, 'JPEG', imgX + 2, currentY + 2, imgWidth - 4, imgHeight - 4);
      currentY += imgHeight;

      pdf.setFontSize(10);
      pdf.setTextColor(80, 80, 80);
      pdf.setFont('helvetica', 'italic');
      const instructions = 'Instructions: Circle or mark all the differences you can find between Image A and Image B.';
      pdf.splitTextToSize(instructions, pageWidth - 2*margin - 20).forEach((line, i) =>
        pdf.text(line, pageWidth/2, currentY + 10 + i*5, { align: 'center' })
      );

      pdf.save(`find-differences-${(worksheet.header || 'worksheet').replace(/[^a-zA-Z0-9]/g, '-')}.pdf`);
    } catch (err) {
      setError(`PDF generation failed: ${err.message}`);
    } finally {
      setGeneratingPdf(false);
    }
  };

  const WorksheetCard = ({ worksheet }) => (
    <Card sx={{ borderRadius: { xs: 2, sm: 3 }, boxShadow: '0 2px 8px #f57c0010', mb: 2, '&:hover': { boxShadow: '0 4px 16px #f57c0020' } }}>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
            <Avatar src={getImageUrl(worksheet.leftImage)} variant="rounded" sx={{ width: 60, height: 60, cursor: 'pointer' }}
              onClick={() => { setSelectedWorksheet(worksheet); setPreviewDialogOpen(true); }} />
            <Avatar src={getImageUrl(worksheet.rightImage)} variant="rounded" sx={{ width: 60, height: 60, cursor: 'pointer' }}
              onClick={() => { setSelectedWorksheet(worksheet); setPreviewDialogOpen(true); }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, color: colors.primaryDark, fontSize: { xs: '1rem', sm: '1.125rem' }, mb: 1, wordBreak: 'break-word' }}>
              {worksheet.header}
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
              {worksheet.numberOfDifferences && (
                <Chip label={`${worksheet.numberOfDifferences} differences`} size="small" sx={{ bgcolor: '#f57c0015', color: '#f57c00', fontWeight: 500, fontSize: { xs: '0.7rem', sm: '0.75rem' }, height: { xs: 24, sm: 28 } }} />
              )}
              <Chip icon={<ImageIcon />} label="2 images" size="small" sx={{ bgcolor: colors.lightBg, color: colors.primary, fontSize: { xs: '0.7rem', sm: '0.75rem' }, height: { xs: 24, sm: 28 } }} />
            </Stack>
          </Box>
          <Divider />
          <Typography variant="caption" sx={{ color: colors.primary, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
            Created: {new Date(worksheet.createdAt).toLocaleDateString()}
          </Typography>
        </Stack>
      </CardContent>
      <CardActions sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 }, pt: 0 }}>
        <Stack direction="row" spacing={1} width="100%">
          <Button variant="outlined" size="small" startIcon={<VisibilityIcon />} onClick={() => { setSelectedWorksheet(worksheet); setPreviewDialogOpen(true); }} fullWidth
            sx={{ color: '#f57c00', borderColor: '#f57c00', fontSize: { xs: '0.75rem', sm: '0.875rem' }, py: { xs: 0.75, sm: 1 }, textTransform: 'none', '&:hover': { borderColor: '#e65100', bgcolor: '#f57c0010' } }}>
            Preview
          </Button>
          {canDownloadWorksheets() ? (
            <Button variant="contained" size="small" startIcon={generatingPdf ? <CircularProgress size={16} /> : <DownloadIcon />} onClick={() => generatePDF(worksheet)} disabled={generatingPdf} fullWidth
              sx={{ bgcolor: '#f57c00', color: 'white', fontSize: { xs: '0.75rem', sm: '0.875rem' }, py: { xs: 0.75, sm: 1 }, textTransform: 'none', '&:hover': { bgcolor: '#e65100' } }}>
              Download
            </Button>
          ) : (
            <Button variant="outlined" size="small" startIcon={<LockIcon />} disabled fullWidth sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, py: { xs: 0.75, sm: 1 }, textTransform: 'none' }}>Locked</Button>
          )}
          {canDeleteWorksheet(worksheet) && (
            <IconButton size="small" onClick={() => { setSelectedWorksheet(worksheet); setDeleteDialogOpen(true); }} sx={{ color: colors.error, border: `1px solid ${colors.error}30`, borderRadius: 1, px: { xs: 1.5, sm: 2 } }}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          )}
        </Stack>
      </CardActions>
    </Card>
  );

  if (!user) return <Box sx={{ p: { xs: 2, sm: 3 } }}><Alert severity="info" icon={<LockIcon />}>Please log in to access worksheets.</Alert></Box>;
  if (!canViewWorksheets()) return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Alert severity="warning" icon={<LockIcon />} sx={{ borderRadius: 2 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>Access Restricted</Typography>
        <Typography>You don't have permission to view worksheets.</Typography>
      </Alert>
      <Box sx={{ mt: 3 }}><Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate('/flashcard/worksheets')} fullWidth={isMobile}>Back</Button></Box>
    </Box>
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: colors.background, p: { xs: 2, sm: 3, md: 4 } }}>
      <Box sx={{ position: 'fixed', top: -100, left: -100, width: 400, height: 400, borderRadius: '50%', background: 'linear-gradient(45deg, #f57c00 30%, #ff9800 90%)', opacity: 0.05, zIndex: 0 }} />
      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} spacing={3} sx={{ mb: 4 }}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <IconButton onClick={() => navigate('/flashcard/worksheets')} sx={{ color: colors.primary }}><ArrowBackIcon /></IconButton>
            <Box>
              <Typography variant="h4" sx={{ color: colors.primaryDark, fontWeight: 700, fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2.125rem' } }}>Find the Differences</Typography>
              <Typography variant="body1" sx={{ color: colors.primary, fontSize: { xs: '0.8rem', sm: '1rem' }, display: { xs: 'none', sm: 'block' } }}>Create engaging spot-the-difference worksheets</Typography>
            </Box>
          </Stack>
          {canCreateWorksheets() && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateDialogOpen(true)} fullWidth={isMobile}
              sx={{ bgcolor: '#f57c00', color: 'white', borderRadius: 3, px: 3, py: 1.5, textTransform: 'none', fontWeight: 600, boxShadow: '0 4px 12px #f57c0025', '&:hover': { bgcolor: '#e65100', boxShadow: '0 6px 20px #f57c0035' } }}>
              Create Worksheet
            </Button>
          )}
        </Stack>

        {error && <Alert severity={error.includes('permission') ? 'warning' : 'error'} sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError(null)}>{error}</Alert>}
        {compressing && (
          <Alert severity="info" icon={<CompressIcon />} sx={{ mb: 3, borderRadius: 2 }}>
            <Typography variant="body2" sx={{ mb: 1 }}>Compressing image to meet size requirements...</Typography>
            <LinearProgress />
          </Alert>
        )}

        {isMobile || isTablet ? (
          <Box>
            {loading ? (
              <Box sx={{ textAlign: 'center', py: 8 }}><CircularProgress sx={{ color: '#f57c00' }} /></Box>
            ) : worksheets.length === 0 ? (
              <Paper sx={{ borderRadius: 3, p: 4, textAlign: 'center' }}>
                <SearchIcon sx={{ fontSize: 48, color: colors.lightBg, mb: 2 }} />
                <Typography variant="h6" sx={{ color: colors.primary, mb: 2 }}>No worksheets found</Typography>
                {canCreateWorksheets() && <Button variant="outlined" startIcon={<AddIcon />} onClick={() => setCreateDialogOpen(true)} fullWidth={isMobile} sx={{ color: '#f57c00', borderColor: '#f57c00' }}>Create Worksheet</Button>}
              </Paper>
            ) : worksheets.map((w) => <WorksheetCard key={w._id} worksheet={w} />)}
          </Box>
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: 4, boxShadow: '0 4px 20px #f57c0015' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: colors.lightBg }}>
                  <TableCell sx={{ fontWeight: 600, width: '100px' }}>Preview</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Header</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Differences</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Created</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={5} align="center" sx={{ py: 8 }}><CircularProgress sx={{ color: '#f57c00' }} /></TableCell></TableRow>
                ) : worksheets.length === 0 ? (
                  <TableRow><TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                    <SearchIcon sx={{ fontSize: 48, color: colors.lightBg, mb: 2 }} />
                    <Typography variant="h6" sx={{ color: colors.primary }}>No worksheets found</Typography>
                  </TableCell></TableRow>
                ) : worksheets.map((w) => (
                  <TableRow key={w._id} sx={{ '&:hover': { bgcolor: colors.lightBg } }}>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Avatar src={getImageUrl(w.leftImage)} variant="rounded" sx={{ width: 40, height: 40, cursor: 'pointer' }}
                          onClick={() => { setSelectedWorksheet(w); setPreviewDialogOpen(true); }} />
                        <Avatar src={getImageUrl(w.rightImage)} variant="rounded" sx={{ width: 40, height: 40, cursor: 'pointer' }}
                          onClick={() => { setSelectedWorksheet(w); setPreviewDialogOpen(true); }} />
                      </Box>
                    </TableCell>
                    <TableCell><Typography variant="body2" sx={{ fontWeight: 500 }}>{w.header}</Typography></TableCell>
                    <TableCell>
                      {w.numberOfDifferences ? (
                        <Chip label={`${w.numberOfDifferences} differences`} size="small" sx={{ bgcolor: '#f57c0015', color: '#f57c00', fontWeight: 500 }} />
                      ) : (<Typography variant="body2" sx={{ color: colors.primary }}>-</Typography>)}
                    </TableCell>
                    <TableCell>{new Date(w.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                        <Tooltip title="Preview"><IconButton size="small" onClick={() => { setSelectedWorksheet(w); setPreviewDialogOpen(true); }} sx={{ color: '#f57c00' }}><VisibilityIcon fontSize="small" /></IconButton></Tooltip>
                        {canDownloadWorksheets() && <Tooltip title="Download"><IconButton size="small" onClick={() => generatePDF(w)} disabled={generatingPdf} sx={{ color: '#f57c00' }}>{generatingPdf ? <CircularProgress size={16} /> : <DownloadIcon fontSize="small" />}</IconButton></Tooltip>}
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
        <Dialog open={previewDialogOpen} onClose={() => setPreviewDialogOpen(false)} maxWidth="md" fullWidth fullScreen={isMobile}>
          <DialogTitle sx={{ bgcolor: '#f57c00', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>{selectedWorksheet?.header}</Typography>
            <IconButton onClick={() => setPreviewDialogOpen(false)} sx={{ color: 'white' }} size="small"><CloseIcon /></IconButton>
          </DialogTitle>
          <DialogContent sx={{ p: 3, mt: 2 }}>
            <Stack spacing={3}>
              {selectedWorksheet?.numberOfDifferences && (
                <Chip label={`Find ${selectedWorksheet.numberOfDifferences} differences`} sx={{ bgcolor: '#f57c0015', color: '#f57c00', width: 'fit-content', fontWeight: 500 }} />
              )}
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>Image A</Typography>
                  <Box sx={{ border: '2px solid', borderColor: colors.lightBg, borderRadius: 2, overflow: 'hidden', bgcolor: colors.lightBg }}>
                    <img src={getImageUrl(selectedWorksheet?.leftImage || '')} alt="Image A" style={{ width: '100%', display: 'block' }} />
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>Image B</Typography>
                  <Box sx={{ border: '2px solid', borderColor: colors.lightBg, borderRadius: 2, overflow: 'hidden', bgcolor: colors.lightBg }}>
                    <img src={getImageUrl(selectedWorksheet?.rightImage || '')} alt="Image B" style={{ width: '100%', display: 'block' }} />
                  </Box>
                </Grid>
              </Grid>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setPreviewDialogOpen(false)}>Close</Button>
            {canDownloadWorksheets() && <Button variant="contained" startIcon={<DownloadIcon />} onClick={() => { setPreviewDialogOpen(false); generatePDF(selectedWorksheet); }} sx={{ bgcolor: '#f57c00', '&:hover': { bgcolor: '#e65100' } }}>Download PDF</Button>}
          </DialogActions>
        </Dialog>

        {/* Create Dialog */}
        <Dialog open={createDialogOpen} onClose={() => !uploading && !compressing && setCreateDialogOpen(false)} maxWidth="md" fullWidth fullScreen={isMobile}>
          <DialogTitle sx={{ bgcolor: '#f57c00', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            Create Find the Differences
            {isMobile && <IconButton edge="end" onClick={() => setCreateDialogOpen(false)} disabled={uploading || compressing} sx={{ color: 'white' }}><CloseIcon /></IconButton>}
          </DialogTitle>
          <DialogContent sx={{ mt: 3, px: { xs: 2, sm: 3 } }}>
            <Alert severity="info" icon={<WarningIcon />} sx={{ mb: 3, borderRadius: 2 }}>
              <Typography variant="body2"><strong>File size limit:</strong> {MAX_FILE_SIZE_MB}MB per image. Large images will be automatically compressed.</Typography>
            </Alert>
            <TextField label="Worksheet Header" fullWidth value={header} onChange={(e) => setHeader(e.target.value)} sx={{ mb: 3 }} placeholder="e.g., Find 5 Differences" />
            <TextField label="Number of Differences (Optional)" fullWidth type="number" value={numberOfDifferences} onChange={(e) => setNumberOfDifferences(e.target.value)} sx={{ mb: 3 }} InputProps={{ inputProps: { min: 1, max: 20 } }} />
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Stack spacing={1}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Left Image</Typography>
                    {leftImageSize > 0 && <Chip label={formatFileSize(leftImageSize)} size="small" color={leftImageSize > MAX_FILE_SIZE ? 'warning' : 'success'} sx={{ fontSize: '0.7rem' }} />}
                  </Box>
                  <input ref={fileInput1Ref} type="file" accept="image/*" onChange={(e) => handleImageSelection(e.target.files[0], 'left')} style={{ display: 'none' }} />
                  <Card variant="outlined" sx={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: compressing ? 'not-allowed' : 'pointer', bgcolor: colors.lightBg, border: '2px dashed #f57c00', opacity: compressing ? 0.5 : 1 }}
                    onClick={() => !compressing && fileInput1Ref.current?.click()}>
                    {leftImagePreview ? (
                      <img src={leftImagePreview} alt="Left preview" style={{ maxWidth: '100%', maxHeight: '100%' }} />
                    ) : (
                      <Stack alignItems="center" spacing={1}>
                        <CloudUploadIcon sx={{ fontSize: 48, color: '#f57c00' }} />
                        <Typography variant="body2" sx={{ color: colors.primary }}>Click to upload</Typography>
                        <Typography variant="caption" sx={{ color: colors.textSecondary }}>Max {MAX_FILE_SIZE_MB}MB</Typography>
                      </Stack>
                    )}
                  </Card>
                </Stack>
              </Grid>
              <Grid item xs={12} md={6}>
                <Stack spacing={1}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Right Image</Typography>
                    {rightImageSize > 0 && <Chip label={formatFileSize(rightImageSize)} size="small" color={rightImageSize > MAX_FILE_SIZE ? 'warning' : 'success'} sx={{ fontSize: '0.7rem' }} />}
                  </Box>
                  <input ref={fileInput2Ref} type="file" accept="image/*" onChange={(e) => handleImageSelection(e.target.files[0], 'right')} style={{ display: 'none' }} />
                  <Card variant="outlined" sx={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: compressing ? 'not-allowed' : 'pointer', bgcolor: colors.lightBg, border: '2px dashed #f57c00', opacity: compressing ? 0.5 : 1 }}
                    onClick={() => !compressing && fileInput2Ref.current?.click()}>
                    {rightImagePreview ? (
                      <img src={rightImagePreview} alt="Right preview" style={{ maxWidth: '100%', maxHeight: '100%' }} />
                    ) : (
                      <Stack alignItems="center" spacing={1}>
                        <CloudUploadIcon sx={{ fontSize: 48, color: '#f57c00' }} />
                        <Typography variant="body2" sx={{ color: colors.primary }}>Click to upload</Typography>
                        <Typography variant="caption" sx={{ color: colors.textSecondary }}>Max {MAX_FILE_SIZE_MB}MB</Typography>
                      </Stack>
                    )}
                  </Card>
                </Stack>
              </Grid>
            </Grid>
            {(leftImageSize > 0 || rightImageSize > 0) && (
              <Box sx={{ mt: 2, p: 2, bgcolor: colors.lightBg, borderRadius: 2 }}>
                <Typography variant="caption" sx={{ color: colors.textSecondary }}>Total size: {formatFileSize(leftImageSize + rightImageSize)}</Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3, flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: { xs: 1, sm: 0 } }}>
            <Button onClick={() => setCreateDialogOpen(false)} disabled={uploading || compressing} fullWidth={isMobile}>Cancel</Button>
            <Button variant="contained" onClick={handleCreateWorksheet} disabled={uploading || compressing || !header || !leftImage || !rightImage} fullWidth={isMobile}
              sx={{ bgcolor: '#f57c00', '&:hover': { bgcolor: '#e65100' } }}>
              {uploading ? <><CircularProgress size={20} sx={{ mr: 1 }} /> Uploading...</> : compressing ? 'Compressing...' : 'Create'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Dialog */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} fullScreen={isMobile}>
          <DialogTitle>Delete Worksheet</DialogTitle>
          <DialogContent>
            <Typography sx={{ mb: 2 }}>Are you sure you want to delete this worksheet? This action cannot be undone.</Typography>
            {selectedWorksheet && (
              <Box sx={{ p: 2, bgcolor: colors.lightBg, borderRadius: 2 }}>
                <Typography sx={{ fontWeight: 500, wordBreak: 'break-word' }}>"{selectedWorksheet.header}"</Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3, flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: { xs: 1, sm: 0 } }}>
            <Button onClick={() => setDeleteDialogOpen(false)} fullWidth={isMobile}>Cancel</Button>
            <Button variant="contained" onClick={handleDeleteWorksheet} fullWidth={isMobile} sx={{ bgcolor: colors.error, '&:hover': { bgcolor: '#d32f2f' } }}>Delete</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default FindDifferences;