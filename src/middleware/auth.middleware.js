// src/middleware/auth.middleware.js
const jwt = require('jsonwebtoken');
const config = require('../config/config');
const AppError = require('./error.middleware');
const UserFc = require('../models/userfc.model');

exports.authMiddleware = async (req, res, next) => {
  try {
    console.log('Auth Middleware - Headers:', req.headers);
    
    // Get token from header
    const authHeader = req.headers.authorization;
    console.log('Auth Header:', authHeader);

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('No Bearer token found');
      return res.status(401).json({
        status: 'error',
        message: 'No authentication token provided'
      });
    }

    const token = authHeader.split(' ')[1];
    console.log('Token found:', token ? 'exists' : 'not found');

    try {
      // Verify token
      const decoded = jwt.verify(token, config.jwtSecret);
      console.log('Token decoded:', decoded.sub);
      console.log('JWT Permissions:', decoded.permissions); // DEBUG

      // Get user from database to verify they still exist
      const dbUser = await UserFc.findById(decoded.sub).select('-password');
      console.log('Looking for user with ID:', decoded.sub);
      
      if (!dbUser) {
        console.log('No user found for token');
        return res.status(401).json({
          status: 'error',
          message: 'User not found'
        });
      }

      // FIXED: Merge database user with JWT token data (preserving permissions)
      req.user = {
        _id: dbUser._id,
        id: dbUser._id.toString(),
        email: decoded.email || dbUser.email,
        name: decoded.name || dbUser.name,
        role: decoded.role || dbUser.role,
        permissions: decoded.permissions || {}, // Keep JWT permissions!
        iat: decoded.iat,
        exp: decoded.exp,
        // Add any other fields from database if needed
        createdAt: dbUser.createdAt,
        updatedAt: dbUser.updatedAt
      };

      console.log('User attached to request with permissions:', {
        id: req.user.id,
        role: req.user.role,
        permissions: req.user.permissions
      });

      next();
    } catch (err) {
      console.error('Token verification error:', err);
      return res.status(401).json({
        status: 'error',
        message: 'Invalid token'
      });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Authentication error'
    });
  }
};

// Alternative middleware names for different use cases
exports.protect = exports.authMiddleware;

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `User role ${req.user.role} is not authorized to access this route`,
          403
        )
      );
    }
    next();
  };
};