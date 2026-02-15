/**
 * Login Controller
 * Handles response after successful authentication
 */

function login(req, res) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication failed' });
  }
  res.status(200).json({
    message: 'Login successful',
    user: {
      id: req.user._id,
      email: req.user.email,
      username: req.user.username
    }
  });
}

module.exports = login;
