const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  reviewText: {
    type: String,
    required: true,
    trim: true
  }
}, { timestamps: true });

// Prevent a single user from spamming multiple reviews on a single property listing
ReviewSchema.index({ propertyId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('Review', ReviewSchema);