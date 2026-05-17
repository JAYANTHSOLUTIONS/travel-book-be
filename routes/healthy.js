import express from "express";
import mongoose from "mongoose";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js"; // Import the new middleware

const router = express.Router();

// 1. Public Endpoint (Accessible by anyone)
router.get("/healthy", async (req, res) => {
  const dbState = mongoose.connection.readyState;
  // ... (Your existing database health collection scanning code stays exactly here)
  res.status(200).json({ status: "HEALTHY", message: "Database connection verified!" });
});

// 2. Protected Profile Endpoint (Requires a valid customer/admin token)
router.get("/profile/me", protect, async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to your protected profile command center!",
    authenticatedUser: req.user // Contains the decoded id and role from the token
  });
});

// 3. Admin-Only Endpoint (Requires a valid token AND the admin role)
router.get("/admin/dashboard", protect, authorizeRoles("admin"), async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Access granted to the Admin Analytics Dashboard."
  });
});

export default router;