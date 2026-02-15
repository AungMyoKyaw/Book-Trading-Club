/**
 * Test Controller
 * Simple health check endpoint
 */

function test(req, res) {
  res.status(200).json({
    status: 'ok',
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
}

module.exports = test;
