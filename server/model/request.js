/**
 * Trade Request Model
 * Handles book trade requests between users
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const requestSchema = new Schema({
  requesterID: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Requester ID is required']
  },
  ownerID: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Owner ID is required']
  },
  bookID: {
    type: Schema.Types.ObjectId,
    ref: 'Book',
    required: [true, 'Book ID is required']
  },
  approved: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate pending requests
requestSchema.index({ requesterID: 1, ownerID: 1, bookID: 1, approved: 1 });

module.exports = mongoose.model('Request', requestSchema);
