const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const app = express();
const PORT = 3008; // Changed port

// Middleware
app.use(helmet());
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check
app.get('/api/v1/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    message: 'Inspirely Server is running'
  });
});

// Root endpoint
app.get('/api/v1', (req, res) => {
  res.json({
    message: 'Welcome to Inspirely API',
    version: '1.0.0',
    endpoints: {
      health: '/api/v1/health'
    }
  });
});

// Test auth endpoint
app.post('/api/v1/auth/register', (req, res) => {
  res.json({
    message: 'Register endpoint working',
    data: req.body
  });
});

app.post('/api/v1/auth/login', (req, res) => {
  res.json({
    message: 'Login endpoint working',
    data: req.body
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    message: `Cannot ${req.method} ${req.originalUrl}`
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Inspirely Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/v1/health`);
  console.log(`🔗 API Base URL: http://localhost:${PORT}/api/v1`);
});

module.exports = app;
