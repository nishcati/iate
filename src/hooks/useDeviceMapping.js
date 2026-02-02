 // src/hooks/useDeviceMapping.js - Custom hook for device mapping operations
 import { useState, useEffect } from 'react';
 import DeviceMappingService from '../services/device-mapping.service';
 
 export const useDeviceMapping = (mappingId) => {
   const [mapping, setMapping] = useState(null);
   const [isLoading, setIsLoading] = useState(false);
   const [error, setError] = useState(null);
 
   const loadMapping = async (id = mappingId) => {
     if (!id) return;
     
     setIsLoading(true);
     setError(null);
     
     try {
       const response = await DeviceMappingService.getDeviceMappingById(id);
       setMapping(response.data);
     } catch (err) {
       setError(err.message || 'Failed to load device mapping');
     } finally {
       setIsLoading(false);
     }
   };
 
   const updateMapping = async (updates) => {
     if (!mappingId) return;
     
     try {
       const response = await DeviceMappingService.updateDeviceMapping(mappingId, updates);
       setMapping(response.data);
       return response.data;
     } catch (err) {
       setError(err.message || 'Failed to update device mapping');
       throw err;
     }
   };
 
   const calculateOutputs = async () => {
     if (!mappingId) return;
     
     try {
       const response = await DeviceMappingService.calculateOutputs(mappingId);
       // Reload mapping to get updated outputs
       await loadMapping();
       return response.data;
     } catch (err) {
       setError(err.message || 'Failed to calculate outputs');
       throw err;
     }
   };
 
   useEffect(() => {
     if (mappingId) {
       loadMapping();
     }
   }, [mappingId]);
 
   return {
     mapping,
     isLoading,
     error,
     loadMapping,
     updateMapping,
     calculateOutputs,
     setMapping
   };
 };