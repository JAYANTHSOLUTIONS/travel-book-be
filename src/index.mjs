import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "../config/db.js"; 
import healthRouter from "../routes/healthy.js"; // Renamed to clarify it is a router module 
import authRouter from "../routes/authroutes.js";
import propertyRouter from "../routes/propertyRoutes.js";
import adminPropertyRouter from "../routes/adminPropertyRoutes.js";
import bookingRouter from "../routes/bookingRoutes.js";
import paymentRouter from "../routes/paymentRoutes.js";



// Load environment variables from your .env file
dotenv.config();

const app = express();

// Global Middleware setup
app.use(express.json());
app.use(cors({
  origin: 'http://localhost:5173'
}));

// Establish real-time database link
connectDB();

// --- API ROUTE MAPS ---
// This handles all sub-routes defined inside healthy.js (e.g., hitting http://localhost:5000/api/healthy)
app.use('/api', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/properties', propertyRouter);
app.use('/api/admin/properties', adminPropertyRouter);
app.use('/api/bookings', bookingRouter);
app.use('/api/payments', paymentRouter);
// --- ROOT SANITY CHECK ROUTE ---
app.get("/", (req, res) => {
  try {
    res.status(200).send({
      success: true,
      message: "Travel booking app engine is running perfectly."
    });
  } catch (error) {
    console.error(error);
    res.status(500).send({ 
      success: false,
      message: "Something went wrong within the server core runtime."
    });
  }
});

// App Listener
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`App is running successfully on port ${PORT}`);
});