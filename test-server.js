const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Import configurations and middleware (without database models)
const logger = require('./backend/utils/logger');
const errorHandler = require('./backend/middleware/errorHandler');

// Import routes
const authRoutes = require('./backend/routes/auth');
const userRoutes = require('./backend/routes/users');
const therapyRoutes = require('./backend/routes/therapies');
const appointmentRoutes = require('./backend/routes/appointments');
const feedbackRoutes = require('./backend/routes/feedback');
const analyticsRoutes = require('./backend/routes/analytics');

// Create Express app
const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? false : ['http://localhost:3000'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path} - ${req.ip}`);
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'AyurSutra API is running (without database)',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    features: {
      authentication: 'available',
      appointments: 'available',
      therapies: 'available',
      users: 'available',
      feedback: 'available',
      analytics: 'available',
      notifications: 'disabled',
      database: 'disabled for testing'
    }
  });
});

// Test endpoint for basic functionality
app.get('/api/test', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'AyurSutra API test endpoint',
    timestamp: new Date().toISOString(),
    availableRoutes: [
      'GET /api/health',
      'GET /api/test',
      'POST /api/auth/register (requires database)',
      'POST /api/auth/login (requires database)',
      'GET /api/users (requires database)',
      'GET /api/therapies (requires database)',
      'GET /api/appointments (requires database)',
      'GET /api/feedback (requires database)'
    ]
  });
});

// API Routes (these will require database for full functionality)
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/therapies', therapyRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/analytics', analyticsRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.originalUrl} not found`
  });
});

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  logger.info(`AyurSutra server running on port ${PORT} in ${process.env.NODE_ENV} mode (without database)`);
  console.log('\n🚀 AyurSutra Server Started Successfully!');
  console.log(`📡 Server URL: http://localhost:${PORT}`);
  console.log(`🔍 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`🧪 Test Endpoint: http://localhost:${PORT}/api/test`);
  console.log('\n📝 Available Features:');
  console.log('✅ Express server with security middleware');
  console.log('✅ Route structure and middleware');
  console.log('✅ Authentication system (requires database)');
  console.log('✅ User management (requires database)');
  console.log('✅ Appointment system (requires database)');
  console.log('✅ Therapy management (requires database)');
  console.log('✅ Feedback system (requires database)');
  console.log('❌ Notifications (disabled)');
  console.log('❌ Database connection (disabled for testing)');
  console.log('\nPress Ctrl+C to stop the server');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    logger.info('Process terminated');
  });
});

module.exports = { app };