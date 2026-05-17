import express from 'express';
import { createBooking } from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All booking interactions are shielded behind auth verification tokens
router.post('/', protect, createBooking);

export default router;