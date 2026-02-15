/**
 * Authentication Check Controller
 * Verifies if user is authenticated
 */

function isAuth(req, res) {
  if (req.isAuthenticated()) {
    res.status(200).json({
      authenticated: true,
      user: {
        id: req.user._id,
        email: req.user.email,
        username: req.user.username
      }
    });
  } else {
    res.status(401).json({
      authenticated: false,
      error: 'Not authenticated'
    });
  }
}

module.exports = isAuth;
