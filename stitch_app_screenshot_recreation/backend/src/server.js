require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDatabase = require('./config/db');
const authRoutes = require('./routes/auth');
const restaurantRoutes = require('./routes/restaurants');
const dishRoutes = require('./routes/dishes');
const dashboardRoutes = require('./routes/dashboard');
const publicRoutes = require('./routes/public');
const recommendationRoutes = require('./routes/recommendations');
const musicRoutes = require('./routes/music');
const reelRoutes = require('./routes/reels');
const analyticsRoutes = require('./routes/analytics');
const setupRoutes = require('./routes/setup');
const adminRoutes = require('./routes/admin');

const app = express();
const port = Number(process.env.PORT) || 5000;
const frontendDirectory = path.resolve(__dirname, '..', '..', 'frontend');
let databaseConnection;

function ensureDatabaseConnection() {
  if (!databaseConnection) {
    databaseConnection = connectDatabase().catch((error) => {
      databaseConnection = null;
      throw error;
    });
  }
  return databaseConnection;
}

const configuredOrigins = process.env.FRONTEND_ORIGIN
  ? process.env.FRONTEND_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
  : [];
const allowedOrigins = [...new Set([
  ...configuredOrigins,
  'http://localhost:5000',
  'http://127.0.0.1:5000',
  'http://localhost:8000',
  'http://127.0.0.1:8000'
])];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`CORS origin not allowed: ${origin}`));
  }
}));
app.use(express.json({ limit: '1mb' }));
app.use('/api', (req, res, next) => {
  ensureDatabaseConnection().then(() => next()).catch(next);
});
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/dishes', dishRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/music', musicRoutes);
app.use('/api/reels', reelRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/setup', setupRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', (req, res) => res.status(404).json({ message: 'API endpoint not found' }));
app.get('/', (req, res, next) => {
  res.sendFile(path.join(frontendDirectory, 'index.html'), (error) => {
    if (error) next(error);
  });
});
app.use(express.static(frontendDirectory));
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ message: 'Invalid JSON request body' });
  }
  if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid resource ID format' });
  if (error.name === 'ValidationError') return res.status(400).json({ message: 'Validation failed', errors: Object.values(error.errors).map((item) => item.message) });
  if (error.code === 11000) return res.status(409).json({ message: 'A record with that value already exists' });
  console.error(error);
  return res.status(500).json({ message: 'Internal server error' });
});

if (require.main === module) {
  ensureDatabaseConnection()
    .then(() => app.listen(port, () => console.log(`Regal Dining API listening on http://localhost:${port}`)))
    .catch((error) => {
      console.error('Unable to start server:', error.message);
      process.exitCode = 1;
    });
}

module.exports = app;
