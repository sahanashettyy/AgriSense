const express = require('express');
const cors = require('cors');
const apiRoutes = require('../src/routes');
const { notFound, errorHandler } = require('../src/middleware/errorHandler');
const { success } = require('../src/utils/response');

// Create Express app
const app = express();

// CORS configuration
app.use(
  cors({
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (_req, res) => {
  return success(res, { status: 'healthy' });
});

// API routes
app.use('/api', apiRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Export for Vercel serverless function
module.exports = app;
