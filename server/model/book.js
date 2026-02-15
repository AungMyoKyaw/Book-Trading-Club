/**
 * Book Model
 * Stores book information from Google Books API
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const bookSchema = new Schema({
  // Google Books ID (not MongoDB _id)
  id: {
    type: String,
    required: [true, 'Book ID is required'],
    unique: true
  },
  title: {
    type: String,
    default: 'Unknown Title',
    trim: true
  },
  authors: [{
    type: String,
    trim: true
  }],
  publisher: {
    type: String,
    trim: true
  },
  industryIdentifiers: [{
    type: {
      type: String
    },
    identifier: String
  }],
  printType: String,
  maturityRating: String,
  language: String,
  link: String,
  thumbnail: String,
  images: {
    type: Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Index for faster searches
bookSchema.index({ title: 'text', authors: 'text' });

module.exports = mongoose.model('Book', bookSchema);
