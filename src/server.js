// server/src/server.js
// PRODUCTION-READY VERSION WITH CRASH PREVENTION & PERFORMANCE OPTIMIZATIONS
const express = require('express');
const dotenv = require('dotenv');
const morgan = require('morgan');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const rateLimit = require('express-rate-limit');
const hpp = require('hpp');
const compression = require('compression'); // ADD THIS
const path = require('path');
const fs = require('fs').promises; // Use promises version
const fsSync = require('fs'); // Keep sync for startup only
const connectDB = require('./config/database');
const { errorHandler } = require('./middleware/error.middleware');
const logger = require('./utils/logger');
const fileUploadMiddleware = require('./middleware/fileUpload');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

// Route files
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const institutionRoutes = require('./routes/institution.routes');
const companyRoutes = require('./routes/company.routes');
const deviceRoutes = require('./routes/device.routes');
const patientRoutes = require('./routes/patient.routes');
const assessmentRoutes = require('./routes/assessment.routes');
const storyBookRoutes = require('./routes/storyBook.routes');
const trackingRoutes = require('./routes/tracking.routes');

// Flashcard routes
const userFcRoutes = require('./routes/authfc.routes');
const collectionRoutes = require('./routes/collection.routes');
const teacherRoutes = require('./routes/teacher.routes');
const parentRoutes = require('./routes/parent.routes');
const activityCardRoutes = require('./routes/activityCard.routes');
const oddOneOutRoutes = require('./routes/oddOneOut.routes');
const matchTheFollowingRoutes = require('./routes/matchTheFollowing.routes');
const findDifferencesRoutes = require('./routes/findDifferences.routes');
const countingRoutes = require('./routes/counting.routes');
const sequenceRoutes = require('./routes/sequence.routes');
const deviceMappingRoutes = require('./routes/deviceMapping.routes');
const therapyRoutes = require('./routes/therapy.routes');
const platformSettingsRoutes = require('./routes/platformSettings.routes');
const aiFlashcardRoutes = require('./routes/aiFlashcard.routes');

const app = express();

// ================== UPLOAD DIRECTORY SETUP ==================
const createUploadDirectories = () => {
  const resolvedUploadDir = path.resolve(
    process.env.FILE_UPLOAD_PATH || path.join(__dirname, '../uploads')
  );
  const resolvedTempDir = path.resolve(
    process.env.TEMP_FILE_PATH || path.join(__dirname, '../tmp')
  );

  try {
    // Use sync operations ONLY at startup
    if (!fsSync.existsSync(resolvedUploadDir)) {
      fsSync.mkdirSync(resolvedUploadDir, { recursive: true, mode: 0o755 });
      logger.info(`Created upload directory: ${resolvedUploadDir}`);
    }

    if (!fsSync.existsSync(resolvedTempDir)) {
      fsSync.mkdirSync(resolvedTempDir, { recursive: true, mode: 0o755 });
      logger.info(`Created temp directory: ${resolvedTempDir}`);
    }

    // Test write permissions
    const testFile = path.join(resolvedUploadDir, 'test-write.tmp');
    fsSync.writeFileSync(testFile, 'test');
    fsSync.unlinkSync(testFile);
    logger.info(`Upload directory is writable: ${resolvedUploadDir}`);

    return { uploadDir: resolvedUploadDir, tempDir: resolvedTempDir };
  } catch (error) {
    logger.error('Error creating upload directories:', error);
    throw error; // Fail fast on startup if directories can't be created
  }
};

const { uploadDir, tempDir } = createUploadDirectories();

// ================== GLOBAL MIDDLEWARE (Order matters!) ==================

// 1. Trust proxy (if behind nginx/load balancer)
app.set('trust proxy', 1);

// 2. Compression - CRITICAL for performance
app.use(compression({
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  },
  threshold: 1024, // Only compress responses > 1KB
  level: 6 // Balance between speed and compression ratio
}));

// 3. CORS - Must come early
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://192.168.3.81:3000',
  'http://13.232.196.250:3000',
  'https://13.232.196.250:3000',
  'https://iate.ncahtnish.in',
  'http://13.232.196.250',
  'https://13.232.196.250'
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      logger.warn(`CORS blocked origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'Cache-Control',
    'X-Requested-With',
    'Accept',
    'Origin'
  ],
  credentials: true,
  optionsSuccessStatus: 200,
  maxAge: 86400 // Cache preflight requests for 24 hours
}));

// 4. Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "blob:", "*"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

// 5. Sanitization
app.use(mongoSanitize());
app.use(xss());
app.use(hpp());

// 6. Dev logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('combined'));
} else {
  // Production logging (less verbose)
  app.use(morgan('combined', {
    skip: (req, res) => res.statusCode < 400 // Only log errors in production
  }));
}

// 7. REQUEST TIMEOUT MIDDLEWARE - CRITICAL for preventing hanging connections
app.use((req, res, next) => {
  // Set timeout for all requests (30 seconds default, 5 minutes for uploads)
  const timeout = req.path.includes('/upload') ? 300000 : 30000;
  
  req.setTimeout(timeout, () => {
    logger.error(`Request timeout: ${req.method} ${req.path}`);
    if (!res.headersSent) {
      res.status(408).json({
        success: false,
        message: 'Request timeout'
      });
    }
  });
  
  res.setTimeout(timeout, () => {
    logger.error(`Response timeout: ${req.method} ${req.path}`);
    if (!res.headersSent) {
      res.status(504).json({
        success: false,
        message: 'Response timeout'
      });
    }
  });
  
  next();
});

// ================== OPTIMIZED FILE SERVING ==================

// ASYNC file serving helper
const serveFileAsync = async (filePath, res, filename) => {
  try {
    // Check if file exists (async)
    await fs.access(filePath);
    
    // Get file stats (async)
    const stats = await fs.stat(filePath);
    
    if (!stats.isFile()) {
      return res.status(400).send('Not a file');
    }

    // Set proper headers
    const ext = path.extname(filename).toLowerCase();
    const mimeTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.jpe': 'image/jpeg',
      '.jfif': 'image/jpeg',
      '.pjpeg': 'image/jpeg',
      '.pjp': 'image/jpeg',
      '.peg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.gif': 'image/gif',
      '.svg': 'image/svg+xml',
      '.bmp': 'image/bmp'
    };

    if (mimeTypes[ext]) {
      res.setHeader('Content-Type', mimeTypes[ext]);
    }

    // Cache headers
    res.setHeader('Cache-Control', 'public, max-age=31536000'); // 1 year for immutable images
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('ETag', `"${stats.mtime.getTime()}-${stats.size}"`); // Better ETag
    res.setHeader('Last-Modified', stats.mtime.toUTCString());

    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');

    // Use sendFile with proper error handling
    res.sendFile(filePath, (err) => {
      if (err) {
        logger.error(`Error sending file ${filename}:`, err);
        if (!res.headersSent) {
          res.status(500).send('Error serving file');
        }
      }
    });
    
  } catch (error) {
    if (error.code === 'ENOENT') {
      logger.warn(`File not found: ${filename}`);
      res.status(404).send('File not found');
    } else {
      logger.error(`Error serving file ${filename}:`, error);
      res.status(500).send('Server error');
    }
  }
};

// Handle subdirectory files (e.g., /uploads/ai-flashcards/image.png)
app.get('/uploads/:subdirectory/:filename', async (req, res) => {
  const subdirectory = decodeURIComponent(req.params.subdirectory);
  const filename = decodeURIComponent(req.params.filename);

  // Security: Prevent path traversal
  if (subdirectory.includes('..') || filename.includes('..')) {
    logger.warn(`Path traversal attempt: ${subdirectory}/${filename}`);
    return res.status(400).send('Invalid path');
  }

  const filePath = path.resolve(uploadDir, subdirectory, filename);

  // Verify path is within uploadDir
  if (!filePath.startsWith(uploadDir + path.sep)) {
    logger.warn(`Path traversal blocked: ${filePath}`);
    return res.status(400).send('Invalid path');
  }

  await serveFileAsync(filePath, res, filename);
});

// Handle root-level files (e.g., /uploads/image.png)
app.get('/uploads/:filename', async (req, res) => {
  const filename = decodeURIComponent(req.params.filename);

  // Security: Prevent path traversal
  if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
    logger.warn(`Path traversal attempt: ${filename}`);
    return res.status(400).send('Invalid path');
  }

  const filePath = path.resolve(uploadDir, filename);

  // Verify path is within uploadDir
  if (!filePath.startsWith(uploadDir + path.sep)) {
    logger.warn(`Path traversal blocked: ${filePath}`);
    return res.status(400).send('Invalid path');
  }

  await serveFileAsync(filePath, res, filename);
});

// Handle OPTIONS requests for uploads (CORS preflight)
app.options('/uploads/*', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.sendStatus(200);
});

// ================== SIMPLIFIED RATE LIMITING ==================

// Single, intelligent rate limiter
const smartLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: async (req) => {
    // Skip in development
    if (process.env.NODE_ENV === 'development') {
      return 0; // No limit
    }

    // Different limits for different routes
    if (req.path.includes('/upload') || req.path.includes('/photos')) {
      return 100; // 100 uploads per 15 min
    }
    
    if (req.path.includes('/auth/login') || req.path.includes('/auth/register')) {
      return 5; // 5 auth attempts per 15 min
    }

    return 200; // 200 requests per 15 min for other routes
  },
  message: {
    success: false,
    message: 'Too many requests, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for static files
    return req.path.startsWith('/uploads/');
  },
  keyGenerator: (req) => {
    // Use user ID for authenticated requests
    return req.user?.id ? `user_${req.user.id}` : req.ip;
  },
  // Handle rate limit errors gracefully
  handler: (req, res) => {
    logger.warn(`Rate limit exceeded: ${req.ip} - ${req.path}`);
    res.status(429).json({
      success: false,
      message: 'Too many requests, please try again later.',
      retryAfter: Math.ceil(req.rateLimit.resetTime / 1000)
    });
  }
});

// Apply to all API routes
app.use('/api/', smartLimiter);

// ================== FILE UPLOAD MIDDLEWARE ==================
app.use('/api/collections/*/photos', fileUploadMiddleware);
app.use('/api/institutions/upload-logo', fileUploadMiddleware);
app.use('/api/platform-settings/upload-logo', fileUploadMiddleware);
app.use('/api/storybooks/upload-image', fileUploadMiddleware);

// ================== CONDITIONAL BODY PARSING ==================
app.use('/api', (req, res, next) => {
  const isFileUploadRoute =
    (req.path.includes('/odd-one-out/images') && (req.method === 'POST' || req.method === 'PUT')) ||
    (req.path.includes('/institutions/upload-logo') && req.method === 'POST') ||
    (req.path.match(/\/collections\/[^/]+\/photos$/) && req.method === 'POST');

  if (isFileUploadRoute) {
    return next();
  }

  express.json({ limit: '10mb' })(req, res, (err) => {
    if (err) {
      logger.error('JSON parsing error:', err);
      return res.status(400).json({
        success: false,
        message: 'Invalid JSON in request body'
      });
    }
    express.urlencoded({ extended: true, limit: '10mb' })(req, res, next);
  });
});

// ================== HEALTH CHECKS (OPTIMIZED) ==================
app.get('/api/uploads/health', async (req, res) => {
  try {
    const stats = {
      status: 'success',
      uploadsPath: uploadDir,
      timestamp: new Date().toISOString()
    };

    try {
      // Use async file operations
      const dirStats = await fs.stat(uploadDir);
      stats.isDirectory = dirStats.isDirectory();

      if (stats.isDirectory) {
        const files = await fs.readdir(uploadDir);
        stats.fileCount = files.length;
        stats.files = files.slice(0, 10);
      }

      // Test write permissions
      const testFile = path.join(uploadDir, 'health-check.tmp');
      await fs.writeFile(testFile, 'test');
      await fs.unlink(testFile);
      stats.writable = true;
    } catch (error) {
      stats.writable = false;
      stats.error = error.message;
    }

    res.json(stats);
  } catch (error) {
    logger.error('Health check error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to check uploads health',
      error: error.message
    });
  }
});

// Dev-only file listing
if (process.env.NODE_ENV === 'development') {
  app.get('/api/uploads/list', async (req, res) => {
    try {
      const files = await fs.readdir(uploadDir);
      const fileStats = await Promise.all(
        files
          .filter(async (file) => {
            const filePath = path.join(uploadDir, file);
            const stat = await fs.stat(filePath);
            return stat.isFile();
          })
          .map(async (filename) => {
            const filePath = path.join(uploadDir, filename);
            const stat = await fs.stat(filePath);
            return {
              filename,
              size: stat.size,
              sizeKB: (stat.size / 1024).toFixed(2),
              created: stat.ctime,
              modified: stat.mtime,
              url: `/uploads/${filename}`
            };
          })
      );

      res.json({
        success: true,
        uploadDir,
        fileCount: fileStats.length,
        files: fileStats.slice(0, 50)
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });
}

app.get('/api/health', async (req, res) => {
  try {
    const health = {
      server: 'running',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      uploadPath: uploadDir,
      tempPath: tempDir,
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB',
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + ' MB'
      },
      uptime: Math.round(process.uptime()) + ' seconds'
    };

    // Check upload directory
    try {
      await fs.access(uploadDir);
      health.uploadDirExists = true;

      const testFile = path.join(uploadDir, 'health-check.tmp');
      await fs.writeFile(testFile, 'test');
      await fs.unlink(testFile);
      health.uploadDirWritable = true;
    } catch (error) {
      health.uploadDirExists = false;
      health.uploadDirWritable = false;
    }

    res.status(200).json({
      success: true,
      message: 'Server is running',
      ...health
    });
  } catch (error) {
    logger.error('Health check failed:', error);
    res.status(500).json({
      success: false,
      message: 'Health check failed',
      error: error.message
    });
  }
});

// ================== API ROUTES ==================
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/institutions', institutionRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/storybooks', storyBookRoutes);
app.use('/api/tracking', trackingRoutes);

// Flashcard routes
app.use('/api/userfc', userFcRoutes);
app.use('/api/collections', collectionRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/parents', parentRoutes);
app.use('/api/activity-cards', activityCardRoutes);
app.use('/api/odd-one-out', oddOneOutRoutes);
app.use('/api/match-the-following', matchTheFollowingRoutes);
app.use('/api/find-differences', findDifferencesRoutes);
app.use('/api/counting', countingRoutes);
app.use('/api/sequence', sequenceRoutes);
app.use('/api/device-mappings', deviceMappingRoutes);
app.use('/api/therapies', therapyRoutes);
app.use('/api/platform-settings', platformSettingsRoutes);
app.use('/api/ai-flashcards', aiFlashcardRoutes);

// ================== ERROR HANDLING ==================

// 404 handler for uploads
app.use('/uploads/*', (req, res) => {
  const requestedFile = path.basename(req.path);
  logger.warn(`Image not found: ${requestedFile}`);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.status(404).send('Image not found');
});

// 404 handler for API
app.use('/api/*', (req, res) => {
  logger.warn(`API route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    message: `API route not found`,
    path: req.originalUrl,
    method: req.method
  });
});

// Global error handler (must be last)
app.use(errorHandler);

// ================== SERVER STARTUP ==================
const PORT = process.env.PORT || 5001;
let server;

const startServer = async () => {
  try {
    server = app.listen(PORT, () => {
      logger.info(`✓ Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
      logger.info(`✓ Upload directory: ${uploadDir}`);
      logger.info(`✓ Temp directory: ${tempDir}`);
      
      // Set server timeouts
      server.timeout = 300000; // 5 minutes
      server.keepAliveTimeout = 65000; // 65 seconds
      server.headersTimeout = 66000; // Slightly more than keepAliveTimeout
      
      // Set max connections
      server.maxConnections = process.env.MAX_CONNECTIONS || 1000;
      
      logger.info(`✓ Server timeout: ${server.timeout}ms`);
      logger.info(`✓ Max connections: ${server.maxConnections}`);
      
      if (process.env.NODE_ENV === 'development') {
        logger.info(`✓ Health check: http://localhost:${PORT}/api/health`);
        logger.info(`✓ Upload health: http://localhost:${PORT}/api/uploads/health`);
      }
    });

    // Handle server errors
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        logger.error(`Port ${PORT} is already in use`);
        process.exit(1);
      } else {
        logger.error('Server error:', error);
      }
    });

    // Handle connection errors
    server.on('clientError', (err, socket) => {
      logger.error('Client error:', err);
      if (socket.writable) {
        socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
      }
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// ================== GRACEFUL SHUTDOWN ==================
const gracefulShutdown = async (signal) => {
  logger.info(`${signal} received. Starting graceful shutdown...`);
  
  if (server) {
    server.close(async () => {
      logger.info('HTTP server closed');
      
      // Close database connection
      try {
        const mongoose = require('mongoose');
        await mongoose.connection.close();
        logger.info('Database connection closed');
      } catch (error) {
        logger.error('Error closing database:', error);
      }
      
      logger.info('Graceful shutdown completed');
      process.exit(0);
    });

    // Force close after 30 seconds
    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 30000);
  } else {
    process.exit(0);
  }
};

// Handle uncaught errors (but don't crash immediately)
process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION! 💥', err);
  logger.error('Stack:', err.stack);
  // In production, you might want to restart the process
  // gracefulShutdown('UNCAUGHT EXCEPTION');
});

process.on('unhandledRejection', (err) => {
  logger.error('UNHANDLED REJECTION! 💥', err);
  logger.error('Stack:', err.stack);
  // In production, you might want to restart the process
  // gracefulShutdown('UNHANDLED REJECTION');
});

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start the server
startServer();

module.exports = server;