// src/services/company.service.js
import api from './api';

const CompanyService = {
  /**
   * Get all companies
   * @param {Object} params - Query parameters for filtering and pagination
   * @returns {Promise<Object>} Companies data
   */
  getAllCompanies: async (params = {}) => {
    try {
      const response = await api.get('/companies', { params });
      return response;
    } catch (error) {
      console.error('Error fetching companies:', error);
      throw error;
    }
  },

  /**
   * Get company by ID
   * @param {string} id - Company ID
   * @returns {Promise<Object>} Company data
   */
  getCompanyById: async (id) => {
    try {
      const response = await api.get(`/companies/${id}`);
      return response;
    } catch (error) {
      console.error('Error fetching company:', error);
      throw error;
    }
  },

  /**
   * Create new company
   * @param {Object} companyData - Company data to create
   * @returns {Promise<Object>} Created company data
   */
  createCompany: async (companyData) => {
    try {
      const response = await api.post('/companies', companyData);
      return response;
    } catch (error) {
      console.error('Error creating company:', error);
      throw error;
    }
  },

  /**
   * Update company
   * @param {string} id - Company ID
   * @param {Object} companyData - Updated company data
   * @returns {Promise<Object>} Updated company data
   */
  updateCompany: async (id, companyData) => {
    try {
      const response = await api.put(`/companies/${id}`, companyData);
      return response;
    } catch (error) {
      console.error('Error updating company:', error);
      throw error;
    }
  },

  /**
   * Delete company
   * @param {string} id - Company ID
   * @returns {Promise<Object>} Deletion confirmation
   */
  deleteCompany: async (id) => {
    try {
      const response = await api.delete(`/companies/${id}`);
      return response;
    } catch (error) {
      console.error('Error deleting company:', error);
      throw error;
    }
  },

  /**
   * Get company staff
   * @param {string} id - Company ID
   * @returns {Promise<Object>} Company staff data
   */
  getCompanyStaff: async (id) => {
    try {
      const response = await api.get(`/companies/${id}/staff`);
      return response;
    } catch (error) {
      console.error('Error fetching company staff:', error);
      throw error;
    }
  },

  /**
   * Get company devices
   * @param {string} id - Company ID
   * @returns {Promise<Object>} Company devices data
   */
  getCompanyDevices: async (id) => {
    try {
      const response = await api.get(`/companies/${id}/devices`);
      return response;
    } catch (error) {
      console.error('Error fetching company devices:', error);
      throw error;
    }
  },

  /**
   * Get company orders
   * @param {string} id - Company ID
   * @param {Object} params - Query parameters for filtering
   * @returns {Promise<Object>} Company orders data
   */
  getCompanyOrders: async (id, params = {}) => {
    try {
      const response = await api.get(`/companies/${id}/orders`, { params });
      return response;
    } catch (error) {
      console.error('Error fetching company orders:', error);
      throw error;
    }
  },

  /**
   * Get company statistics
   * @param {string} id - Company ID
   * @returns {Promise<Object>} Company statistics
   */
  getCompanyStats: async (id) => {
    try {
      const response = await api.get(`/companies/${id}/stats`);
      return response;
    } catch (error) {
      console.error('Error fetching company stats:', error);
      throw error;
    }
  },

  /**
   * Upload company logo
   * @param {string} id - Company ID
   * @param {File} logoFile - Logo file to upload
   * @returns {Promise<Object>} Upload result with logo URL
   */
  uploadLogo: async (id, logoFile) => {
    try {
      const formData = new FormData();
      formData.append('logo', logoFile);

      const response = await api.post(`/companies/${id}/upload-logo`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response;
    } catch (error) {
      console.error('Error uploading company logo:', error);
      throw error;
    }
  }
};

export default CompanyService;
