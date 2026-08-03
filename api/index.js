const express = require('express');
const cors = require('cors');

// Import app setup from main server
const { createApp } = require('../src/app');

// Create the Express app
const app = createApp();

// Export as Vercel serverless function
module.exports = app;
