/**
 * Signup Controller
 * Handles response after successful user registration
 */

function signup(req, res) {
  if (!req.user) {
    return res.status(400).json({ error: 'User registration failed' });
  }
  res.status(200).json({
    message: 'User registered successfully',
    user: {
      id: req.user._id,
      email: req.user.email,
      username: req.user.username
    }
  });
}

module.exports = signup;
