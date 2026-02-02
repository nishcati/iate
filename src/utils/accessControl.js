// src/utils/accessControl.js
/**
 * Utility functions for role-based access control in the IATE platform
 */

/**
 * Check if a user has permission to access a specific resource or perform an action
 * @param {Object} user - The current user object from AuthContext
 * @param {String} permission - The permission to check
 * @returns {Boolean} - Whether the user has the requested permission
 */
export const hasPermission = (user, permission) => {
    if (!user) return false;
    
    // Admin role has all permissions
    if (user.role === 'admin') return true;
    
    // Permission mappings for different roles
    const rolePermissions = {
      institution: [
        'view_dashboard',
        'manage_institution',
        'manage_users',
        'manage_staff',
        'manage_devices',
        'manage_patients',
        'view_reports',
        'manage_settings'
      ],
      staff: [
        'view_dashboard',
        'view_users',
        'manage_devices',
        'manage_patients',
        'view_reports',
        'view_settings'
      ],
      user: [
        'view_dashboard',
        'view_profile',
        'view_devices'
      ]
    };
    
    // Return true if the user's role has the requested permission
    return rolePermissions[user.role]?.includes(permission) || false;
  };
  
  /**
   * Get available menu items based on user role
   * @param {Object} user - The current user object from AuthContext
   * @returns {Array} - Array of menu items the user can access
   */
  export const getAvailableMenuItems = (user) => {
    if (!user) return [];
    
    // Base menu items all authenticated users can see
    const menuItems = [
      {
        id: 'dashboard',
        path: '/dashboard',
        permission: 'view_dashboard'
      }
    ];
    
    // Additional menu items based on permissions
    if (hasPermission(user, 'manage_institution') || hasPermission(user, 'view_institution')) {
      menuItems.push({
        id: 'institution',
        path: '/institution',
        permission: 'view_institution'
      });
    }
    
    if (hasPermission(user, 'manage_users') || hasPermission(user, 'view_users')) {
      menuItems.push({
        id: 'users',
        path: '/users',
        permission: 'view_users'
      });
    }
    
    if (hasPermission(user, 'manage_devices') || hasPermission(user, 'view_devices')) {
      menuItems.push({
        id: 'devices',
        path: '/devices',
        permission: 'view_devices'
      });
    }
    
    if (hasPermission(user, 'manage_patients') || hasPermission(user, 'view_patients')) {
      menuItems.push({
        id: 'patients',
        path: '/patients',
        permission: 'view_patients'
      });
    }
    
    // All users can access settings, but different roles will see different options
    menuItems.push({
      id: 'settings',
      path: '/settings',
      permission: 'view_settings'
    });
    
    return menuItems.filter(item => hasPermission(user, item.permission));
  };
  
  export default {
    hasPermission,
    getAvailableMenuItems
  };