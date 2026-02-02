// src/components/flashcard/worksheets/MatchTheFollowing.jsx - COMPLETE WITH PREVIEW
// ALL ORIGINAL FUNCTIONALITY + Preview Features

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Alert, CircularProgress, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton, Tooltip, Grid, Chip,
  FormControl, InputLabel, Select, MenuItem, Radio, RadioGroup,
  FormControlLabel, FormLabel, Divider, Card, CardContent, CardActions,
  Stack, useMediaQuery, useTheme as useMuiTheme, Avatar, AvatarGroup,
} from '@mui/material';
import {
  Add as AddIcon, CloudUpload as CloudUploadIcon, Download as DownloadIcon,
  Delete as DeleteIcon, QuestionMark as QuestionMarkIcon, ArrowBack as ArrowBackIcon,
  FilterList as FilterListIcon, Image as ImageIcon, TextFields as TextFieldsIcon,
  CompareArrows as CompareArrowsIcon, Close as CloseIcon, Visibility as VisibilityIcon,
} from '@mui/icons-material';
import { jsPDF } from 'jspdf';
import {
  createMatchTheFollowing, getMatchTheFollowings, deleteMatchTheFollowing,
} from '../../../services/matchTheFollowing.service';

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

const MatchTheFollowing = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const muiTheme = useMuiTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(muiTheme.breakpoints.down('md'));

  // State management
  const [worksheets, setWorksheets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [selectedWorksheet, setSelectedWorksheet] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Form state
  const [formData, setFormData] = useState({
    header: '',
    category: 'text-to-text',
    leftTextItems: [
      { id: 1, value: '', required: true },
      { id: 2, value: '', required: true },
      { id: 3, value: '', required: true },
      { id: 4, value: '', required: false },
      { id: 5, value: '', required: false }
    ],
    rightTextItems: [
      { id: 1, value: '', required: true },
      { id: 2, value: '', required: true },
      { id: 3, value: '', required: true },
      { id: 4, value: '', required: false },
      { id: 5, value: '', required: false }
    ],
    leftImageItems: [
      { id: 1, file: null, preview: null, required: true },
      { id: 2, file: null, preview: null, required: true },
      { id: 3, file: null, preview: null, required: true },
      { id: 4, file: null, preview: null, required: false },
      { id: 5, file: null, preview: null, required: false }
    ],
    rightImageItems: [
      { id: 1, file: null, preview: null, required: true },
      { id: 2, file: null, preview: null, required: true },
      { id: 3, file: null, preview: null, required: true },
      { id: 4, file: null, preview: null, required: false },
      { id: 5, file: null, preview: null, required: false }
    ]
  });
  const [formErrors, setFormErrors] = useState({});

  // Get image URL helper
  const getImageUrl = (imagePath) => {
    const baseUrl = API_URL.replace('/api', '');
    return `${baseUrl}${imagePath}`;
  };

  // Load worksheets on component mount and when filter changes
  useEffect(() => {
    fetchWorksheets();
  }, [categoryFilter]);

  // Cleanup image previews on unmount
  useEffect(() => {
    return () => {
      formData.leftImageItems.forEach(item => {
        if (item.preview) URL.revokeObjectURL(item.preview);
      });
      formData.rightImageItems.forEach(item => {
        if (item.preview) URL.revokeObjectURL(item.preview);
      });
    };
  }, [formData.leftImageItems, formData.rightImageItems]);

  /**
   * Fetch all worksheets from the server
   */
  const fetchWorksheets = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = { limit: 100 };
      if (categoryFilter !== 'all') {
        params.category = categoryFilter;
      }
      
      const response = await getMatchTheFollowings(params);
      
      if (response.status === 'success' && response.data?.matchTheFollowings) {
        setWorksheets(response.data.matchTheFollowings);
      } else {
        setWorksheets([]);
      }
    } catch (err) {
      console.error('Error fetching worksheets:', err);
      setError('Failed to load worksheets. Please try again.');
      setWorksheets([]);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Get category display information
   */
  const getCategoryInfo = (category) => {
    const categoryMap = {
      'text-to-text': { label: 'Text to Text', icon: <TextFieldsIcon />, color: colors.primary },
      'text-to-image': { label: 'Text to Image', icon: <CompareArrowsIcon />, color: colors.secondary },
      'image-to-text': { label: 'Image to Text', icon: <CompareArrowsIcon />, color: colors.accent },
      'image-to-image': { label: 'Image to Image', icon: <ImageIcon />, color: colors.tertiary }
    };
    return categoryMap[category] || { label: category, icon: <QuestionMarkIcon />, color: colors.primary };
  };

  /**
   * Validate the upload form
   */
  const validateForm = () => {
    const errors = {};

    if (!formData.header || formData.header.trim() === '') {
      errors.header = 'Header is required';
    } else if (formData.header.trim().length > 150) {
      errors.header = 'Header cannot exceed 150 characters';
    }

    const categoryParts = formData.category.split('-to-');
    const leftType = categoryParts[0];
    const rightType = categoryParts[1];

    if (leftType === 'text') {
      const completedItems = formData.leftTextItems.filter(item => item.value.trim() !== '');
      if (completedItems.length < 3) {
        errors.leftTextItems = 'At least 3 left text items are required';
      }
    } else {
      const completedItems = formData.leftImageItems.filter(item => item.file !== null);
      if (completedItems.length < 3) {
        errors.leftImageFiles = 'At least 3 left images are required';
      }
    }

    if (rightType === 'text') {
      const completedItems = formData.rightTextItems.filter(item => item.value.trim() !== '');
      if (completedItems.length < 3) {
        errors.rightTextItems = 'At least 3 right text items are required';
      }
    } else {
      const completedItems = formData.rightImageItems.filter(item => item.file !== null);
      if (completedItems.length < 3) {
        errors.rightImageFiles = 'At least 3 right images are required';
      }
    }

    const leftCount = categoryParts[0] === 'text' 
      ? formData.leftTextItems.filter(item => item.value.trim() !== '').length
      : formData.leftImageItems.filter(item => item.file !== null).length;
    
    const rightCount = categoryParts[1] === 'text'
      ? formData.rightTextItems.filter(item => item.value.trim() !== '').length
      : formData.rightImageItems.filter(item => item.file !== null).length;

    if (leftCount !== rightCount) {
      errors.itemCount = 'Left and right items must have the same count';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Handle file selection for a specific image item
   */
  const handleImageSelect = (side, itemId, event) => {
    const file = event.target.files[0];
    
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    
    if (!allowedTypes.includes(file.type)) {
      setFormErrors({ 
        [`${side}Image_${itemId}`]: 'Invalid file type. Please select JPEG, PNG, or WebP images.' 
      });
      return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
      setFormErrors({ 
        [`${side}Image_${itemId}`]: 'File size exceeds 10MB limit.' 
      });
      return;
    }

    const itemsKey = `${side}ImageItems`;
    const currentItem = formData[itemsKey].find(item => item.id === itemId);
    if (currentItem?.preview) {
      URL.revokeObjectURL(currentItem.preview);
    }

    const preview = URL.createObjectURL(file);
    
    setFormData(prev => ({
      ...prev,
      [itemsKey]: prev[itemsKey].map(item => 
        item.id === itemId 
          ? { ...item, file, preview }
          : item
      )
    }));
    
    setFormErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[`${side}Image_${itemId}`];
      delete newErrors[`${side}ImageFiles`];
      return newErrors;
    });

    event.target.value = '';
  };

  /**
   * Remove a specific image item
   */
  const handleRemoveImage = (side, itemId) => {
    const itemsKey = `${side}ImageItems`;
    const item = formData[itemsKey].find(item => item.id === itemId);
    
    if (item?.preview) {
      URL.revokeObjectURL(item.preview);
    }

    setFormData(prev => ({
      ...prev,
      [itemsKey]: prev[itemsKey].map(item => 
        item.id === itemId 
          ? { ...item, file: null, preview: null }
          : item
      )
    }));
  };

  /**
   * Handle text item change
   */
  const handleTextItemChange = (side, itemId, value) => {
    const itemsKey = `${side}TextItems`;
    
    setFormData(prev => ({
      ...prev,
      [itemsKey]: prev[itemsKey].map(item => 
        item.id === itemId 
          ? { ...item, value }
          : item
      )
    }));

    setFormErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[`${side}Text_${itemId}`];
      delete newErrors[`${side}TextItems`];
      return newErrors;
    });
  };

  /**
   * Clear a specific text item
   */
  const handleClearTextItem = (side, itemId) => {
    const itemsKey = `${side}TextItems`;
    
    setFormData(prev => ({
      ...prev,
      [itemsKey]: prev[itemsKey].map(item => 
        item.id === itemId 
          ? { ...item, value: '' }
          : item
      )
    }));
  };

  /**
   * Handle category change
   */
  const handleCategoryChange = (newCategory) => {
    setFormData(prev => ({ ...prev, category: newCategory }));
    setFormErrors({});
  };

  /**
   * Handle form submission for creating worksheet
   */
  const handleSubmitUpload = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setUploading(true);
      setError(null);

      const categoryParts = formData.category.split('-to-');
      const leftType = categoryParts[0];
      const rightType = categoryParts[1];

      let leftTextItems = [];
      let rightTextItems = [];
      let leftImageFiles = [];
      let rightImageFiles = [];

      if (leftType === 'text') {
        leftTextItems = formData.leftTextItems
          .filter(item => item.value.trim() !== '')
          .map(item => item.value.trim());
      } else {
        leftImageFiles = formData.leftImageItems
          .filter(item => item.file !== null)
          .map(item => item.file);
      }

      if (rightType === 'text') {
        rightTextItems = formData.rightTextItems
          .filter(item => item.value.trim() !== '')
          .map(item => item.value.trim());
      } else {
        rightImageFiles = formData.rightImageItems
          .filter(item => item.file !== null)
          .map(item => item.file);
      }

      await createMatchTheFollowing(
        formData.header.trim(), 
        formData.category, 
        leftTextItems, 
        rightTextItems, 
        leftImageFiles, 
        rightImageFiles
      );
      
      resetForm();
      setUploadDialogOpen(false);
      await fetchWorksheets();
      
    } catch (err) {
      console.error('Error creating worksheet:', err);
      setError(err.message || 'Failed to create worksheet');
    } finally {
      setUploading(false);
    }
  };

  /**
   * Reset form data
   */
  const resetForm = () => {
    formData.leftImageItems.forEach(item => {
      if (item.preview) URL.revokeObjectURL(item.preview);
    });
    formData.rightImageItems.forEach(item => {
      if (item.preview) URL.revokeObjectURL(item.preview);
    });

    setFormData({
      header: '',
      category: 'text-to-text',
      leftTextItems: [
        { id: 1, value: '', required: true },
        { id: 2, value: '', required: true },
        { id: 3, value: '', required: true },
        { id: 4, value: '', required: false },
        { id: 5, value: '', required: false }
      ],
      rightTextItems: [
        { id: 1, value: '', required: true },
        { id: 2, value: '', required: true },
        { id: 3, value: '', required: true },
        { id: 4, value: '', required: false },
        { id: 5, value: '', required: false }
      ],
      leftImageItems: [
        { id: 1, file: null, preview: null, required: true },
        { id: 2, file: null, preview: null, required: true },
        { id: 3, file: null, preview: null, required: true },
        { id: 4, file: null, preview: null, required: false },
        { id: 5, file: null, preview: null, required: false }
      ],
      rightImageItems: [
        { id: 1, file: null, preview: null, required: true },
        { id: 2, file: null, preview: null, required: true },
        { id: 3, file: null, preview: null, required: true },
        { id: 4, file: null, preview: null, required: false },
        { id: 5, file: null, preview: null, required: false }
      ]
    });
    setFormErrors({});
  };

  /**
   * Handle deletion of worksheet
   */
  const handleDelete = async () => {
    if (!selectedWorksheet) return;

    try {
      setLoading(true);
      await deleteMatchTheFollowing(selectedWorksheet._id);
      
      setDeleteDialogOpen(false);
      setSelectedWorksheet(null);
      await fetchWorksheets();
      
    } catch (err) {
      console.error('Error deleting worksheet:', err);
      setError(err.message || 'Failed to delete worksheet');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Generate and download PDF for a worksheet
   */
  const handleDownloadPDF = async (worksheet) => {
    try {
      setGeneratingPdf(true);
      setError(null);

      console.log('Generating PDF for worksheet:', worksheet);

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 10;

      pdf.setDrawColor(0, 0, 0);
      pdf.setLineDashPattern([3, 3], 0);
      pdf.setLineWidth(1);
      pdf.rect(margin, margin, pageWidth - (2 * margin), pageHeight - (2 * margin), 'S');

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(20);
      pdf.setTextColor(0, 0, 0);
      pdf.text('MATCH THE FOLLOWING', pageWidth / 2, margin + 20, { align: 'center' });

      pdf.setFontSize(14);
      pdf.setTextColor(60, 60, 60);
      const headerLines = pdf.splitTextToSize(worksheet.header || 'Untitled Worksheet', pageWidth - (2 * margin) - 20);
      let currentY = margin + 35;
      
      headerLines.forEach((line, index) => {
        pdf.text(line, pageWidth / 2, currentY + (index * 6), { align: 'center' });
      });

      currentY += (headerLines.length * 6) + 20;

      const usableWidth = pageWidth - (2 * margin) - 10;
      const columnGap = 15;
      const columnWidth = (usableWidth - columnGap) / 2;
      const leftColumnX = margin + 5;
      const rightColumnX = leftColumnX + columnWidth + columnGap;
      const itemHeight = 35;
      const itemSpacing = 8;

      if (!worksheet.leftItems || !worksheet.rightItems) {
        pdf.setFontSize(14);
        pdf.setTextColor(150, 150, 150);
        pdf.text('No items available', pageWidth / 2, currentY + 50, { align: 'center' });
      } else {
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.setTextColor(0, 0, 0);
        pdf.text('Column A', leftColumnX + columnWidth / 2, currentY, { align: 'center' });
        pdf.text('Column B', rightColumnX + columnWidth / 2, currentY, { align: 'center' });

        currentY += 12;

        const maxItems = Math.max(worksheet.leftItems.length, worksheet.rightItems.length);
        
        const imageItems = [];
        for (let i = 0; i < maxItems; i++) {
          if (i < worksheet.leftItems.length && worksheet.leftItems[i].type === 'image') {
            imageItems.push({
              side: 'left',
              index: i,
              item: worksheet.leftItems[i],
              x: leftColumnX,
              y: currentY + (i * (itemHeight + itemSpacing))
            });
          }
          if (i < worksheet.rightItems.length && worksheet.rightItems[i].type === 'image') {
            imageItems.push({
              side: 'right',
              index: i,
              item: worksheet.rightItems[i],
              x: rightColumnX,
              y: currentY + (i * (itemHeight + itemSpacing))
            });
          }
        }

        const imagePromises = imageItems.map((imageData) => {
          return new Promise((resolve) => {
            try {
              const img = new Image();
              img.crossOrigin = 'anonymous';
              
              const timeout = setTimeout(() => {
                console.warn(`Image load timeout for ${imageData.side} item ${imageData.index}`);
                resolve({ success: false, ...imageData });
              }, 8000);
              
              img.onload = () => {
                clearTimeout(timeout);
                try {
                  const maxImgWidth = columnWidth - 8;
                  const maxImgHeight = itemHeight - 6;
                  
                  const aspectRatio = img.width / img.height;
                  let imgWidth = maxImgWidth;
                  let imgHeight = imgWidth / aspectRatio;
                  
                  if (imgHeight > maxImgHeight) {
                    imgHeight = maxImgHeight;
                    imgWidth = imgHeight * aspectRatio;
                  }
                  
                  const imgX = imageData.x + ((columnWidth - imgWidth) / 2);
                  const imgY = imageData.y + ((itemHeight - imgHeight) / 2);
                  
                  pdf.addImage(img, 'JPEG', imgX, imgY, imgWidth, imgHeight);
                  resolve({ success: true, ...imageData });
                } catch (error) {
                  console.error(`Error processing ${imageData.side} image ${imageData.index}:`, error);
                  resolve({ success: false, ...imageData });
                }
              };
              
              img.onerror = (error) => {
                clearTimeout(timeout);
                console.warn(`Image load error for ${imageData.side} item ${imageData.index}:`, error);
                resolve({ success: false, ...imageData });
              };
              
              let imageUrl = '';
              if (imageData.item.content && typeof imageData.item.content === 'string' && imageData.item.content.trim() !== '') {
                const content = imageData.item.content.trim();
                if (content.startsWith('http')) {
                  imageUrl = content;
                } else {
                  const baseUrl = process.env.REACT_APP_API_URL?.replace('/api', '') || 'https://iate.ncahtnish.in';
                  imageUrl = content.startsWith('/') ? 
                    `${baseUrl}${content}` : 
                    `${baseUrl}/${content}`;
                }
              }
              
              if (!imageUrl) {
                resolve({ success: false, ...imageData });
                return;
              }
              
              img.src = imageUrl;
              
            } catch (error) {
              resolve({ success: false, ...imageData });
            }
          });
        });

        let imageResults = [];
        try {
          imageResults = await Promise.all(imagePromises);
        } catch (error) {
          console.error('Error loading images:', error);
          imageResults = [];
        }

        for (let i = 0; i < maxItems; i++) {
          const itemY = currentY + (i * (itemHeight + itemSpacing));
          
          if (i < worksheet.leftItems.length) {
            const leftItem = worksheet.leftItems[i];
            
            pdf.setDrawColor(120, 120, 120);
            pdf.setLineWidth(0.5);
            pdf.setLineDashPattern([], 0);
            pdf.rect(leftColumnX, itemY, columnWidth, itemHeight);
            
            if (leftItem.type === 'text') {
              pdf.setFont('helvetica', 'normal');
              pdf.setFontSize(11);
              pdf.setTextColor(0, 0, 0);
              
              const textContent = leftItem.content || `Item ${i + 1}`;
              const textLines = pdf.splitTextToSize(textContent, columnWidth - 8);
              const textStartY = itemY + (itemHeight / 2) - (textLines.length * 2.5);
              
              textLines.forEach((line, lineIndex) => {
                pdf.text(line, leftColumnX + columnWidth / 2, textStartY + (lineIndex * 5), { align: 'center' });
              });
            }
          }
          
          if (i < worksheet.rightItems.length) {
            const rightItem = worksheet.rightItems[i];
            
            pdf.setDrawColor(120, 120, 120);
            pdf.setLineWidth(0.5);
            pdf.setLineDashPattern([], 0);
            pdf.rect(rightColumnX, itemY, columnWidth, itemHeight);
            
            if (rightItem.type === 'text') {
              pdf.setFont('helvetica', 'normal');
              pdf.setFontSize(11);
              pdf.setTextColor(0, 0, 0);
              
              const textContent = rightItem.content || `Item ${i + 1}`;
              const textLines = pdf.splitTextToSize(textContent, columnWidth - 8);
              const textStartY = itemY + (itemHeight / 2) - (textLines.length * 2.5);
              
              textLines.forEach((line, lineIndex) => {
                pdf.text(line, rightColumnX + columnWidth / 2, textStartY + (lineIndex * 5), { align: 'center' });
              });
            }
          }
          
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(9);
          pdf.setTextColor(0, 0, 0);
          pdf.text(`${i + 1}.`, leftColumnX - 6, itemY + (itemHeight / 2));
          pdf.text(`${String.fromCharCode(65 + i)}.`, rightColumnX - 6, itemY + (itemHeight / 2));
        }

        if (imageResults && imageResults.length > 0) {
          imageResults.forEach(result => {
            if (!result.success) {
              pdf.setTextColor(150, 150, 150);
              pdf.setFontSize(9);
              pdf.setFont('helvetica', 'italic');
              pdf.text('Image not available', result.x + columnWidth / 2, result.y + itemHeight / 2, { align: 'center' });
            }
          });
        }
      }

      const instructionsY = pageHeight - margin - 10;
      pdf.setFontSize(10);
      pdf.setTextColor(80, 80, 80);
      pdf.setFont('helvetica', 'italic');
      pdf.text(
        'Instructions: Draw lines to match items from Column A with their corresponding items in Column B.',
        pageWidth / 2,
        instructionsY,
        { align: 'center' }
      );

      const fileName = `match-the-following-${(worksheet.header || 'worksheet').replace(/[^a-zA-Z0-9]/g, '-')}.pdf`;
      pdf.save(fileName);
      
      console.log('PDF generated successfully:', fileName);
      setGeneratingPdf(false);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      setError('Failed to generate PDF. Please try again.');
      setGeneratingPdf(false);
    }
  };

  /**
   * Close upload dialog and reset form
   */
  const handleCloseUploadDialog = () => {
    resetForm();
    setUploadDialogOpen(false);
  };

  /**
   * Render form items based on category - MOBILE OPTIMIZED
   */
  const renderFormItems = (side) => {
    const categoryParts = formData.category.split('-to-');
    const sideType = side === 'left' ? categoryParts[0] : categoryParts[1];
    const capitalizedSide = side.charAt(0).toUpperCase() + side.slice(1);

    if (sideType === 'text') {
      const itemsKey = `${side}TextItems`;
      const items = formData[itemsKey];
      const completedCount = items.filter(item => item.value.trim() !== '').length;

      return (
        <Grid item xs={12}>
          <Typography 
            variant="h6" 
            sx={{ 
              color: colors.primaryDark, 
              mb: 2,
              fontSize: { xs: '1rem', sm: '1.125rem' }
            }}
          >
            {capitalizedSide} Text Items ({completedCount}/5)
          </Typography>
          
          <Grid container spacing={{ xs: 1.5, sm: 2 }}>
            {items.map((item) => (
              <Grid item xs={12} key={item.id}>
                <Box sx={{ 
                  p: { xs: 1.5, sm: 2 }, 
                  border: `2px solid ${colors.lightBg}`, 
                  borderRadius: 2,
                  backgroundColor: item.required ? `${colors.primary}05` : 'transparent',
                }}>
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between', 
                    mb: 1 
                  }}>
                    <Typography 
                      variant="subtitle2" 
                      sx={{ 
                        color: colors.primaryDark, 
                        fontWeight: 600,
                        fontSize: { xs: '0.875rem', sm: '1rem' }
                      }}
                    >
                      Item {item.id} {item.required && <span style={{ color: colors.error }}>*</span>}
                    </Typography>
                    {!item.required && item.value.trim() !== '' && (
                      <IconButton
                        size="small"
                        onClick={() => handleClearTextItem(side, item.id)}
                        sx={{ color: colors.error, p: { xs: 0.5, sm: 1 } }}
                      >
                        <DeleteIcon fontSize="small" sx={{ fontSize: { xs: 18, sm: 20 } }} />
                      </IconButton>
                    )}
                  </Box>
                  
                  <TextField
                    fullWidth
                    multiline
                    rows={isMobile ? 2 : 2}
                    placeholder={`Enter text for ${side} item ${item.id}${item.required ? ' (Required)' : ' (Optional)'}`}
                    value={item.value}
                    onChange={(e) => handleTextItemChange(side, item.id, e.target.value)}
                    variant="outlined"
                    size="small"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        fontSize: { xs: '0.875rem', sm: '1rem' },
                        borderRadius: 1,
                        '&:hover fieldset': {
                          borderColor: colors.primary,
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: colors.primary,
                        },
                      },
                    }}
                  />
                  
                  {formErrors[`${side}Text_${item.id}`] && (
                    <Typography 
                      variant="caption" 
                      color="error" 
                      display="block" 
                      sx={{ mt: 1, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                    >
                      {formErrors[`${side}Text_${item.id}`]}
                    </Typography>
                  )}
                </Box>
              </Grid>
            ))}
          </Grid>
          
          {formErrors[`${side}TextItems`] && (
            <Alert severity="error" sx={{ mt: 2, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              {formErrors[`${side}TextItems`]}
            </Alert>
          )}
        </Grid>
      );
    } else {
      const itemsKey = `${side}ImageItems`;
      const items = formData[itemsKey];
      const completedCount = items.filter(item => item.file !== null).length;

      return (
        <Grid item xs={12}>
          <Typography 
            variant="h6" 
            sx={{ 
              color: colors.primaryDark, 
              mb: 2,
              fontSize: { xs: '1rem', sm: '1.125rem' }
            }}
          >
            {capitalizedSide} Images ({completedCount}/5)
          </Typography>
          
          <Grid container spacing={{ xs: 1.5, sm: 2 }}>
            {items.map((item) => (
              <Grid item xs={12} sm={6} key={item.id}>
                <Box sx={{ 
                  p: { xs: 1.5, sm: 2 }, 
                  border: `2px solid ${colors.lightBg}`, 
                  borderRadius: 2,
                  backgroundColor: item.required ? `${colors.primary}05` : 'transparent',
                  minHeight: { xs: '100px', sm: '120px' },
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}>
                  <Typography 
                    variant="subtitle2" 
                    sx={{ 
                      color: colors.primaryDark, 
                      fontWeight: 600,
                      position: 'absolute',
                      top: { xs: 6, sm: 8 },
                      left: { xs: 6, sm: 8 },
                      fontSize: { xs: '0.75rem', sm: '0.875rem' }
                    }}
                  >
                    Item {item.id} {item.required && <span style={{ color: colors.error }}>*</span>}
                  </Typography>
                  
                  {item.file && (
                    <IconButton
                      size="small"
                      onClick={() => handleRemoveImage(side, item.id)}
                      sx={{ 
                        position: 'absolute',
                        top: { xs: 6, sm: 8 },
                        right: { xs: 6, sm: 8 },
                        color: colors.error,
                        bgcolor: 'white',
                        p: { xs: 0.5, sm: 0.75 },
                        '&:hover': { bgcolor: '#f5f5f5' }
                      }}
                    >
                      <DeleteIcon fontSize="small" sx={{ fontSize: { xs: 16, sm: 20 } }} />
                    </IconButton>
                  )}
                  
                  {item.preview ? (
                    <Box sx={{ 
                      width: '100%', 
                      height: { xs: '60px', sm: '80px' }, 
                      backgroundImage: `url(${item.preview})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      borderRadius: 1,
                      mb: 1,
                      mt: { xs: 2, sm: 3 }
                    }} />
                  ) : (
                    <CloudUploadIcon 
                      sx={{ 
                        fontSize: { xs: 32, sm: 40 }, 
                        color: colors.lightBg, 
                        mb: 1,
                        mt: { xs: 2, sm: 3 }
                      }} 
                    />
                  )}
                  
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageSelect(side, item.id, e)}
                    style={{ display: 'none' }}
                    id={`${side}-image-input-${item.id}`}
                  />
                  <label htmlFor={`${side}-image-input-${item.id}`}>
                    <Button
                      component="span"
                      variant="outlined"
                      size="small"
                      sx={{
                        color: colors.primary,
                        borderColor: colors.primary,
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                        py: { xs: 0.5, sm: 0.75 },
                        px: { xs: 1.5, sm: 2 },
                        '&:hover': {
                          borderColor: colors.primaryDark,
                          bgcolor: `${colors.primary}10`,
                        },
                      }}
                    >
                      {item.file ? 'Change' : 'Select'}
                    </Button>
                  </label>
                  
                  {formErrors[`${side}Image_${item.id}`] && (
                    <Typography 
                      variant="caption" 
                      color="error" 
                      display="block" 
                      sx={{ 
                        mt: 1, 
                        textAlign: 'center',
                        fontSize: { xs: '0.7rem', sm: '0.75rem' }
                      }}
                    >
                      {formErrors[`${side}Image_${item.id}`]}
                    </Typography>
                  )}
                </Box>
              </Grid>
            ))}
          </Grid>
          
          {formErrors[`${side}ImageFiles`] && (
            <Alert severity="error" sx={{ mt: 2, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              {formErrors[`${side}ImageFiles`]}
            </Alert>
          )}
        </Grid>
      );
    }
  };

  // Mobile Card Component for worksheets
  const WorksheetCard = ({ worksheet }) => {
    const categoryInfo = getCategoryInfo(worksheet.category);
    
    return (
      <Card
        sx={{
          borderRadius: { xs: 2, sm: 3 },
          boxShadow: `0 2px 8px ${colors.primary}10`,
          mb: 2,
          '&:hover': {
            boxShadow: `0 4px 16px ${colors.primary}20`,
          },
        }}
      >
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack spacing={2}>
            {/* Thumbnail Previews */}
            <Box sx={{ display: 'flex', gap: 1, mb: 1, overflow: 'hidden' }}>
              <AvatarGroup max={3} sx={{ '& .MuiAvatar-root': { width: 40, height: 40, border: 2 } }}>
                {worksheet.leftItems?.slice(0, 3).map((item, idx) => (
                  <Avatar 
                    key={idx} 
                    variant="rounded" 
                    sx={{ bgcolor: colors.lightBg, cursor: 'pointer', fontSize: '0.7rem' }}
                    onClick={() => { setSelectedWorksheet(worksheet); setPreviewDialogOpen(true); }}
                  >
                    {item.type === 'text' ? item.content.substring(0, 2).toUpperCase() : '🖼️'}
                  </Avatar>
                ))}
              </AvatarGroup>
              {worksheet.leftItems?.length > 3 && (
                <Chip 
                  label={`+${worksheet.leftItems.length - 3}`} 
                  size="small" 
                  sx={{ alignSelf: 'center', fontSize: { xs: '0.7rem', sm: '0.75rem' } }} 
                />
              )}
            </Box>

            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  color: colors.primaryDark,
                  fontSize: { xs: '1rem', sm: '1.125rem' },
                  mb: 1,
                  wordBreak: 'break-word',
                }}
              >
                {worksheet.header}
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                <Chip
                  label={categoryInfo.label}
                  icon={categoryInfo.icon}
                  size="small"
                  sx={{
                    bgcolor: `${categoryInfo.color}15`,
                    color: categoryInfo.color,
                    fontWeight: 500,
                    fontSize: { xs: '0.7rem', sm: '0.75rem' },
                    height: { xs: 24, sm: 28 },
                  }}
                />
                <Chip
                  label={`${worksheet.leftItemCount || 0} pairs`}
                  size="small"
                  sx={{
                    bgcolor: colors.lightBg,
                    color: colors.primary,
                    fontSize: { xs: '0.7rem', sm: '0.75rem' },
                    height: { xs: 24, sm: 28 },
                  }}
                />
              </Stack>
            </Box>

            <Divider />

            <Typography
              variant="caption"
              sx={{
                color: colors.primary,
                fontSize: { xs: '0.7rem', sm: '0.75rem' },
              }}
            >
              Created: {new Date(worksheet.createdAt).toLocaleDateString()}
            </Typography>
          </Stack>
        </CardContent>

        <CardActions sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 }, pt: 0 }}>
          <Stack direction="row" spacing={1} width="100%">
            <Button
              variant="outlined"
              size="small"
              startIcon={<VisibilityIcon />}
              onClick={() => { setSelectedWorksheet(worksheet); setPreviewDialogOpen(true); }}
              fullWidth
              sx={{
                color: colors.primary,
                borderColor: colors.primary,
                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                py: { xs: 0.75, sm: 1 },
                textTransform: 'none',
                '&:hover': {
                  borderColor: colors.primaryDark,
                  bgcolor: `${colors.primary}10`,
                },
              }}
            >
              Preview
            </Button>

            <Button
              variant="contained"
              size="small"
              startIcon={generatingPdf ? <CircularProgress size={16} /> : <DownloadIcon />}
              onClick={() => handleDownloadPDF(worksheet)}
              disabled={generatingPdf}
              fullWidth
              sx={{
                bgcolor: colors.primary,
                color: 'white',
                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                py: { xs: 0.75, sm: 1 },
                textTransform: 'none',
                '&:hover': {
                  bgcolor: colors.primaryDark,
                },
              }}
            >
              Download PDF
            </Button>

            <IconButton
              size="small"
              onClick={() => {
                setSelectedWorksheet(worksheet);
                setDeleteDialogOpen(true);
              }}
              sx={{
                color: colors.error,
                border: `1px solid ${colors.error}30`,
                borderRadius: 1,
                px: { xs: 1.5, sm: 2 },
              }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Stack>
        </CardActions>
      </Card>
    );
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: colors.background,
        p: { xs: 2, sm: 3, md: 4 },
      }}
    >
      {/* Decorative background - smaller on mobile */}
      <Box
        sx={{
          position: 'fixed',
          top: { xs: -50, sm: -100 },
          left: { xs: -50, sm: -100 },
          width: { xs: '200px', sm: '300px', md: '400px' },
          height: { xs: '200px', sm: '300px', md: '400px' },
          borderRadius: '50%',
          background: `linear-gradient(45deg, ${colors.primary} 30%, ${colors.primaryLight} 90%)`,
          opacity: 0.05,
          zIndex: 0,
        }}
      />

      {/* Main content */}
      <Box sx={{ position: 'relative', zIndex: 1 }}>
        {/* Header - Responsive Stack Layout */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', sm: 'center' }}
          spacing={{ xs: 2, sm: 3 }}
          sx={{ mb: { xs: 3, sm: 4 } }}
        >
          <Stack direction="row" alignItems="center" spacing={{ xs: 1, sm: 2 }}>
            <IconButton
              onClick={() => navigate('/flashcard-worksheets')}
              sx={{
                color: colors.primary,
                p: { xs: 0.5, sm: 1 },
              }}
            >
              <ArrowBackIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
            </IconButton>
            <Box>
              <Typography
                variant="h4"
                sx={{
                  color: colors.primaryDark,
                  fontWeight: 700,
                  fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2.125rem' },
                  mb: { xs: 0.5, sm: 1 },
                }}
              >
                Match The Following
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: colors.primary,
                  fontSize: { xs: '0.8rem', sm: '0.9rem', md: '1rem' },
                  display: { xs: 'none', sm: 'block' },
                }}
              >
                Create interactive matching exercises with text and images
              </Typography>
            </Box>
          </Stack>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setUploadDialogOpen(true)}
            fullWidth={isMobile}
            sx={{
              bgcolor: colors.primary,
              color: 'white',
              borderRadius: { xs: 2, sm: 3 },
              px: { xs: 2, sm: 3 },
              py: { xs: 1, sm: 1.5 },
              textTransform: 'none',
              fontWeight: 600,
              fontSize: { xs: '0.875rem', sm: '1rem' },
              boxShadow: `0 4px 12px ${colors.primary}25`,
              '&:hover': {
                bgcolor: colors.primaryDark,
                boxShadow: `0 6px 20px ${colors.primary}35`,
              },
            }}
          >
            Create Worksheet
          </Button>
        </Stack>

        {/* Filters - Responsive Layout */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={{ xs: 1.5, sm: 2 }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          sx={{ mb: { xs: 2, sm: 3 } }}
        >
          <Stack direction="row" spacing={1} alignItems="center" flex={1}>
            <FilterListIcon sx={{ color: colors.primary, fontSize: { xs: 20, sm: 24 } }} />
            <FormControl size="small" fullWidth={isMobile} sx={{ minWidth: { sm: 200 } }}>
              <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Category</InputLabel>
              <Select
                value={categoryFilter}
                label="Category"
                onChange={(e) => setCategoryFilter(e.target.value)}
                sx={{
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: colors.lightBg,
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: colors.primary,
                  },
                }}
              >
                <MenuItem value="all">All Categories</MenuItem>
                <MenuItem value="text-to-text">Text to Text</MenuItem>
                <MenuItem value="text-to-image">Text to Image</MenuItem>
                <MenuItem value="image-to-text">Image to Text</MenuItem>
                <MenuItem value="image-to-image">Image to Image</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Stack>

        {/* Error Display */}
        {error && (
          <Alert
            severity="error"
            sx={{
              mb: { xs: 2, sm: 3 },
              borderRadius: 2,
              fontSize: { xs: '0.875rem', sm: '1rem' },
            }}
          >
            {error}
          </Alert>
        )}

        {/* Worksheets Display - Card view on mobile, Table on desktop */}
        {isMobile || isTablet ? (
          // Mobile/Tablet Card View
          <Box>
            {loading ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <CircularProgress sx={{ color: colors.primary }} />
                <Typography sx={{ mt: 2, color: colors.primary, fontSize: '0.875rem' }}>
                  Loading worksheets...
                </Typography>
              </Box>
            ) : worksheets.length === 0 ? (
              <Paper
                sx={{
                  borderRadius: { xs: 2, sm: 3 },
                  p: { xs: 3, sm: 4 },
                  textAlign: 'center',
                  boxShadow: `0 4px 20px ${colors.primary}15`,
                }}
              >
                <CompareArrowsIcon
                  sx={{
                    fontSize: { xs: 40, sm: 48 },
                    color: colors.lightBg,
                    mb: 2,
                  }}
                />
                <Typography
                  variant="h6"
                  sx={{
                    color: colors.primary,
                    mb: 1,
                    fontSize: { xs: '1rem', sm: '1.25rem' },
                  }}
                >
                  No worksheets found
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: colors.primary,
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                  }}
                >
                  Create your first match the following worksheet to get started
                </Typography>
              </Paper>
            ) : (
              worksheets.map((worksheet) => (
                <WorksheetCard key={worksheet._id} worksheet={worksheet} />
              ))
            )}
          </Box>
        ) : (
          // Desktop Table View
          <TableContainer
            component={Paper}
            sx={{
              borderRadius: 4,
              boxShadow: `0 4px 20px ${colors.primary}15`,
              overflow: 'hidden',
            }}
          >
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: colors.lightBg }}>
                  <TableCell sx={{ fontWeight: 600, color: colors.primaryDark, width: '80px' }}>
                    Preview
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: colors.primaryDark }}>
                    Header
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: colors.primaryDark }}>
                    Category
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: colors.primaryDark }}>
                    Items
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: colors.primaryDark }}>
                    Created
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600, color: colors.primaryDark }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                      <CircularProgress sx={{ color: colors.primary }} />
                      <Typography sx={{ mt: 2, color: colors.primary }}>
                        Loading worksheets...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : worksheets.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                      <CompareArrowsIcon sx={{ fontSize: 48, color: colors.lightBg, mb: 2 }} />
                      <Typography variant="h6" sx={{ color: colors.primary, mb: 1 }}>
                        No worksheets found
                      </Typography>
                      <Typography variant="body2" sx={{ color: colors.primary }}>
                        Create your first match the following worksheet to get started
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  worksheets.map((worksheet) => {
                    const categoryInfo = getCategoryInfo(worksheet.category);
                    return (
                      <TableRow
                        key={worksheet._id}
                        sx={{
                          '&:hover': { bgcolor: colors.lightBg },
                          borderBottom: `1px solid ${colors.lightBg}`,
                        }}
                      >
                        <TableCell>
                          <AvatarGroup max={2} sx={{ '& .MuiAvatar-root': { width: 32, height: 32 } }}>
                            {worksheet.leftItems?.slice(0, 2).map((item, idx) => (
                              <Avatar 
                                key={idx} 
                                variant="rounded" 
                                sx={{ bgcolor: colors.lightBg, cursor: 'pointer', fontSize: '0.6rem' }}
                                onClick={() => { setSelectedWorksheet(worksheet); setPreviewDialogOpen(true); }}
                              >
                                {item.type === 'text' ? item.content.substring(0, 2).toUpperCase() : '🖼️'}
                              </Avatar>
                            ))}
                          </AvatarGroup>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body1" sx={{ fontWeight: 500, color: colors.primaryDark }}>
                            {worksheet.header}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={categoryInfo.label}
                            icon={categoryInfo.icon}
                            size="small"
                            sx={{
                              bgcolor: `${categoryInfo.color}15`,
                              color: categoryInfo.color,
                              fontWeight: 500,
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ color: colors.primary }}>
                            {worksheet.leftItemCount || 0} pairs
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ color: colors.primary }}>
                            {new Date(worksheet.createdAt).toLocaleDateString()}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                            <Tooltip title="Preview">
                              <IconButton
                                size="small"
                                onClick={() => { setSelectedWorksheet(worksheet); setPreviewDialogOpen(true); }}
                                sx={{ color: colors.primary }}
                              >
                                <VisibilityIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title="Download PDF">
                              <IconButton
                                size="small"
                                onClick={() => handleDownloadPDF(worksheet)}
                                disabled={generatingPdf}
                                sx={{ color: colors.primary }}
                              >
                                {generatingPdf ? (
                                  <CircularProgress size={16} />
                                ) : (
                                  <DownloadIcon fontSize="small" />
                                )}
                              </IconButton>
                            </Tooltip>
                            
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedWorksheet(worksheet);
                                  setDeleteDialogOpen(true);
                                }}
                                sx={{ color: colors.error }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Preview Dialog - NEW FEATURE */}
        <Dialog
          open={previewDialogOpen}
          onClose={() => setPreviewDialogOpen(false)}
          maxWidth="md"
          fullWidth
          fullScreen={isMobile}
        >
          <DialogTitle
            sx={{
              bgcolor: colors.primary,
              color: 'white',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Typography variant="h6" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
              {selectedWorksheet?.header}
            </Typography>
            <IconButton
              onClick={() => setPreviewDialogOpen(false)}
              sx={{ color: 'white' }}
              size="small"
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent sx={{ p: 3, mt: 2 }}>
            <Stack spacing={3}>
              <Chip
                label={getCategoryInfo(selectedWorksheet?.category).label}
                sx={{
                  bgcolor: `${colors.primary}15`,
                  color: colors.primary,
                  width: 'fit-content',
                }}
              />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography
                    variant="subtitle2"
                    sx={{ mb: 2, fontWeight: 600, color: colors.primary }}
                  >
                    Column A
                  </Typography>
                  <Stack spacing={1}>
                    {selectedWorksheet?.leftItems?.map((item, idx) => (
                      <Card key={idx} variant="outlined" sx={{ p: 1.5 }}>
                        {item.type === 'text' ? (
                          <Typography variant="body2">{item.content}</Typography>
                        ) : (
                          <Box
                            sx={{
                              height: 80,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              bgcolor: colors.lightBg,
                            }}
                          >
                            <img
                              src={getImageUrl(item.content)}
                              alt={`Left ${idx}`}
                              style={{
                                maxWidth: '100%',
                                maxHeight: '100%',
                                objectFit: 'contain',
                              }}
                            />
                          </Box>
                        )}
                      </Card>
                    ))}
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography
                    variant="subtitle2"
                    sx={{ mb: 2, fontWeight: 600, color: colors.primary }}
                  >
                    Column B
                  </Typography>
                  <Stack spacing={1}>
                    {selectedWorksheet?.rightItems?.map((item, idx) => (
                      <Card key={idx} variant="outlined" sx={{ p: 1.5 }}>
                        {item.type === 'text' ? (
                          <Typography variant="body2">{item.content}</Typography>
                        ) : (
                          <Box
                            sx={{
                              height: 80,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              bgcolor: colors.lightBg,
                            }}
                          >
                            <img
                              src={getImageUrl(item.content)}
                              alt={`Right ${idx}`}
                              style={{
                                maxWidth: '100%',
                                maxHeight: '100%',
                                objectFit: 'contain',
                              }}
                            />
                          </Box>
                        )}
                      </Card>
                    ))}
                  </Stack>
                </Grid>
              </Grid>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setPreviewDialogOpen(false)}>Close</Button>
            <Button
              variant="contained"
              startIcon={<DownloadIcon />}
              onClick={() => {
                setPreviewDialogOpen(false);
                handleDownloadPDF(selectedWorksheet);
              }}
              sx={{
                bgcolor: colors.primary,
                '&:hover': { bgcolor: colors.primaryDark },
              }}
            >
              Download PDF
            </Button>
          </DialogActions>
        </Dialog>

        {/* Upload Dialog - MOBILE OPTIMIZED */}
        <Dialog
          open={uploadDialogOpen}
          onClose={handleCloseUploadDialog}
          maxWidth="xl"
          fullWidth
          fullScreen={isMobile}
          PaperProps={{ 
            sx: { 
              borderRadius: { xs: 0, sm: 4 },
              maxHeight: { xs: '100vh', sm: '90vh' },
              m: { xs: 0, sm: 2 },
            } 
          }}
        >
          <DialogTitle 
            sx={{ 
              color: colors.primaryDark, 
              fontWeight: 600, 
              pb: 1,
              fontSize: { xs: '1.125rem', sm: '1.25rem' },
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            Create Match The Following
            {isMobile && (
              <IconButton
                edge="end"
                onClick={handleCloseUploadDialog}
                sx={{ color: colors.primary }}
              >
                <CloseIcon />
              </IconButton>
            )}
          </DialogTitle>
          <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
            <Grid container spacing={{ xs: 2, sm: 3 }} sx={{ mt: 0 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Worksheet Header"
                  value={formData.header}
                  onChange={(e) => setFormData({ ...formData, header: e.target.value })}
                  error={!!formErrors.header}
                  helperText={formErrors.header}
                  variant="outlined"
                  placeholder="Enter a descriptive header"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                      borderRadius: 2,
                      '&:hover fieldset': {
                        borderColor: colors.primary,
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: colors.primary,
                      },
                    },
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <FormControl component="fieldset">
                  <FormLabel 
                    component="legend" 
                    sx={{ 
                      color: colors.primaryDark, 
                      fontWeight: 600, 
                      mb: 1,
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }}
                  >
                    Category
                  </FormLabel>
                  <RadioGroup
                    row={!isMobile}
                    value={formData.category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    sx={{
                      flexDirection: { xs: 'column', sm: 'row' },
                    }}
                  >
                    <FormControlLabel
                      value="text-to-text"
                      control={<Radio sx={{ color: colors.primary }} />}
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <TextFieldsIcon fontSize="small" />
                          <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                            Text to Text
                          </Typography>
                        </Box>
                      }
                    />
                    <FormControlLabel
                      value="text-to-image"
                      control={<Radio sx={{ color: colors.primary }} />}
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <CompareArrowsIcon fontSize="small" />
                          <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                            Text to Image
                          </Typography>
                        </Box>
                      }
                    />
                    <FormControlLabel
                      value="image-to-text"
                      control={<Radio sx={{ color: colors.primary }} />}
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <CompareArrowsIcon fontSize="small" />
                          <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                            Image to Text
                          </Typography>
                        </Box>
                      }
                    />
                    <FormControlLabel
                      value="image-to-image"
                      control={<Radio sx={{ color: colors.primary }} />}
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <ImageIcon fontSize="small" />
                          <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                            Image to Image
                          </Typography>
                        </Box>
                      }
                    />
                  </RadioGroup>
                </FormControl>
              </Grid>

              {/* Items Section */}
              <Grid item xs={12}>
                <Divider sx={{ my: { xs: 1, sm: 2 } }}>
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      color: colors.primaryDark,
                      fontSize: { xs: '1rem', sm: '1.125rem' }
                    }}
                  >
                    Match Items
                  </Typography>
                </Divider>
              </Grid>

              {renderFormItems('left')}
              {renderFormItems('right')}

              {formErrors.itemCount && (
                <Grid item xs={12}>
                  <Alert severity="error" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                    {formErrors.itemCount}
                  </Alert>
                </Grid>
              )}
            </Grid>
          </DialogContent>
          <DialogActions 
            sx={{ 
              p: { xs: 2, sm: 3 }, 
              pt: { xs: 1, sm: 1 },
              flexDirection: { xs: 'column-reverse', sm: 'row' },
              gap: { xs: 1, sm: 0 },
            }}
          >
            <Button
              onClick={handleCloseUploadDialog}
              fullWidth={isMobile}
              sx={{ 
                color: colors.primary,
                fontSize: { xs: '0.875rem', sm: '1rem' }
              }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSubmitUpload}
              disabled={uploading}
              fullWidth={isMobile}
              startIcon={uploading ? <CircularProgress size={20} /> : <AddIcon />}
              sx={{
                bgcolor: colors.primary,
                fontSize: { xs: '0.875rem', sm: '1rem' },
                '&:hover': { bgcolor: colors.primaryDark }
              }}
            >
              {uploading ? 'Creating...' : 'Create Worksheet'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog - Responsive */}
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
          <DialogTitle
            sx={{
              color: colors.primaryDark,
              fontWeight: 600,
              fontSize: { xs: '1.125rem', sm: '1.25rem' },
            }}
          >
            Delete Worksheet
          </DialogTitle>
          <DialogContent>
            <Typography
              sx={{
                color: colors.primary,
                fontSize: { xs: '0.875rem', sm: '1rem' },
              }}
            >
              Are you sure you want to delete this worksheet? This action cannot be undone.
            </Typography>
            {selectedWorksheet && (
              <Typography
                sx={{
                  color: colors.primaryDark,
                  mt: 2,
                  fontWeight: 500,
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  wordBreak: 'break-word',
                }}
              >
                "{selectedWorksheet.header}"
              </Typography>
            )}
          </DialogContent>
          <DialogActions
            sx={{
              p: { xs: 2, sm: 3 },
              pt: { xs: 1, sm: 1 },
              flexDirection: { xs: 'column-reverse', sm: 'row' },
              gap: { xs: 1, sm: 0 },
            }}
          >
            <Button
              onClick={() => setDeleteDialogOpen(false)}
              fullWidth={isMobile}
              sx={{
                color: colors.primary,
                fontSize: { xs: '0.875rem', sm: '1rem' },
              }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleDelete}
              fullWidth={isMobile}
              sx={{
                bgcolor: colors.error,
                fontSize: { xs: '0.875rem', sm: '1rem' },
                '&:hover': { bgcolor: '#d32f2f' },
              }}
            >
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default MatchTheFollowing;