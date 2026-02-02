// src/Pages/flashcard/worksheets/Counting.jsx - COMPLETE WITH PREVIEW
// Features: Thumbnail previews, preview dialog, single-item enhancement, mobile responsive

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Alert, CircularProgress, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton, Tooltip, Grid, Card,
  CardContent, CardActions, Stack, Chip, Divider, FormControl, InputLabel,
  Select, MenuItem, useMediaQuery, useTheme as useMuiTheme, Avatar, AvatarGroup,
} from '@mui/material';
import {
  Add as AddIcon, CloudUpload as CloudUploadIcon, Download as DownloadIcon,
  Delete as DeleteIcon, Calculate as CalculateIcon, ArrowBack as ArrowBackIcon,
  Lock as LockIcon, Close as CloseIcon, Visibility as VisibilityIcon,
} from '@mui/icons-material';
import { jsPDF } from 'jspdf';
import { useFlashcardAuth } from '../../../contexts/FlashcardAuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const colors = {
  primary: '#6B46C1', primaryDark: '#553C9A', primaryLight: '#8B5CF6',
  background: '#FFFFFF', lightBg: '#F7FAFC', text: '#2D3748',
  textSecondary: '#718096', error: '#E53E3E', success: '#38A169', warning: '#D69E2E',
};

const Counting = () => {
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
  const [header, setHeader] = useState('');
  const [category, setCategory] = useState('count-and-write');
  const [items, setItems] = useState([]);

  const getImageUrl = (imagePath) => `${API_URL.replace('/api', '')}${imagePath}`;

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
      
      const response = await fetch(`${API_URL}/counting`, {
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

  const handleAddItem = () => {
    if (items.length >= 10) { setError('Maximum 10 items'); return; }
    setItems([...items, { image: null, imagePreview: null, label: '', correctCount: '' }]);
  };

  const handleRemoveItem = (index) => setItems(items.filter((_, i) => i !== index));

  const handleItemImageChange = (index, e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newItems = [...items];
        newItems[index].image = file;
        newItems[index].imagePreview = reader.result;
        setItems(newItems);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const handleCreateWorksheet = async () => {
    if (!header.trim()) { setError('Enter a header'); return; }
    if (items.length < 1) { setError('Add at least 1 item'); return; }
    if (items.some(item => !item.image || !item.label || !item.correctCount)) {
      setError('All items need image, label, and count');
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('header', header);
      formData.append('category', category);
      formData.append('items', JSON.stringify(items.map(i => ({ label: i.label, correctCount: i.correctCount }))));
      items.forEach(item => formData.append('images', item.image));

      const token = localStorage.getItem('flashcard_auth_token');
      const response = await fetch(`${API_URL}/counting`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });

      if (!response.ok) throw new Error('Failed to create');

      setCreateDialogOpen(false);
      setHeader('');
      setCategory('count-and-write');
      setItems([]);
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
      const response = await fetch(`${API_URL}/counting/${selectedWorksheet._id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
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
      pdf.text('COUNTING WORKSHEET', pageWidth/2, margin + 25, { align: 'center' });

      pdf.setFontSize(16);
      pdf.setTextColor(60, 60, 60);
      const headerLines = pdf.splitTextToSize(worksheet.header || 'Untitled', pageWidth - 2*margin - 20);
      let currentY = margin + 45;
      headerLines.forEach((line, i) => pdf.text(line, pageWidth/2, currentY + i*8, { align: 'center' }));
      currentY += headerLines.length * 8 + 15;

      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'italic');
      pdf.setTextColor(80, 80, 80);
      pdf.text(worksheet.category === 'count-and-write' ? 'Count and Write' : 'Count and Match', pageWidth/2, currentY, { align: 'center' });
      currentY += 20;

      const baseUrl = API_URL.replace('/api', '');
      
      if (worksheet.items.length === 1) {
        const item = worksheet.items[0];
        const availableWidth = pageWidth - 2*margin - 40;
        const itemWidth = availableWidth * 0.8;
        const maxItemHeight = (pageHeight - currentY - margin - 25) * 0.7;
        const xPos = (pageWidth - itemWidth) / 2;
        const imgHeight = Math.min(maxItemHeight - 25, itemWidth * 0.75);
        
        pdf.setDrawColor(100, 100, 100);
        pdf.setFillColor(250, 250, 250);
        pdf.setLineWidth(1.5);
        pdf.setLineDashPattern([], 0);
        pdf.roundedRect(xPos, currentY, itemWidth, imgHeight + 25, 5, 5, 'FD');

        const img = await loadImage(`${baseUrl}${item.image}`);
        pdf.addImage(img, 'JPEG', xPos + 8, currentY + 8, itemWidth - 16, imgHeight - 8);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(16);
        pdf.setTextColor(40, 40, 40);
        pdf.text(item.label, xPos + itemWidth/2, currentY + imgHeight + 15, { align: 'center' });
      } else {
        const itemsPerRow = 2;
        const itemWidth = (pageWidth - 2*margin - 40) / itemsPerRow;
        const [itemHeight, spacing] = [55, 15];

        for (let i = 0; i < worksheet.items.length; i++) {
          const [col, row] = [i % itemsPerRow, Math.floor(i / itemsPerRow)];
          if (row > 0 && col === 0) {
            currentY += itemHeight + spacing;
            if (currentY + itemHeight > pageHeight - margin - 20) {
              pdf.addPage();
              currentY = margin + 20;
            }
          }

          const xPos = margin + 10 + col * (itemWidth + 20);
          pdf.setDrawColor(120, 120, 120);
          pdf.setLineWidth(0.5);
          pdf.setLineDashPattern([], 0);
          pdf.rect(xPos, currentY, itemWidth, itemHeight);

          const img = await loadImage(`${baseUrl}${worksheet.items[i].image}`);
          pdf.addImage(img, 'JPEG', xPos + 5, currentY + 5, itemWidth - 10, 35);
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(10);
          pdf.setTextColor(0, 0, 0);
          pdf.text(worksheet.items[i].label, xPos + itemWidth/2, currentY + 47, { align: 'center' });
        }
      }

      pdf.setFontSize(11);
      pdf.setTextColor(80, 80, 80);
      pdf.setFont('helvetica', 'italic');
      const instructions = worksheet.category === 'count-and-write' 
        ? 'Instructions: Count the objects in each picture and write the number below.'
        : 'Instructions: Count the objects in each picture and match them to the correct number.';
      pdf.splitTextToSize(instructions, pageWidth - 2*margin - 20).forEach((line, i) => 
        pdf.text(line, pageWidth/2, pageHeight - margin - 12 + i*5, { align: 'center' })
      );

      pdf.save(`counting-${(worksheet.header || 'worksheet').replace(/[^a-zA-Z0-9]/g, '-')}.pdf`);
    } catch (err) {
      setError(`PDF generation failed: ${err.message}`);
    } finally {
      setGeneratingPdf(false);
    }
  };

  const WorksheetCard = ({ worksheet }) => (
    <Card sx={{ borderRadius: { xs: 2, sm: 3 }, boxShadow: '0 2px 8px #0288d110', mb: 2, '&:hover': { boxShadow: '0 4px 16px #0288d120' } }}>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', gap: 1, mb: 1, overflow: 'hidden' }}>
            <AvatarGroup max={4} sx={{ '& .MuiAvatar-root': { width: 48, height: 48, border: 2 } }}>
              {worksheet.items?.slice(0, 4).map((item, idx) => (
                <Avatar key={idx} src={getImageUrl(item.image)} variant="rounded" sx={{ bgcolor: colors.lightBg, cursor: 'pointer' }}
                  onClick={() => { setSelectedWorksheet(worksheet); setPreviewDialogOpen(true); }} />
              ))}
            </AvatarGroup>
            {worksheet.items?.length > 4 && <Chip label={`+${worksheet.items.length - 4}`} size="small" sx={{ alignSelf: 'center' }} />}
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, color: colors.primaryDark, fontSize: { xs: '1rem', sm: '1.125rem' }, mb: 1, wordBreak: 'break-word' }}>
              {worksheet.header}
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
              <Chip label={worksheet.category.replace('-', ' ')} size="small" sx={{ bgcolor: '#0288d115', color: '#0288d1', textTransform: 'capitalize', fontSize: { xs: '0.7rem', sm: '0.75rem' }, height: { xs: 24, sm: 28 } }} />
              <Chip label={`${worksheet.items?.length || 0} items`} size="small" sx={{ bgcolor: colors.lightBg, color: colors.primary, fontSize: { xs: '0.7rem', sm: '0.75rem' }, height: { xs: 24, sm: 28 } }} />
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
            sx={{ color: '#0288d1', borderColor: '#0288d1', fontSize: { xs: '0.75rem', sm: '0.875rem' }, py: { xs: 0.75, sm: 1 }, textTransform: 'none', '&:hover': { borderColor: '#01579b', bgcolor: '#0288d110' } }}>
            Preview
          </Button>
          {canDownloadWorksheets() ? (
            <Button variant="contained" size="small" startIcon={generatingPdf ? <CircularProgress size={16} /> : <DownloadIcon />} onClick={() => generatePDF(worksheet)} disabled={generatingPdf} fullWidth
              sx={{ bgcolor: '#0288d1', color: 'white', fontSize: { xs: '0.75rem', sm: '0.875rem' }, py: { xs: 0.75, sm: 1 }, textTransform: 'none', '&:hover': { bgcolor: '#01579b' } }}>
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
      <Box sx={{ position: 'fixed', top: -100, left: -100, width: 400, height: 400, borderRadius: '50%', background: 'linear-gradient(45deg, #0288d1 30%, #03a9f4 90%)', opacity: 0.05, zIndex: 0 }} />
      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} spacing={3} sx={{ mb: 4 }}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <IconButton onClick={() => navigate('/flashcard/worksheets')} sx={{ color: colors.primary }}><ArrowBackIcon /></IconButton>
            <Box>
              <Typography variant="h4" sx={{ color: colors.primaryDark, fontWeight: 700, fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2.125rem' } }}>Counting Worksheets</Typography>
              <Typography variant="body1" sx={{ color: colors.primary, fontSize: { xs: '0.8rem', sm: '1rem' }, display: { xs: 'none', sm: 'block' } }}>Create counting and number recognition worksheets</Typography>
            </Box>
          </Stack>
          {canCreateWorksheets() && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateDialogOpen(true)} fullWidth={isMobile}
              sx={{ bgcolor: '#0288d1', color: 'white', borderRadius: 3, px: 3, py: 1.5, textTransform: 'none', fontWeight: 600, boxShadow: '0 4px 12px #0288d125', '&:hover': { bgcolor: '#01579b', boxShadow: '0 6px 20px #0288d135' } }}>
              Create Worksheet
            </Button>
          )}
        </Stack>

        {error && <Alert severity={error.includes('permission') ? 'warning' : 'error'} sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError(null)}>{error}</Alert>}

        {isMobile || isTablet ? (
          <Box>
            {loading ? (
              <Box sx={{ textAlign: 'center', py: 8 }}><CircularProgress sx={{ color: '#0288d1' }} /></Box>
            ) : worksheets.length === 0 ? (
              <Paper sx={{ borderRadius: 3, p: 4, textAlign: 'center' }}>
                <CalculateIcon sx={{ fontSize: 48, color: colors.lightBg, mb: 2 }} />
                <Typography variant="h6" sx={{ color: colors.primary, mb: 2 }}>No worksheets found</Typography>
                {canCreateWorksheets() && <Button variant="outlined" startIcon={<AddIcon />} onClick={() => setCreateDialogOpen(true)} fullWidth={isMobile} sx={{ color: '#0288d1', borderColor: '#0288d1' }}>Create Worksheet</Button>}
              </Paper>
            ) : worksheets.map((w) => <WorksheetCard key={w._id} worksheet={w} />)}
          </Box>
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: 4, boxShadow: '0 4px 20px #0288d115' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: colors.lightBg }}>
                  <TableCell sx={{ fontWeight: 600, width: '80px' }}>Preview</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Header</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Items</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Created</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} align="center" sx={{ py: 8 }}><CircularProgress sx={{ color: '#0288d1' }} /></TableCell></TableRow>
                ) : worksheets.length === 0 ? (
                  <TableRow><TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                    <CalculateIcon sx={{ fontSize: 48, color: colors.lightBg, mb: 2 }} />
                    <Typography variant="h6" sx={{ color: colors.primary }}>No worksheets found</Typography>
                  </TableCell></TableRow>
                ) : worksheets.map((w) => (
                  <TableRow key={w._id} sx={{ '&:hover': { bgcolor: colors.lightBg } }}>
                    <TableCell>
                      <AvatarGroup max={3} sx={{ '& .MuiAvatar-root': { width: 32, height: 32 } }}>
                        {w.items?.slice(0, 3).map((item, idx) => (
                          <Avatar key={idx} src={getImageUrl(item.image)} variant="rounded" sx={{ bgcolor: colors.lightBg, cursor: 'pointer' }}
                            onClick={() => { setSelectedWorksheet(w); setPreviewDialogOpen(true); }} />
                        ))}
                      </AvatarGroup>
                    </TableCell>
                    <TableCell><Typography variant="body2" sx={{ fontWeight: 500 }}>{w.header}</Typography></TableCell>
                    <TableCell><Chip label={w.category.replace('-', ' ')} size="small" sx={{ bgcolor: '#0288d115', color: '#0288d1', textTransform: 'capitalize' }} /></TableCell>
                    <TableCell>{w.items?.length || 0}</TableCell>
                    <TableCell>{new Date(w.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                        <Tooltip title="Preview"><IconButton size="small" onClick={() => { setSelectedWorksheet(w); setPreviewDialogOpen(true); }} sx={{ color: '#0288d1' }}><VisibilityIcon fontSize="small" /></IconButton></Tooltip>
                        {canDownloadWorksheets() && <Tooltip title="Download"><IconButton size="small" onClick={() => generatePDF(w)} disabled={generatingPdf} sx={{ color: '#0288d1' }}>{generatingPdf ? <CircularProgress size={16} /> : <DownloadIcon fontSize="small" />}</IconButton></Tooltip>}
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
          <DialogTitle sx={{ bgcolor: '#0288d1', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>{selectedWorksheet?.header}</Typography>
            <IconButton onClick={() => setPreviewDialogOpen(false)} sx={{ color: 'white' }} size="small"><CloseIcon /></IconButton>
          </DialogTitle>
          <DialogContent sx={{ p: 3, mt: 2 }}>
            <Stack spacing={2}>
              <Chip label={selectedWorksheet?.category.replace('-', ' ')} size="small" sx={{ bgcolor: '#0288d115', color: '#0288d1', textTransform: 'capitalize', mb: 2, width: 'fit-content' }} />
              <Grid container spacing={2}>
                {selectedWorksheet?.items?.map((item, idx) => (
                  <Grid item xs={6} sm={4} md={3} key={idx}>
                    <Card variant="outlined">
                      <Box sx={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: colors.lightBg, p: 1 }}>
                        <img src={getImageUrl(item.image)} alt={item.label} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                      </Box>
                      <Box sx={{ p: 1, textAlign: 'center' }}><Typography variant="caption" sx={{ fontWeight: 500 }}>{item.label}</Typography></Box>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setPreviewDialogOpen(false)}>Close</Button>
            {canDownloadWorksheets() && <Button variant="contained" startIcon={<DownloadIcon />} onClick={() => { setPreviewDialogOpen(false); generatePDF(selectedWorksheet); }} sx={{ bgcolor: '#0288d1', '&:hover': { bgcolor: '#01579b' } }}>Download PDF</Button>}
          </DialogActions>
        </Dialog>

        {/* Create Dialog */}
        <Dialog open={createDialogOpen} onClose={() => !uploading && setCreateDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle sx={{ bgcolor: '#0288d1', color: 'white' }}>Create Counting Worksheet</DialogTitle>
          <DialogContent sx={{ mt: 3 }}>
            <TextField label="Worksheet Header" fullWidth value={header} onChange={(e) => setHeader(e.target.value)} sx={{ mb: 3 }} />
            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Category</InputLabel>
              <Select value={category} onChange={(e) => setCategory(e.target.value)} label="Category">
                <MenuItem value="count-and-write">Count and Write</MenuItem>
                <MenuItem value="count-and-match">Count and Match</MenuItem>
              </Select>
            </FormControl>
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Items ({items.length}/10)</Typography>
              <Button size="small" startIcon={<AddIcon />} onClick={handleAddItem} disabled={items.length >= 10}>Add Item</Button>
            </Box>
            <Grid container spacing={2}>
              {items.map((item, index) => (
                <Grid item xs={12} key={index}>
                  <Card variant="outlined" sx={{ p: 2 }}>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'start' }}>
                      <Box sx={{ width: 100, height: 100, border: `2px dashed ${colors.primary}`, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
                        onClick={() => document.getElementById(`file-${index}`).click()}>
                        {item.imagePreview ? <img src={item.imagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '100%' }} /> : <CloudUploadIcon sx={{ color: colors.primary }} />}
                        <input id={`file-${index}`} type="file" accept="image/*" onChange={(e) => handleItemImageChange(index, e)} style={{ display: 'none' }} />
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <TextField label="Label" fullWidth size="small" value={item.label} onChange={(e) => handleItemChange(index, 'label', e.target.value)} sx={{ mb: 1 }} />
                        <TextField label="Correct Count" fullWidth size="small" type="number" value={item.correctCount} onChange={(e) => handleItemChange(index, 'correctCount', e.target.value)} InputProps={{ inputProps: { min: 1, max: 100 } }} />
                      </Box>
                      <IconButton size="small" onClick={() => handleRemoveItem(index)} sx={{ color: colors.error }}><CloseIcon /></IconButton>
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
            {items.length < 1 && <Alert severity="info" sx={{ mt: 2 }}>Add at least 1 item to create a worksheet</Alert>}
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setCreateDialogOpen(false)} disabled={uploading}>Cancel</Button>
            <Button variant="contained" onClick={handleCreateWorksheet} disabled={uploading || !header || items.length < 1} sx={{ bgcolor: '#0288d1', '&:hover': { bgcolor: '#01579b' } }}>
              {uploading ? <CircularProgress size={24} /> : 'Create'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Dialog */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle>Delete Worksheet</DialogTitle>
          <DialogContent><Typography>Are you sure you want to delete "{selectedWorksheet?.header}"?</Typography></DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleDeleteWorksheet} color="error" variant="contained">Delete</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default Counting;