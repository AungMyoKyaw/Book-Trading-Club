const express = require('express');
const session = require('express-session');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const compression = require('compression');
const passport = require('passport');
const glob = require('glob');
const path = require('path');

const app = express();

const config = require('./server/config/config');
const db = config.db;
const port = config.port || 8080;

// Validate required environment variables
if (!db) {
  console.error('ERROR: BTC_DB environment variable is not set');
  process.exit(1);
}

// Connect to database
mongoose.connect(db);
const connection = mongoose.connection;

connection.on('error', (err) => {
  console.error(`Error connecting to database: ${err.message}`);
});

connection.once('open', () => {
  console.log(`Connected to database: ${db.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')}`);
});

connection.on('disconnected', () => {
  console.log('Disconnected from database');
});

process.on('SIGINT', () => {
  connection.close(() => {
    console.log('Database connection closed through app termination');
    process.exit(0);
  });
});

// Needed middleware
app.use(compression({
  level: 9
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

// Session configuration with secure secret from environment
const sessionSecret = process.env.SESSION_SECRET || 'development-secret-change-in-production';
if (!process.env.SESSION_SECRET && process.env.NODE_ENV === 'production') {
  console.warn('WARNING: Using default session secret in production. Set SESSION_SECRET environment variable.');
}

app.use(session({
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Start passport
require('./server/config/passport');

// Launch angular
app.use(express.static(__dirname + '/dist'));

// Special API List (public routes - no authentication required)
const specialRouteList = glob.sync('./server/route/special/*.js');
specialRouteList.forEach(specialRoute => {
  app.use('/api', require(specialRoute));
});

// Authentication middleware for protected routes
app.use('/api/*', (req, res, next) => {
  if (req.isAuthenticated()) {
    next();
  } else {
    res.status(401).json({ error: 'Authentication required' });
  }
});

// API list (protected routes)
const routeList = glob.sync('./server/route/*.js');
routeList.forEach(route => {
  app.use('/api', require(route));
});

// Angular fallback route
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/index.html'));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

// Starting app
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
