// src/Pages/flashcard/users/UsersFC.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Pagination,
  FormControl,
  InputLabel,
  Select,
  Grid,
  Avatar,
  Tooltip
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Person as PersonIcon,
  School as SchoolIcon,
  FamilyRestroom as FamilyIcon,
  AdminPanelSettings as AdminIcon,
  FilterList as FilterIcon
} from '@mui/icons-material';
import { useFlashcardAuth } from '../../../contexts/FlashcardAuthContext';
import userFCService from '../../../services/userFC.service';
import CreateUserDialog from './CreateUserDialog';

const UsersFC = () => {
  const { token } = useFlashcardAuth();
  
  // State management
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  
  // Dialog states
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  
  // Menu state
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [menuUserId, setMenuUserId] = useState(null);

  // Stats state
  const [stats, setStats] = useState({
    totalUsers: 0,
    roleDistribution: [],
    recentUsers: []
  });

  // Fetch users using the service
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      
      const queryParams = {
        page: page.toString(),
        limit: '10',
        ...(searchTerm && { search: searchTerm }),
        ...(roleFilter !== 'all' && { role: roleFilter })
      };

      console.log('Fetching users with params:', queryParams);
      
      const response = await userFCService.getAllUsers(queryParams);
      
      if (response.success && response.data) {
        setUsers(response.data.users || []);
        setTotalPages(response.data.pagination?.totalPages || 1);
        setTotalUsers(response.data.pagination?.totalUsers || 0);
      } else {
        throw new Error('Invalid response structure from server');
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(`Failed to load users: ${err.message}`);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch user statistics using the service
  const fetchStats = async () => {
    try {
      console.log('Fetching user statistics');
      const response = await userFCService.getUserStats();
      
      if (response.success && response.data) {
        setStats(response.data);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
      // Don't show error for stats as it's not critical
    }
  };

  useEffect(() => {
    if (token) {
      fetchUsers();
      fetchStats();
    }
  }, [page, searchTerm, roleFilter, token]);

  // Handle search
  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
    setPage(1); // Reset to first page when searching
  };

  // Handle role filter
  const handleRoleFilter = (event) => {
    setRoleFilter(event.target.value);
    setPage(1); // Reset to first page when filtering
  };

  // Handle menu
  const handleMenuOpen = (event, userId) => {
    setMenuAnchor(event.currentTarget);
    setMenuUserId(userId);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setMenuUserId(null);
  };

  // Handle edit user
  const handleEditUser = (user) => {
    setSelectedUser(user);
    setEditDialogOpen(true);
    handleMenuClose();
  };

  // Handle delete user
  const handleDeleteUser = (user) => {
    setSelectedUser(user);
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  // Confirm delete using the service
  const confirmDelete = async () => {
    try {
      setError('');
      
      console.log('Deleting user:', selectedUser._id, selectedUser.role);
      
      const response = await userFCService.deleteUser(selectedUser._id, selectedUser.role);
      
      if (response.status === 'success') {
        setDeleteDialogOpen(false);
        setSelectedUser(null);
        await fetchUsers();
        await fetchStats();
        
        // Optional: Show success message
        console.log('User deleted successfully');
      } else {
        throw new Error(response.message || 'Failed to delete user');
      }
    } catch (err) {
      console.error('Error deleting user:', err);
      setError(`Failed to delete user: ${err.message}`);
    }
  };

  // Handle user creation success
  const handleUserCreateSuccess = async () => {
    console.log('User created successfully, refreshing data');
    await fetchUsers();
    await fetchStats();
  };

  // Handle user update success
  const handleUserUpdateSuccess = async () => {
    console.log('User updated successfully, refreshing data');
    await fetchUsers();
    await fetchStats();
  };

  // Get role icon
  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
        return <AdminIcon sx={{ fontSize: 16 }} />;
      case 'teacher':
        return <SchoolIcon sx={{ fontSize: 16 }} />;
      case 'student': // This is actually parent in disguise
        return <FamilyIcon sx={{ fontSize: 16 }} />;
      default:
        return <PersonIcon sx={{ fontSize: 16 }} />;
    }
  };

  // Get role color
  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return '#FF6B6B';
      case 'teacher':
        return '#4ECDC4';
      case 'student':
        return '#45B7D1';
      default:
        return '#96CEB4';
    }
  };

  // Get role display name
  const getRoleDisplayName = (role) => {
    switch (role) {
      case 'admin':
        return 'Admin';
      case 'teacher':
        return 'Teacher';
      case 'student':
        return 'Parent';
      default:
        return role;
    }
  };

  // Show loading state
  if (loading && users.length === 0) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography>Loading users...</Typography>
      </Box>
    );
  }

  // Show auth error
  if (!token) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Alert severity="warning">
          You need to be logged in to view users.
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2 }}>
      {/* Header Section */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#333', mb: 1 }}>
          User Management
        </Typography>
        <Typography variant="body1" sx={{ color: '#666' }}>
          Manage admin, teacher, and parent accounts
        </Typography>
        {stats.totalUsers > 0 && (
          <Typography variant="body2" sx={{ color: '#999', mt: 1 }}>
            Total: {stats.totalUsers} users
          </Typography>
        )}
      </Box>

      {/* Controls Section */}
      <Card sx={{ mb: 1 }}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <TextField
              placeholder="Search users..."
              value={searchTerm}
              onChange={handleSearch}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ minWidth: 250 }}
            />
            
            <FormControl sx={{ minWidth: 120 }}>
              <InputLabel>Role</InputLabel>
              <Select
                value={roleFilter}
                label="Role"
                onChange={handleRoleFilter}
                startAdornment={<FilterIcon sx={{ mr: 1 }} />}
              >
                <MenuItem value="all">All Roles</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="teacher">Teacher</MenuItem>
                <MenuItem value="student">Parent</MenuItem>
              </Select>
            </FormControl>

            <Box sx={{ flexGrow: 1 }} />

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setCreateDialogOpen(true)}
              sx={{
                bgcolor: '#FF6B6B',
                '&:hover': { bgcolor: '#FF5252' }
              }}
            >
              Add User
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Users Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>User</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Created</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.length === 0 && !loading ? (
                <TableRow>
                  <TableCell colSpan={5} sx={{ textAlign: 'center', py: 3 }}>
                    <Typography variant="body1" color="text.secondary">
                      {searchTerm || roleFilter !== 'all' ? 'No users found matching your criteria.' : 'No users found.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => (
                  <TableRow key={user._id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                          sx={{
                            bgcolor: getRoleColor(user.role),
                            width: 40,
                            height: 40
                          }}
                        >
                          {user.name?.charAt(0).toUpperCase() || 'U'}
                        </Avatar>
                        <Box>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {user.name || 'Unknown User'}
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#666' }}>
                            {user.email || 'No email'}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getRoleIcon(user.role)}
                        label={getRoleDisplayName(user.role)}
                        size="small"
                        sx={{
                          bgcolor: `${getRoleColor(user.role)}15`,
                          color: getRoleColor(user.role),
                          fontWeight: 500
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label="Active"
                        size="small"
                        sx={{
                          bgcolor: '#E8F5E8',
                          color: '#4CAF50'
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="More actions">
                        <IconButton
                          onClick={(e) => handleMenuOpen(e, user._id)}
                          size="small"
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        {totalPages > 1 && (
          <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
            <Pagination
              count={totalPages}
              page={page}
              onChange={(e, newPage) => setPage(newPage)}
              color="primary"
            />
          </Box>
        )}
      </Card>

      {/* Action Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem
          onClick={() => {
            const user = users.find(u => u._id === menuUserId);
            handleEditUser(user);
          }}
        >
          <EditIcon sx={{ mr: 2 }} />
          Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            const user = users.find(u => u._id === menuUserId);
            handleDeleteUser(user);
          }}
          sx={{ color: 'error.main' }}
        >
          <DeleteIcon sx={{ mr: 2 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Create User Dialog */}
      <CreateUserDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onSuccess={handleUserCreateSuccess}
        userService={userFCService}
      />

      {/* Edit User Dialog */}
      {selectedUser && (
        <CreateUserDialog
          open={editDialogOpen}
          onClose={() => {
            setEditDialogOpen(false);
            setSelectedUser(null);
          }}
          user={selectedUser}
          isEdit={true}
          onSuccess={handleUserUpdateSuccess}
          userService={userFCService}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete User</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete user "{selectedUser?.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            color="error"
            variant="contained"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UsersFC;