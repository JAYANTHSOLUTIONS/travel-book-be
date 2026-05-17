import Booking from '../models/Booking.js';
import Inventory from '../models/Inventory.js';

// @route   POST /api/bookings
// @desc    Create a reservation after validating date availability
// FIX: Explicitly added 'next' to the parameter signature to prevent routing chain mismatches
export const createBooking = async (req, res, next) => {
  const { propertyId, inventoryId, checkInDate, checkOutDate, guestDetails, totalPrice } = req.body;
  const userId = req.user.id; 

  try {
    const requestedStart = new Date(checkInDate);
    const requestedEnd = new Date(checkOutDate);

    // 1. Fetch the room tier inventory item
    const inventory = await Inventory.findById(inventoryId);
    if (!inventory) {
      return res.status(404).json({ success: false, message: "Inventory tier not found." });
    }

    // 2. Count how many rooms are already booked overlapping with the requested dates
    const overlappingBookingsCount = inventory.bookedDates.filter(range => {
      const existingStart = new Date(range.start);
      const existingEnd = new Date(range.end);
      // Math overlap logic: (StartA < EndB) AND (EndA > StartB)
      return requestedStart < existingEnd && requestedEnd > existingStart;
    }).length;

    // 3. Check if we have hit physical capacity limits
    if (overlappingBookingsCount >= inventory.totalInventory) {
      return res.status(400).json({ 
        success: false, 
        message: "Sorry, this room type is fully booked for your selected dates." 
      });
    }

    // 4. Create the Booking entry document
    const newBooking = await Booking.create({
      userId,
      propertyId,
      inventoryId,
      checkInDate: requestedStart,
      checkOutDate: requestedEnd,
      guestDetails,
      totalPrice,
      status: 'pending' 
    });

    // 5. Atomic Push: Block these dates inside the Inventory schema tracker
    await Inventory.findByIdAndUpdate(inventoryId, {
      $push: {
        bookedDates: {
          bookingId: newBooking._id,
          start: requestedStart,
          end: requestedEnd
        }
      }
    });

    // Explicitly return the response to gracefully close the request-response cycle
    return res.status(201).json({
      success: true,
      message: "Room temporarily reserved! Please proceed to payment execution.",
      booking: newBooking
    });

  } catch (error) {
    console.error("❌ Booking Pipeline Error:", error);
    // FIX: Pass the error forward to Express instead of sending a raw 500 block
    next(error);
  }
};