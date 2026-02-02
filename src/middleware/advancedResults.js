// middleware/advancedResults.js - Enhanced Version
/**
 * Advanced Results Middleware with Institution Filtering and Enhanced Features
 * Handles pagination, filtering, sorting, field selection, and population
 * Includes institution-based access control
 */

const advancedResults = (model, populate, options = {}) => async (req, res, next) => {
    try {
      let query;
      let filter = {};
  
      // Copy req.query
      const reqQuery = { ...req.query };
  
      // Institution-based filtering (for your IATE application)
      if (req.user && req.user.institution && req.user.role !== 'admin') {
        filter.institution = req.user.institution;
      }
  
      // Custom filter function from options
      if (options.filter && typeof options.filter === 'function') {
        filter = { ...filter, ...options.filter(req) };
      }
  
      // Fields to exclude from filtering
      const removeFields = [
        'select', 'sort', 'page', 'limit', 
        'populate', 'search', 'fields'
      ];
  
      // Loop over removeFields and delete them from reqQuery
      removeFields.forEach(param => delete reqQuery[param]);
  
      // Handle search functionality
      if (req.query.search && options.searchFields) {
        const searchRegex = new RegExp(req.query.search, 'i');
        const searchConditions = options.searchFields.map(field => ({
          [field]: searchRegex
        }));
        filter.$or = searchConditions;
      }
  
      // Handle date range filtering
      if (req.query.startDate || req.query.endDate) {
        const dateField = options.dateField || 'createdAt';
        filter[dateField] = {};
        
        if (req.query.startDate) {
          filter[dateField].$gte = new Date(req.query.startDate);
        }
        
        if (req.query.endDate) {
          filter[dateField].$lte = new Date(req.query.endDate);
        }
      }
  
      // Merge with existing query parameters
      let queryStr = JSON.stringify({ ...reqQuery, ...filter });
  
      // Create operators ($gt, $gte, etc)
      queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in|ne|nin|regex)\b/g, match => `$${match}`);
  
      const parsedQuery = JSON.parse(queryStr);
  
      // Finding resource
      query = model.find(parsedQuery);
  
      // Select Fields
      if (req.query.select) {
        const fields = req.query.select.split(',').join(' ');
        query = query.select(fields);
      }
  
      // Sort
      if (req.query.sort) {
        const sortBy = req.query.sort.split(',').join(' ');
        query = query.sort(sortBy);
      } else {
        // Default sort
        const defaultSort = options.defaultSort || '-createdAt';
        query = query.sort(defaultSort);
      }
  
      // Pagination with enhanced limits
      const page = Math.max(1, parseInt(req.query.page, 10) || 1);
      const defaultLimit = options.defaultLimit || 20;
      const maxLimit = options.maxLimit || 100;
      const limit = Math.min(maxLimit, Math.max(1, parseInt(req.query.limit, 10) || defaultLimit));
      
      const startIndex = (page - 1) * limit;
      const endIndex = page * limit;
  
      // Get total count with same filter
      const total = await model.countDocuments(parsedQuery);
  
      query = query.skip(startIndex).limit(limit);
  
      // Population
      if (populate) {
        if (Array.isArray(populate)) {
          populate.forEach(pop => {
            query = query.populate(pop);
          });
        } else {
          query = query.populate(populate);
        }
      }
  
      // Dynamic population from query params
      if (req.query.populate) {
        const populateFields = req.query.populate.split(',');
        populateFields.forEach(field => {
          query = query.populate(field.trim());
        });
      }
  
      // Executing query
      const results = await query;
  
      // Enhanced pagination result
      const pagination = {
        current: page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        hasNext: endIndex < total,
        hasPrev: startIndex > 0
      };
  
      if (endIndex < total) {
        pagination.next = {
          page: page + 1,
          limit
        };
      }
  
      if (startIndex > 0) {
        pagination.prev = {
          page: page - 1,
          limit
        };
      }
  
      // Add metadata
      const metadata = {
        query: req.query,
        filter: parsedQuery,
        timestamp: new Date().toISOString(),
        processingTime: Date.now() - req.startTime
      };
  
      // Store results in res object
      res.advancedResults = {
        success: true,
        count: results.length,
        pagination,
        total,
        data: results,
        ...(options.includeMetadata && { metadata })
      };
  
      next();
    } catch (error) {
      console.error('Advanced Results Error:', error);
      
      // Enhanced error handling
      const errorResponse = {
        success: false,
        message: 'Error processing request',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      };
  
      return res.status(500).json(errorResponse);
    }
  };
  
  // Specialized middleware for assessments
  const assessmentAdvancedResults = (model, populate) => {
    return advancedResults(model, populate, {
      searchFields: ['identifyingInfo.primaryDiagnosis', 'identifyingInfo.summaryOfNeeds'],
      dateField: 'dateOfAssessment',
      defaultSort: '-dateOfAssessment',
      defaultLimit: 20,
      maxLimit: 200,
      includeMetadata: process.env.NODE_ENV === 'development',
      filter: (req) => {
        const filter = {};
        
        // Assessment-specific filters
        if (req.query.assessmentType) {
          filter.assessmentType = req.query.assessmentType;
        }
        
        if (req.query.status) {
          filter.status = req.query.status;
        }
        
        if (req.query.priority) {
          filter.priority = req.query.priority;
        }
        
        if (req.query.assessedBy) {
          filter.assessedBy = req.query.assessedBy;
        }
        
        if (req.query.patient) {
          filter.patient = req.query.patient;
        }
        
        // Diagnosis filtering
        if (req.query.diagnosis) {
          filter['identifyingInfo.primaryDiagnosis'] = new RegExp(req.query.diagnosis, 'i');
        }
        
        // Powered wheelchair candidates
        if (req.query.poweredCandidates === 'true') {
          filter.$expr = {
            $gte: [
              {
                $add: [
                  { $cond: [{ $eq: ['$powerMobilityStatus.severeUpperExtremityDysfunction', true] }, 1, 0] },
                  { $cond: [{ $eq: ['$powerMobilityStatus.propelsLightweightManual', false] }, 1, 0] },
                  { $cond: [{ $eq: ['$powerMobilityStatus.sufficientCognitiveSkills', true] }, 1, 0] },
                  { $cond: [{ $eq: ['$powerMobilityStatus.sufficientEyeSkills', true] }, 1, 0] },
                  { $cond: [{ $eq: ['$powerMobilityStatus.ableToOperateDuringTrials', true] }, 1, 0] },
                  { $cond: [{ $eq: ['$powerMobilityStatus.hasAccessibleTransportation', true] }, 1, 0] },
                  { $cond: [{ $eq: ['$powerMobilityStatus.facilitatesSocialSkills', true] }, 1, 0] },
                  { $cond: [{ $eq: ['$powerMobilityStatus.facilitatesLearningOpportunities', true] }, 1, 0] }
                ]
              },
              5
            ]
          };
        }
        
        // Filter expired assessments
        if (req.query.expired === 'true') {
          filter.expiryDate = { $lt: new Date() };
          filter.status = 'active';
        }
        
        // Filter expiring soon (30 days)
        if (req.query.expiringSoon === 'true') {
          const thirtyDaysFromNow = new Date();
          thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
          filter.expiryDate = { 
            $lte: thirtyDaysFromNow,
            $gte: new Date()
          };
          filter.status = 'active';
        }
        
        return filter;
      }
    });
  };
  
  // Specialized middleware for patients
  const patientAdvancedResults = (model, populate) => {
    return advancedResults(model, populate, {
      searchFields: ['firstName', 'lastName', 'email'],
      dateField: 'dateOfBirth',
      defaultSort: 'lastName firstName',
      defaultLimit: 25,
      maxLimit: 100
    });
  };
  
  // Specialized middleware for devices
  const deviceAdvancedResults = (model, populate) => {
    return advancedResults(model, populate, {
      searchFields: ['name', 'manufacturer', 'model', 'serialNumber'],
      defaultSort: 'name',
      defaultLimit: 30,
      maxLimit: 100,
      filter: (req) => {
        const filter = {};
        
        if (req.query.deviceType) {
          filter.deviceType = req.query.deviceType;
        }
        
        if (req.query.status) {
          filter.status = req.query.status;
        }
        
        if (req.query.manufacturer) {
          filter.manufacturer = new RegExp(req.query.manufacturer, 'i');
        }
        
        return filter;
      }
    });
  };
  
  // Export all variants
  module.exports = advancedResults;
  module.exports.assessmentAdvancedResults = assessmentAdvancedResults;
  module.exports.patientAdvancedResults = patientAdvancedResults;
  module.exports.deviceAdvancedResults = deviceAdvancedResults;