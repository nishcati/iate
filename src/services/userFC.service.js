// src/services/userFC.service.js
const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://iate.ncahtnish.in/api';

class UserFCService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Helper method to get auth headers
  getAuthHeaders(token = null) {
    const authToken = token || localStorage.getItem('flashcard_auth_token');
    return {
      'Content-Type': 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` })
    };
  }

  // Helper method for making API calls with proper error handling
  async makeRequest(url, options = {}) {
    try {
      const response = await fetch(`${this.baseURL}${url}`, {
        headers: this.getAuthHeaders(),
        ...options,
        headers: {
          ...this.getAuthHeaders(),
          ...options.headers
        }
      });

      // Check if response is ok
      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (jsonError) {
          // If response is not JSON, get text
          const textResponse = await response.text();
          console.error('Non-JSON response received:', textResponse.substring(0, 200));
          errorMessage = 'Server returned non-JSON response';
        }
        
        throw new Error(errorMessage);
      }

      // Parse JSON response
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      } else {
        throw new Error('Server did not return JSON response');
      }
    } catch (error) {
      console.error(`API call failed for ${url}:`, error);
      throw error;
    }
  }

  // ============= AUTHENTICATION APIs =============
  async login(credentials) {
    const response = await this.makeRequest('/userfc/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    return response;
  }

  async getCurrentUser() {
    const response = await this.makeRequest('/userfc/me', {
      method: 'GET'
    });
    return response;
  }

  async logout() {
    const response = await this.makeRequest('/userfc/logout', {
      method: 'POST'
    });
    return response;
  }

  async createSampleUser() {
    const response = await this.makeRequest('/userfc/create-sample-user', {
      method: 'POST'
    });
    return response;
  }

  async forgotPassword(email) {
    const response = await this.makeRequest('/userfc/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
    return response;
  }

  async resetPassword(token, password) {
    const response = await this.makeRequest('/userfc/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password })
    });
    return response;
  }

  // ============= UNIFIED USER MANAGEMENT APIs =============
  // This method combines teachers and parents to create a unified user list
  async getAllUsers(queryParams = {}) {
    try {
      const { page = 1, limit = 10, search = '', role = 'all' } = queryParams;
      
      let allUsers = [];
      let totalUsers = 0;

      // Fetch based on role filter
      if (role === 'all' || role === 'teacher') {
        const teachersResponse = await this.getAllTeachers();
        const teachers = teachersResponse.status === 'success' ? teachersResponse.data : [];
        const mappedTeachers = teachers.map(teacher => ({
          ...teacher,
          role: 'teacher',
          createdAt: teacher.createdAt || new Date().toISOString()
        }));
        allUsers = [...allUsers, ...mappedTeachers];
      }

      if (role === 'all' || role === 'student') {
        const parentsResponse = await this.getAllParents();
        const parents = parentsResponse.status === 'success' ? parentsResponse.data : [];
        const mappedParents = parents.map(parent => ({
          ...parent,
          role: 'student', // Parents are shown as 'student' role in UI
          createdAt: parent.createdAt || new Date().toISOString()
        }));
        allUsers = [...allUsers, ...mappedParents];
      }

      // Apply search filter
      if (search) {
        allUsers = allUsers.filter(user =>
          user.name?.toLowerCase().includes(search.toLowerCase()) ||
          user.email?.toLowerCase().includes(search.toLowerCase())
        );
      }

      // Sort by creation date (newest first)
      allUsers.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      totalUsers = allUsers.length;
      const totalPages = Math.ceil(totalUsers / limit);
      
      // Apply pagination
      const startIndex = (page - 1) * limit;
      const paginatedUsers = allUsers.slice(startIndex, startIndex + limit);

      return {
        success: true,
        data: {
          users: paginatedUsers,
          pagination: {
            totalUsers,
            totalPages,
            currentPage: parseInt(page),
            limit: parseInt(limit)
          }
        }
      };
    } catch (error) {
      console.error('Error fetching all users:', error);
      throw new Error(`Failed to fetch users: ${error.message}`);
    }
  }

  async getUserStats() {
    try {
      // Get all users to calculate stats
      const allUsersResponse = await this.getAllUsers({ limit: 1000 }); // Get all users
      const allUsers = allUsersResponse.success ? allUsersResponse.data.users : [];

      // Calculate role distribution
      const roleDistribution = allUsers.reduce((acc, user) => {
        const existingRole = acc.find(item => item.role === user.role);
        if (existingRole) {
          existingRole.count++;
        } else {
          acc.push({ role: user.role, count: 1 });
        }
        return acc;
      }, []);

      // Get recent users (last 7 days)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const recentUsers = allUsers
        .filter(user => new Date(user.createdAt) >= sevenDaysAgo)
        .slice(0, 5);

      return {
        success: true,
        data: {
          totalUsers: allUsers.length,
          roleDistribution,
          recentUsers
        }
      };
    } catch (error) {
      console.error('Error fetching user stats:', error);
      throw new Error(`Failed to fetch user statistics: ${error.message}`);
    }
  }

  async deleteUser(userId, userRole) {
    try {
      let response;
      
      // Route to appropriate delete method based on role
      if (userRole === 'teacher') {
        response = await this.deleteTeacher(userId);
      } else if (userRole === 'student') {
        response = await this.deleteParent(userId);
      } else {
        throw new Error('Cannot delete admin users through this interface');
      }

      return response;
    } catch (error) {
      console.error('Error deleting user:', error);
      throw new Error(`Failed to delete user: ${error.message}`);
    }
  }

  // ============= TEACHER APIs =============
  async getAllTeachers() {
    const response = await this.makeRequest('/teachers', {
      method: 'GET'
    });
    return response;
  }

  async getTeacher(teacherId) {
    const response = await this.makeRequest(`/teachers/${teacherId}`, {
      method: 'GET'
    });
    return response;
  }

  async createTeacher(teacherData) {
    const response = await this.makeRequest('/teachers', {
      method: 'POST',
      body: JSON.stringify(teacherData)
    });
    return response;
  }

  async updateTeacher(teacherId, updateData) {
    const response = await this.makeRequest(`/teachers/${teacherId}`, {
      method: 'PUT',
      body: JSON.stringify(updateData)
    });
    return response;
  }

  async deleteTeacher(teacherId) {
    const response = await this.makeRequest(`/teachers/${teacherId}`, {
      method: 'DELETE'
    });
    return response;
  }

  // ============= PARENT APIs =============
  async getAllParents() {
    const response = await this.makeRequest('/parents', {
      method: 'GET'
    });
    return response;
  }

  async getParent(parentId) {
    const response = await this.makeRequest(`/parents/${parentId}`, {
      method: 'GET'
    });
    return response;
  }

  async createParent(parentData) {
    const response = await this.makeRequest('/parents', {
      method: 'POST',
      body: JSON.stringify(parentData)
    });
    return response;
  }

  async updateParent(parentId, updateData) {
    const response = await this.makeRequest(`/parents/${parentId}`, {
      method: 'PUT',
      body: JSON.stringify(updateData)
    });
    return response;
  }

  async deleteParent(parentId) {
    const response = await this.makeRequest(`/parents/${parentId}`, {
      method: 'DELETE'
    });
    return response;
  }

  // ============= UTILITY METHODS =============
  async createUser(userData) {
    try {
      const { role, ...data } = userData;
      let response;

      switch (role) {
        case 'teacher':
          response = await this.createTeacher(data);
          break;
        case 'student': // This is actually parent
        case 'parent':
          response = await this.createParent(data);
          break;
        default:
          throw new Error(`Cannot create user with role: ${role}`);
      }

      return response;
    } catch (error) {
      console.error('Error creating user:', error);
      throw new Error(`Failed to create user: ${error.message}`);
    }
  }

  async updateUser(userId, userData, userRole) {
    try {
      const { role, ...data } = userData;
      let response;

      switch (userRole || role) {
        case 'teacher':
          response = await this.updateTeacher(userId, data);
          break;
        case 'student': // This is actually parent
        case 'parent':
          response = await this.updateParent(userId, data);
          break;
        default:
          throw new Error(`Cannot update user with role: ${userRole || role}`);
      }

      return response;
    } catch (error) {
      console.error('Error updating user:', error);
      throw new Error(`Failed to update user: ${error.message}`);
    }
  }

  // Method to get user by ID (regardless of type)
  async getUserById(userId, userRole) {
    try {
      let response;

      switch (userRole) {
        case 'teacher':
          response = await this.getTeacher(userId);
          break;
        case 'student':
        case 'parent':
          response = await this.getParent(userId);
          break;
        default:
          throw new Error(`Cannot fetch user with role: ${userRole}`);
      }

      return response;
    } catch (error) {
      console.error('Error fetching user by ID:', error);
      throw new Error(`Failed to fetch user: ${error.message}`);
    }
  }
}

// Create and export singleton instance
const userFCService = new UserFCService();
export default userFCService;

// Named exports for specific use cases
export {
  UserFCService,
  userFCService
};