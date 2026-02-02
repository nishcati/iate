// src/components/common/Sidebar.jsx
import React, { useContext } from 'react';
import { useLocation, Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Collapse
} from '@mui/material';
import { useTranslation } from 'react-i18next';

// Icons
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import BusinessIcon from '@mui/icons-material/Business';
import SettingsIcon from '@mui/icons-material/Settings';
import TuneIcon from '@mui/icons-material/Tune';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import DevicesIcon from '@mui/icons-material/Construction';
import AssignmentIcon from '@mui/icons-material/Assignment';
import AddIcon from '@mui/icons-material/Add';
import ListAltIcon from '@mui/icons-material/ListAlt';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';

// Context
import { AuthContext } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

// Drawer width
const drawerWidth = 240;

const Sidebar = ({ mobileOpen, handleDrawerToggle }) => {
  const { t } = useTranslation();
  const { currentUser } = useContext(AuthContext);
  const location = useLocation();
  const customTheme = useTheme();
  
  // State for expandable menu items
  const [open, setOpen] = React.useState({
    users: false,
    devices: false,
    orders: false,
    patients: false,
    assessments: false
  });
  
  // Toggle expandable menu items
  const handleClick = (section) => {
    setOpen({
      ...open,
      [section]: !open[section]
    });
  };
  
  // Check if a route is active
  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };
  
  // Sidebar content
  const drawer = (
    <div>
      {/* Logo and title */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          p: 2,
          height: 64, // Match the height of the AppBar
        }}
      >
        <BusinessIcon sx={{ color: 'primary.main', mr: 1 }} />
        <Typography variant="h6" sx={{ color: customTheme.colors.text }} noWrap>
          IATE
        </Typography>
      </Box>
      
      {/* Navigation links */}
      <List component="nav" sx={{
        width: '100%',
        '& .MuiListItemText-primary': {
          color: customTheme.colors.text
        },
        '& .MuiListItemIcon-root': {
          color: customTheme.colors.text
        },
        '& .Mui-selected': {
          backgroundColor: customTheme.darkMode ? 'rgba(139, 92, 246, 0.16)' : 'rgba(107, 70, 193, 0.08)',
          '&:hover': {
            backgroundColor: customTheme.darkMode ? 'rgba(139, 92, 246, 0.24)' : 'rgba(107, 70, 193, 0.12)'
          }
        }
      }}>
        {/* Dashboard */}
        <ListItem disablePadding>
          <ListItemButton
            component={RouterLink}
            to="/cp/dashboard"
            selected={isActive('/cp/dashboard')}
            sx={{
              '& .MuiListItemText-primary': {
                color: isActive('/cp/dashboard') ? 'primary.main' : customTheme.colors.text
              }
            }}
          >
            <ListItemIcon>
              <DashboardIcon sx={{ color: isActive('/cp/dashboard') ? 'primary.main' : customTheme.colors.text }} />
            </ListItemIcon>
            <ListItemText primary={t('sidebar.dashboard', 'Dashboard')} />
          </ListItemButton>
        </ListItem>
        
        {/* Organization */}
        {currentUser?.role === 'admin' && (
          <ListItem disablePadding>
            <ListItemButton
              component={RouterLink}
              to="/cp/institution"
              selected={isActive('/cp/institution')}
            >
              <ListItemIcon>
                <BusinessIcon color={isActive('/cp/institution') ? 'primary' : 'inherit'} />
              </ListItemIcon>
              <ListItemText primary={t('sidebar.organization', 'Organization')} />
            </ListItemButton>
          </ListItem>
        )}
        
        {/* Users section - Only for admin, institution, and company_admin (NOT company_staff, clinician, or clinic) */}
        {(currentUser?.role === 'admin' || currentUser?.role === 'institution' || currentUser?.role === 'company_admin') && (
          <>
            <ListItem disablePadding>
              <ListItemButton onClick={() => handleClick('users')}>
                <ListItemIcon>
                  <PeopleIcon color={location.pathname.includes('/users') ? 'primary' : 'inherit'} />
                </ListItemIcon>
                <ListItemText primary={t('sidebar.users', 'Users')} />
                {open.users ? <ExpandLess /> : <ExpandMore />}
              </ListItemButton>
            </ListItem>

            <Collapse in={open.users} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                <ListItemButton
                  component={RouterLink}
                  to="/cp/users"
                  selected={isActive('/cp/users') && !isActive('/cp/users/profile')}
                  sx={{ pl: 4 }}
                >
                  <ListItemIcon>
                    <PeopleIcon fontSize="small" color={isActive('/cp/users') && !isActive('/cp/users/profile') ? 'primary' : 'inherit'} />
                  </ListItemIcon>
                  <ListItemText primary={t('sidebar.usersList', 'Users List')} />
                </ListItemButton>
              </List>
            </Collapse>
          </>
        )}
        
        {/* Devices section */}
        <ListItem disablePadding>
          <ListItemButton onClick={() => handleClick('devices')}>
            <ListItemIcon>
              <DevicesIcon color={location.pathname.includes('/devices') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary={t('sidebar.devices', 'Devices')} />
            {open.devices ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>
        </ListItem>

        <Collapse in={open.devices} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            <ListItemButton
              component={RouterLink}
              to="/cp/devices"
              selected={isActive('/cp/devices') && !location.pathname.includes('/devices/')}
              sx={{ pl: 4 }}
            >
              <ListItemIcon>
                <DevicesIcon fontSize="small" color={isActive('/cp/devices') && !location.pathname.includes('/devices/') ? 'primary' : 'inherit'} />
              </ListItemIcon>
              <ListItemText primary={t('sidebar.devicesList', 'Devices List')} />
            </ListItemButton>
            <ListItemButton
              component={RouterLink}
              to="/cp/device-mapping/list"
              selected={isActive('/cp/devices') && !location.pathname.includes('/devices/')}
              sx={{ pl: 4 }}
            >
              <ListItemIcon>
                <DevicesIcon fontSize="small" color={isActive('/cp/devices') && !location.pathname.includes('/devices/') ? 'primary' : 'inherit'} />
              </ListItemIcon>
              <ListItemText primary={t('sidebar.devicesMapping', 'Devices Mapping')} />
            </ListItemButton>
          </List>
        </Collapse>

        {/* Device Orders section */}
        <ListItem disablePadding>
          <ListItemButton onClick={() => handleClick('orders')}>
            <ListItemIcon>
              <ShoppingCartIcon color={location.pathname.includes('/device-orders') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary={t('sidebar.deviceOrders', 'Device Orders')} />
            {open.orders ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>
        </ListItem>

        <Collapse in={open.orders} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            <ListItemButton
              component={RouterLink}
              to="/cp/device-orders"
              selected={isActive('/cp/device-orders') && !location.pathname.includes('/device-orders/')}
              sx={{ pl: 4 }}
            >
              <ListItemIcon>
                <ReceiptLongIcon fontSize="small" color={isActive('/cp/device-orders') && !location.pathname.includes('/device-orders/') ? 'primary' : 'inherit'} />
              </ListItemIcon>
              <ListItemText primary={t('sidebar.allOrders', 'All Orders')} />
            </ListItemButton>
            <ListItemButton
              component={RouterLink}
              to="/cp/device-orders/create-general"
              selected={isActive('/cp/device-orders/create-general')}
              sx={{ pl: 4 }}
            >
              <ListItemIcon>
                <AddIcon fontSize="small" color={isActive('/cp/device-orders/create-general') ? 'primary' : 'inherit'} />
              </ListItemIcon>
              <ListItemText primary={t('sidebar.createGeneral', 'Create (General)')} />
            </ListItemButton>
          </List>
        </Collapse>

        {/* Patients section - Hide completely for company_admin and company_staff */}
        {!(currentUser?.role === 'company_admin' || currentUser?.role === 'company_staff') && (
          <>
            <ListItem disablePadding>
              <ListItemButton onClick={() => handleClick('patients')}>
                <ListItemIcon>
                  <AccessibilityNewIcon color={location.pathname.includes('/patients') ? 'primary' : 'inherit'} />
                </ListItemIcon>
                <ListItemText primary={t('sidebar.patients', 'Patients')} />
                {open.patients ? <ExpandLess /> : <ExpandMore />}
              </ListItemButton>
            </ListItem>

            <Collapse in={open.patients} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                <ListItemButton
                  component={RouterLink}
                  to="/cp/patients"
                  selected={isActive('/cp/patients') && !location.pathname.includes('/patients/')}
                  sx={{ pl: 4 }}
                >
                  <ListItemIcon>
                    <AccessibilityNewIcon fontSize="small" color={isActive('/cp/patients') && !location.pathname.includes('/patients/') ? 'primary' : 'inherit'} />
                  </ListItemIcon>
                  <ListItemText primary={t('sidebar.patientsList', 'Patients List')} />
                </ListItemButton>

                {/* Hide "New Patient" for superAdmin and institution admin */}
                {!(currentUser?.role === 'superAdmin' || currentUser?.role === 'institution') && (
                  <ListItemButton
                    component={RouterLink}
                    to="/cp/patients/new"
                    selected={isActive('/cp/patients/new')}
                    sx={{ pl: 4 }}
                  >
                    <ListItemIcon>
                      <AssignmentIndIcon fontSize="small" color={isActive('/cp/patients/new') ? 'primary' : 'inherit'} />
                    </ListItemIcon>
                    <ListItemText primary={t('sidebar.newPatient', 'New Patient')} />
                  </ListItemButton>
                )}
              </List>
            </Collapse>
          </>
        )}
        
        {/* Assessments section - Show only for admin, institution, clinician, clinic */}
        {(currentUser?.role === 'admin' || currentUser?.role === 'institution' || currentUser?.role === 'clinician' || currentUser?.role === 'clinic') && (
          <>
            <ListItem disablePadding>
              <ListItemButton onClick={() => handleClick('assessments')}>
                <ListItemIcon>
                  <AssignmentIcon color={location.pathname.includes('/assessments') ? 'primary' : 'inherit'} />
                </ListItemIcon>
                <ListItemText primary={t('sidebar.assessments', 'Assessments')} />
                {open.assessments ? <ExpandLess /> : <ExpandMore />}
              </ListItemButton>
            </ListItem>

            <Collapse in={open.assessments} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {/* Assessments List - Show for admin, institution, clinician, clinic */}
                <ListItemButton
                  component={RouterLink}
                  to="/cp/assessments"
                  selected={isActive('/cp/assessments') && !location.pathname.includes('/assessments/')}
                  sx={{ pl: 4 }}
                >
                  <ListItemIcon>
                    <ListAltIcon fontSize="small" color={isActive('/cp/assessments') && !location.pathname.includes('/assessments/') ? 'primary' : 'inherit'} />
                  </ListItemIcon>
                  <ListItemText primary={t('sidebar.assessmentsList', 'Assessments List')} />
                </ListItemButton>

                {/* New Assessment - Show only for clinician and clinic */}
                {(currentUser?.role === 'clinician' || currentUser?.role === 'clinic') && (
                  <ListItemButton
                    component={RouterLink}
                    to="/cp/assessments/new"
                    selected={isActive('/cp/assessments/new')}
                    sx={{ pl: 4 }}
                  >
                    <ListItemIcon>
                      <AddIcon fontSize="small" color={isActive('/cp/assessments/new') ? 'primary' : 'inherit'} />
                    </ListItemIcon>
                    <ListItemText primary={t('sidebar.newAssessment', 'New Assessment')} />
                  </ListItemButton>
                )}
              </List>
            </Collapse>
          </>
        )}
        
        {/* Platform Settings - Only for admins, institution, company_admin, and clinic */}
        {(currentUser?.role === 'admin' || currentUser?.role === 'institution' || currentUser?.role === 'company_admin' || currentUser?.role === 'clinic') && (
          <ListItem disablePadding>
            <ListItemButton
              component={RouterLink}
              to="/cp/platform-settings"
              selected={isActive('/cp/platform-settings')}
            >
              <ListItemIcon>
                <TuneIcon color={isActive('/cp/platform-settings') ? 'primary' : 'inherit'} />
              </ListItemIcon>
              <ListItemText primary={t('sidebar.platformSettings', 'Platform Settings')} />
            </ListItemButton>
          </ListItem>
        )}

        {/* Settings */}
        <ListItem disablePadding>
          <ListItemButton
            component={RouterLink}
            to="/cp/settings"
            selected={isActive('/cp/settings')}
          >
            <ListItemIcon>
              <SettingsIcon color={isActive('/cp/settings') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary={t('sidebar.settings', 'Settings')} />
          </ListItemButton>
        </ListItem>
      </List>
    </div>
  );
  
  return (
    <Box
      component="nav"
      sx={{
        width: { md: drawerWidth },
        flexShrink: { md: 0 },
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          top: 'auto',
          height: '100vh',
          backgroundColor: customTheme.colors.background,
          color: customTheme.colors.text,
        },
      }}
      aria-label="sidebar menu"
    >
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better performance on mobile
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            backgroundColor: customTheme.colors.background,
            color: customTheme.colors.text,
          },
        }}
      >
        {drawer}
      </Drawer>
      
      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            borderRight: '1px solid',
            borderColor: customTheme.darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)',
            backgroundColor: customTheme.colors.background,
            color: customTheme.colors.text,
          },
        }}
        open
      >
        {drawer}
      </Drawer>
    </Box>
  );
};

export default Sidebar;