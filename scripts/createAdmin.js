import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Admin from '../models/admin.js';
import connectDB from '../config/db.js';

dotenv.config();

const run = async () => {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const role = process.env.ADMIN_ROLE || 'admin';
  const phoneNumber = process.env.ADMIN_PHONE || '';

  if (!name || !email || !password) {
    console.error('Missing required env vars: ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD');
    process.exit(1);
  }

  await connectDB();

  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log('Admin already exists for email:', email);
    process.exit(0);
  }

  const admin = await Admin.create({
    name,
    email,
    password,
    role,
    phoneNumber
  });

  console.log('Admin created:', admin._id.toString());
  await mongoose.disconnect();
};

run().catch((error) => {
  console.error('Failed to create admin:', error.message);
  mongoose.disconnect().finally(() => process.exit(1));
});
