// src/components/device/AccessoriesManagement.jsx - COMPLETE ENHANCED VERSION
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  CardMedia,
  Grid,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Tooltip,
  Alert,
  CircularProgress,
  Avatar,
  Divider,
  Paper,
  Checkbox,
  ListItemText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Stack,
  Badge
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Image as ImageIcon,
  AttachMoney as PriceIcon,
  Category as CategoryIcon,
  Inventory as AccessoryIcon,
  CloudUpload as UploadIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  ExpandMore as ExpandMoreIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Person as PersonIcon,
  Straighten as RulerIcon,
  AccessibilityNew as DisabilityIcon,
  Security as SecurityIcon,
  BrokenImage as BrokenImageIcon
} from '@mui/icons-material';
import DeviceService from '../../services/device.service';

const AccessoriesManagement = ({ deviceId }) => {
  const [accessories, setAccessories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingAccessory, setEditingAccessory] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deletingAccessory, setDeletingAccessory] = useState(null);
  const [imageErrors, setImageErrors] = useState({});

  // Form state with enhanced structure
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    currency: 'USD',
    available: true,
    order: 0,
    primaryPurpose: '',
    targetBodyArea: [],
    supportedDisabilities: [],
    contraindications: [],
    ageRange: {
      minAge: '',
      maxAge: '',
      ageUnit: 'years'
    },
    specifications: {
      maxWeight: '',
      minHeight: '',
      maxHeight: '',
      adjustable: false
    }
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [expandedSections, setExpandedSections] = useState({
    disabilities: false,
    contraindications: false
  });

  // Enhanced constants
  const categories = [
    'Comfort', 'Safety', 'Mobility', 'Support', 'Positioning',
    'Communication', 'Control', 'Aesthetic', 'Therapeutic', 'General'
  ];

  const disabilityConditions = [
    // Base conditions from targetUsers enum
    'Children', 'Adults', 'Elderly', 'Quadriplegic', 'Paraplegic', 'Hemiplegic',
    'Cerebral Palsy', 'Spinal Cord Injury', 'Amputee', 'Visual Impairment',
    'Hearing Impairment', 'Cognitive Impairment',
    // Specific functional limitations
    'No Head Control', 'Limited Head Control', 'No Trunk Control', 'Limited Trunk Control',
    'Upper Limb Weakness', 'Lower Limb Weakness', 'Spasticity', 'Contractures',
    'Poor Posture', 'Scoliosis', 'Pressure Sores Risk', 'Balance Issues',
    'Coordination Problems', 'Muscular Dystrophy', 'Multiple Sclerosis',
    'Stroke', 'Traumatic Brain Injury', 'Cannot Self-Propel', 'Limited Range of Motion',
    'Fatigue', 'Pain Management', 'Breathing Difficulties', 'Swallowing Difficulties',
    'Communication Difficulties', 'Other'
  ];

  const severityLevels = ['Mild', 'Moderate', 'Severe', 'Complete', 'Not Applicable'];
  const primaryPurposes = [
    'Postural Support', 'Pressure Relief', 'Safety/Security', 'Comfort Enhancement',
    'Functional Access', 'Pain Management', 'Stability', 'Mobility Enhancement',
    'Independence', 'Communication Aid', 'Therapeutic Benefit'
  ];
  const bodyAreas = [
    'Head/Neck', 'Trunk/Torso', 'Upper Extremities', 'Lower Extremities',
    'Pelvis/Hip', 'Feet/Ankles', 'Full Body', 'Not Applicable'
  ];
  const contraindicationOptions = [
    'Active Pressure Sores', 'Open Wounds', 'Recent Surgery', 'Severe Spasticity',
    'Uncontrolled Seizures', 'Severe Cognitive Impairment', 'Weight Restrictions Exceeded',
    'Height Restrictions Exceeded', 'Skin Sensitivity', 'Allergy to Materials',
    'Range of Motion Limitations', 'Risk of Self-Harm', 'Unable to Communicate Discomfort',
    'Requires Constant Supervision', 'Not Suitable for Children', 'Not Suitable for Elderly', 'Other'
  ];
  const contraindicationSeverity = ['Warning', 'Caution', 'Absolute'];

  // Fetch device accessories
  useEffect(() => {
    if (deviceId) {
      fetchAccessories();
    }
  }, [deviceId]);

  // Enhanced fetch accessories with better error handling
  const fetchAccessories = async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching accessories for device:', deviceId);

      const response = await DeviceService.getDeviceById(deviceId);
      const fetchedAccessories = response.data.accessories || [];

      console.log('📦 Fetched accessories:', fetchedAccessories.map(acc => ({
        id: acc._id,
        name: acc.name,
        image: acc.image,
        hasValidId: !!acc._id
      })));

      // Ensure all accessories have valid IDs
      const validAccessories = fetchedAccessories.filter(acc => acc._id);
      if (validAccessories.length !== fetchedAccessories.length) {
        console.warn('⚠️ Some accessories missing IDs, filtered out invalid ones');
      }

      setAccessories(validAccessories);
      setError(null);
      setImageErrors({});
    } catch (err) {
      console.error(' Error fetching accessories:', err);
      setError(err.message || 'Failed to fetch accessories');
    } finally {
      setLoading(false);
    }
  };

  // Enhanced image URL helper with better debugging
  const getImageUrl = (accessory) => {
    console.log('🖼️ Getting image URL for accessory:', {
      id: accessory._id,
      name: accessory.name,
      image: accessory.image
    });

    if (!accessory.image || accessory.image === '/placeholder.jpg') {
      console.log(' No valid image found for accessory:', accessory.name);
      return null;
    }

    // If it's already a full URL, return as is
    if (accessory.image.startsWith('http')) {
      console.log(' Full URL found:', accessory.image);
      return accessory.image;
    }

    // Construct the full URL
    const baseUrl = process.env.REACT_APP_API_URL_2 || 'https://iate.ncahtnish.in';
    const imageUrl = accessory.image.startsWith('/')
      ? `${baseUrl}${accessory.image}`
      : `${baseUrl}/${accessory.image}`;

    console.log(' Constructed image URL:', imageUrl);
    return imageUrl;
  };

  // Enhanced image error handling with accessory name logging
  const handleImageError = (accessoryId, accessoryName) => {
    console.error(` Image failed to load for "${accessoryName}" (ID: ${accessoryId})`);
    setImageErrors(prev => ({
      ...prev,
      [accessoryId]: true
    }));
  };

  // Helper function to reset form
  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      category: '',
      price: '',
      currency: 'USD',
      available: true,
      order: 0,
      primaryPurpose: '',
      targetBodyArea: [],
      supportedDisabilities: [],
      contraindications: [],
      ageRange: {
        minAge: '',
        maxAge: '',
        ageUnit: 'years'
      },
      specifications: {
        maxWeight: '',
        minHeight: '',
        maxHeight: '',
        adjustable: false
      }
    });
    setSelectedImage(null);
    setImagePreview(null);
    setError(null);
  };

  // Enhanced handleCreateAccessory
  const handleCreateAccessory = () => {
    setEditingAccessory(null);
    resetForm();
    setExpandedSections({ disabilities: false, contraindications: false });
    setOpenDialog(true);
  };

  // Enhanced handleEditAccessory function
  const handleEditAccessory = (accessory) => {
    console.log('🔧 Editing accessory:', accessory);
    
    setEditingAccessory(accessory);
    
    // Properly populate form data with fallbacks
    const editFormData = {
      name: accessory.name || '',
      description: accessory.description || '',
      category: accessory.category || '',
      price: accessory.price || '',
      currency: accessory.currency || 'USD',
      available: accessory.available !== undefined ? accessory.available : true,
      order: accessory.order || 0,
      primaryPurpose: accessory.primaryPurpose || '',
      targetBodyArea: Array.isArray(accessory.targetBodyArea) ? accessory.targetBodyArea : [],
      supportedDisabilities: Array.isArray(accessory.supportedDisabilities) ? accessory.supportedDisabilities : [],
      contraindications: Array.isArray(accessory.contraindications) ? accessory.contraindications : [],
      ageRange: {
        minAge: accessory.ageRange?.minAge || '',
        maxAge: accessory.ageRange?.maxAge || '',
        ageUnit: accessory.ageRange?.ageUnit || 'years'
      },
      specifications: {
        maxWeight: accessory.specifications?.maxWeight || '',
        minHeight: accessory.specifications?.minHeight || '',
        maxHeight: accessory.specifications?.maxHeight || '',
        adjustable: accessory.specifications?.adjustable || false
      }
    };
    
    console.log(' Setting form data:', editFormData);
    setFormData(editFormData);
    
    setSelectedImage(null);
    
    // Handle image preview for editing
    const imageUrl = getImageUrl(accessory);
    setImagePreview(imageUrl);
    
    setExpandedSections({
      disabilities: (accessory.supportedDisabilities || []).length > 0,
      contraindications: (accessory.contraindications || []).length > 0
    });
    
    // Clear any existing errors
    setError(null);
    
    setOpenDialog(true);
  };

  // Helper functions for colors and icons
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'Absolute': return 'error';
      case 'Caution': return 'warning';
      case 'Warning': return 'orange';
      case 'Severe': return 'error';
      case 'Complete': return 'error';
      case 'Moderate': return 'warning';
      case 'Mild': return 'info';
      default: return 'default';
    }
  };

  const getConditionIcon = (condition) => {
    if (condition.includes('Cerebral Palsy') || condition.includes('Spinal')) {
      return <DisabilityIcon sx={{ fontSize: 12 }} />;
    }
    if (condition.includes('Visual') || condition.includes('Hearing')) {
      return <PersonIcon sx={{ fontSize: 12 }} />;
    }
    return <CheckCircleIcon sx={{ fontSize: 12 }} />;
  };

  const handleDeleteAccessory = (accessory) => {
    setDeletingAccessory(accessory);
    setDeleteDialog(true);
  };

  // Enhanced input change handlers
  const handleInputChange = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    
    // Clear any existing errors when user starts typing
    if (error) {
      setError(null);
    }
    
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNestedChange = (parentField, field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    
    // Clear any existing errors when user starts typing
    if (error) {
      setError(null);
    }
    
    setFormData(prev => ({
      ...prev,
      [parentField]: {
        ...prev[parentField],
        [field]: value
      }
    }));
  };

  const handleDisabilityChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      supportedDisabilities: prev.supportedDisabilities.map((disability, i) =>
        i === index ? { ...disability, [field]: value } : disability
      )
    }));
  };

  const addSupportedDisability = () => {
    setFormData(prev => ({
      ...prev,
      supportedDisabilities: [...prev.supportedDisabilities, {
        condition: '',
        severity: 'Not Applicable',
        notes: ''
      }]
    }));
  };

  const removeSupportedDisability = (index) => {
    setFormData(prev => ({
      ...prev,
      supportedDisabilities: prev.supportedDisabilities.filter((_, i) => i !== index)
    }));
  };

  const handleContraindicationChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      contraindications: prev.contraindications.map((contra, i) =>
        i === index ? { ...contra, [field]: value } : contra
      )
    }));
  };

  const addContraindication = () => {
    setFormData(prev => ({
      ...prev,
      contraindications: [...prev.contraindications, {
        condition: '',
        description: '',
        severity: 'Warning'
      }]
    }));
  };

  const removeContraindication = (index) => {
    setFormData(prev => ({
      ...prev,
      contraindications: prev.contraindications.filter((_, i) => i !== index)
    }));
  };

  // Enhanced body area change handler with validation
  const handleBodyAreaChange = (event) => {
    const value = event.target.value;
    const selectedAreas = typeof value === 'string' ? value.split(',') : value;
    
    // Clear any existing errors
    if (error) {
      setError(null);
    }
    
    // Validate selections
    const hasFullBody = selectedAreas.includes('Full Body');
    const hasNotApplicable = selectedAreas.includes('Not Applicable');
    const hasOtherAreas = selectedAreas.some(area => 
      area !== 'Full Body' && area !== 'Not Applicable'
    );
    
    // Auto-deselect conflicting options
    let finalSelection = selectedAreas;
    
    if (hasFullBody && hasOtherAreas) {
      // If user selected Full Body, remove other areas
      finalSelection = selectedAreas.filter(area => area === 'Full Body');
    } else if (hasNotApplicable && hasOtherAreas) {
      // If user selected Not Applicable, remove other areas
      finalSelection = selectedAreas.filter(area => area === 'Not Applicable');
    } else if (hasFullBody && hasNotApplicable) {
      // If both are selected, keep only the last selected one
      const lastSelected = selectedAreas[selectedAreas.length - 1];
      finalSelection = [lastSelected];
    }
    
    setFormData(prev => ({
      ...prev,
      targetBodyArea: finalSelection
    }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Enhanced validation function
  const validateForm = () => {
    const errors = [];
    
    // Basic field validation
    if (!formData.name.trim()) {
      errors.push('Accessory name is required');
    }
    
    if (!formData.description.trim()) {
      errors.push('Description is required');
    }
    
    if (!formData.category.trim()) {
      errors.push('Category is required');
    }
    
    if (!formData.primaryPurpose.trim()) {
      errors.push('Primary purpose is required');
    }
    
    // Image validation for new accessories
    if (!editingAccessory && !selectedImage) {
      errors.push('Image is required for new accessories');
    }
    
    // Price validation
    if (formData.price && formData.price.toString().trim()) {
      const price = parseFloat(formData.price);
      if (isNaN(price)) {
        errors.push('Price must be a valid number');
      } else if (price < 0) {
        errors.push('Price cannot be negative');
      }
    }
    
    // Age range validation
    if (formData.ageRange.minAge && formData.ageRange.minAge.toString().trim()) {
      const minAge = parseFloat(formData.ageRange.minAge);
      if (isNaN(minAge)) {
        errors.push('Minimum age must be a valid number');
      } else if (minAge <= 0) {
        errors.push('Minimum age must be greater than 0');
      }
    }
    
    if (formData.ageRange.maxAge && formData.ageRange.maxAge.toString().trim()) {
      const maxAge = parseFloat(formData.ageRange.maxAge);
      if (isNaN(maxAge)) {
        errors.push('Maximum age must be a valid number');
      } else if (maxAge <= 0) {
        errors.push('Maximum age must be greater than 0');
      }
    }
    
    // Age range min/max comparison
    if (formData.ageRange.minAge && formData.ageRange.maxAge) {
      const minAge = parseFloat(formData.ageRange.minAge);
      const maxAge = parseFloat(formData.ageRange.maxAge);
      if (!isNaN(minAge) && !isNaN(maxAge) && minAge >= maxAge) {
        errors.push('Minimum age must be less than maximum age');
      }
    }
    
    // Weight validation
    if (formData.specifications.maxWeight && formData.specifications.maxWeight.toString().trim()) {
      const maxWeight = parseFloat(formData.specifications.maxWeight);
      if (isNaN(maxWeight)) {
        errors.push('Maximum weight must be a valid number');
      } else if (maxWeight <= 0) {
        errors.push('Maximum weight must be greater than 0');
      }
    }
    
    // Height validation
    if (formData.specifications.minHeight && formData.specifications.minHeight.toString().trim()) {
      const minHeight = parseFloat(formData.specifications.minHeight);
      if (isNaN(minHeight)) {
        errors.push('Minimum height must be a valid number');
      } else if (minHeight <= 0) {
        errors.push('Minimum height must be greater than 0');
      }
    }
    
    if (formData.specifications.maxHeight && formData.specifications.maxHeight.toString().trim()) {
      const maxHeight = parseFloat(formData.specifications.maxHeight);
      if (isNaN(maxHeight)) {
        errors.push('Maximum height must be a valid number');
      } else if (maxHeight <= 0) {
        errors.push('Maximum height must be greater than 0');
      }
    }
    
    // Height range min/max comparison
    if (formData.specifications.minHeight && formData.specifications.maxHeight) {
      const minHeight = parseFloat(formData.specifications.minHeight);
      const maxHeight = parseFloat(formData.specifications.maxHeight);
      if (!isNaN(minHeight) && !isNaN(maxHeight) && minHeight >= maxHeight) {
        errors.push('Minimum height must be less than maximum height');
      }
    }
    
    // Target body areas validation
    if (formData.targetBodyArea && formData.targetBodyArea.length > 0) {
      const hasFullBody = formData.targetBodyArea.includes('Full Body');
      const hasNotApplicable = formData.targetBodyArea.includes('Not Applicable');
      const hasOtherAreas = formData.targetBodyArea.some(area => 
        area !== 'Full Body' && area !== 'Not Applicable'
      );
      
      if (hasFullBody && hasOtherAreas) {
        errors.push('Cannot select "Full Body" with other specific body areas');
      }
      
      if (hasNotApplicable && hasOtherAreas) {
        errors.push('Cannot select "Not Applicable" with other body areas');
      }
      
      if (hasFullBody && hasNotApplicable) {
        errors.push('Cannot select both "Full Body" and "Not Applicable"');
      }
    }
    
    // Supported disabilities validation
    formData.supportedDisabilities.forEach((disability, index) => {
      if (!disability.condition || !disability.condition.trim()) {
        errors.push(`Supported condition #${index + 1}: Condition is required`);
      }
    });
    
    // Contraindications validation
    formData.contraindications.forEach((contra, index) => {
      if (!contra.condition || !contra.condition.trim()) {
        errors.push(`Safety warning #${index + 1}: Condition is required`);
      }
      if (!contra.description || !contra.description.trim()) {
        errors.push(`Safety warning #${index + 1}: Description is required`);
      }
    });
    
    return errors;
  };

  // Enhanced handleSave with better error handling and validation
  const handleSave = async () => {
    console.log('🔄 Starting save process...');
    console.log(' Current form data:', formData);
    
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      const errorMessage = validationErrors.join('; ');
      console.error(' Validation errors:', validationErrors);
      setError(errorMessage);
      
      // Scroll to top of dialog to show error
      const dialogContent = document.querySelector('.MuiDialogContent-root');
      if (dialogContent) {
        dialogContent.scrollTop = 0;
      }
      
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      console.log(' Validation passed, preparing accessory data...');

      // Prepare accessory data with proper type conversion
      const accessoryData = {
        ...formData,
        price: formData.price ? parseFloat(formData.price) : 0,
        order: formData.order ? parseInt(formData.order) : 0,
        ageRange: {
          ...formData.ageRange,
          minAge: formData.ageRange.minAge ? parseFloat(formData.ageRange.minAge) : null,
          maxAge: formData.ageRange.maxAge ? parseFloat(formData.ageRange.maxAge) : null
        },
        specifications: {
          ...formData.specifications,
          maxWeight: formData.specifications.maxWeight ? parseFloat(formData.specifications.maxWeight) : null,
          minHeight: formData.specifications.minHeight ? parseFloat(formData.specifications.minHeight) : null,
          maxHeight: formData.specifications.maxHeight ? parseFloat(formData.specifications.maxHeight) : null
        }
      };
      
      console.log('📦 Prepared accessory data:', accessoryData);

      let savedAccessory;
      let accessoryId;

      if (editingAccessory) {
        // Update existing accessory
        console.log('🔄 Updating existing accessory:', editingAccessory._id);
        
        try {
          savedAccessory = await DeviceService.updateAccessory(deviceId, editingAccessory._id, accessoryData);
          accessoryId = editingAccessory._id;
          console.log(' Accessory updated successfully');
          
          // Upload image if selected
          if (selectedImage) {
            try {
              console.log('📤 Uploading image for existing accessory:', accessoryId);
              await DeviceService.uploadAccessoryImage(deviceId, accessoryId, selectedImage);
              console.log(' Image uploaded successfully for existing accessory');
            } catch (imageError) {
              console.error(' Image upload failed:', imageError);
              setError('Accessory updated but image upload failed. Please try again.');
              return; // Don't close dialog if image upload fails
            }
          }
          
        } catch (updateError) {
          console.error(' Accessory update failed:', updateError);
          throw new Error(`Failed to update accessory: ${updateError.message}`);
        }
        
      } else {
        // Create new accessory
        console.log('🆕 Creating new accessory...');

        // Set placeholder image initially
        accessoryData.image = '/placeholder.jpg';

        try {
          // Step 1: Create the accessory
          savedAccessory = await DeviceService.addAccessories(deviceId, accessoryData);
          console.log(' Accessory creation response:', savedAccessory);

          // Extract accessory ID correctly from the response
          if (savedAccessory.accessoryId) {
            accessoryId = savedAccessory.accessoryId;
            console.log(' Got accessory ID from response field:', accessoryId);
          } else if (savedAccessory.data && savedAccessory.data._id) {
            accessoryId = savedAccessory.data._id;
            console.log(' Got accessory ID from data object:', accessoryId);
          } else if (Array.isArray(savedAccessory.data)) {
            const newAccessory = savedAccessory.data[savedAccessory.data.length - 1];
            accessoryId = newAccessory._id;
            console.log(' Got accessory ID from array (last item):', accessoryId);
          } else {
            throw new Error('Could not extract accessory ID from response');
          }

          if (!accessoryId) {
            throw new Error('Failed to extract accessory ID from creation response');
          }

          // Step 2: Upload image if selected
          if (selectedImage) {
            try {
              console.log('📤 Uploading image for new accessory:', accessoryId);

              // Add a small delay to ensure the accessory is fully saved
              await new Promise(resolve => setTimeout(resolve, 500));

              const imageUploadResult = await DeviceService.uploadAccessoryImage(deviceId, accessoryId, selectedImage);
              console.log(' Image uploaded successfully:', imageUploadResult);
            } catch (imageError) {
              console.error(' Image upload failed:', imageError);
              setError('Accessory created but image upload failed. You can edit the accessory to add an image.');
              // Continue to refresh and close dialog even if image upload fails
            }
          }

        } catch (creationError) {
          console.error(' Accessory creation failed:', creationError);
          throw new Error(`Failed to create accessory: ${creationError.message}`);
        }
      }

      // Step 3: Refresh the accessories list to get the latest data
      console.log('🔄 Refreshing accessories list...');
      await fetchAccessories();

      // Close dialog and reset form
      setOpenDialog(false);
      resetForm();

      console.log(' Accessory save operation completed successfully');

    } catch (err) {
      console.error(' Error saving accessory:', err);
      setError(err.message || 'Failed to save accessory. Please check your input and try again.');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    try {
      setLoading(true);
      await DeviceService.deleteAccessory(deviceId, deletingAccessory._id);
      await fetchAccessories();
      setDeleteDialog(false);
      setDeletingAccessory(null);
    } catch (err) {
      console.error('Error deleting accessory:', err);
      setError(err.message || 'Failed to delete accessory');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Comfort': 'success', 'Safety': 'error', 'Mobility': 'primary', 'Support': 'info',
      'Positioning': 'warning', 'Communication': 'secondary', 'Control': 'primary',
      'Aesthetic': 'secondary', 'Therapeutic': 'success', 'General': 'default'
    };
    return colors[category] || 'default';
  };

  const handleSectionExpansion = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Enhanced number input component with validation
  const NumberInput = ({ 
    label, 
    value, 
    onChange, 
    min = 0, 
    step = 1, 
    disabled = false, 
    required = false,
    fullWidth = true,
    size = "small",
    helperText = "",
    error = false
  }) => (
    <TextField
      fullWidth={fullWidth}
      size={size}
      label={label}
      type="number"
      value={value}
      onChange={onChange}
      disabled={disabled}
      required={required}
      inputProps={{ 
        min: min, 
        step: step,
        onWheel: (e) => e.target.blur() // Prevent scroll wheel from changing values
      }}
      helperText={helperText}
      error={error}
      onKeyDown={(e) => {
        // Prevent entering negative values and invalid characters
        if (min >= 0 && (e.key === '-' || e.key === 'e' || e.key === 'E')) {
          e.preventDefault();
        }
      }}
    />
  );

  // Enhanced User Requirements section with better validation
  const UserRequirementsSection = () => (
    <Box sx={{ mt: 2 }}>
      <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <PersonIcon /> User Requirements
      </Typography>
      
      <Grid container spacing={2}>
        <Grid item xs={12} sm={5}>
          <NumberInput
            label="Min Age"
            value={formData.ageRange.minAge}
            onChange={handleNestedChange('ageRange', 'minAge')}
            disabled={loading}
            min={0}
            step={1}
            helperText="Years/months"
          />
        </Grid>
        <Grid item xs={12} sm={5}>
          <NumberInput
            label="Max Age"
            value={formData.ageRange.maxAge}
            onChange={handleNestedChange('ageRange', 'maxAge')}
            disabled={loading}
            min={0}
            step={1}
            helperText="Years/months"
          />
        </Grid>
        <Grid item xs={12} sm={2}>
          <FormControl fullWidth size="small">
            <InputLabel>Unit</InputLabel>
            <Select
              value={formData.ageRange.ageUnit}
              onChange={handleNestedChange('ageRange', 'ageUnit')}
              label="Unit"
              disabled={loading}
            >
              <MenuItem value="years">Years</MenuItem>
              <MenuItem value="months">Months</MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={12} sm={4}>
          <NumberInput
            label="Max Weight (kg)"
            value={formData.specifications.maxWeight}
            onChange={handleNestedChange('specifications', 'maxWeight')}
            disabled={loading}
            min={0}
            step={0.1}
            helperText="Kilograms"
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <NumberInput
            label="Min Height (cm)"
            value={formData.specifications.minHeight}
            onChange={handleNestedChange('specifications', 'minHeight')}
            disabled={loading}
            min={0}
            step={1}
            helperText="Centimeters"
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <NumberInput
            label="Max Height (cm)"
            value={formData.specifications.maxHeight}
            onChange={handleNestedChange('specifications', 'maxHeight')}
            disabled={loading}
            min={0}
            step={1}
            helperText="Centimeters"
          />
        </Grid>
      </Grid>

      <FormControlLabel
        control={
          <Switch
            checked={formData.specifications.adjustable}
            onChange={handleNestedChange('specifications', 'adjustable')}
            disabled={loading}
          />
        }
        label="Size Adjustable"
        sx={{ mt: 1 }}
      />
    </Box>
  );

  // Enhanced Target Body Areas section with validation
  const TargetBodyAreasSection = () => (
    <FormControl fullWidth error={!!error && error.includes('body areas')}>
      <InputLabel>Target Body Areas</InputLabel>
      <Select
        multiple
        value={formData.targetBodyArea}
        onChange={handleBodyAreaChange}
        label="Target Body Areas"
        disabled={loading}
        renderValue={(selected) => (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {selected.map((value) => (
              <Chip 
                key={value} 
                label={value} 
                size="small"
                color={
                  value === 'Full Body' ? 'primary' : 
                  value === 'Not Applicable' ? 'default' : 
                  'info'
                }
              />
            ))}
          </Box>
        )}
      >
        {bodyAreas.map((area) => (
          <MenuItem key={area} value={area}>
            <Checkbox checked={formData.targetBodyArea.includes(area)} />
            <ListItemText 
              primary={area}
              secondary={
                area === 'Full Body' ? 'Cannot combine with other areas' :
                area === 'Not Applicable' ? 'Cannot combine with other areas' :
                ''
              }
            />
          </MenuItem>
        ))}
      </Select>
      {error && error.includes('body areas') && (
        <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1 }}>
          {error.split(',').find(err => err.includes('body areas'))}
        </Typography>
      )}
    </FormControl>
  );

  // Enhanced Price section with validation
  const PriceSection = () => (
    <Grid container spacing={2}>
      <Grid item xs={12} sm={6}>
        <NumberInput
          label="Price (Optional)"
          value={formData.price}
          onChange={handleInputChange('price')}
          disabled={loading}
          min={0}
          step={0.01}
          helperText="Enter amount in selected currency"
          error={!!error && error.includes('Price')}
        />
      </Grid>
      <Grid item xs={12} sm={3}>
        <FormControl fullWidth>
          <InputLabel>Currency</InputLabel>
          <Select
            value={formData.currency}
            onChange={handleInputChange('currency')}
            label="Currency"
            disabled={loading}
          >
            <MenuItem value="USD">USD ($)</MenuItem>
            <MenuItem value="EUR">EUR (€)</MenuItem>
            <MenuItem value="GBP">GBP (£)</MenuItem>
            <MenuItem value="INR">INR (₹)</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} sm={3}>
        <Box sx={{ display: 'flex', alignItems: 'center', height: '100%', mt: { xs: 0, sm: 1 } }}>
          <FormControlLabel
            control={
              <Switch
                checked={formData.available}
                onChange={handleInputChange('available')}
                disabled={loading}
              />
            }
            label="Available"
          />
        </Box>
      </Grid>
    </Grid>
  );

  if (loading && accessories.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h6" gutterBottom>
            Device Accessories
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage additional components and accessories that can be included with this device.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreateAccessory}
          disabled={loading}
        >
          Add Accessory
        </Button>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Empty State */}
      {accessories.length === 0 && !loading && (
        <Card sx={{ textAlign: 'center', py: 6 }}>
          <CardContent>
            <AccessoryIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No Accessories Defined
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Add accessories and optional components that can enhance your device configuration.
              These could include comfort items, safety features, or specialized attachments.
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreateAccessory}
              size="large"
            >
              Add Your First Accessory
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Enhanced accessory grid rendering with better key and error handling */}
      {accessories.length > 0 && (
        <Grid container spacing={3}>
          {accessories.map((accessory, index) => {
            // Ensure we have a valid accessory ID
            if (!accessory._id) {
              console.error(' Accessory missing ID:', accessory);
              return null; // Skip this accessory
            }

            const accessoryId = accessory._id;
            const imageUrl = getImageUrl(accessory);
            const hasImageError = imageErrors[accessoryId];

            console.log(` Rendering accessory ${index + 1}:`, {
              id: accessoryId,
              name: accessory.name,
              imageUrl,
              hasImageError
            });

            return (
              <Grid item xs={12} sm={6} md={4} key={accessoryId}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 0.2s ease-in-out',
                    '&:hover': { transform: 'translateY(-2px)', boxShadow: 3 }
                  }}
                >
                  {/* Enhanced Image Display with better error handling */}
                  {imageUrl && !hasImageError ? (
                    <CardMedia
                      component="img"
                      height="200"
                      image={imageUrl}
                      alt={accessory.name}
                      sx={{ objectFit: 'cover' }}
                      onError={() => {
                        console.error(` Image load failed for ${accessory.name}:`, imageUrl);
                        handleImageError(accessoryId, accessory.name);
                      }}
                      onLoad={() => {
                        console.log(` Image loaded successfully for "${accessory.name}":`, imageUrl);
                      }}
                    />
                  ) : (
                    <Box
                      sx={{
                        height: 200,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'grey.100',
                        flexDirection: 'column',
                        gap: 1
                      }}
                    >
                      <BrokenImageIcon sx={{ fontSize: 48, color: 'grey.400' }} />
                      <Typography variant="caption" color="grey.500">
                        {hasImageError ? 'Image Load Failed' : 'No Image Available'}
                      </Typography>
                      {hasImageError && (
                        <Typography variant="caption" color="error.main" sx={{ textAlign: 'center', px: 1 }}>
                          {imageUrl}
                        </Typography>
                      )}
                    </Box>
                  )}

                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                      <Typography variant="h6" component="div" noWrap sx={{ flexGrow: 1, mr: 1 }}>
                        {accessory.name}
                      </Typography>
                      <Chip
                        label={accessory.available ? 'Available' : 'Unavailable'}
                        size="small"
                        color={accessory.available ? 'success' : 'error'}
                        variant="outlined"
                      />
                    </Box>

                    {/* Original category section */}
                    <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                      <Chip
                        icon={<CategoryIcon />}
                        label={accessory.category}
                        size="small"
                        color={getCategoryColor(accessory.category)}
                        variant="outlined"
                      />
                      {accessory.primaryPurpose && (
                        <Chip
                          label={accessory.primaryPurpose}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      )}
                    </Box>

                    {/* Original description */}
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {accessory.description}
                    </Typography>

                    {/* Compact Supported Conditions */}
                    {accessory.supportedDisabilities && accessory.supportedDisabilities.length > 0 && (
                      <Box sx={{ mb: 1.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                          <CheckCircleIcon sx={{ fontSize: 14, color: 'success.main' }} />
                          <Typography variant="caption" color="success.main" fontWeight="medium">
                            Supported Conditions
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {accessory.supportedDisabilities.slice(0, 2).map((disability, idx) => (
                            <Chip
                              key={idx}
                              label={disability.condition}
                              size="small"
                              color="success"
                              variant="filled"
                              sx={{
                                fontSize: '0.65rem',
                                height: 18,
                                backgroundColor: 'success.light',
                                color: 'success.dark'
                              }}
                            />
                          ))}
                          {accessory.supportedDisabilities.length > 2 && (
                            <Chip
                              label={`+${accessory.supportedDisabilities.length - 2}`}
                              size="small"
                              color="success"
                              variant="outlined"
                              sx={{ fontSize: '0.65rem', height: 18 }}
                            />
                          )}
                        </Box>
                      </Box>
                    )}

                    {/* Compact Safety Warnings */}
                    {accessory.contraindications && accessory.contraindications.length > 0 && (
                      <Box sx={{ mb: 1.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                          <WarningIcon sx={{ fontSize: 14, color: 'error.main' }} />
                          <Typography variant="caption" color="error.main" fontWeight="medium">
                            Safety Warnings
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {accessory.contraindications.slice(0, 2).map((contraindication, idx) => {
                            const getSeverityColor = (severity) => {
                              switch (severity) {
                                case 'Absolute': return 'error';
                                case 'Caution': return 'warning';
                                default: return 'info';
                              }
                            };

                            return (
                              <Chip
                                key={idx}
                                label={contraindication.condition}
                                size="small"
                                color={getSeverityColor(contraindication.severity)}
                                variant="filled"
                                sx={{
                                  fontSize: '0.65rem',
                                  height: 18,
                                  backgroundColor: `${getSeverityColor(contraindication.severity)}.light`,
                                  color: `${getSeverityColor(contraindication.severity)}.dark`
                                }}
                              />
                            );
                          })}
                          {accessory.contraindications.length > 2 && (
                            <Chip
                              label={`+${accessory.contraindications.length - 2}`}
                              size="small"
                              color="error"
                              variant="outlined"
                              sx={{ fontSize: '0.65rem', height: 18 }}
                            />
                          )}
                        </Box>
                      </Box>
                    )}

                    {/* Compact Target Areas */}
                    {accessory.targetBodyArea && accessory.targetBodyArea.length > 0 && (
                      <Box sx={{ mb: 1.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                          <RulerIcon sx={{ fontSize: 14, color: 'info.main' }} />
                          <Typography variant="caption" color="info.main" fontWeight="medium">
                            Target Areas
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {accessory.targetBodyArea.slice(0, 2).map((area, idx) => (
                            <Chip
                              key={idx}
                              label={area}
                              size="small"
                              color="info"
                              variant="outlined"
                              sx={{ fontSize: '0.65rem', height: 18 }}
                            />
                          ))}
                          {accessory.targetBodyArea.length > 2 && (
                            <Chip
                              label={`+${accessory.targetBodyArea.length - 2}`}
                              size="small"
                              color="info"
                              variant="outlined"
                              sx={{ fontSize: '0.65rem', height: 18 }}
                            />
                          )}
                        </Box>
                      </Box>
                    )}

                    {/* Original Price Section */}
                    {accessory.price > 0 && (
                      <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                        <PriceIcon sx={{ mr: 0.5, fontSize: 18, color: 'success.main' }} />
                        <Typography variant="subtitle1" color="success.main" fontWeight="bold">
                          {accessory.currency} {accessory.price.toFixed(2)}
                        </Typography>
                      </Box>
                    )}
                  </CardContent>

                  <Divider />

                  <CardActions sx={{ justifyContent: 'space-between', px: 2 }}>
                    <Typography variant="caption" color="text.secondary">
                      Order: {accessory.order || index + 1}
                    </Typography>
                    <Box>
                      <Tooltip title="Edit Accessory">
                        <IconButton onClick={() => handleEditAccessory(accessory)} size="small" disabled={loading}>
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Accessory">
                        <IconButton onClick={() => handleDeleteAccessory(accessory)} size="small" color="error" disabled={loading}>
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </CardActions>
                </Card>
              </Grid>
            );
          }).filter(Boolean)} {/* Filter out null values from accessories without IDs */}
        </Grid>
      )}

      {/* Enhanced Create/Edit Accessory Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: { minHeight: '80vh', maxHeight: '90vh' }
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AccessoryIcon />
            {editingAccessory ? 'Edit Accessory' : 'Create New Accessory'}
          </Box>
        </DialogTitle>

        <DialogContent dividers sx={{ p: 3 }}>
          {/* Enhanced Error Alert at top of Dialog */}
          {error && (
            <Alert 
              severity="error" 
              sx={{ mb: 2 }} 
              onClose={() => setError(null)}
              variant="filled"
            >
              <Typography variant="subtitle2" gutterBottom>
                Please fix the following issues:
              </Typography>
              <Box component="ul" sx={{ m: 0, pl: 2 }}>
                {error.split(';').map((err, index) => (
                  <li key={index}>
                    <Typography variant="body2">{err.trim()}</Typography>
                  </li>
                ))}
              </Box>
            </Alert>
          )}

          <Grid container spacing={3}>
            {/* Left Column - Basic Information */}
            <Grid item xs={12} md={6}>
              <Paper elevation={1} sx={{ p: 3, height: '100%' }}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CategoryIcon /> Basic Information
                </Typography>

                <Stack spacing={3}>
                  <TextField
                    label="Accessory Name"
                    value={formData.name}
                    onChange={handleInputChange('name')}
                    required
                    fullWidth
                    placeholder="e.g., Armrest Padding, Safety Harness"
                    disabled={loading}
                  />

                  <TextField
                    label="Description"
                    value={formData.description}
                    onChange={handleInputChange('description')}
                    required
                    fullWidth
                    multiline
                    rows={3}
                    placeholder="Describe this accessory and its benefits"
                    disabled={loading}
                  />

                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth required>
                        <InputLabel>Category</InputLabel>
                        <Select
                          value={formData.category}
                          onChange={handleInputChange('category')}
                          label="Category"
                          disabled={loading}
                        >
                          {categories.map((category) => (
                            <MenuItem key={category} value={category}>
                              {category}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth required>
                        <InputLabel>Primary Purpose</InputLabel>
                        <Select
                          value={formData.primaryPurpose}
                          onChange={handleInputChange('primaryPurpose')}
                          label="Primary Purpose"
                          disabled={loading}
                        >
                          {primaryPurposes.map((purpose) => (
                            <MenuItem key={purpose} value={purpose}>
                              {purpose}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                  </Grid>

                  {/* Enhanced Target Body Areas with validation */}
                  <TargetBodyAreasSection />

                  {/* Enhanced Price Section with validation */}
                  <PriceSection />

                  {/* Enhanced User Requirements Section */}
                  <UserRequirementsSection />
                </Stack>
              </Paper>
            </Grid>

            {/* Right Column - Image Upload & Advanced Settings */}
            <Grid item xs={12} md={6}>
              <Stack spacing={3} sx={{ height: '100%' }}>
                {/* Enhanced Image Upload Section */}
                <Paper elevation={1} sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <ImageIcon /> Accessory Image
                  </Typography>

                  {imagePreview ? (
                    <Paper sx={{ p: 1, textAlign: 'center', mb: 2 }}>
                      <img
                        src={imagePreview}
                        alt="Preview"
                        style={{
                          maxWidth: '100%',
                          maxHeight: '200px',
                          objectFit: 'contain'
                        }}
                      />
                    </Paper>
                  ) : (
                    <Box
                      sx={{
                        height: 200,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'grey.100',
                        borderRadius: 1,
                        mb: 2,
                        border: '2px dashed',
                        borderColor: 'grey.300'
                      }}
                    >
                      <Stack alignItems="center" spacing={1}>
                        <ImageIcon sx={{ fontSize: 48, color: 'grey.400' }} />
                        <Typography variant="body2" color="grey.500">
                          No image selected
                        </Typography>
                      </Stack>
                    </Box>
                  )}

                  <Box>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      style={{ display: 'none' }}
                      id="image-upload"
                      disabled={loading}
                    />
                    <label htmlFor="image-upload">
                      <Button
                        variant="outlined"
                        component="span"
                        startIcon={<UploadIcon />}
                        fullWidth
                        disabled={loading}
                        sx={{ mb: 1 }}
                      >
                        {imagePreview ? 'Change Image' : 'Upload Image'}
                      </Button>
                    </label>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Supported formats: JPG, PNG, GIF (Max 5MB)
                    </Typography>
                  </Box>
                </Paper>

                {/* Supported Disabilities Section */}
                <Paper elevation={1} sx={{ p: 3 }}>
                  <Accordion
                    expanded={expandedSections.disabilities}
                    onChange={() => handleSectionExpansion('disabilities')}
                    elevation={0}
                    sx={{ boxShadow: 'none' }}
                  >
                    <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ p: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Badge badgeContent={formData.supportedDisabilities.length} color="success">
                          <CheckCircleIcon color="success" />
                        </Badge>
                        <Typography variant="h6">Supported Conditions</Typography>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails sx={{ p: 0, pt: 2 }}>
                      <Box sx={{ mb: 2 }}>
                        <Button
                          size="small"
                          onClick={addSupportedDisability}
                          startIcon={<AddIcon />}
                          disabled={loading}
                          variant="outlined"
                          color="success"
                        >
                          Add Condition
                        </Button>
                      </Box>

                      {formData.supportedDisabilities.map((disability, index) => (
                        <Box key={index} sx={{ mb: 2, p: 2, border: '1px solid green', borderRadius: 1, opacity: 0.9 }}>
                          <Stack spacing={2}>
                            <Grid container spacing={2}>
                              <Grid item xs={6}>
                                <FormControl fullWidth size="small">
                                  <InputLabel>Condition</InputLabel>
                                  <Select
                                    value={disability.condition}
                                    onChange={(e) => handleDisabilityChange(index, 'condition', e.target.value)}
                                    label="Condition"
                                    disabled={loading}
                                  >
                                    {disabilityConditions.map((condition) => (
                                      <MenuItem key={condition} value={condition}>
                                        {condition}
                                      </MenuItem>
                                    ))}
                                  </Select>
                                </FormControl>
                              </Grid>

                              <Grid item xs={4}>
                                <FormControl fullWidth size="small">
                                  <InputLabel>Severity</InputLabel>
                                  <Select
                                    value={disability.severity}
                                    onChange={(e) => handleDisabilityChange(index, 'severity', e.target.value)}
                                    label="Severity"
                                    disabled={loading}
                                  >
                                    {severityLevels.map((level) => (
                                      <MenuItem key={level} value={level}>
                                        {level}
                                      </MenuItem>
                                    ))}
                                  </Select>
                                </FormControl>
                              </Grid>

                              <Grid item xs={2}>
                                <IconButton
                                  onClick={() => removeSupportedDisability(index)}
                                  color="error"
                                  size="small"
                                  disabled={loading}
                                >
                                  <DeleteIcon />
                                </IconButton>
                              </Grid>
                            </Grid>

                            <TextField
                              fullWidth
                              size="small"
                              label="Notes"
                              value={disability.notes}
                              onChange={(e) => handleDisabilityChange(index, 'notes', e.target.value)}
                              disabled={loading}
                              multiline
                              rows={1}
                            />
                          </Stack>
                        </Box>
                      ))}

                      {formData.supportedDisabilities.length === 0 && (
                        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', textAlign: 'center', py: 2 }}>
                          No conditions specified. Click "Add Condition" to define which disabilities this accessory supports.
                        </Typography>
                      )}
                    </AccordionDetails>
                  </Accordion>
                </Paper>

                {/* Contraindications Section */}
                <Paper elevation={1} sx={{ p: 3 }}>
                  <Accordion
                    expanded={expandedSections.contraindications}
                    onChange={() => handleSectionExpansion('contraindications')}
                    elevation={0}
                    sx={{ boxShadow: 'none' }}
                  >
                    <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ p: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Badge badgeContent={formData.contraindications.length} color="error">
                          <SecurityIcon color="error" />
                        </Badge>
                        <Typography variant="h6" color="error.main">Safety Warnings</Typography>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails sx={{ p: 0, pt: 2 }}>
                      <Box sx={{ mb: 2 }}>
                        <Button
                          size="small"
                          onClick={addContraindication}
                          startIcon={<AddIcon />}
                          color="error"
                          disabled={loading}
                          variant="outlined"
                        >
                          Add Warning
                        </Button>
                      </Box>

                      {formData.contraindications.map((contra, index) => (
                        <Box key={index} sx={{ mb: 2, p: 2, border: '1px solid red', borderRadius: 1, opacity: 0.9 }}>
                          <Stack spacing={2}>
                            <Grid container spacing={2}>
                              <Grid item xs={5}>
                                <FormControl fullWidth size="small">
                                  <InputLabel>Condition</InputLabel>
                                  <Select
                                    value={contra.condition}
                                    onChange={(e) => handleContraindicationChange(index, 'condition', e.target.value)}
                                    label="Condition"
                                    disabled={loading}
                                  >
                                    {contraindicationOptions.map((condition) => (
                                      <MenuItem key={condition} value={condition}>
                                        {condition}
                                      </MenuItem>
                                    ))}
                                  </Select>
                                </FormControl>
                              </Grid>

                              <Grid item xs={3}>
                                <FormControl fullWidth size="small">
                                  <InputLabel>Level</InputLabel>
                                  <Select
                                    value={contra.severity}
                                    onChange={(e) => handleContraindicationChange(index, 'severity', e.target.value)}
                                    label="Level"
                                    disabled={loading}
                                  >
                                    {contraindicationSeverity.map((level) => (
                                      <MenuItem key={level} value={level}>
                                        <Chip
                                          label={level}
                                          size="small"
                                          color={level === 'Absolute' ? 'error' : level === 'Caution' ? 'warning' : 'default'}
                                        />
                                      </MenuItem>
                                    ))}
                                  </Select>
                                </FormControl>
                              </Grid>

                              <Grid item xs={4} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <IconButton
                                  onClick={() => removeContraindication(index)}
                                  color="error"
                                  size="small"
                                  disabled={loading}
                                >
                                  <DeleteIcon />
                                </IconButton>
                              </Grid>
                            </Grid>

                            <TextField
                              fullWidth
                              size="small"
                              label="Description *"
                              value={contra.description}
                              onChange={(e) => handleContraindicationChange(index, 'description', e.target.value)}
                              disabled={loading}
                              required
                              multiline
                              rows={2}
                              placeholder="Explain why this condition is contraindicated..."
                            />
                          </Stack>
                        </Box>
                      ))}

                      {formData.contraindications.length === 0 && (
                        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', textAlign: 'center', py: 2 }}>
                          No safety warnings specified. This accessory is considered safe for all users.
                        </Typography>
                      )}
                    </AccordionDetails>
                  </Accordion>
                </Paper>
              </Stack>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 3, justifyContent: 'space-between' }}>
          <Box>
            <TextField
              size="small"
              label="Display Order"
              type="number"
              value={formData.order}
              onChange={handleInputChange('order')}
              disabled={loading}
              sx={{ width: 120 }}
            />
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              onClick={() => setOpenDialog(false)}
              disabled={loading}
              startIcon={<CancelIcon />}
              variant="outlined"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              variant="contained"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
              color="primary"
            >
              {loading ? 'Saving...' : (editingAccessory ? 'Update Accessory' : 'Create Accessory')}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Delete Accessory</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the accessory "{deletingAccessory?.name}"?
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            color="error"
            variant="contained"
            disabled={loading}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AccessoriesManagement;