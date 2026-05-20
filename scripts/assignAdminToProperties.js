import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import Admin from '../models/admin.js';
import Property from '../models/property.js';

dotenv.config();

const run = async () => {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    console.error('Missing required env var: ADMIN_EMAIL');
    process.exit(1);
  }

  await connectDB();

  const admin = await Admin.findOne({ email: adminEmail });
  if (!admin) {
    console.error('Admin not found for email:', adminEmail);
    process.exit(1);
  }

  const result = await Property.updateMany(
    { $or: [{ createdBy: { $exists: false } }, { createdBy: null }] },
    { $set: { createdBy: admin._id } }
  );

  console.log('Properties updated:', result.modifiedCount);
  await mongoose.disconnect();
};

run().catch((error) => {
  console.error('Failed to assign admin to properties:', error.message);
  mongoose.disconnect().finally(() => process.exit(1));
});
