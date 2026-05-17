import mongoose from "mongoose";

const BookingSchema = new mongoose.Schema({
  bookingReference: {
    type: String,
    unique: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true
  },
  inventoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Inventory',
    required: true
  },
  checkInDate: {
    type: Date,
    required: true
  },
  checkOutDate: {
    type: Date,
    required: true
  },
  guestDetails: [{
    name: String,
    age: Number
  }],
  totalPrice: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  }
}, { timestamps: true });

// FIX: Removed 'next' parameter and the 'next()' call to align with clean lifecycle hooks
BookingSchema.pre('validate', function () {
  if (!this.bookingReference) {
    const randomCode = Math.random().toString(36).substring(2, 7).toUpperCase();
    const dateStamp = new Date().getFullYear();
    this.bookingReference = `TRV-${dateStamp}-${randomCode}`;
  }
});

const Booking = mongoose.model('Booking', BookingSchema);
export default Booking;