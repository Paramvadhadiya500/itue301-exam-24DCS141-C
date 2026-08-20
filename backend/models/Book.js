const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  author: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  isbn: {
    type: String,
    unique: true,
    sparse: true // allows multiple nulls if isbn isn't provided
  },
  available: {
    type: Boolean,
    default: true
  }
});

module.exports = mongoose.model('Book', bookSchema);
