/**
 * Application Configuration
 * Supports development and production environments
 */

// Get environment name from command line or NODE_ENV
const envName = process.argv[2] || process.env.NODE_ENV || 'development';

// Configuration object
const config = {
  development: {
    db: process.env.BTC_DB,
    port: 4444,
    sessionSecret: process.env.SESSION_SECRET || 'development-secret'
  },
  production: {
    db: process.env.BTC_DB,
    port: process.env.PORT || 8080,
    sessionSecret: process.env.SESSION_SECRET
  }
};

const selectedConfig = config[envName] || config.development;

// Validate required configuration
if (!selectedConfig.db) {
  console.error('ERROR: BTC_DB environment variable is required');
  process.exit(1);
}

if (envName === 'production' && !selectedConfig.sessionSecret) {
  console.error('ERROR: SESSION_SECRET environment variable is required in production');
  process.exit(1);
}

module.exports = selectedConfig;
