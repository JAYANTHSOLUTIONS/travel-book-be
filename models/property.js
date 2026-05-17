import mongoose from "mongoose";
// const mongoose = require('mongoose');

const PropertySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Property title is required'],
    trim: true
  },
  category: {
    type: String,
    enum: ['hotel', 'resort', 'homestay', 'tour_package'],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  location: {
    address: { type: String, required: true },
    city: { type: String, required: true, index: true }, // Indexing for fast search filtering
    state: { type: String, required: true },
    country: { type: String, required: true }
  },
  images: [{
    type: String // AWS S3 or Cloudinary resource URLs
  }],
  amenities: [{
    type: String
  }],
  vendorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

// Optimize search speed for location-based queries
PropertySchema.index({ 'location.city': 1, category: 1 });

// module.exports = mongoose.model('Property', PropertySchema);
// ✅ Correct: Compile the schema into a Model and export it
const Property = mongoose.model('Property', PropertySchema);
export default Property;