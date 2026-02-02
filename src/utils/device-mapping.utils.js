// src/utils/device-mapping.utils.js
export const DeviceMappingUtils = {
  
    // Generate mapping suggestions based on field names and patterns
    generateMappingSuggestions: (assessmentMeasurements, deviceInputs) => {
      const suggestions = [];
      
      // Flatten assessment measurements for easier searching
      const flattenedFields = flattenAssessmentFields(assessmentMeasurements);
      
      deviceInputs.forEach(deviceInput => {
        const suggestion = {
          deviceInputName: deviceInput.name,
          deviceInputId: deviceInput._id || deviceInput.id,
          confidence: 0,
          suggestedMappings: []
        };
  
        // Find potential matches
        const matches = findPotentialMatches(deviceInput, flattenedFields);
        
        if (matches.length > 0) {
          suggestion.suggestedMappings = matches.sort((a, b) => b.confidence - a.confidence);
          suggestion.confidence = matches[0].confidence;
        }
  
        suggestions.push(suggestion);
      });
  
      return suggestions.sort((a, b) => b.confidence - a.confidence);
    },
  
    // Validate mapping configuration
    validateMappingConfiguration: (mapping, assessmentMeasurements) => {
      const validation = {
        isValid: true,
        warnings: [],
        errors: []
      };
  
      switch (mapping.mappingType) {
        case 'direct':
          if (!mapping.assessmentField) {
            validation.errors.push('Assessment field is required for direct mapping');
            validation.isValid = false;
          } else {
            const fieldValue = getNestedValue(assessmentMeasurements, mapping.assessmentField);
            if (fieldValue === null || fieldValue === undefined) {
              validation.warnings.push(`Assessment field '${mapping.assessmentField}' not found or has no value`);
            }
          }
          break;
  
        case 'partial':
          if (!mapping.partialMappingConfig?.formula) {
            validation.errors.push('Formula is required for partial mapping');
            validation.isValid = false;
          }
          break;
  
        case 'manual':
        case 'additional':
          if (mapping.manualValue === null || mapping.manualValue === undefined) {
            validation.errors.push('Manual value is required');
            validation.isValid = false;
          }
          break;
      }
  
      return validation;
    },
  
    // Calculate resolved value for mapping
    calculateResolvedValue: (mapping, assessmentMeasurements, additionalMeasurements = []) => {
      try {
        switch (mapping.mappingType) {
          case 'direct':
            const directValue = getNestedValue(assessmentMeasurements, mapping.assessmentField);
            return directValue !== null && directValue !== undefined ? Number(directValue) : null;
  
          case 'partial':
            if (!mapping.partialMappingConfig) return null;
            
            const values = {};
            let allValuesFound = true;
  
            mapping.partialMappingConfig.sourceFields?.forEach(field => {
              const value = getNestedValue(assessmentMeasurements, field.fieldPath);
              if (value !== null && value !== undefined) {
                values[field.fieldName] = Number(value) * (field.coefficient || 1);
              } else {
                allValuesFound = false;
              }
            });
  
            if (allValuesFound && mapping.partialMappingConfig.formula) {
              let formula = mapping.partialMappingConfig.formula;
              Object.keys(values).forEach(fieldName => {
                const regex = new RegExp(`\\b${fieldName}\\b`, 'g');
                formula = formula.replace(regex, values[fieldName]);
              });
              return eval(formula);
            }
            return null;
  
          case 'manual':
          case 'additional':
            return mapping.manualValue !== null && mapping.manualValue !== undefined 
              ? Number(mapping.manualValue) : null;
  
          default:
            return null;
        }
      } catch (error) {
        console.error('Error calculating resolved value:', error);
        return null;
      }
    },
  
    // Get mapping status display info
    getMappingStatusInfo: (status) => {
      const statusMap = {
        'draft': {
          color: 'default',
          label: 'Draft',
          description: 'Mapping is being configured'
        },
        'in-progress': {
          color: 'warning',
          label: 'In Progress',
          description: 'Mapping submitted for review'
        },
        'completed': {
          color: 'info',
          label: 'Completed',
          description: 'All outputs generated successfully'
        },
        'approved': {
          color: 'success',
          label: 'Approved',
          description: 'Mapping approved and finalized'
        },
        'rejected': {
          color: 'error',
          label: 'Rejected',
          description: 'Mapping rejected and needs revision'
        },
        'archived': {
          color: 'default',
          label: 'Archived',
          description: 'Mapping archived and inactive'
        }
      };
  
      return statusMap[status] || statusMap['draft'];
    },

    // Format date-time with common patterns
    formatDateTime: (date, format = 'default', options = {}) => {
      // Handle null, undefined, or empty values
      if (!date) {
        return options.fallback || '-';
      }

      try {
        // Convert to Date object if it's a string or number
        const dateObj = date instanceof Date ? date : new Date(date);
        
        // Check if date is valid
        if (isNaN(dateObj.getTime())) {
          return options.fallback || 'Invalid DateTime';
        }

        // Default locale and timezone
        const locale = options.locale || 'en-US';
        const timeZone = options.timeZone || 'UTC';
        const use24Hour = options.use24Hour || false;

        switch (format) {
          case 'short':
            // 01/15/24 2:30 PM
            const shortDate = dateObj.toLocaleDateString(locale, {
              timeZone,
              month: '2-digit',
              day: '2-digit',
              year: '2-digit'
            });
            const shortTime = dateObj.toLocaleTimeString(locale, {
              timeZone,
              hour: 'numeric',
              minute: '2-digit',
              hour12: !use24Hour
            });
            return `${shortDate} ${shortTime}`;

          case 'medium':
            // Jan 15, 2024 2:30 PM
            const mediumDate = dateObj.toLocaleDateString(locale, {
              timeZone,
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            });
            const mediumTime = dateObj.toLocaleTimeString(locale, {
              timeZone,
              hour: 'numeric',
              minute: '2-digit',
              hour12: !use24Hour
            });
            return `${mediumDate} ${mediumTime}`;

          case 'long':
            // January 15, 2024 at 2:30 PM
            const longDate = dateObj.toLocaleDateString(locale, {
              timeZone,
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            });
            const longTime = dateObj.toLocaleTimeString(locale, {
              timeZone,
              hour: 'numeric',
              minute: '2-digit',
              hour12: !use24Hour
            });
            return `${longDate} at ${longTime}`;

          case 'full':
            // Monday, January 15, 2024 at 2:30:45 PM
            const fullDate = dateObj.toLocaleDateString(locale, {
              timeZone,
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            });
            const fullTime = dateObj.toLocaleTimeString(locale, {
              timeZone,
              hour: 'numeric',
              minute: '2-digit',
              second: '2-digit',
              hour12: !use24Hour
            });
            return `${fullDate} at ${fullTime}`;

          case 'medical':
            // 15-Jan-2024 14:30:00
            const day = dateObj.getDate().toString().padStart(2, '0');
            const month = dateObj.toLocaleDateString('en', { month: 'short' });
            const year = dateObj.getFullYear();
            const hours = dateObj.getHours().toString().padStart(2, '0');
            const minutes = dateObj.getMinutes().toString().padStart(2, '0');
            const seconds = dateObj.getSeconds().toString().padStart(2, '0');
            return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;

          case 'iso':
            // 2024-01-15T14:30:00.000Z
            return dateObj.toISOString();

          case 'timestamp':
            // 2024-01-15 14:30:00
            const isoString = dateObj.toISOString();
            return isoString.replace('T', ' ').substring(0, 19);

          case 'log':
            // [2024-01-15 14:30:00]
            const logString = dateObj.toISOString().replace('T', ' ').substring(0, 19);
            return `[${logString}]`;

          case 'filename':
            // 2024-01-15_14-30-00 (safe for filenames)
            const year_f = dateObj.getFullYear();
            const month_f = (dateObj.getMonth() + 1).toString().padStart(2, '0');
            const day_f = dateObj.getDate().toString().padStart(2, '0');
            const hours_f = dateObj.getHours().toString().padStart(2, '0');
            const minutes_f = dateObj.getMinutes().toString().padStart(2, '0');
            const seconds_f = dateObj.getSeconds().toString().padStart(2, '0');
            return `${year_f}-${month_f}-${day_f}_${hours_f}-${minutes_f}-${seconds_f}`;

          case 'compact':
            // 20240115143000
            const yearC = dateObj.getFullYear();
            const monthC = (dateObj.getMonth() + 1).toString().padStart(2, '0');
            const dayC = dateObj.getDate().toString().padStart(2, '0');
            const hoursC = dateObj.getHours().toString().padStart(2, '0');
            const minutesC = dateObj.getMinutes().toString().padStart(2, '0');
            const secondsC = dateObj.getSeconds().toString().padStart(2, '0');
            return `${yearC}${monthC}${dayC}${hoursC}${minutesC}${secondsC}`;

          case 'assessment':
            // Assessment-specific: Today 2:30 PM | Jan 15 2:30 PM | Jan 15, 2023 2:30 PM
            const now = new Date();
            const isToday = dateObj.toDateString() === now.toDateString();
            const isSameYear = dateObj.getFullYear() === now.getFullYear();
            
            const assessmentTime = dateObj.toLocaleTimeString(locale, {
              timeZone,
              hour: 'numeric',
              minute: '2-digit',
              hour12: !use24Hour
            });

            if (isToday) {
              return `Today ${assessmentTime}`;
            } else if (isSameYear) {
              const assessmentDate = dateObj.toLocaleDateString(locale, {
                timeZone,
                month: 'short',
                day: 'numeric'
              });
              return `${assessmentDate} ${assessmentTime}`;
            } else {
              const assessmentDate = dateObj.toLocaleDateString(locale, {
                timeZone,
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              });
              return `${assessmentDate} ${assessmentTime}`;
            }

          case 'relative':
            // Smart relative formatting with time
            const nowRel = new Date();
            const diffMs = nowRel.getTime() - dateObj.getTime();
            const diffMinutes = Math.floor(diffMs / (1000 * 60));
            const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

            const relativeTime = dateObj.toLocaleTimeString(locale, {
              timeZone,
              hour: 'numeric',
              minute: '2-digit',
              hour12: !use24Hour
            });

            if (diffMinutes < 1) return 'Just now';
            if (diffMinutes < 60) return `${diffMinutes} minutes ago`;
            if (diffHours < 24) return `${diffHours} hours ago`;
            if (diffDays === 1) return `Yesterday at ${relativeTime}`;
            if (diffDays < 7) return `${diffDays} days ago at ${relativeTime}`;
            
            // Fall back to medium format for older dates
            return DeviceMappingUtils.formatDateTime(dateObj, 'medium', options);

          case 'default':
          default:
            // Default: Jan 15, 2024 2:30 PM
            const defaultDate = dateObj.toLocaleDateString(locale, {
              timeZone,
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            });
            const defaultTime = dateObj.toLocaleTimeString(locale, {
              timeZone,
              hour: 'numeric',
              minute: '2-digit',
              hour12: !use24Hour
            });
            return `${defaultDate} ${defaultTime}`;
        }
      } catch (error) {
        console.error('Error formatting datetime:', error);
        return options.fallback || 'Invalid DateTime';
      }
    },

    // Format date with various options
    formatDate: (date, format = 'default', options = {}) => {
      // Handle null, undefined, or empty values
      if (!date) {
        return options.fallback || '-';
      }

      try {
        // Convert to Date object if it's a string or number
        const dateObj = date instanceof Date ? date : new Date(date);
        
        // Check if date is valid
        if (isNaN(dateObj.getTime())) {
          return options.fallback || 'Invalid Date';
        }

        const now = new Date();
        const isToday = dateObj.toDateString() === now.toDateString();
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        const isYesterday = dateObj.toDateString() === yesterday.toDateString();

        // Default locale and timezone
        const locale = options.locale || 'en-US';
        const timeZone = options.timeZone || 'UTC';

        switch (format) {
          case 'short':
            // MM/DD/YYYY
            return dateObj.toLocaleDateString(locale, {
              timeZone,
              month: '2-digit',
              day: '2-digit',
              year: 'numeric'
            });

          case 'medium':
            // Jan 15, 2024
            return dateObj.toLocaleDateString(locale, {
              timeZone,
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            });

          case 'long':
            // January 15, 2024
            return dateObj.toLocaleDateString(locale, {
              timeZone,
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            });

          case 'full':
            // Monday, January 15, 2024
            return dateObj.toLocaleDateString(locale, {
              timeZone,
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            });

          case 'time':
            // 2:30 PM
            return dateObj.toLocaleTimeString(locale, {
              timeZone,
              hour: 'numeric',
              minute: '2-digit',
              hour12: true
            });

          case 'time24':
            // 14:30
            return dateObj.toLocaleTimeString(locale, {
              timeZone,
              hour: '2-digit',
              minute: '2-digit',
              hour12: false
            });

          case 'datetime':
            // Jan 15, 2024 at 2:30 PM
            const datePart = dateObj.toLocaleDateString(locale, {
              timeZone,
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            });
            const timePart = dateObj.toLocaleTimeString(locale, {
              timeZone,
              hour: 'numeric',
              minute: '2-digit',
              hour12: true
            });
            return `${datePart} at ${timePart}`;

          case 'relative':
            // Handle relative time formatting
            const diffMs = now.getTime() - dateObj.getTime();
            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
            const diffMinutes = Math.floor(diffMs / (1000 * 60));

            if (isToday) {
              if (diffMinutes < 1) return 'Just now';
              if (diffMinutes < 60) return `${diffMinutes}m ago`;
              if (diffHours < 24) return `${diffHours}h ago`;
            }
            
            if (isYesterday) return 'Yesterday';
            if (diffDays < 7) return `${diffDays}d ago`;
            if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
            if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
            return `${Math.floor(diffDays / 365)}y ago`;

          case 'iso':
            // 2024-01-15T14:30:00.000Z
            return dateObj.toISOString();

          case 'medical':
            // Medical format: 15-Jan-2024 14:30
            const day = dateObj.getDate().toString().padStart(2, '0');
            const month = dateObj.toLocaleDateString('en', { month: 'short' });
            const year = dateObj.getFullYear();
            const time = dateObj.toLocaleTimeString('en-US', {
              hour12: false,
              hour: '2-digit',
              minute: '2-digit'
            });
            return `${day}-${month}-${year} ${time}`;

          case 'assessment':
            // Assessment-specific format for reports
            if (isToday) {
              return `Today at ${dateObj.toLocaleTimeString(locale, {
                timeZone,
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
              })}`;
            }
            return dateObj.toLocaleDateString(locale, {
              timeZone,
              month: 'short',
              day: 'numeric',
              year: dateObj.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
            });

          case 'birthdate':
            // Birth date format: January 15, 1990
            return dateObj.toLocaleDateString(locale, {
              timeZone,
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            });

          case 'compact':
            // Compact format: 01/15/24
            return dateObj.toLocaleDateString(locale, {
              timeZone,
              month: '2-digit',
              day: '2-digit',
              year: '2-digit'
            });

          case 'default':
          default:
            // Default format: Jan 15, 2024
            return dateObj.toLocaleDateString(locale, {
              timeZone,
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            });
        }
      } catch (error) {
        console.error('Error formatting date:', error);
        return options.fallback || 'Invalid Date';
      }
    },
  
    // Format device mapping for export
    formatForExport: (mapping) => {
      return {
        mappingNumber: mapping.mappingNumber,
        patient: {
          name: `${mapping.patient?.firstName} ${mapping.patient?.lastName}`,
          dateOfBirth: DeviceMappingUtils.formatDate(mapping.patient?.dateOfBirth, 'birthdate'),
          gender: mapping.patient?.gender
        },
        device: {
          name: mapping.device?.name,
          type: mapping.device?.type
        },
        assessment: {
          number: mapping.assessment?.assessmentNumber,
          date: DeviceMappingUtils.formatDate(mapping.assessment?.dateOfAssessment, 'medical'),
          type: mapping.assessment?.assessmentType
        },
        inputMappings: mapping.inputMappings?.map(input => ({
          deviceInput: input.deviceInputName,
          mappingType: input.mappingType,
          assessmentField: input.assessmentField,
          resolvedValue: input.resolvedValue,
          unit: input.unit,
          isValid: input.validation?.isValid
        })),
        generatedOutputs: mapping.generatedOutputs?.map(output => ({
          name: output.outputName,
          value: output.calculatedValue,
          unit: output.unit,
          category: output.category?.name,
          equation: output.equation
        })),
        status: mapping.status,
        completionPercentage: mapping.completionMetadata?.completionPercentage,
        createdAt: DeviceMappingUtils.formatDate(mapping.createdAt, 'datetime'),
        approvedAt: DeviceMappingUtils.formatDate(mapping.approvalWorkflow?.approvedAt, 'datetime')
      };
    },
  
    // Generate comprehensive report
    generateReport: (mapping) => {
      const report = {
        summary: {
          mappingNumber: mapping.mappingNumber,
          patientName: `${mapping.patient?.firstName} ${mapping.patient?.lastName}`,
          deviceName: mapping.device?.name,
          status: mapping.status,
          completionPercentage: mapping.completionMetadata?.completionPercentage,
          createdDate: DeviceMappingUtils.formatDate(mapping.createdAt, 'assessment'),
          lastModified: DeviceMappingUtils.formatDate(mapping.updatedAt, 'relative')
        },
        qualityMetrics: {
          totalInputs: mapping.completionMetadata?.totalInputs || 0,
          mappedInputs: mapping.completionMetadata?.mappedInputs || 0,
          generatedOutputs: mapping.completionMetadata?.generatedOutputs || 0,
          validationPassed: mapping.qualityChecks?.validationPassed || false
        },
        mappingBreakdown: {
          direct: mapping.inputMappings?.filter(m => m.mappingType === 'direct').length || 0,
          partial: mapping.inputMappings?.filter(m => m.mappingType === 'partial').length || 0,
          manual: mapping.inputMappings?.filter(m => m.mappingType === 'manual').length || 0,
          additional: mapping.inputMappings?.filter(m => m.mappingType === 'additional').length || 0
        },
        outputSummary: mapping.generatedOutputs?.reduce((acc, output) => {
          const category = output.category?.name || 'Uncategorized';
          if (!acc[category]) acc[category] = [];
          acc[category].push({
            name: output.outputName,
            value: output.calculatedValue,
            unit: output.unit
          });
          return acc;
        }, {}) || {}
      };
  
      return report;
    }
  };
  
  // Helper functions
  const flattenAssessmentFields = (measurements) => {
    const fields = [];
    
    const addField = (path, value, description = '') => {
      if (typeof value === 'number') {
        fields.push({
          path,
          value,
          name: path.split('.').pop(),
          fullName: path.replace(/([A-Z])/g, ' $1').replace(/\./g, ' ').trim(),
          description
        });
      } else if (typeof value === 'object' && value !== null) {
        Object.keys(value).forEach(key => {
          if (key !== '_id' && key !== '__v') {
            addField(`${path}.${key}`, value[key], description);
          }
        });
      }
    };
  
    Object.keys(measurements || {}).forEach(key => {
      if (key !== '_id' && key !== '__v' && key !== 'measurementUnit') {
        addField(key, measurements[key]);
      }
    });
  
    return fields;
  };
  
  const findPotentialMatches = (deviceInput, assessmentFields) => {
    const matches = [];
    const inputName = deviceInput.name.toLowerCase();
    const inputDescription = (deviceInput.description || '').toLowerCase();
  
    assessmentFields.forEach(field => {
      const fieldName = field.name.toLowerCase();
      const fieldFullName = field.fullName.toLowerCase();
      
      let confidence = 0;
  
      // Exact name match
      if (fieldName === inputName) {
        confidence = 100;
      }
      // Partial name match
      else if (fieldName.includes(inputName) || inputName.includes(fieldName)) {
        confidence = 80;
      }
      // Full name match
      else if (fieldFullName.includes(inputName) || inputName.includes(fieldFullName)) {
        confidence = 70;
      }
      // Description match
      else if (inputDescription && fieldFullName.includes(inputDescription)) {
        confidence = 60;
      }
      // Common keywords
      else if (hasCommonKeywords(inputName, fieldFullName)) {
        confidence = 50;
      }
  
      if (confidence > 40) {
        matches.push({
          type: 'direct',
          assessmentField: field.path,
          fieldName: field.fullName,
          value: field.value,
          confidence,
          reason: getMatchReason(confidence)
        });
      }
    });
  
    return matches;
  };
  
  const hasCommonKeywords = (name1, name2) => {
    const keywords1 = name1.split(/\s+|(?=[A-Z])/);
    const keywords2 = name2.split(/\s+|(?=[A-Z])/);
    
    const commonKeywords = keywords1.filter(k1 => 
      keywords2.some(k2 => k1.toLowerCase() === k2.toLowerCase())
    );
    
    return commonKeywords.length > 0;
  };
  
  const getMatchReason = (confidence) => {
    if (confidence >= 90) return 'Exact name match';
    if (confidence >= 80) return 'Strong name similarity';
    if (confidence >= 70) return 'Good name match';
    if (confidence >= 60) return 'Description match';
    if (confidence >= 50) return 'Common keywords found';
    return 'Partial similarity detected';
  };
  
  const getNestedValue = (obj, path) => {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : null;
    }, obj);
  };
  
  // Export utility functions
  export {
    flattenAssessmentFields,
    findPotentialMatches,
    hasCommonKeywords,
    getMatchReason,
    getNestedValue
  };

  // Export date formatting functions as named exports
  export const formatDate = DeviceMappingUtils.formatDate;
  export const formatDateTime = DeviceMappingUtils.formatDateTime;
  
