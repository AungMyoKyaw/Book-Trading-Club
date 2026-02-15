/**
 * UserBook Model
 * Links users to their book collections
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const userBookSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  bookId: {
    type: Schema.Types.ObjectId,
    ref: 'Book',
    required: [true, 'Book ID is required']
  },
  isOwner: {
    type: Boolean,
    default: true
  },
  count: {
    type: Number,
    default: 1,
    min: [1, 'Count must be at least 1']
  }
}, {
  timestamps: true
});

// Compound index for faster queries
userBookSchema.index({ userId: 1, bookId: 1 }, { unique: true });

module.exports = mongoose.model('UserBook', userBookSchema);
