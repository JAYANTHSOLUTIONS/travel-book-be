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
  inventory: [{
    roomType: {
      type: String,
      trim: true
    },
    basePricePerNight: {
      type: Number
    },
    capacity: {
      maxAdults: { type: Number, default: 2 },
      maxChildren: { type: Number, default: 0 }
    },
    totalInventory: {
      type: Number,
      default: 1
    }
  }],
  vendorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: false,
    index: true
  }
}, { timestamps: true });

// Optimize search speed for location-based queries
PropertySchema.index({ 'location.city': 1, category: 1 });

// module.exports = mongoose.model('Property', PropertySchema);
// ✅ Correct: Compile the schema into a Model and export it
const Property = mongoose.model('Property', PropertySchema);
export default Property;