/**
 * User Controller
 * Handles user profile operations
 */

const User = require('../model/user');

// Get current user info
function userInfo(req, res) {
  const userId = req.user._id;

  User.findById(userId)
    .select('username city state')
    .then(user => {
      if (user) {
        res.status(200).json(user);
      } else {
        res.status(404).json({ error: 'User not found' });
      }
    })
    .catch(err => {
      console.error('Get user info error:', err.message);
      res.status(500).json({ error: 'Failed to get user info' });
    });
}

// Update user info
function updateInfo(req, res) {
  const userId = req.user._id;
  const update = {};

  // Only include non-empty fields
  const allowedFields = ['username', 'city', 'state'];
  Object.keys(req.body).forEach(key => {
    if (allowedFields.includes(key) && req.body[key] !== '') {
      update[key] = req.body[key];
    }
  });

  if (Object.keys(update).length === 0) {
    return res.status(400).json({ error: 'No valid fields to update' });
  }

  User.findOneAndUpdate(
    { _id: userId },
    update,
    { new: true, runValidators: true }
  )
    .select('username city state')
    .then(user => {
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json(user);
    })
    .catch(err => {
      console.error('Update user info error:', err.message);
      res.status(500).json({ error: 'Failed to update user info' });
    });
}

// Change user password
function changePassword(req, res) {
  const oldPassword = req.body.oldPassword;
  const newPassword = req.body.newPassword;
  const userId = req.user._id;

  // Validate input
  if (!oldPassword || !newPassword) {
    return res.status(400).json({ error: 'Old and new passwords are required' });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters' });
  }

  User.findById(userId)
    .then(user => {
      if (!user) {
        throw { status: 404, message: 'User not found' };
      }

      if (!user.validPassword(oldPassword)) {
        throw { status: 401, message: 'Current password is incorrect' };
      }

      user.password = user.generateHash(newPassword);
      return user.save();
    })
    .then(userNew => {
      res.json({ message: 'Password updated successfully' });
    })
    .catch(err => {
      if (err.status) {
        res.status(err.status).json({ error: err.message });
      } else {
        console.error('Change password error:', err.message);
        res.status(500).json({ error: 'Failed to change password' });
      }
    });
}

module.exports = {
  userInfo,
  updateInfo,
  changePassword
};
