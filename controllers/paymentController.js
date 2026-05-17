import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';

// @route   POST /api/payments/verify
// @desc    Verify payment payload against pre-existing schema requirements
export const verifyPayment = async (req, res, next) => {
  // Destructuring keys that match your model schema expectations
  const { bookingId, transactionId, gateway, amountPaid } = req.body;

  try {
    // 1. Verify that the targeted booking exists and is pending
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Associated booking reference not found." });
    }

    if (booking.status === 'confirmed') {
      return res.status(400).json({ success: false, message: "This booking has already been paid for and confirmed." });
    }

    // 2. Create the immutable payment record mapping your exact required fields
    const paymentRecord = await Payment.create({
      bookingId,
      userId: req.user.id, // Populated from your auth middleware
      transactionId,       // Fixed field name mapping
      gateway,             // Fixed field name mapping
      amount: amountPaid,
      status: 'successful'
    });

    // 3. Update the state of the parent booking document
    booking.status = 'confirmed';
    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully! Your trip status has updated to CONFIRMED.",
      paymentDetails: paymentRecord,
      bookingDetails: {
        reference: booking.bookingReference,
        status: booking.status
      }
    });

  } catch (error) {
    console.error("❌ Payment Verification Fault:", error);
    next(error);
  }
};