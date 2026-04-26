const mongoose = require('mongoose');

const MediaSchema = new mongoose.Schema({
  tag: {
    type: String,
    required: true,
    unique: true, // e.g. "hero-bg", "logo", "service-1"
  },
  path: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['image', 'video'],
    default: 'image'
  }
}, { timestamps: true });

module.exports = mongoose.model('Media', MediaSchema);
