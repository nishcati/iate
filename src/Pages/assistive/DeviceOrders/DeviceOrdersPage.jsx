// src/Pages/assistive/DeviceOrders/DeviceOrdersPage.jsx
import React, { useState, useEffect, useContext } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Card,
  CardContent,
  Divider,
  CircularProgress,
  Tooltip,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  useTheme,
  alpha
} from '@mui/material';
import {
  Visibility as ViewIcon,
  Edit as EditIcon,
  ShoppingCart as OrderIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Person as PersonIcon,
  Devices as DeviceIcon,
  Calculate as CalculateIcon,
  Build as AccessoriesIcon,
  CheckCircle as CompleteIcon,
  Assignment as AssignmentIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Home as AddressIcon,
  ContactPhone as ContactIcon,
  FamilyRestroom as FamilyRestroomIcon,
  Male as MaleIcon,
  Female as FemaleIcon,
  Wc as WcIcon,
  CalendarMonth as CalendarMonthIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../contexts/AuthContext';
import DeviceMappingService from '../../../services/deviceMapping.service';

const DeviceOrdersPage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { currentUser } = useContext(AuthContext);

  // Check if user is from company (should see personal details but not clinical data)
  const isCompanyRole = currentUser?.role === 'company_admin' || currentUser?.role === 'company_staff';

  // Helper functions
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getGenderIcon = (gender) => {
    switch (gender?.toLowerCase()) {
      case 'male':
        return <MaleIcon sx={{ color: theme.palette.info.main }} />;
      case 'female':
        return <FemaleIcon sx={{ color: theme.palette.secondary.main }} />;
      default:
        return <WcIcon sx={{ color: theme.palette.grey[500] }} />;
    }
  };

  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [viewDialog, setViewDialog] = useState({ open: false, order: null });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Order statuses with colors
  const statusConfig = {
    ordered: { label: 'Ordered', color: 'info', icon: <OrderIcon fontSize="small" /> },
    processing: { label: 'Processing', color: 'warning', icon: <EditIcon fontSize="small" /> },
    trying_device: { label: 'Trying Device', color: 'secondary', icon: <AssignmentIcon fontSize="small" /> },
    delivered: { label: 'Delivered', color: 'success', icon: <CompleteIcon fontSize="small" /> }
  };

  // Fetch all orders (confirmed device mappings)
  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      // Fetch all confirmed device mappings (these are our orders)
      const response = await DeviceMappingService.getDeviceMappings({
        confirmed: true,
        status: 'approved'
      });

      const mappings = response.data || [];

      // Transform to orders with order-specific fields
      const ordersData = mappings.map(mapping => ({
        ...mapping,
        orderType: mapping.orderType || 'clinical', // clinical or general
        orderStatus: mapping.orderStatus || 'ordered', // ordered, processing, trying_device, delivered
        orderDate: mapping.confirmedAt || mapping.createdAt,
        patientName: `${mapping.patient?.firstName || ''} ${mapping.patient?.lastName || ''}`,
        deviceName: mapping.device?.name || 'Unknown Device'
      }));

      setOrders(ordersData);
      setFilteredOrders(ordersData);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter orders
  useEffect(() => {
    let filtered = [...orders];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(order =>
        order.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.deviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.mappingNumber?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => order.orderStatus === statusFilter);
    }

    // Type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(order => order.orderType === typeFilter);
    }

    setFilteredOrders(filtered);
  }, [searchTerm, statusFilter, typeFilter, orders]);

  // Update order status
  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await DeviceMappingService.updateDeviceMapping(orderId, {
        orderStatus: newStatus
      });

      // Update local state
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order._id === orderId ? { ...order, orderStatus: newStatus } : order
        )
      );
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status: ' + (error.response?.data?.message || error.message));
    }
  };

  // Get next status in workflow
  const getNextStatus = (currentStatus) => {
    const workflow = ['ordered', 'processing', 'trying_device', 'delivered'];
    const currentIndex = workflow.indexOf(currentStatus);
    return currentIndex < workflow.length - 1 ? workflow[currentIndex + 1] : null;
  };

  // Render status chip (non-clickable)
  const renderStatusChip = (order) => {
    const currentStatus = order.orderStatus || 'ordered';
    const config = statusConfig[currentStatus] || statusConfig.ordered;

    return (
      <Chip
        icon={config.icon}
        label={config.label}
        color={config.color}
        size="small"
      />
    );
  };

  // View order details
  const handleViewOrder = (order) => {
    setViewDialog({ open: true, order });
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={600} gutterBottom>
          Device Orders
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage and track all device orders from clinical assessments and general orders
        </Typography>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={5}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by patient, device, or order number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                )
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2.5}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="Status"
              >
                <MenuItem value="all">All Statuses</MenuItem>
                <MenuItem value="ordered">Ordered</MenuItem>
                <MenuItem value="processing">Processing</MenuItem>
                <MenuItem value="trying_device">Trying Device</MenuItem>
                <MenuItem value="delivered">Delivered</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={2.5}>
            <FormControl fullWidth size="small">
              <InputLabel>Type</InputLabel>
              <Select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                label="Type"
              >
                <MenuItem value="all">All Types</MenuItem>
                <MenuItem value="clinical">Clinical</MenuItem>
                <MenuItem value="general">General</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={fetchOrders}
              sx={{ height: '40px' }}
            >
              Refresh
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Orders Table */}
      <Paper>
        {loading ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <CircularProgress />
          </Box>
        ) : filteredOrders.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="body1" color="text.secondary">
              No orders found. Create a general order or configure devices from clinical assessments.
            </Typography>
            <Button
              variant="contained"
              sx={{ mt: 2 }}
              onClick={() => navigate('/cp/device-orders/create-general')}
            >
              Create General Order
            </Button>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Order #</strong></TableCell>
                  <TableCell><strong>Patient</strong></TableCell>
                  <TableCell><strong>Device</strong></TableCell>
                  <TableCell><strong>Type</strong></TableCell>
                  <TableCell><strong>Order Date</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell align="right"><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order._id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {order.mappingNumber || order._id.slice(-8)}
                      </Typography>
                    </TableCell>
                    <TableCell>{order.patientName}</TableCell>
                    <TableCell>
                      <Typography variant="body2">{order.deviceName}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {order.device?.type}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={order.orderType === 'clinical' ? 'Clinical' : 'General'}
                        color={order.orderType === 'clinical' ? 'primary' : 'secondary'}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      {order.orderDate
                        ? new Date(order.orderDate).toLocaleDateString()
                        : 'N/A'}
                    </TableCell>
                    <TableCell>
                      {renderStatusChip(order)}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleViewOrder(order)}
                      >
                        <ViewIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* View Order Dialog */}
      <Dialog
        open={viewDialog.open}
        onClose={() => setViewDialog({ open: false, order: null })}
        maxWidth="md"
        fullWidth
      >
        {viewDialog.order && (
          <>
            <DialogTitle>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h6">Order Details</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {viewDialog.order.mappingNumber}
                  </Typography>
                </Box>
                <Chip
                  label={statusConfig[viewDialog.order.orderStatus || 'ordered'].label}
                  color={statusConfig[viewDialog.order.orderStatus || 'ordered'].color}
                  icon={statusConfig[viewDialog.order.orderStatus || 'ordered'].icon}
                />
              </Box>
            </DialogTitle>
            <DialogContent dividers sx={{ p: 3 }}>
              {/* Three Column Layout: Personal Details, Emergency Contact, Bystander/Guardian */}
              <Grid container spacing={2} sx={{ mb: 2, alignItems: 'stretch' }}>
                {/* Personal Details */}
                <Grid item xs={12} md={4} sx={{ display: 'flex' }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      width: '100%',
                      borderRadius: 4,
                      border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`,
                      display: 'flex',
                      flexDirection: 'column'
                    }}
                  >
                    <Typography
                      variant="h6"
                      fontWeight={700}
                      gutterBottom
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        color: theme.palette.text.primary,
                        mb: 2
                      }}
                    >
                      <PersonIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
                      Personal Details
                    </Typography>

                    <Box sx={{
                      p: 2,
                      border: `1px solid ${alpha(theme.palette.divider, 0.15)}`,
                      borderRadius: 3,
                      bgcolor: alpha(theme.palette.primary.main, 0.02),
                      flex: 1
                    }}>
                      <Grid container spacing={2}>
                        <Grid item xs={12}>
                          <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                            <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                              First Name
                            </Typography>
                            <Typography variant="body1" fontWeight={500}>
                              {viewDialog.order.patient?.firstName || 'N/A'}
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12}>
                          <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                            <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                              Last Name
                            </Typography>
                            <Typography variant="body1" fontWeight={500}>
                              {viewDialog.order.patient?.lastName || 'N/A'}
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12}>
                          <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                            <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                              Date of Birth
                            </Typography>
                            <Typography variant="body1" fontWeight={500}>
                              {viewDialog.order.patient?.dateOfBirth ? formatDate(viewDialog.order.patient.dateOfBirth) : 'N/A'}
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12}>
                          <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                            <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                              Gender
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              {viewDialog.order.patient?.gender && getGenderIcon(viewDialog.order.patient.gender)}
                              <Typography variant="body1" fontWeight={500} sx={{ ml: 1, textTransform: 'capitalize' }}>
                                {viewDialog.order.patient?.gender || 'N/A'}
                              </Typography>
                            </Box>
                          </Box>
                        </Grid>
                      </Grid>
                    </Box>
                  </Paper>
                </Grid>

                {/* Emergency Contact */}
                <Grid item xs={12} md={4} sx={{ display: 'flex' }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      width: '100%',
                      borderRadius: 4,
                      border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`,
                      display: 'flex',
                      flexDirection: 'column'
                    }}
                  >
                    <Typography
                      variant="h6"
                      fontWeight={700}
                      gutterBottom
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        color: theme.palette.text.primary,
                        mb: 2
                      }}
                    >
                      <FamilyRestroomIcon sx={{ mr: 1, color: theme.palette.secondary.main }} />
                      Emergency Contact
                    </Typography>

                    <Box sx={{
                      p: 2,
                      border: `1px solid ${alpha(theme.palette.divider, 0.15)}`,
                      borderRadius: 3,
                      bgcolor: alpha(theme.palette.secondary.main, 0.02),
                      flex: 1
                    }}>
                      <Grid container spacing={2}>
                        <Grid item xs={12}>
                          <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                            <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                              Contact Name
                            </Typography>
                            <Typography variant="body1" fontWeight={500}>
                              {viewDialog.order.patient?.contactInfo?.name || 'N/A'}
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12}>
                          <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                            <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                              Phone
                            </Typography>
                            <Typography variant="body1" fontWeight={500}>
                              {viewDialog.order.patient?.contactInfo?.phone || 'N/A'}
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12}>
                          <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                            <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                              Email
                            </Typography>
                            <Typography variant="body1" fontWeight={500}>
                              {viewDialog.order.patient?.contactInfo?.email || 'N/A'}
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12}>
                          <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                            <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                              Relationship
                            </Typography>
                            <Typography variant="body1" fontWeight={500}>
                              {viewDialog.order.patient?.contactInfo?.relationship || 'N/A'}
                            </Typography>
                          </Box>
                        </Grid>
                      </Grid>
                    </Box>
                  </Paper>
                </Grid>

                {/* Bystander/Guardian Information */}
                <Grid item xs={12} md={4} sx={{ display: 'flex' }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      width: '100%',
                      borderRadius: 4,
                      border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`,
                      display: 'flex',
                      flexDirection: 'column'
                    }}
                  >
                    <Typography
                      variant="h6"
                      fontWeight={700}
                      gutterBottom
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        color: theme.palette.text.primary,
                        mb: 2
                      }}
                    >
                      <ContactIcon sx={{ mr: 1, color: theme.palette.success.main }} />
                      Bystander/Guardian
                    </Typography>

                    <Box sx={{
                      p: 2,
                      border: `1px solid ${alpha(theme.palette.divider, 0.15)}`,
                      borderRadius: 3,
                      bgcolor: alpha(theme.palette.success.main, 0.02),
                      flex: 1
                    }}>
                      {viewDialog.order.patient?.bystanderData ? (
                        <Grid container spacing={2}>
                          <Grid item xs={12}>
                            <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                              <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                                Name
                              </Typography>
                              <Typography variant="body1" fontWeight={500}>
                                {viewDialog.order.patient.bystanderData.name || 'N/A'}
                              </Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={12}>
                            <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                              <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                                Relationship
                              </Typography>
                              <Typography variant="body1" fontWeight={500}>
                                {viewDialog.order.patient.bystanderData.relationship || 'N/A'}
                              </Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={12}>
                            <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                              <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                                Phone
                              </Typography>
                              <Typography variant="body1" fontWeight={500}>
                                {viewDialog.order.patient.bystanderData.phone || 'N/A'}
                              </Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={12}>
                            <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                              <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                                Email
                              </Typography>
                              <Typography variant="body1" fontWeight={500}>
                                {viewDialog.order.patient.bystanderData.email || 'N/A'}
                              </Typography>
                            </Box>
                          </Grid>
                        </Grid>
                      ) : (
                        <Box sx={{ textAlign: 'center', py: 4 }}>
                          <Typography variant="body2" color="text.secondary">
                            No bystander/guardian information available
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Paper>
                </Grid>
              </Grid>

              {/* Device Information */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  mb: 2,
                  borderRadius: 4,
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                  boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`
                }}
              >
                <Typography
                  variant="h6"
                  fontWeight={700}
                  gutterBottom
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    color: theme.palette.text.primary,
                    mb: 2
                  }}
                >
                  <DeviceIcon sx={{ mr: 1, color: theme.palette.info.main }} />
                  Device Information
                </Typography>

                <Box sx={{
                  p: 2,
                  border: `1px solid ${alpha(theme.palette.divider, 0.15)}`,
                  borderRadius: 3,
                  bgcolor: alpha(theme.palette.info.main, 0.02)
                }}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                          Device Name
                        </Typography>
                        <Typography variant="body1" fontWeight={500}>
                          {viewDialog.order.deviceName}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                          Device Type
                        </Typography>
                        <Typography variant="body1" fontWeight={500}>
                          {viewDialog.order.device?.type || 'N/A'}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                          Order Type
                        </Typography>
                        <Chip
                          label={viewDialog.order.orderType === 'clinical' ? 'Clinical' : 'General'}
                          color={viewDialog.order.orderType === 'clinical' ? 'primary' : 'secondary'}
                          size="small"
                          sx={{ mt: 0.5 }}
                        />
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                          Order Date
                        </Typography>
                        <Typography variant="body1" fontWeight={500}>
                          {viewDialog.order.orderDate ? formatDate(viewDialog.order.orderDate) : 'N/A'}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              </Paper>

              {/* Clinical Measurements - Hidden from Company Roles */}
              {!isCompanyRole && viewDialog.order.fieldMappings && viewDialog.order.fieldMappings.length > 0 && (
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    mb: 2,
                    borderRadius: 4,
                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`
                  }}
                >
                  <Typography
                    variant="h6"
                    fontWeight={700}
                    gutterBottom
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      color: theme.palette.text.primary,
                      mb: 2
                    }}
                  >
                    <CalculateIcon sx={{ mr: 1, color: theme.palette.warning.main }} />
                    Clinical Measurements
                  </Typography>

                  <Box sx={{
                    p: 2,
                    border: `1px solid ${alpha(theme.palette.divider, 0.15)}`,
                    borderRadius: 3,
                    bgcolor: alpha(theme.palette.warning.main, 0.02)
                  }}>
                    <Grid container spacing={2}>
                      {viewDialog.order.fieldMappings.map((mapping, idx) => (
                        <Grid item xs={12} sm={6} md={4} key={idx}>
                          <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                            <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                              {mapping.deviceInputLabel}
                            </Typography>
                            <Typography variant="body1" fontWeight={500}>
                              {mapping.calculatedValue || 'N/A'} {mapping.finalUnit || ''}
                            </Typography>
                          </Box>
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                </Paper>
              )}

              {/* Calculated Outputs - Hidden from Company Roles */}
              {!isCompanyRole && viewDialog.order.calculatedOutputs && viewDialog.order.calculatedOutputs.length > 0 && (
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    mb: 2,
                    borderRadius: 4,
                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`
                  }}
                >
                  <Typography
                    variant="h6"
                    fontWeight={700}
                    gutterBottom
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      color: theme.palette.text.primary,
                      mb: 2
                    }}
                  >
                    <AssignmentIcon sx={{ mr: 1, color: theme.palette.success.main }} />
                    Calculated Outputs
                  </Typography>

                  <Box sx={{
                    p: 2,
                    border: `1px solid ${alpha(theme.palette.divider, 0.15)}`,
                    borderRadius: 3,
                    bgcolor: alpha(theme.palette.success.main, 0.02)
                  }}>
                    <Grid container spacing={2}>
                      {viewDialog.order.calculatedOutputs.map((output, idx) => (
                        <Grid item xs={12} sm={6} md={4} key={idx}>
                          <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, p: 1 }}>
                            <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                              {output.outputLabel || output.outputField}
                            </Typography>
                            <Typography variant="body1" fontWeight={500} color="success.main">
                              {output.value} {output.unit}
                            </Typography>
                          </Box>
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                </Paper>
              )}

              {/* Accessories & Features */}
              {(viewDialog.order.accessories?.length > 0 || viewDialog.order.extraFeatures?.length > 0) && (
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: 4,
                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`
                  }}
                >
                  <Typography
                    variant="h6"
                    fontWeight={700}
                    gutterBottom
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      color: theme.palette.text.primary,
                      mb: 2
                    }}
                  >
                    <AccessoriesIcon sx={{ mr: 1, color: theme.palette.secondary.main }} />
                    Accessories & Features
                  </Typography>

                  <Box sx={{
                    p: 2,
                    border: `1px solid ${alpha(theme.palette.divider, 0.15)}`,
                    borderRadius: 3,
                    bgcolor: alpha(theme.palette.secondary.main, 0.02)
                  }}>
                    {viewDialog.order.accessories?.length > 0 && (
                      <Box sx={{ mb: viewDialog.order.extraFeatures?.length > 0 ? 2 : 0 }}>
                        <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                          Accessories
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          {viewDialog.order.accessories.map((acc, idx) => (
                            <Chip key={idx} label={`Accessory ${acc}`} size="small" color="primary" variant="outlined" />
                          ))}
                        </Box>
                      </Box>
                    )}
                    {viewDialog.order.extraFeatures?.length > 0 && (
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                          Extra Features
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          {viewDialog.order.extraFeatures.map((feature, idx) => (
                            <Chip
                              key={idx}
                              label={typeof feature === 'object' ? feature.value : feature}
                              size="small"
                              color="secondary"
                            />
                          ))}
                        </Box>
                      </Box>
                    )}
                  </Box>
                </Paper>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setViewDialog({ open: false, order: null })}>Close</Button>
              {viewDialog.order.orderStatus !== 'delivered' && (
                <Button
                  variant="contained"
                  color={statusConfig[getNextStatus(viewDialog.order.orderStatus || 'ordered')]?.color || 'primary'}
                  startIcon={statusConfig[getNextStatus(viewDialog.order.orderStatus || 'ordered')]?.icon}
                  onClick={() => {
                    handleStatusUpdate(
                      viewDialog.order._id,
                      getNextStatus(viewDialog.order.orderStatus || 'ordered')
                    );
                    setViewDialog({ open: false, order: null });
                  }}
                >
                  Mark as {statusConfig[getNextStatus(viewDialog.order.orderStatus || 'ordered')]?.label}
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>
    </Container>
  );
};

export default DeviceOrdersPage;
