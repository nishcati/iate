// src/hooks/useDeviceMappingList.js - Custom hook for device mapping list operations
import { useState, useEffect } from 'react';
import DeviceMappingService from '../services/device-mapping.service';

export const useDeviceMappingList = (initialFilters = {}) => {
  const [mappings, setMappings] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const loadMappings = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const params = {
        page: page + 1,
        limit: rowsPerPage,
        ...filters
      };

      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '') delete params[key];
      });

      const response = await DeviceMappingService.getDeviceMappings(params);
      
      setMappings(response.data || []);
      setTotalCount(response.total || 0);
    } catch (err) {
      setError(err.message || 'Failed to load device mappings');
    } finally {
      setIsLoading(false);
    }
  };

  const deleteMapping = async (mappingId) => {
    try {
      await DeviceMappingService.deleteDeviceMapping(mappingId);
      await loadMappings(); // Reload list
      return true;
    } catch (err) {
      setError(err.message || 'Failed to delete device mapping');
      throw err;
    }
  };

  useEffect(() => {
    loadMappings();
  }, [page, rowsPerPage, filters]);

  return {
    mappings,
    totalCount,
    isLoading,
    error,
    filters,
    page,
    rowsPerPage,
    setFilters,
    setPage,
    setRowsPerPage,
    loadMappings,
    deleteMapping
  };
};

export default DeviceMappingUtils;