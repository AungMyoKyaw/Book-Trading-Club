/**
 * Logout Controller
 * Handles user logout
 */

function logout(req, res) {
  req.logout(function(err) {
    if (err) {
      console.error('Logout error:', err.message);
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.status(200).json({ message: 'Logged out successfully' });
  });
}

module.exports = logout;
