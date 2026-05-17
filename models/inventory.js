import mongoose from "mongoose";

// const mongoose = require('mongoose');

const BookedDateRangeSchema = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  start: { type: Date, required: true },
  end: { type: Date, required: true }
}, { _id: false });

const InventorySchema = new mongoose.Schema({
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true,
    index: true
  },
  roomType: {
    type: String,
    required: true, // e.g., 'Deluxe Ocean View Suite'
    trim: true
  },
  basePricePerNight: {
    type: Number,
    required: true
  },
  capacity: {
    maxAdults: { type: Number, required: true, default: 2 },
    maxChildren: { type: Number, default: 0 }
  },
  totalInventory: {
    type: Number,
    required: true, // Total physical assets available in the building
    default: 1
  },
  bookedDates: [BookedDateRangeSchema] // Dynamic validation array
}, { timestamps: true });

// module.exports = mongoose.model('Inventory', InventorySchema);
const Inventory = mongoose.models.Inventory || mongoose.model('Inventory', InventorySchema);

export default Inventory;