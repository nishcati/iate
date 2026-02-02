// src/services/therapy.service.js
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://iate.ncahtnish.in/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('flashcard_auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const API_URL = '/therapies';

/**
 * Create a new therapy
 */
export const createTherapy = async (therapyData) => {
  try {
    const response = await api.post(API_URL, therapyData);
    return response.data;
  } catch (error) {
    console.error('Error creating therapy:', error);
    throw error.response?.data || error;
  }
};

/**
 * Get all therapies
 */
export const getTherapies = async (params = {}) => {
  try {
    const response = await api.get(API_URL, { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching therapies:', error);
    throw error.response?.data || error;
  }
};

/**
 * Get a single therapy by ID
 */
export const getTherapyById = async (id) => {
  try {
    const response = await api.get(`${API_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching therapy:', error);
    throw error.response?.data || error;
  }
};

/**
 * Update a therapy
 */
export const updateTherapy = async (id, therapyData) => {
  try {
    const response = await api.put(`${API_URL}/${id}`, therapyData);
    return response.data;
  } catch (error) {
    console.error('Error updating therapy:', error);
    throw error.response?.data || error;
  }
};

/**
 * Delete a therapy
 */
export const deleteTherapy = async (id) => {
  try {
    const response = await api.delete(`${API_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting therapy:', error);
    throw error.response?.data || error;
  }
};

/**
 * Add a resource to therapy
 */
export const addResource = async (therapyId, resourceData) => {
  try {
    const response = await api.post(`${API_URL}/${therapyId}/resources`, resourceData);
    return response.data;
  } catch (error) {
    console.error('Error adding resource:', error);
    throw error.response?.data || error;
  }
};

/**
 * Remove a resource from therapy
 */
export const removeResource = async (therapyId, resourceId) => {
  try {
    const response = await api.delete(`${API_URL}/${therapyId}/resources/${resourceId}`);
    return response.data;
  } catch (error) {
    console.error('Error removing resource:', error);
    throw error.response?.data || error;
  }
};

export default {
  createTherapy,
  getTherapies,
  getTherapyById,
  updateTherapy,
  deleteTherapy,
  addResource,
  removeResource
};
